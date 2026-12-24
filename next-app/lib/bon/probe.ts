// Probebon und Drucker-Abfrage für den Tablet-Check (app/demo/tablet-check).
// Liegt hier statt in der Komponente, damit das Bon-Labor (printer-lab/test.ts) ihn genauso testet.
import { Bon } from './escpos.ts';

const DLE = 0x10;
const EOT = 0x04;
const GS = 0x1d;

/** Fragt den Papiersensor (DLE EOT 4), Hersteller (GS I 66) und Modell (GS I 67) ab. */
export const PRINTER_QUERY = [DLE, EOT, 4, GS, 0x49, 66, GS, 0x49, 67];

export type Paper = 'ok' | 'fast leer' | 'leer' | null;

/**
 * Antworten auswerten. GS I 66/67: 0x5F, Text, 0x00.
 * DLE EOT 4: ein Byte mit festen Bits 0xx1xx10; 0x0C gesetzt = fast leer, 0x60 gesetzt = leer.
 */
export function parseAnswer(bytes: ArrayLike<number>): { maker: string; model: string; paper: Paper } {
  const texts: string[] = [];
  let paper: Paper = null;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    if (b === 0x5f) {
      let s = '';
      for (i++; i < bytes.length && bytes[i] !== 0; i++) s += String.fromCharCode(bytes[i]);
      texts.push(s.trim());
    } else if (paper === null && (b & 0x93) === 0x12) {
      paper = b & 0x60 ? 'leer' : b & 0x0c ? 'fast leer' : 'ok';
    }
  }
  return { maker: texts[0] ?? '', model: texts[1] ?? '', paper };
}

/** Linie mit genau n Zeichen. Endet sie in derselben Zeile mit „|“, passt diese Breite aufs Papier. */
export const ruler = (n: number) => `${n} ${'-'.repeat(n - String(n).length - 2)}|`;

/** Probebon: Zeichensatz, Größen, Invers, kleine Schrift und Breiten-Test. 32 Zeichen breit, passt überall. */
export function probeBon(printer: string, paper: Paper, device: string, when = new Date()): Uint8Array {
  const b = new Bon(32);
  b.align('center').bold().line("RA'MIEN GO").bold(false).line('Probedruck · Tablet-Check');
  b.line(when.toLocaleString('de-AT', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Vienna' })).feed(1);
  b.size(2).bold().line('#1041').bold(false).size(1);
  b.align('left').rule();
  b.para(`Drucker: ${printer}`).para(`Papier: ${paper ?? 'keine Antwort'}`).para(`Tablet: ${device}`);
  b.rule().line('Zeichen-Test:').line('äöü ÄÖÜ ß €  é è à ç ñ').line('„Größe“ – Soße 12,50 €');
  b.rule().para('Breiten-Test: Welche Linie endet in derselben Zeile mit | ?');
  for (const n of [32, 42, 48]) b.line(ruler(n));
  b.rule().reverse().bold().line(' !! Notiz weiß auf schwarz ').bold(false).reverse(false);
  b.small().line('Kleine Schrift für Hinweise').small(false);
  b.feed(1).align('center').para('Bitte fotografieren und an Hango schicken. Danke!');
  return b.feed(2).cut().toBytes();
}
