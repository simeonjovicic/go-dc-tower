// Schickt Bestellungen aus der Demo als echte Bons an die Drucker.
//   node bon.ts                   Annas Bestellung an den Epson
//   node bon.ts --direkt          zusätzlich an Küche und Bar (Ausbaustufe)
//   node bon.ts --rush --direkt   Mittags-Rush: drei Bestellungen kurz hintereinander
//   node bon.ts --vorbestellung   Vorbestellung für später, oben „Später“ mit Datum wie bei GloriaFood
//   node bon.ts --test --direkt   Testbestellung für die Testwoche: „TEST · NICHT KOCHEN“
import { abholBon, stationsBon } from './bons.ts';
import { anna, rush, testOrder, vorbestellung } from './orders.ts';
import { print, targets } from './send.ts';

const args = new Set(process.argv.slice(2));
const direkt = args.has('--direkt');
const orders = args.has('--test')
  ? [testOrder()]
  : args.has('--rush')
    ? rush()
    : args.has('--vorbestellung')
      ? [vorbestellung()]
      : [anna()];
const t = targets();

for (const [i, o] of orders.entries()) {
  if (i > 0) await new Promise((r) => setTimeout(r, 1500));
  console.log(`\nBestellung #${o.no} · ${o.name}`);

  // Jeder Drucker druckt für sich: Fällt die Küche aus, kommt der Bon am Epson trotzdem.
  const jobs = [print(t.epson, abholBon(o, t.epson.cols))];
  if (direkt) {
    for (const station of ['kueche', 'bar'] as const) {
      const bytes = stationsBon(o, station, t[station].cols);
      if (bytes) jobs.push(print(t[station], bytes));
    }
  }
  for (const r of await Promise.allSettled(jobs)) {
    if (r.status === 'rejected') {
      console.error(`✗ ${(r.reason as Error).message}`);
      process.exitCode = 1;
    }
  }
}
