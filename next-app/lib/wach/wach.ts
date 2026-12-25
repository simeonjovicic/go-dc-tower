/**
 * Wach-Test für den Tablet-Check: Bleibt eine offene Seite am Tablet den ganzen Tag wach?
 *
 * Reine Rechenlogik ohne Browser, damit sie sich ohne Tablet testen lässt (wach.test.ts).
 * Die Seite meldet, was passiert: jede Sekunde einen Takt, ob sie vorne ist, ob sie neu geladen
 * wurde, Internet, Strom, Ton und Bildschirm-Sperre. Daraus entstehen Zahlen und ein Ergebnis.
 *
 * Fehlen zwischen zwei Takten mehr als ein paar Sekunden, lief die Seite nicht. Ist sie dabei vorne,
 * ist das ein Aussetzer. Im Hintergrund bremst Chrome Seiten auf etwa einen Takt pro Minute, das ist
 * normal. Fehlt länger etwas, hat Android die Seite eingefroren.
 */

export const TICK_MS = 1000;
/** Längere Lücke zwischen zwei Takten heißt: Die Seite lief nicht. */
export const GAP_MS = 5000;
/** Länger als das ist nicht mehr gebremst, sondern eingefroren. */
export const FROZEN_MS = 90_000;
/** So lange soll der Test laufen, bevor er ein Ergebnis zeigt. */
export const MIN_RUN_MS = 10 * 60_000;
/** Liegt die letzte Messung länger zurück, war die Seite einfach zu: Test beenden statt Rauswurf zählen. */
export const STALE_MS = 12 * 60 * 60_000;
const LOG_MAX = 16;

export type WachLog = { at: number; text: string };

export type Wach = {
  v: 1;
  running: boolean;
  startedAt: number;
  endedAt: number | null;
  lastBeat: number;
  lastVisible: boolean;
  /** Aussetzer, obwohl die Seite vorne war */
  stalls: number;
  maxStall: number;
  hiddenCount: number;
  hiddenMs: number;
  hiddenSince: number | null;
  /** Längste Pause in der laufenden Zeit im Hintergrund */
  hiddenPause: number;
  /** Längste Pause im Hintergrund über den ganzen Test */
  maxPause: number;
  reloads: number;
  discards: number;
  maxDead: number;
  offlineCount: number;
  offlineMs: number;
  offlineSince: number | null;
  soundOk: boolean;
  soundBlocked: number;
  lockFails: number;
  lockLost: number;
  unplugged: number;
  power: { charging: boolean; level: number; startLevel: number } | null;
  log: WachLog[];
};

export type WachVerdict = { status: 'idle' | 'busy' | 'ok' | 'warn' | 'fail'; text: string; detail?: string };

