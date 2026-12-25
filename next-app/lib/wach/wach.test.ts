// Tests für die Auswertung des Wach-Tests. Start: cd next-app && npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  beat, FROZEN_MS, fmt, network, power, resumeWach, sound, STALE_MS, startWach, stopWach, visibility, wachLines, wachRows, wachVerdict,
  type Wach,
} from './wach.ts';

const MIN = 60_000;

/** Takte von `from` (exklusiv) bis `to`, alle `step` Millisekunden. */
function run(w: Wach, from: number, to: number, visible: boolean, step = 1000): Wach {
  for (let t = from + step; t <= to; t += step) w = beat(w, t, visible);
  return w;
}
const row = (w: Wach, label: string) => wachRows(w).find(([k]) => k === label)?.[1] ?? '';

test('Seite die ganze Zeit vorne, am Strom: hält', () => {
  let w = power(startWach(0, true), 0, true, 0.8);
  w = run(w, 0, 15 * MIN, true);
  assert.equal(w.stalls, 0);
  assert.equal(wachVerdict(w).status, 'ok');
  assert.equal(row(w, 'Strom'), 'am Ladegerät, Akku 80 %');
});

test('in den ersten 10 Minuten noch kein Ergebnis', () => {
  const w = run(startWach(0, true), 0, 3 * MIN, true);
  assert.equal(wachVerdict(w).status, 'busy');
});

test('Aussetzer, obwohl die Seite vorne ist: Problem', () => {
  let w = run(startWach(0, true), 0, 5 * MIN, true);
  w = beat(w, 5 * MIN + 20_000, true);
  w = run(w, 5 * MIN + 20_000, 15 * MIN, true);
  assert.equal(w.stalls, 1);
  assert.equal(w.maxStall, 20_000);
  assert.equal(wachVerdict(w).status, 'fail');
});

test('im Hintergrund eingefroren: Warnung, Seite muss vorne bleiben', () => {
  let w = power(startWach(0, true), 0, true, 0.8);
  w = run(w, 0, 5 * MIN, true);
  w = visibility(w, 5 * MIN, false);
  w = visibility(w, 20 * MIN, true); // 15 Minuten kein einziger Takt
  w = run(w, 20 * MIN, 25 * MIN, true);
  assert.equal(w.hiddenCount, 1);
  assert.equal(w.hiddenMs, 15 * MIN);
  assert.equal(w.maxPause, 15 * MIN);
  assert.equal(w.stalls, 0);
  const v = wachVerdict(w);
  assert.equal(v.status, 'warn');
  assert.match(v.detail ?? '', /friert Android/);
  assert.match(w.log.at(-1)?.text ?? '', /15 min nicht vorne, davon 15 min eingefroren/);
});

test('im Hintergrund nur gebremst (ein Takt pro Minute): hält', () => {
  let w = power(startWach(0, true), 0, true, 0.8);
  w = run(w, 0, 5 * MIN, true);
  w = visibility(w, 5 * MIN, false);
  w = run(w, 5 * MIN, 15 * MIN, false, MIN);
  w = visibility(w, 15 * MIN + 500, true);
  w = run(w, 15 * MIN + 500, 20 * MIN, true);
  assert.ok(w.maxPause <= FROZEN_MS);
  assert.equal(wachVerdict(w).status, 'ok');
  assert.equal(row(w, 'Längste Pause im Hintergrund'), '1 min, nur gebremst');
});

test('Takt nach dem Zurückkommen vor dem Sichtbar-Ereignis: Pause zählt trotzdem als eingefroren', () => {
  let w = run(startWach(0, true), 0, MIN, true);
  w = visibility(w, MIN, false);
  w = beat(w, 11 * MIN, true); // Timer feuert zuerst
  w = visibility(w, 11 * MIN + 10, true);
  assert.equal(w.stalls, 0);
  assert.equal(w.maxPause, 10 * MIN);
  assert.match(w.log.at(-1)?.text ?? '', /eingefroren/);
});

