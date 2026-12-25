// Prüft das Bon-Labor gegen den laufenden Emulator. Vorher: npm run drucker
import assert from 'node:assert/strict';
import { parseAnswer, probeBon, ruler } from '../next-app/lib/bon/probe.ts';
import { abholBon, dayTime, stationsBon, TEST_LABEL } from './bons.ts';
import { anna, order, rush, testOrder, vorbestellung } from './orders.ts';
import { print, targets } from './send.ts';

const API = process.env.EMULATOR_API ?? 'http://localhost:3100/api/printers';
const t = targets();
const quiet = { log: () => {} };

type Receipt = { lines: { segments: { text: string }[] }[] };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function last(id: string): Promise<Receipt> {
  await sleep(150);
  const res = await fetch(`${API}/${id}/receipts/last`);
  assert.equal(res.status, 200, `${id}: kein Bon angekommen`);
  return (await res.json()) as Receipt;
}
const textOf = (r: Receipt) => r.lines.map((l) => l.segments.map((s) => s.text).join('')).join('\n');

/**
 * Wie viele Zeilen der Bon hat, wenn nichts über den Rand läuft: jeder Zeilenumbruch (LF),
 * jeder Vorschub (ESC d n) und der Schnitt. Läuft eine Zeile über, bricht der Drucker sie
 * selbst um, und es kommt eine Zeile dazu.
 */
function plannedLines(data: Uint8Array): number {
  let n = 1;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 0x0a) n++;
    else if (data[i] === 0x1b && data[i + 1] === 0x64) { n += data[i + 2]; i += 2; }
  }
  return n;
}

/** Druckt, holt den Bon aus dem Emulator, prüft, dass keine Zeile übersteht, und gibt den Text zurück. */
async function printAndRead(id: 'epson' | 'kueche' | 'bar', data: Uint8Array | null): Promise<string> {
  assert.ok(data, `${id}: kein Bon erzeugt`);
  await print(t[id], data, quiet);
  const r = await last(id);
  assert.equal(r.lines.length, plannedLines(data), `${id}: eine Zeile ist über den Rand gelaufen`);
  return textOf(r);
}

function contains(txt: string, parts: string[]) {
  for (const p of parts) assert.ok(txt.includes(p), `fehlt auf dem Bon: "${p}"`);
}

async function check(name: string, fn: () => Promise<void>) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (err) {
    console.log(`✗ ${name}\n    ${(err as Error).message}`);
    process.exitCode = 1;
  }
}

try {
  await fetch(API);
} catch {
  console.error('Emulator läuft nicht. Erst in einem zweiten Terminal: npm run drucker');
  process.exit(1);
}
for (const id of ['epson', 'kueche', 'bar']) await fetch(`${API}/${id}/receipts`, { method: 'DELETE' });