/** Dauer zum Vorlesen: „4 s“, „14 min“, „1 h 05 min“. */
export function fmt(ms: number): string {
  const s = Math.round(Math.max(0, ms) / 1000);
  if (s < 60) return `${s} s`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`;
}

const times = (n: number) => `${n}-mal`;
const pct = (level: number) => `${Math.round(level * 100)} %`;

function note(w: Wach, at: number, text: string): Wach {
  return { ...w, log: [...w.log, { at, text }].slice(-LOG_MAX) };
}

export function startWach(now: number, visible: boolean): Wach {
  return note(
    {
      v: 1, running: true, startedAt: now, endedAt: null, lastBeat: now, lastVisible: visible,
      stalls: 0, maxStall: 0,
      hiddenCount: visible ? 0 : 1, hiddenMs: 0, hiddenSince: visible ? null : now, hiddenPause: 0, maxPause: 0,
      reloads: 0, discards: 0, maxDead: 0,
      offlineCount: 0, offlineMs: 0, offlineSince: null,
      soundOk: true, soundBlocked: 0, lockFails: 0, lockLost: 0, unplugged: 0, power: null,
      log: [],
    },
    now,
    'Test gestartet',
  );
}

/** Takt der Seite, etwa jede Sekunde, solange sie läuft. */
export function beat(w: Wach, now: number, visible: boolean): Wach {
  if (!w.running || now <= w.lastBeat) return w;
  const gap = now - w.lastBeat;
  const next: Wach = { ...w, lastBeat: now, lastVisible: visible };
  if (gap <= GAP_MS) return next;
  if (w.lastVisible && visible && w.hiddenSince === null) {
    return note({ ...next, stalls: w.stalls + 1, maxStall: Math.max(w.maxStall, gap) }, now, `stand ${fmt(gap)} still, obwohl vorne`);
  }
  return { ...next, hiddenPause: Math.max(w.hiddenPause, gap), maxPause: Math.max(w.maxPause, gap) };
}

/** Seite verschwindet (Bildschirm aus, andere App, anderer Tab) oder ist wieder vorne. */
export function visibility(w: Wach, now: number, visible: boolean): Wach {
  if (!w.running) return w;
  if (!visible && w.hiddenSince === null) {
    const b = beat(w, now, true);
    return { ...b, lastVisible: false, hiddenSince: now, hiddenCount: b.hiddenCount + 1, hiddenPause: 0 };
  }
  if (visible && w.hiddenSince !== null) {
    const away = Math.max(0, now - w.hiddenSince);
    const pause = Math.max(w.hiddenPause, now - w.lastBeat);
    return note(
      {
        ...w,
        lastBeat: Math.max(w.lastBeat, now), lastVisible: true,
        hiddenSince: null, hiddenMs: w.hiddenMs + away, hiddenPause: 0,
        maxPause: pause > GAP_MS ? Math.max(w.maxPause, pause) : w.maxPause,
      },
      now,
      `war ${fmt(away)} nicht vorne` + (pause > FROZEN_MS ? `, davon ${fmt(pause)} eingefroren` : ''),
    );
  }
  return w;
}

export function stopWach(w: Wach, now: number, text = 'Test beendet'): Wach {
  if (!w.running) return w;
  const end = Math.max(now, w.startedAt);
  return note(
    {
      ...w, running: false, endedAt: end,
      hiddenSince: null, hiddenMs: w.hiddenMs + (w.hiddenSince !== null ? Math.max(0, end - w.hiddenSince) : 0),
      offlineSince: null, offlineMs: w.offlineMs + (w.offlineSince !== null ? Math.max(0, end - w.offlineSince) : 0),
    },
    end,
    text,
  );
}

/**
 * Die Seite wurde geladen und findet einen laufenden Test: Sie wurde neu geladen,
 * von Hand oder weil Chrome sie verworfen hat (`document.wasDiscarded`).
 */
export function resumeWach(w: Wach, now: number, discarded: boolean, visible: boolean): Wach {
  if (!w.running) return w;
  const dead = Math.max(0, now - w.lastBeat);
  if (dead > STALE_MS) return stopWach(w, w.lastBeat, 'Test beendet, die Seite war zu');
  let next: Wach = {
    ...w,
    reloads: w.reloads + 1, discards: w.discards + (discarded ? 1 : 0), maxDead: Math.max(w.maxDead, dead),
    lastBeat: now, lastVisible: visible,
  };
  if (w.hiddenSince !== null && visible) next = { ...next, hiddenSince: null, hiddenMs: w.hiddenMs + Math.max(0, now - w.hiddenSince), hiddenPause: 0 };
  if (w.hiddenSince === null && !visible) next = { ...next, hiddenSince: now, hiddenCount: w.hiddenCount + 1, hiddenPause: 0 };
  return note(next, now, `${discarded ? 'von Chrome verworfen und neu geladen' : 'neu geladen'}, ${fmt(dead)} lief nichts`);
}

export function network(w: Wach, now: number, online: boolean): Wach {
  if (!w.running) return w;
  if (!online && w.offlineSince === null) return note({ ...w, offlineSince: now, offlineCount: w.offlineCount + 1 }, now, 'Internet weg');
  if (online && w.offlineSince !== null) {
    const d = Math.max(0, now - w.offlineSince);
    return note({ ...w, offlineSince: null, offlineMs: w.offlineMs + d }, now, `Internet wieder da nach ${fmt(d)}`);
  }
  return w;
}

/** Ist der Ton bereit? Nach dem Neuladen lässt Chrome ihn oft erst nach einem Tipp zu. */
export function sound(w: Wach, now: number, ok: boolean): Wach {
  if (!w.running || ok === w.soundOk) return w;
  return ok
    ? note({ ...w, soundOk: true }, now, 'Ton wieder frei')
    : note({ ...w, soundOk: false, soundBlocked: w.soundBlocked + 1 }, now, 'Ton blockiert, braucht einen Tipp');
}

/** Bildschirm-Sperre (Wake Lock): abgelehnt, oder vom System aufgehoben, obwohl die Seite vorne war. */
export function lockEvent(w: Wach, now: number, kind: 'fail' | 'lost'): Wach {
  if (!w.running) return w;
  if (kind === 'fail') {
    const next = { ...w, lockFails: w.lockFails + 1 };
    return w.lockFails === 0 ? note(next, now, 'Bildschirm-Sperre abgelehnt') : next;
  }
  const next = { ...w, lockLost: w.lockLost + 1 };
  return w.lockLost === 0 ? note(next, now, 'Bildschirm-Sperre vom System aufgehoben') : next;
}

export function power(w: Wach, now: number, charging: boolean, level: number): Wach {
  if (!w.running) return w;
  const prev = w.power;
  const next: Wach = { ...w, power: { charging, level, startLevel: prev?.startLevel ?? level } };
  if (prev?.charging && !charging) return note({ ...next, unplugged: w.unplugged + 1 }, now, `Ladegerät abgesteckt, Akku ${pct(level)}`);
  if (prev && !prev.charging && charging) return note(next, now, 'Ladegerät angesteckt');
  return next;
}

/** Die Zahlen für die Anzeige und das Ergebnis. */
export function wachRows(w: Wach): [string, string][] {
  const now = w.endedAt ?? w.lastBeat;
  const hidden = w.hiddenMs + (w.hiddenSince !== null ? Math.max(0, now - w.hiddenSince) : 0);
  const offline = w.offlineMs + (w.offlineSince !== null ? Math.max(0, now - w.offlineSince) : 0);
  const byHand = w.reloads - w.discards;
  const p = w.power;
  const lock = [w.lockFails && `${times(w.lockFails)} abgelehnt`, w.lockLost && `${times(w.lockLost)} aufgehoben`].filter(Boolean).join(', ');
  return [
    ['Läuft', `${fmt(now - w.startedAt)}${w.running ? '' : ', beendet'}`],
    ['Aussetzer, obwohl vorne', w.stalls ? `${times(w.stalls)}, bis zu ${fmt(w.maxStall)}` : 'keine'],
    ['Nicht vorne', w.hiddenCount ? `${times(w.hiddenCount)}, zusammen ${fmt(hidden)}` : 'noch nie'],
    ['Längste Pause im Hintergrund',
      w.maxPause > GAP_MS ? `${fmt(w.maxPause)}, ${w.maxPause > FROZEN_MS ? 'eingefroren' : 'nur gebremst'}` : w.hiddenCount ? 'keine' : '–'],
    ['Von Chrome verworfen', (w.discards ? times(w.discards) : 'nie') + (byHand > 0 ? `, ${times(byHand)} neu geladen` : '')],
    ['Internet weg', w.offlineCount ? `${times(w.offlineCount)}, zusammen ${fmt(offline)}` : 'nie'],
    ['Strom',
      !p ? 'unbekannt'
        : p.charging ? `am Ladegerät, Akku ${pct(p.level)}` + (w.unplugged ? `, ${times(w.unplugged)} abgesteckt` : '')
          : `nicht am Strom, Akku ${pct(p.startLevel) === pct(p.level) ? pct(p.level) : `${pct(p.startLevel)} → ${pct(p.level)}`}`],
    ['Ton bereit', w.soundOk ? (w.soundBlocked ? `ja, war ${times(w.soundBlocked)} blockiert` : 'ja') : 'blockiert, braucht einen Tipp'],
    ['Bildschirm bleibt an', lock ? `nicht immer (${lock})` : 'ja'],
  ];
}

export function wachVerdict(w: Wach | null): WachVerdict {
  if (!w) return { status: 'idle', text: '' };
  const ran = (w.endedAt ?? w.lastBeat) - w.startedAt;
  const short = ran < MIN_RUN_MS ? 'Der Test war kurz. Am besten den ganzen Termin laufen lassen.' : '';

  const fails: string[] = [];
  if (w.discards) fails.push(`Chrome hat die Seite ${times(w.discards)} verworfen.`);
  if (w.stalls) fails.push(`Die Seite stand ${times(w.stalls)} still, obwohl sie vorne war.`);

  const hints: string[] = [];
  const frozen = w.maxPause > FROZEN_MS;
  if (frozen) hints.push('Im Hintergrund friert Android die Seite ein. Die Bestellseite muss deshalb vorne bleiben.');
  if (w.offlineCount) hints.push(`Das Internet war ${times(w.offlineCount)} weg. WLAN prüfen.`);
  if (w.power && !w.power.charging) hints.push('Das Tablet hängt nicht am Strom.');
  else if (w.unplugged) hints.push('Das Ladegerät war zwischendurch ab.');
  if (w.soundBlocked) hints.push('Nach dem Neuladen brauchte der Ton einen Tipp.');
  if (w.lockFails || w.lockLost) hints.push('Der Bildschirm blieb nicht immer an.');

  if (fails.length) {
    return {
      status: 'fail',
      text: fails.join(' '),
      detail: [...hints, 'Akku-Optimierung für Chrome ausschalten und nochmal testen. Hält es dann nicht, braucht es eine App (Plan B).'].join(' '),
    };
  }
  if (w.running && ran < MIN_RUN_MS) {
    return { status: 'busy', text: `Läuft seit ${fmt(ran)}. Am besten bis zum Ende des Termins offen lassen.`, detail: hints.join(' ') || undefined };
  }
  if (hints.length) {
    return { status: 'warn', text: frozen ? 'Hält, solange die Seite vorne ist.' : 'Hält, mit Hinweisen.', detail: [...hints, short].filter(Boolean).join(' ') };
  }
  return {
    status: 'ok',
    text: `Hält. Die Seite lief ${fmt(ran)} ohne Aussetzer${w.hiddenCount ? ', auch im Hintergrund' : ''}.`,
    detail: [short, w.hiddenCount ? '' : 'Zwischendurch einmal den Bildschirm ausschalten oder eine andere App öffnen, dann sehen wir auch das.']
      .filter(Boolean).join(' ') || undefined,
  };
}

/** Zeilen für „Ergebnis an Hango schicken“. `clock` macht aus einem Zeitpunkt „14:02“. */
export function wachLines(w: Wach | null, clock: (ms: number) => string): string[] {
  if (!w) return ['Wach-Test: nicht gestartet'];
  return [
    `Wach-Test: ${wachVerdict(w).text}`,
    ...wachRows(w).map(([k, v]) => `  ${k}: ${v}`),
    ...(w.log.length ? [`  Verlauf: ${w.log.map((e) => `${clock(e.at)} ${e.text}`).join(' · ')}`] : []),
  ];
}
