// Kleiner ESC/POS-Baukasten. Nutzt nur Befehle, die Epson TM und Metapace T-3
// (ESC/POS-Emulation) beide verstehen. Ergebnis sind die rohen Bytes, die genau so
// an einen echten Drucker gehen: per Netzwerk (Port 9100) oder Bluetooth (Serial Port).
//
// Eine Quelle für beide Welten: die Prüfseite im Browser (app/demo/tablet-check) und das
// Bon-Labor in Node (printer-lab). Deshalb keine Imports und nur Typen, die Node beim
// Ausführen einfach weglassen kann. package.json daneben sagt Node: das ist ein ES-Modul.

const ESC = 0x1b;
const GS = 0x1d;
const LF = 0x0a;

// Zeichensatz PC858 (Epson: ESC t 19) = Westeuropa mit €-Zeichen.
// Obere Hälfte 0x80–0xFF, in Byte-Reihenfolge. 0xD5 ist das €.
const PC858_TABLE = 19;
const PC858_HIGH =
  'ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»' +
  '░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈ€ÍÎÏ┘┌█▄¦Ì▀' +
  'ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ ';
if (PC858_HIGH.length !== 128) throw new Error(`PC858-Tabelle hat ${PC858_HIGH.length} statt 128 Zeichen`);

const PC858 = new Map<string, number>([...PC858_HIGH].map((ch, i) => [ch, 0x80 + i]));

// Zeichen, die es in PC858 nicht gibt, aber in Namen und Notizen vorkommen.
const SUBSTITUTE: Record<string, string> = {
  'ı': 'i', 'İ': 'I', '–': '-', '—': '-', '„': '"', '“': '"', '”': '"',
  '‚': "'", '‘': "'", '’': "'", '…': '...', '•': '·',
};

export function encodeText(text: string): number[] {
  const out: number[] = [];
  for (const ch of text) {
    const code = ch.codePointAt(0)!;
    if (code >= 0x20 && code < 0x7f) { out.push(code); continue; }
    const mapped = PC858.get(ch);
    if (mapped !== undefined) { out.push(mapped); continue; }
    const sub = SUBSTITUTE[ch] ?? ch.normalize('NFD').replace(/\p{M}/gu, '');
    if (sub !== ch && sub.length > 0) { out.push(...encodeText(sub)); continue; }
    out.push(0x3f); // '?'
  }
  return out;
}

/** Bricht Text an Wortgrenzen um, sodass jede Zeile höchstens `width` Zeichen hat. */
export function wrap(text: string, maxWidth: number): string[] {
  const width = Math.max(1, maxWidth);
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    if (line && line.length + 1 + word.length > width) { lines.push(line); line = ''; }
    let w = word;
    while (w.length > width) { // überlanges Wort hart trennen
      if (line) { lines.push(line); line = ''; }
      lines.push(w.slice(0, width));
      w = w.slice(width);
    }
    line = line ? `${line} ${w}` : w;
  }
  if (line || lines.length === 0) lines.push(line);
  return lines;
}

export type Align = 'left' | 'center' | 'right';

export class Bon {
  /** Zeichen pro Zeile in normaler Schriftgröße (Schrift A). */
  readonly cols: number;
  private bytes: number[] = [];
  private w = 1;
  private fontB = false;

  constructor(cols: number) {
    this.cols = cols;
    this.raw(ESC, 0x40); // Drucker zurücksetzen
    this.raw(ESC, 0x74, PC858_TABLE);
  }

  /** Wie viele Zeichen bei aktueller Schrift und Größe in eine Zeile passen. */
  get width(): number {
    const base = this.fontB ? Math.floor((this.cols * 4) / 3) : this.cols; // Schrift B: 9 statt 12 Punkte
    return Math.floor(base / this.w);
  }

  raw(...b: number[]): this { this.bytes.push(...b); return this; }

  align(a: Align): this { return this.raw(ESC, 0x61, a === 'left' ? 0 : a === 'center' ? 1 : 2); }
  bold(on = true): this { return this.raw(ESC, 0x45, on ? 1 : 0); }
  reverse(on = true): this { return this.raw(GS, 0x42, on ? 1 : 0); }
  small(on = true): this { this.fontB = on; return this.raw(ESC, 0x4d, on ? 1 : 0); }

  /** Zeichengröße 1–8 fach, Breite und Höhe getrennt. */
  size(w = 1, h = w): this {
    this.w = w;
    return this.raw(GS, 0x21, ((w - 1) << 4) | (h - 1));
  }

  text(s: string): this { this.bytes.push(...encodeText(s)); return this; }
  line(s = ''): this { return this.text(s).raw(LF); }
  feed(n = 1): this { return this.raw(ESC, 0x64, n); }
  rule(ch = '-'): this { return this.line(ch.repeat(this.width)); }

  /** Text mit Umbruch an Wortgrenzen. `indent` rückt Folgezeilen ein. */
  para(s: string, indent = ''): this {
    const lines = wrap(s, this.width - indent.length);
    lines.forEach((l, i) => this.line(i === 0 ? l : indent + l));
    return this;
  }

  /** Text mit Einzug auf allen Zeilen, z. B. Sauce oder Extras unter einem Gericht. */
  sub(s: string, indent = '   '): this {
    for (const l of wrap(s, this.width - indent.length)) this.line(indent + l);
    return this;
  }

  /** Links Text, rechts Betrag; zu lange Texte brechen um, der Betrag steht in der letzten Zeile. */
  pair(left: string, right: string, indent = '   '): this {
    const room = this.width - right.length - 1;
    const lines = wrap(left, room - indent.length);
    lines.forEach((l, i) => {
      const t = i === 0 ? l : indent + l;
      if (i < lines.length - 1) this.line(t);
      else this.line(t + ' '.repeat(this.width - t.length - right.length) + right);
    });
    return this;
  }

  /** Papier vorschieben und schneiden (Epson Funktion B: GS V 66 n). */
  cut(): this { return this.raw(GS, 0x56, 66, 3); }

  toBytes(): Uint8Array { return Uint8Array.from(this.bytes); }
}
