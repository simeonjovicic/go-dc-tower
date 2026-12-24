/**
 * Öffnungstage und Reservierungszeiten. Tage aus HOURS in site-data.ts: Samstag und
 * gesetzliche Feiertage geschlossen. Reservierbar wie heute bei GloriaFood (Stand 24.12.2026):
 * Mo–Fr 11:00–20:30, So 11:00–16:00, im Halbstundentakt.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** Ostersonntag (Gauß, gregorianisch). */
function easter(year: number): Date {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return new Date(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

const cache = new Map<number, Map<string, string>>();

/** Gesetzliche Feiertage in Österreich, Schlüssel JJJJ-MM-TT. */
export function holidays(year: number): Map<string, string> {
  const hit = cache.get(year);
  if (hit) return hit;
  const e = easter(year);
  const fromEaster = (days: number) => new Date(year, e.getMonth(), e.getDate() + days);
  const list: [Date, string][] = [
    [new Date(year, 0, 1), 'Neujahr'],
    [new Date(year, 0, 6), 'Heilige Drei Könige'],
    [fromEaster(1), 'Ostermontag'],
    [new Date(year, 4, 1), 'Staatsfeiertag'],
    [fromEaster(39), 'Christi Himmelfahrt'],
    [fromEaster(50), 'Pfingstmontag'],
    [fromEaster(60), 'Fronleichnam'],
    [new Date(year, 7, 15), 'Mariä Himmelfahrt'],
    [new Date(year, 9, 26), 'Nationalfeiertag'],
    [new Date(year, 10, 1), 'Allerheiligen'],
    [new Date(year, 11, 8), 'Mariä Empfängnis'],
    [new Date(year, 11, 25), 'Christtag'],
    [new Date(year, 11, 26), 'Stefanitag'],
  ];
  const map = new Map(list.map(([d, name]) => [ymd(d), name]));
  cache.set(year, map);
  return map;
}

/** Warum an diesem Tag zu ist, oder null, wenn offen. */
export function closedReason(d: Date): string | null {
  const holiday = holidays(d.getFullYear()).get(ymd(d));
  if (holiday) return holiday;
  if (d.getDay() === 6) return 'Samstag';
  return null;
}

/** Halbstundentakt von `from` bis einschließlich `to`, z. B. every30('11:00', '20:30'). */
function every30(from: string, to: string): string[] {
  const min = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  const out: string[] = [];
  for (let m = min(from); m <= min(to); m += 30) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
  return out;
}
const WEEKDAY = every30('11:00', '20:30');
const SUNDAY = every30('11:00', '16:00');

/** Reservierbare Uhrzeiten; heute nur, was mindestens 30 Minuten in der Zukunft liegt. */
export function slotsFor(d: Date, now: Date): string[] {
  if (closedReason(d)) return [];
  const all = d.getDay() === 0 ? SUNDAY : WEEKDAY;
  if (ymd(d) !== ymd(now)) return all;
  const soon = now.getHours() * 60 + now.getMinutes() + 30;
  return all.filter((t) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m >= soon;
  });
}

export type Day = { key: string; date: Date; label: string; closed: string | null };

const WD = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

/** Die nächsten `count` Tage ab heute, geschlossene mit Grund. */
export function nextDays(now: Date, count: number): Day[] {
  return Array.from({ length: count }, (_, i) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const short = `${WD[date.getDay()]} ${date.getDate()}.${date.getMonth() + 1}.`;
    const label = i === 0 ? 'Heute' : i === 1 ? 'Morgen' : short;
    return { key: ymd(date), date, label, closed: closedReason(date) };
  });
}

/** „So 27.12.“ für Bestätigung und Tablet. */
export const dayText = (d: Date) => `${WD[d.getDay()]} ${d.getDate()}.${d.getMonth() + 1}.`;
