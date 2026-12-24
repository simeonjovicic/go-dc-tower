// Die Bon-Layouts. Gleiche Inhalte wie der Bon in der Demo (next-app/components/OrderDemo.tsx),
// nur jetzt als echte Druckbefehle. Wenn das Foto vom echten GloriaFood-Bon da ist,
// wird das Layout hier daran angepasst.
import { Bon } from '../next-app/lib/bon/escpos.ts';

export type Station = 'kueche' | 'bar';
/** `opts`: Sauce, Sorte oder Extras, die unter dem Gericht stehen. Der Preis enthält sie schon. */
export type Line = { name: string; qty: number; price: number; station: Station; opts?: string[] };
export type Order = {
  no: number;
  name: string;
  contact: string;
  note: string;
  lines: Line[];
  placedAt: Date;
  pickupAt: Date;
  /** Testbestellung, z. B. in der Testwoche: Küche darf sie nicht kochen. */
  test?: boolean;
};

const euro = (n: number) => n.toFixed(2).replace('.', ',');
const clock = (d: Date) =>
  d.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Vienna' });

export const TEST_LABEL = 'TEST · NICHT KOCHEN';

function note(b: Bon, text: string): void {
  b.feed(1).reverse().bold().para(`!! ${text}`).bold(false).reverse(false);
}

/** Oben und unten auf jedem Testbon, damit ihn niemand für echt hält. */
function testBanner(b: Bon): void {
  b.align('center').size(1, 2).reverse().bold().line(` ${TEST_LABEL} `).bold(false).reverse(false).size(1).align('left');
}

/** Bon für den Epson am Tablet: ganze Bestellung mit Preisen. Geht wie heute in die Küche. */
export function abholBon(o: Order, cols: number): Uint8Array {
  const total = o.lines.reduce((s, l) => s + l.qty * l.price, 0);
  const b = new Bon(cols);

  if (o.test) testBanner(b);
  b.align('center').bold().line("RA'MIEN GO").bold(false).line('DC Tower').feed(1);
  b.size(2).bold().line(`ABHOLUNG #${o.no}`).bold(false).size(1);
  b.size(1, 2).text('fertig um ').bold().line(clock(o.pickupAt)).bold(false).size(1);
  b.line(`bestellt ${clock(o.placedAt)} · online`);

  b.align('left').rule();
  for (const l of o.lines) {
    b.pair(`${l.qty}× ${l.name}`, euro(l.qty * l.price));
    for (const x of l.opts ?? []) b.sub(x, '   ');
  }
  if (o.note) note(b, o.note);
  b.rule();
  b.bold().pair('SUMME EUR', euro(total)).bold(false);

  b.feed(1).align('center').size(2, 1).bold().line('NICHT BEZAHLT').bold(false).size(1);
  b.line('Zahlung bei Abholung');
  b.align('left').rule();
  b.para(o.name).para(o.contact);
  b.feed(1).align('center').small().line('Küchenbon · kein Zahlungsbeleg').small(false);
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
  b.size(1, 2).text('Abholung ').bold().line(clock(o.pickupAt)).bold(false).size(1);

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