test('von Chrome verworfen: Problem, danach braucht der Ton einen Tipp', () => {
  let w = run(startWach(0, true), 0, 5 * MIN, true);
  w = visibility(w, 5 * MIN, false);
  w = resumeWach(w, 12 * MIN, true, true);
  w = sound(w, 12 * MIN, false);
  assert.equal(w.discards, 1);
  assert.equal(w.reloads, 1);
  assert.equal(w.hiddenMs, 7 * MIN);
  assert.equal(w.hiddenSince, null);
  assert.equal(w.soundOk, false);
  assert.equal(wachVerdict(w).status, 'fail');
  assert.equal(row(w, 'Ton bereit'), 'blockiert, braucht einen Tipp');
  w = sound(w, 12 * MIN + 5000, true);
  assert.equal(row(w, 'Ton bereit'), 'ja, war 1-mal blockiert');
});

test('von Hand neu geladen: kein Rauswurf', () => {
  let w = run(startWach(0, true), 0, 2 * MIN, true);
  w = resumeWach(w, 2 * MIN + 1500, false, true);
  assert.equal(w.discards, 0);
  assert.equal(row(w, 'Von Chrome verworfen'), 'nie, 1-mal neu geladen');
});

test('alte Messung nach Tagen wird beendet, nicht als Rauswurf gezählt', () => {
  let w = run(startWach(0, true), 0, 30 * MIN, true);
  w = resumeWach(w, 30 * MIN + STALE_MS + 1, true, true);
  assert.equal(w.running, false);
  assert.equal(w.discards, 0);
  assert.equal(w.endedAt, 30 * MIN);
});

test('Internet weg und wieder da, doppelte Meldung zählt einmal', () => {
  let w = startWach(0, true);
  w = network(w, MIN, false);
  w = network(w, MIN + 30_000, false);
  w = network(w, 3 * MIN, true);
  assert.equal(w.offlineCount, 1);
  assert.equal(w.offlineMs, 2 * MIN);
  assert.equal(row(w, 'Internet weg'), '1-mal, zusammen 2 min');
});

test('Akku statt Strom und abgestecktes Ladegerät', () => {
  let w = power(startWach(0, true), 0, true, 0.9);
  w = power(w, MIN, false, 0.88);
  w = run(w, 0, 15 * MIN, true);
  w = power(w, 15 * MIN, false, 0.8);
  assert.equal(w.unplugged, 1);
  assert.equal(row(w, 'Strom'), 'nicht am Strom, Akku 90 % → 80 %');
  assert.equal(wachVerdict(w).status, 'warn');
});

test('Beenden schließt offene Zeiten ab und schreibt das Ergebnis', () => {
  let w = run(startWach(0, true), 0, 11 * MIN, true);
  w = visibility(w, 11 * MIN, false);
  w = network(w, 11 * MIN, false);
  w = stopWach(w, 13 * MIN);
  assert.equal(w.running, false);
  assert.equal(w.hiddenMs, 2 * MIN);
  assert.equal(w.offlineMs, 2 * MIN);
  const lines = wachLines(w, (ms) => `${Math.floor(ms / MIN)}'`);
  assert.match(lines[0] ?? '', /^Wach-Test: /);
  assert.ok(lines.some((l) => l === '  Läuft: 13 min, beendet'));
  assert.ok(lines.at(-1)?.startsWith("  Verlauf: 0' Test gestartet"));
  assert.deepEqual(wachLines(null, String), ['Wach-Test: nicht gestartet']);
});

test('Dauer lesbar', () => {
  assert.equal(fmt(4_000), '4 s');
  assert.equal(fmt(59_600), '1 min');
  assert.equal(fmt(14 * MIN), '14 min');
  assert.equal(fmt(65 * MIN), '1 h 05 min');
});
