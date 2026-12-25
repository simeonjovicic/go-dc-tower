// Die Bon-Layouts als echte Druckbefehle. Der Abholbon ist wie der GloriaFood-Bon aufgebaut,
// den das Team kennt: oben drei schwarze Balken (Zahlung, Zeit, Abholung), dann Kundendaten,
// Artikel und Total, unten „Bezahlt“ oder „Nicht bezahlt“ zum Ankreuzen. Besser lesbar:
// Abholzeit und Nummer groß, kurze Nummer statt zehn Stellen, Gerichte doppelt hoch, Notizen
// schwarz hinterlegt. Die Demo zeigt denselben Bon (next-app/components/OrderDemo.tsx).
import { Bon } from '../next-app/lib/bon/escpos.ts';

export type Station = 'kueche' | 'bar';
/** `opts`: Sauce, Sorte oder Extras, die unter dem Gericht stehen. Der Preis enthält sie schon. */
export type Line = { name: string; qty: number; price: number; station: Station; opts?: string[] };
export type Order = {
  no: number;
  name: string;
  /** E-Mail-Adresse oder Telefonnummer, wie der Gast sie angegeben hat */
  contact: string;
  note: string;
  lines: Line[];
  placedAt: Date;
  pickupAt: Date;
  /** Der Gast hat eine Uhrzeit gewählt („Später“ wie bei GloriaFood). Sonst so bald wie möglich. */
  later?: boolean;
  /** Online bezahlt. Sonst zahlt der Gast bei der Abholung. */
  paid?: boolean;
  /** Testbestellung, z. B. in der Testwoche: Küche darf sie nicht kochen. */
  test?: boolean;
};

const TZ = 'Europe/Vienna';
const euro = (n: number) => n.toFixed(2).replace('.', ',');
const clock = (d: Date) => d.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', timeZone: TZ });
const day = (d: Date) => d.toLocaleDateString('de-AT', { day: 'numeric', month: 'long', timeZone: TZ });
/** „22. Juni um 11:00“, so schreibt es GloriaFood */
export const dayTime = (d: Date) => `${day(d)} um ${clock(d)}`;
/** Abholzeit: bei Vorbestellungen mit Datum, sonst nur die Uhrzeit. */
const pickup = (o: Order) => (o.later ? dayTime(o.pickupAt) : clock(o.pickupAt));

export const TEST_LABEL = 'TEST · NICHT KOCHEN';

function note(b: Bon, text: string): void {
  b.feed(1).reverse().bold().para(`!! ${text}`).bold(false).reverse(false);
}

/** Oben und unten auf jedem Testbon, damit ihn niemand für echt hält. */
function testBanner(b: Bon): void {
  b.align('center').size(1, 2).reverse().bold().line(` ${TEST_LABEL} `).bold(false).reverse(false).size(1).align('left');
}

/**
 * Schwarzer Balken über die ganze Breite, doppelt hoch, wie oben auf dem GloriaFood-Bon.
 * Rechts steht der Wert, auf den es ankommt (Uhrzeit, Nummer), doppelt breit, wenn er Platz hat.
 * Die Texte sind kurz genug für 32 Zeichen pro Zeile.
 */
function bar(b: Bon, label: string, value = ''): void {
  const vw = 1 + label.length + 1 + value.length * 2 + 1 <= b.cols ? 2 : 1;
  const gap = Math.max(1, b.cols - 2 - label.length - value.length * vw);
  b.size(1, 2).reverse().bold().text(` ${label}${' '.repeat(gap)}`);
  b.size(vw, 2).text(value).size(1, 2).line(' ');
  // Ohne Abstand gehen doppelt hohe Balken ineinander über.
  b.bold(false).reverse(false).size(1).feed(1);
}

/** Links die Bezeichnung, rechts der Wert. Passt beides nicht in eine Zeile, kommt der Wert darunter. */
function field(b: Bon, label: string, value: string): void {
  const gap = b.width - label.length - value.length;
  if (gap >= 1) b.line(label + ' '.repeat(gap) + value);
  else b.line(label).sub(value);
}

/** Unten wie bei GloriaFood: „Bezahlt“ und „Nicht bezahlt“ zum Ankreuzen, was zutrifft, groß und fett. */
function paidLine(b: Bon, paid: boolean): void {
  const yes = paid ? '[X] BEZAHLT' : '[ ] Bezahlt';
  const no = paid ? '[ ] Nicht bezahlt' : '[X] NICHT BEZAHLT';
  b.feed(1).rule('=').align('center').size(1, 2);
  b.bold(paid).text(yes).bold(false);
  if (yes.length + 3 + no.length <= b.width) b.text('   ');
  else b.line();
  b.bold(!paid).line(no).bold(false);
  b.size(1).align('left').rule('=');
}

/** Bon für den Epson am Tablet: ganze Bestellung mit Preisen. Geht wie heute in die Küche. */
export function abholBon(o: Order, cols: number): Uint8Array {
  const total = o.lines.reduce((s, l) => s + l.qty * l.price, 0);
  const b = new Bon(cols);

  if (o.test) testBanner(b);
  bar(b, o.paid ? 'Online bezahlt' : 'Zahlung bei Abholung');
  bar(b, o.later ? 'Später' : 'Fertig um', pickup(o));
  bar(b, 'Abholung', `#${o.no}`);
  const sameDay = day(o.placedAt) === day(o.pickupAt);
  field(b, 'Bestellt', sameDay ? clock(o.placedAt) : dayTime(o.placedAt));

  b.feed(1).bold().line('Kundendaten').bold(false);
  field(b, 'Name', o.name);
  field(b, o.contact.includes('@') ? 'E-Mail' : 'Telefon', o.contact);

  b.feed(1).bold().line('Artikel').bold(false);
  for (const l of o.lines) {
    b.size(1, 2).bold().pair(`${l.qty}× ${l.name}`, euro(l.qty * l.price)).bold(false).size(1);
    for (const x of l.opts ?? []) b.sub(x, '   ');
  }
  if (o.note) note(b, o.note);
  b.rule('.');
  b.size(1, 2).bold().pair('Total', `${euro(total)} €`).bold(false).size(1);

  paidLine(b, !!o.paid);
  b.feed(1).align('center').small().line('Küchenbon · kein Zahlungsbeleg').small(false).align('left');
  if (o.test) { b.feed(1); testBanner(b); }

  return b.cut().toBytes();
}

const STATION_TITLE: Record<Station, string> = { kueche: 'KÜCHE', bar: 'BAR' };

/** Bon für Küche oder Bar (Ausbaustufe): nur die eigenen Posten, ohne Preise, groß lesbar. */
export function stationsBon(o: Order, station: Station, cols: number): Uint8Array | null {
  const items = o.lines.filter((l) => l.station === station);
  if (items.length === 0) return null;
  const b = new Bon(cols);

  if (o.test) testBanner(b);
  b.align('center').size(2).bold().line(`${STATION_TITLE[station]} #${o.no}`).bold(false).size(1);
  b.size(1, 2).text('Abholung ').bold().line(pickup(o)).bold(false).size(1);

  b.align('left').rule();
  for (const l of items) {
    b.size(1, 2).bold().para(`${l.qty}× ${l.name}`, '   ').bold(false);
    for (const x of l.opts ?? []) b.sub(x, '   ');
  }
  b.size(1);
  if (station === 'kueche' && o.note) note(b, o.note);
  b.rule();
  b.align('center').para(o.name);
  if (o.test) { b.feed(1); testBanner(b); }

  return b.cut().toBytes();
}
