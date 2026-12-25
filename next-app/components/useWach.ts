'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { beat, lockEvent, network, power, resumeWach, sound, startWach, stopWach, TICK_MS, visibility, type Wach } from '@/lib/wach/wach';

/**
 * Browser-Teil des Wach-Tests (Tablet-Check, Punkt 5). Zählt jede Sekunde mit, hört auf
 * Sichtbarkeit, Internet, Akku, Ton und Bildschirm-Sperre und merkt sich alles in diesem Browser,
 * damit ein Neuladen die Messung nicht löscht. Ausgewertet wird in lib/wach/wach.ts.
 *
 * Fürs Internet ruft die Seite alle 30 Sekunden kurz ihr eigenes Favicon ab (nur Kopfzeilen).
 * Daten schickt sie dabei keine.
 */

const KEY = 'tablet-check-wach-v1';
const NET_EVERY_MS = 30_000;
const NET_TIMEOUT_MS = 8_000;
/** Ein frisches AudioContext braucht einen Moment, bis es läuft. Vorher nicht als „blockiert“ zählen. */
const SOUND_GRACE_MS = 2_000;

type BatteryLike = EventTarget & { charging: boolean; level: number };

const visibleNow = () => document.visibilityState === 'visible';

function load(): Wach | null {
  try {
    const raw = localStorage.getItem(KEY);
    const w = raw ? (JSON.parse(raw) as Wach) : null;
    return w?.v === 1 ? w : null;
  } catch {
    return null;
  }
}

function save(w: Wach | null) {
  try {
    if (w) localStorage.setItem(KEY, JSON.stringify(w));
    else localStorage.removeItem(KEY);
  } catch {
    /* privates Fenster o. ä.: dann eben ohne Gedächtnis */
  }
}

function newAudio(): AudioContext | null {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  try {
    return Ctx ? new Ctx() : null;
  } catch {
    return null;
  }
}

export function useWach() {
  const [state, setState] = useState<Wach | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const audioAt = useRef(0);
  const lock = useRef<WakeLockSentinel | null>(null);
  const running = !!state?.running;

  const update = useCallback((f: (w: Wach) => Wach) => setState((w) => (w ? f(w) : w)), []);

  const openAudio = useCallback(() => {
    if (!audio.current) {
      audio.current = newAudio();
      audioAt.current = Date.now();
    }
    audio.current?.resume().catch(() => {});
  }, []);

  const closeAudio = useCallback(() => {
    audio.current?.close().catch(() => {});
    audio.current = null;
  }, []);

  // Läuft schon ein Test? Dann wurde die Seite neu geladen.
  useEffect(() => {
    const saved = load();
    if (saved) setState(resumeWach(saved, Date.now(), !!(document as Document & { wasDiscarded?: boolean }).wasDiscarded, visibleNow()));
  }, []);

  useEffect(() => {
    if (state) save(state);
  }, [state]);

  useEffect(() => {
    if (!running) return;
    let alive = true;
    let battery: BatteryLike | null = null;

    const tick = () => {
      const t = Date.now();
      const v = visibleNow();
      const ctx = audio.current;
      const heard = v && ctx && t - audioAt.current > SOUND_GRACE_MS ? ctx.state === 'running' : null;
      update((w) => {
        const b = beat(w, t, v);
        return heard === null ? b : sound(b, t, heard);
      });
    };

    const holdLock = async () => {
      if (!visibleNow() || (lock.current && !lock.current.released)) return;
      if (!('wakeLock' in navigator)) {
        update((w) => lockEvent(w, Date.now(), 'fail'));
        return;
      }
      try {
        const s = await navigator.wakeLock.request('screen');
        if (!alive) {
          s.release().catch(() => {});
          return;
        }
        lock.current = s;
        // Beim Wechsel in den Hintergrund gibt Chrome die Sperre immer frei, das zählt nicht.
        s.addEventListener('release', () => {
          if (lock.current === s && visibleNow()) update((w) => lockEvent(w, Date.now(), 'lost'));
        });
      } catch {
        update((w) => lockEvent(w, Date.now(), 'fail'));
      }
    };

    const checkNet = async () => {
      const started = Date.now();
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), NET_TIMEOUT_MS);
      let ok = true;
      try {
        await fetch(`/favicon.png?wach=${started}`, { method: 'HEAD', cache: 'no-store', signal: ctrl.signal });
      } catch {
        ok = false;
      } finally {
        clearTimeout(timer);
      }
      const ended = Date.now();
      // War die Seite währenddessen eingefroren, sagt das Ergebnis nichts über das Internet.
      if (!alive || ended - started > NET_TIMEOUT_MS + 5_000) return;
      update((w) => network(w, ended, ok));
    };

    const onBattery = () => {
      const b = battery;
      if (b) update((w) => power(w, Date.now(), b.charging, b.level));
    };

    const onVisibility = () => {
      const t = Date.now();
      const v = visibleNow();
      update((w) => visibility(w, t, v));
      if (v) {
        audio.current?.resume().catch(() => {});
        holdLock();
        checkNet();
      }
    };
    const onOffline = () => update((w) => network(w, Date.now(), false));
    const onOnline = () => {
      checkNet();
    };

    // Nach dem Neuladen ohne Tipp: zeigt, ob Chrome den Ton von selbst zulässt.
    openAudio();
    const tickId = window.setInterval(tick, TICK_MS);
    const netId = window.setInterval(checkNet, NET_EVERY_MS);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onOnline);
    (navigator as Navigator & { getBattery?: () => Promise<BatteryLike> }).getBattery?.()
      .then((b) => {
        if (!alive) return;
        battery = b;
        onBattery();
        b.addEventListener('chargingchange', onBattery);
        b.addEventListener('levelchange', onBattery);
      })
      .catch(() => {});
    holdLock();
    checkNet();
    tick();

    return () => {
      alive = false;
      clearInterval(tickId);
      clearInterval(netId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('online', onOnline);
      battery?.removeEventListener('chargingchange', onBattery);
      battery?.removeEventListener('levelchange', onBattery);
      const s = lock.current;
      lock.current = null;
      s?.release().catch(() => {});
    };
  }, [running, update, openAudio]);

  /** Start per Tipp: Der Tipp gibt auch den Ton frei. */
  const start = useCallback(() => {
    save(null);
    openAudio();
    setState(startWach(Date.now(), visibleNow()));
  }, [openAudio]);

  const stop = useCallback(() => {
    update((w) => stopWach(w, Date.now()));
    closeAudio();
  }, [update, closeAudio]);

  const reset = useCallback(() => {
    save(null);
    setState(null);
    closeAudio();
  }, [closeAudio]);

  /** Wie später der Startknopf an der Bestellseite: ein Tipp, dann darf es wieder piepen. */
  const unlockSound = useCallback(() => {
    openAudio();
    const ctx = audio.current;
    if (!ctx) return;
    ctx.resume()
      .then(() => update((w) => sound(w, Date.now(), ctx.state === 'running')))
      .catch(() => {});
  }, [openAudio, update]);

  return { state, start, stop, reset, unlockSound };
}