await check('Epson: Abholbon wie bei GloriaFood, mit Balken, Kundendaten, Posten, Notiz und Bezahlt-Feld', async () => {
  const o = anna();
  const txt = await printAndRead('epson', abholBon(o, t.epson.cols));
  contains(txt, [
    'Zahlung bei Abholung', 'Fertig um', 'Abholung', '#1041', 'Kundendaten', 'Anna Berger', 'E-Mail',
    'anna.berger@example.com', 'Artikel', '1× La Mien mit Rind', '14,50', '1× Xiao Long Bao', '6,90',
    '!! Bitte ohne Koriander', 'Total', '21,40 €', '[ ] Bezahlt', '[X] NICHT BEZAHLT', 'Küchenbon · kein Zahlungsbeleg',
  ]);
  const lines = txt.split('\n');
  const at = (s: string) => lines.findIndex((l) => l.includes(s));
  assert.ok(at('Zahlung bei Abholung') < at('Kundendaten') && at('Kundendaten') < at('Artikel') && at('Artikel') < at('[X] NICHT BEZAHLT'),
    'Reihenfolge wie bei GloriaFood: Balken, Kundendaten, Artikel, Bezahlt');
  assert.ok(lines.some((l) => l.includes('Fertig um') && l.includes(o.pickupAt.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Vienna' }))),
    'Abholzeit steht im Balken');
  const phone = await printAndRead('epson', abholBon(rush()[0], t.epson.cols));
  assert.ok(phone.split('\n').some((l) => l.startsWith('Telefon') && l.endsWith('+43 664 234 56 78')), 'Telefonnummer mit Bezeichnung');
});

await check('Vorbestellung: „Später“ mit Datum im Balken und auf dem Küchenbon, online bezahlt angekreuzt', async () => {
  const o = vorbestellung();
  const when = dayTime(o.pickupAt);
  const e = await printAndRead('epson', abholBon(o, t.epson.cols));
  contains(e, ['Später', when, '2× Gyoza Vegetarisch 10 Stk.', '26,40', '[X] NICHT BEZAHLT']);
  assert.ok(e.split('\n').some((l) => l.includes('Später') && l.includes(when)), 'Später und Datum stehen im selben Balken');
  assert.equal(o.pickupAt.getMinutes() % 15, 0, 'Vorbestellung auf die Viertelstunde');
  contains(await printAndRead('kueche', stationsBon(o, 'kueche', t.kueche.cols)), [`Abholung ${when}`]);

  const paid = await printAndRead('epson', abholBon({ ...o, paid: true }, t.epson.cols));
  contains(paid, ['Online bezahlt', '[X] BEZAHLT', '[ ] Nicht bezahlt']);
  assert.ok(!paid.includes('NICHT BEZAHLT'), 'Bezahlte Bestellung darf nicht NICHT BEZAHLT zeigen');
});

await check('Küche und Bar bekommen nur ihre eigenen Posten, mit Sauce und Extras', async () => {
  const o = order({
    no: 1044, name: 'Sophie Wagner', contact: 'sophie.w@example.com', note: 'Ohne Gurke',
    items: [['poke', 1, ['Sauce: Mango', '+ extra Sauce'], 1.5], ['edamame', 1], ['matcha', 1, ['kalt']]], prepMin: 30,
  });
  const k = await printAndRead('kueche', stationsBon(o, 'kueche', t.kueche.cols));
  const b = await printAndRead('bar', stationsBon(o, 'bar', t.bar.cols));
  const e = await printAndRead('epson', abholBon(o, t.epson.cols));
  contains(k, ['KÜCHE #1044', '1× Poké Bowl Lachs', 'Sauce: Mango', '+ extra Sauce', '1× Edamame', '!! Ohne Gurke']);
  contains(b, ['BAR #1044', '1× Matcha Latte', 'kalt']);
  contains(e, ['1× Poké Bowl Lachs', '16,70', 'Sauce: Mango', '+ extra Sauce', 'Total', '28,20 €']);
  assert.ok(!k.includes('Matcha'), 'Getränk ist auf dem Küchenbon gelandet');
  assert.ok(!b.includes('Poké') && !b.includes('Gurke'), 'Essen oder Notiz ist auf dem Barbon gelandet');
  assert.equal(stationsBon(anna(), 'bar', t.bar.cols), null, 'Bestellung ohne Getränke darf keinen Barbon drucken');
});

await check('Testbestellung: jeder Bon sagt oben und unten TEST · NICHT KOCHEN', async () => {
  const o = testOrder();
  for (const [id, data] of [
    ['epson', abholBon(o, t.epson.cols)],
    ['kueche', stationsBon(o, 'kueche', t.kueche.cols)],
    ['bar', stationsBon(o, 'bar', t.bar.cols)],
  ] as const) {
    const txt = await printAndRead(id, data);
    const lines = txt.split('\n').filter((l) => l.trim());
    assert.ok(lines[0].includes(TEST_LABEL), `${id}: TEST fehlt oben`);
    assert.ok(lines.at(-1)!.includes(TEST_LABEL), `${id}: TEST fehlt unten`);
  }
  const real = await printAndRead('epson', abholBon(anna(), t.epson.cols));
  assert.ok(!real.includes(TEST_LABEL), 'Echte Bestellung darf keinen TEST-Hinweis haben');
});

await check('Tablet-Check: Probebon zeigt die Papierbreite, Drucker-Antwort wird erkannt', async () => {
  const bytes = probeBon('EPSON TM-m30', 'ok', 'Android 14 · Chrome 143', new Date('2026-12-24T10:00:00+01:00'));
  // Epson, 48 Zeichen: alle drei Linien passen jeweils in eine Zeile.
  const e = await printAndRead('epson', bytes);
  for (const n of [32, 42, 48]) assert.ok(e.split('\n').includes(ruler(n)), `Epson: Linie ${n} nicht in einer Zeile`);
  contains(e, ['Probedruck · Tablet-Check', 'äöü ÄÖÜ ß €', '"Größe" - Soße 12,50 €', 'Drucker: EPSON TM-m30']);
  // Metapace, 42 Zeichen: die 48er-Linie bricht um, so sieht man die Breite am Bon.
  await print(t.kueche, bytes, quiet);
  const k = textOf(await last('kueche')).split('\n');
  assert.ok(k.includes(ruler(42)), 'Metapace: 42er-Linie sollte passen');
  assert.ok(!k.includes(ruler(48)), 'Metapace: 48er-Linie hätte umbrechen müssen');

  const s = (txt: string) => [0x5f, ...[...txt].map((c) => c.charCodeAt(0)), 0x00];
  assert.deepEqual(parseAnswer([0x12, ...s('EPSON'), ...s('TM-m30')]), { maker: 'EPSON', model: 'TM-m30', paper: 'ok' });
  assert.equal(parseAnswer([0x1e]).paper, 'fast leer');
  assert.equal(parseAnswer([0x72]).paper, 'leer');
  assert.deepEqual(parseAnswer([0x10, 0x00, 0x00, 0x00, 0x12]), { maker: '', model: '', paper: 'ok' }, 'automatischer Status davor stört nicht');
  assert.deepEqual(parseAnswer([]), { maker: '', model: '', paper: null }, 'keine Antwort');
});

await check('Umlaute, €-Zeichen und fremde Sonderzeichen', async () => {
  const o = order({
    no: 1045, name: 'Elif Yılmaz', contact: 'elif@example.com', note: 'Größe „M“ – Soße extra, 2 € Trinkgeld',
    items: [['lamien', 1]], prepMin: 20,
  });
  const txt = await printAndRead('epson', abholBon(o, t.epson.cols));
  contains(txt, ['Elif Yilmaz', '!! Größe "M" - Soße extra, 2 € Trinkgeld']);
  assert.ok(txt.split('\n').some((l) => l.startsWith('Name') && l.endsWith('Elif Yilmaz')), 'Name steht rechts wie bei GloriaFood');
});

await check('Große Bestellung: lange Posten und Notizen brechen sauber um', async () => {
  const o = order({
    no: 1046, name: 'Büro 14. Stock · Kerstin', contact: 'kerstin@example.com',
    note: 'Bitte alles getrennt verpacken, zwei Portionen ohne Koriander und eine extra scharf, Besteck für 5',
    items: [['bulgogi', 3], ['curry', 2], ['xlb', 2], ['limo', 12]], prepMin: 45,
  });
  const e = await printAndRead('epson', abholBon(o, t.epson.cols));
  await printAndRead('kueche', stationsBon(o, 'kueche', t.kueche.cols));
  await printAndRead('bar', stationsBon(o, 'bar', t.bar.cols));
  contains(e, ['12× Hausgemachte Limonade', '42,00', '138,90']);
});

await check('Küche offline: Bon wartet und kommt, sobald sie wieder da ist', async () => {
  const toggle = () => fetch(`${API}/kueche/toggle`, { method: 'POST' });
  const online = async () => ((await (await fetch(`${API}/kueche/status`)).json()) as { enabled: boolean }).enabled;
  await toggle(); // Küche aus
  try {
    assert.equal(await online(), false);
    const job = print(t.kueche, stationsBon(anna(), 'kueche', t.kueche.cols)!, { tries: 10, waitMs: 400, log: () => {} });
    await sleep(1200);
    await toggle(); // Küche wieder an
    await job;
    contains(textOf(await last('kueche')), ['KÜCHE #1041', '1× La Mien mit Rind']);
  } finally {
    if (!(await online())) await toggle();
  }
});
