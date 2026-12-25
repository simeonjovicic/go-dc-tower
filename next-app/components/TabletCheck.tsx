'use client';

import { useEffect, useRef, useState } from 'react';
import { parseAnswer, PRINTER_QUERY, probeBon } from '@/lib/bon/probe';
import { deviceVerdict, readDevice, withHints, type Device } from '@/lib/tablet/device';
import { wachLines, wachRows, wachVerdict } from '@/lib/wach/wach';
import { BRAND } from '@/components/site-data';
import { useWach } from '@/components/useWach';

/**
 * Tablet-Check: Lisa öffnet die Seite am Tablet im Lokal und weiß in ein paar Minuten,
 * ob unser Bestellsystem dort direkt drucken kann. Prüft Gerät und Browser (lib/tablet),
 * den Ton, auch bei dunklem Bildschirm, „Bildschirm bleibt an“ und druckt per Bluetooth (Web Serial)
 * einen Probebon mit demselben Bon-Code wie das Bon-Labor. Fragt dabei Modell und Papierstatus beim Drucker ab.
 * Der Wach-Test (useWach) misst, ob die Seite den ganzen Termin über wach bleibt.
 * Nichts wird gesendet: Lisa schickt uns das Ergebnis selbst. Die Ergebnisse bleiben in diesem
 * Browser, damit ein Neuladen sie nicht löscht, bis jemand „Alles zurücksetzen“ drückt.
 */

type Status = 'idle' | 'busy' | 'ok' | 'warn' | 'fail';
type Result = { status: Status; text: string; detail?: string };
const IDLE: Result = { status: 'idle', text: '' };

// Web Serial ist (noch) nicht in den TypeScript-Typen: nur das, was wir brauchen.
type SerialPortLike = {
  open(o: { baudRate: number }): Promise<void>;
  close(): Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
  writable: WritableStream<Uint8Array> | null;
  getInfo(): { usbVendorId?: number; usbProductId?: number; bluetoothServiceClassId?: number | string };
};
type SerialLike = { requestPort(o?: object): Promise<SerialPortLike> };
type UAData = { platform?: string; getHighEntropyValues(h: string[]): Promise<{ model?: string; platformVersion?: string }> };

/** So lange wartet „Ton in 30 Sekunden“: Zeit genug, um den Bildschirm auszuschalten. */
const DARK_MS = 30_000;

function newAudio(): AudioContext {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  return new Ctx();
}

/** Lauter Dreifach-Piepser wie später bei einer neuen Bestellung. */
function alarm(ctx: AudioContext = newAudio()) {
  for (let n = 0; n < 3; n++) {
    [0, 0.22].forEach((t) => {
      const at = ctx.currentTime + n * 0.8 + t;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(at);
      osc.stop(at + 0.18);
    });
  }
  setTimeout(() => ctx.close(), 3000);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Schickt eine Frage an den Drucker und sammelt, was in `ms` zurückkommt. */
async function ask(port: SerialPortLike, writer: WritableStreamDefaultWriter<Uint8Array>, query: number[], ms: number): Promise<number[]> {
  const reader = port.readable?.getReader();
  if (!reader) return [];
  const got: number[] = [];
  const pump = (async () => {
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) got.push(...value);
      }
    } catch {
      /* Lesen abgebrochen */
    }
  })();
  await writer.write(Uint8Array.from(query));
  await sleep(ms);
  await reader.cancel().catch(() => {});
  await pump;
  reader.releaseLock();
  return got;
}

const errName = (e: unknown) => (e instanceof Error ? `${e.name}: ${e.message}` : String(e));

/** Ergebnisse der Punkte 1 bis 4, damit ein Neuladen (oder Chrome, das die Seite verwirft) sie nicht löscht. */
const SAVE_KEY = 'tablet-check-v1';
type Saved = { firstSeen: number; sound: Result; dark?: Result; awake: Result; printer: Result; printerInfo: string; printed: 'ja' | 'nein' | null };

function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

/** Halb fertige Schritte stehen nach dem Neuladen wieder auf Anfang. */
const settle = (r: Result | undefined): Result => (!r || r.status === 'busy' ? IDLE : r);
const stampOf = (ms: number) => new Date(ms).toLocaleString('de-AT', { dateStyle: 'short', timeStyle: 'short' });
const clock = (ms: number) => new Date(ms).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' });

export function TabletCheck() {
  const [device, setDevice] = useState<Device | null>(null);
  const [sound, setSound] = useState<Result>(IDLE);
  // „Ton in 30 Sekunden“: hört man Bestellungen auch bei dunklem Bildschirm?
  const [dark, setDark] = useState<Result>(IDLE);
  const [darkAsk, setDarkAsk] = useState(false);
  const darkTimer = useRef<number | undefined>(undefined);
  const darkCtx = useRef<AudioContext | null>(null);
  const [awake, setAwake] = useState<Result>(IDLE);
  const [printer, setPrinter] = useState<Result>(IDLE);
  const [printed, setPrinted] = useState<'ja' | 'nein' | null>(null);
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle');
  // Erst im Browser setzen: Zeit und Teilen-Knopf gibt es beim Vorrendern nicht.
  const [stamp, setStamp] = useState('');
  const [canShare, setCanShare] = useState(false);
  const lockRef = useRef<WakeLockSentinel | null>(null);
  const printerInfo = useRef('');
  const firstSeen = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const wach = useWach();

  useEffect(() => {
    setDevice(readDevice({
      ua: navigator.userAgent,
      touchPoints: navigator.maxTouchPoints,
      serial: 'serial' in navigator,
      secure: window.isSecureContext,
      screen: `${screen.width}×${screen.height}`,
    }));
    const saved = loadSaved();
    firstSeen.current = saved?.firstSeen ?? Date.now();
    setStamp(stampOf(firstSeen.current));
    if (saved) {
      const restored = settle(saved.printer);
      setSound(settle(saved.sound));
      setDark(settle(saved.dark));
      setAwake(settle(saved.awake));
      setPrinter(restored);
      printerInfo.current = restored.status === 'idle' ? '' : saved.printerInfo ?? '';
      setPrinted(saved.printed ?? null);
    }
    setLoaded(true);
    setCanShare('share' in navigator);
    const uad = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
    uad?.getHighEntropyValues(['model', 'platformVersion'])
      .then((v) => setDevice((cur) => (cur ? withHints(cur, { ...v, platform: uad.platform }) : cur)))
      .catch(() => {});
    return () => {
      lockRef.current?.release().catch(() => {});
      window.clearTimeout(darkTimer.current);
      darkCtx.current?.close().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const data: Saved = { firstSeen: firstSeen.current, sound, dark, awake, printer, printerInfo: printerInfo.current, printed };
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    } catch {
      /* privates Fenster o. ä.: dann eben ohne Gedächtnis */
    }
  }, [loaded, sound, dark, awake, printer, printed]);

  function cancelDark() {
    window.clearTimeout(darkTimer.current);
    darkCtx.current?.close().catch(() => {});
    darkCtx.current = null;
  }

  function resetAll() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      /* egal */
    }
    firstSeen.current = Date.now();
    setStamp(stampOf(firstSeen.current));
    setSound(IDLE);
    cancelDark();
    setDark(IDLE);
    setDarkAsk(false);
    setAwake(IDLE);
    setPrinter(IDLE);
    setPrinted(null);
    printerInfo.current = '';
    setCopied('idle');
    lockRef.current?.release().catch(() => {});
    lockRef.current = null;
    wach.reset();
  }

  const deviceLine = device ? [device.os, device.browser, device.model && `Modell ${device.model}`, device.screen].filter(Boolean).join(' · ') : '';
  const verdict = device ? deviceVerdict(device) : IDLE;

  function playSound() {
    try {
      alarm();
      setSound({ status: 'busy', text: 'Hast du den Ton gut gehört?' });
    } catch (e) {
      setSound({ status: 'fail', text: 'Ton lässt sich nicht abspielen.', detail: errName(e) });
    }
  }

  function playLater() {
    cancelDark();
    let ctx: AudioContext;
    try {
      // Jetzt beim Antippen anlegen: Ohne Tipp lässt Chrome später keinen Ton zu.
      ctx = newAudio();
      ctx.resume().catch(() => {});
    } catch (e) {
      setDark({ status: 'fail', text: 'Ton lässt sich nicht abspielen.', detail: errName(e) });
      return;
    }
    darkCtx.current = ctx;
    setDarkAsk(false);
    setDark({ status: 'busy', text: 'Piept in 30 Sekunden. Jetzt den Bildschirm ausschalten und hinhören.' });
    darkTimer.current = window.setTimeout(() => {
      darkCtx.current = null;
      try {
        alarm(ctx);
      } catch {
        /* bleibt still: genau das fragen wir gleich */
      }
      setDarkAsk(true);
      setDark({ status: 'busy', text: 'Hat es gepiept, während der Bildschirm aus war?' });
    }, DARK_MS);
  }

  function answerDark(heard: boolean) {
    setDarkAsk(false);
    setDark(heard
      ? { status: 'ok', text: 'Piept auch bei dunklem Bildschirm.' }
      : { status: 'warn', text: 'Bei dunklem Bildschirm blieb es still.', detail: 'Dann muss der Bildschirm an und die Bestellseite vorne bleiben: „Aktiv lassen“ und App fixieren.' });
  }

  async function keepAwake() {
    if (!window.isSecureContext) {
      setAwake({ status: 'fail', text: 'Geht nur über https.', detail: 'Bitte den https-Link öffnen.' });
      return;
    }
    if (!('wakeLock' in navigator)) {
      setAwake({ status: 'fail', text: 'Geht auf diesem Gerät nicht.', detail: 'Dann muss in den Tablet-Einstellungen „Bildschirm-Timeout“ auf das Maximum.' });
      return;
    }
    try {
      lockRef.current = await navigator.wakeLock.request('screen');
      setAwake({ status: 'ok', text: 'Geht. Der Bildschirm bleibt an, solange die Seite offen ist.' });
    } catch (e) {
      setAwake({ status: 'fail', text: 'Hat nicht geklappt.', detail: errName(e) });
    }
  }

  async function testPrint() {
    const serial = (navigator as Navigator & { serial?: SerialLike }).serial;
    if (!serial) {
      setPrinter({ status: 'fail', text: 'Dieser Browser kann nicht direkt drucken.', detail: verdict.detail });
      return;
    }
    setPrinted(null);
    let port: SerialPortLike;
    try {
      setPrinter({ status: 'busy', text: 'Bitte im Fenster den Epson auswählen …' });
      port = await serial.requestPort();
    } catch {
      setPrinter({ status: 'warn', text: 'Kein Drucker ausgewählt.', detail: 'Taucht der Epson nicht auf? In den Bluetooth-Einstellungen des Tablets muss er gekoppelt sein.' });
      return;
    }
    try {
      setPrinter({ status: 'busy', text: 'Verbinde …' });
      await port.open({ baudRate: 9600 });
    } catch (e) {
      setPrinter({ status: 'fail', text: 'Verbindung zum Drucker klappt nicht.', detail: `Ist die GloriaFood-App ganz geschlossen und der Drucker an? (${errName(e)})` });
      return;
    }
    const writer = port.writable?.getWriter();
    try {
      if (!writer) throw new Error('Drucker nimmt keine Daten an');
      setPrinter({ status: 'busy', text: 'Frage den Drucker nach Modell und Papier …' });
      const { maker, model, paper } = parseAnswer(await ask(port, writer, PRINTER_QUERY, 2000));
      const name = [maker, model].filter(Boolean).join(' ') || 'meldet kein Modell';
      const info = port.getInfo();
      const via = info.bluetoothServiceClassId !== undefined ? 'Bluetooth' : info.usbVendorId !== undefined ? 'USB' : 'seriell';
      printerInfo.current = `${name} · ${via} · Papier ${paper ?? 'keine Antwort'}`;
      setPrinter({ status: 'busy', text: `Drucke Probebon auf ${name} …` });
      await writer.write(probeBon(name, paper, deviceLine));
      await writer.close();
      setPrinter({ status: 'ok', text: `Probebon geschickt an: ${name}`, detail: `Verbunden per ${via}. Papier: ${paper ?? 'keine Antwort (bei manchen Modellen normal)'}.` });
    } catch (e) {
      setPrinter({ status: 'fail', text: 'Beim Drucken ist etwas schiefgegangen.', detail: errName(e) });
      await writer?.abort().catch(() => {});
    } finally {
      writer?.releaseLock();
      await port.close().catch(() => {});
    }
  }

  const summary = [
    `Tablet-Check ${BRAND.name} · ${stamp}`,
    `Gerät: ${deviceLine}`,
    `Direkt drucken aus dem Browser: ${device?.serial ? 'möglich' : 'nicht möglich'} (${verdict.text})`,
    `Ton: ${sound.status === 'ok' ? 'laut genug' : sound.status === 'warn' ? 'zu leise' : sound.status === 'fail' ? 'geht nicht' : 'nicht getestet'}`,
    `Ton bei dunklem Bildschirm: ${dark.status === 'ok' ? 'gehört' : dark.status === 'warn' ? 'still' : dark.status === 'fail' ? 'geht nicht' : 'nicht getestet'}`,
    `Bildschirm bleibt an: ${awake.status === 'ok' ? 'geht' : awake.status === 'fail' ? 'geht nicht' : 'nicht getestet'}`,
    `Drucker: ${printerInfo.current || (printer.status === 'idle' ? 'nicht getestet' : printer.text)}`,
    `Probebon herausgekommen: ${printed ?? 'noch nicht beantwortet'}`,
    ...wachLines(wach.state, clock),
  ].join('\n');
  const wv = wachVerdict(wach.state);
  const wachStats = wach.state ? wachRows(wach.state) : [];

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied('ok');
    } catch {
      setCopied('fail');
    }
  }

  return (
    <main className="tc-wrap">
      <header className="tc-head">
        <img className="bd-logo" src="/ramien-go-logo.png" alt={BRAND.name} />
        <span className="bd-top-tag">Tablet-Check · Hango</span>
      </header>

      <h1 className="tc-title">Kann euer Tablet direkt drucken?</h1>
      <p className="tc-lead">
        Diese Seite prüft in ein paar Minuten, ob unser Bestellsystem auf eurem Tablet mit eurem Epson-Drucker läuft.
        Danach misst sie, ob sie den ganzen Termin über wach bleibt. Es wird nichts installiert und nichts an uns gesendet.
        Die Ergebnisse bleiben auf diesem Tablet, bis du sie zurücksetzt. Am Ende schickst du uns das Ergebnis.
      </p>

      <section className="tc-before">
        <h2>Bevor du startest</h2>
        <ol>
          <li>Am besten außerhalb der Öffnungszeiten.</li>
          <li>Für den Probedruck die GloriaFood-App ganz schließen. Der Drucker kann immer nur mit einer App reden.</li>
          <li>Diese Seite am Tablet in der App <b>Google Chrome</b> öffnen.</li>
          <li>Lautstärke am Tablet hochdrehen.</li>
        </ol>
      </section>

      <ol className="tc-steps">
        <li className={`tc-card is-${verdict.status}`}>
          <h3>Gerät und Browser</h3>
          <p className="tc-meta">{deviceLine || 'wird erkannt …'}</p>
          {verdict.text && <p className="tc-result">{verdict.text}</p>}
          {verdict.detail && <p className="tc-detail">{verdict.detail}</p>}
        </li>

        <li className={`tc-card is-${sound.status}`}>
          <h3>Ton bei neuer Bestellung</h3>
          <p className="tc-meta">So piept es später, bis jemand reagiert. „Ton in 30 Sekunden“ zeigt, ob man es auch bei dunklem Bildschirm hört.</p>
          <div className="tc-row">
            <button type="button" className="bd-btn bd-btn--red" onClick={playSound}>Ton abspielen</button>
            {sound.status === 'busy' && (
              <>
                <button type="button" className="bd-btn bd-btn--green" onClick={() => setSound({ status: 'ok', text: 'Laut genug.' })}>Gut gehört</button>
                <button type="button" className="bd-btn bd-btn--ghost" onClick={() => setSound({ status: 'warn', text: 'Zu leise.', detail: 'Lautstärke am Tablet ganz hoch, oder wir hängen später einen kleinen Lautsprecher an.' })}>Zu leise</button>
              </>
            )}
          </div>
          {sound.text && <p className="tc-result">{sound.text}</p>}
          {sound.detail && <p className="tc-detail">{sound.detail}</p>}
          <div className="tc-row">
            <button type="button" className="bd-btn bd-btn--ghost" onClick={playLater} disabled={dark.status === 'busy' && !darkAsk}>Ton in 30 Sekunden</button>
            {darkAsk && (
              <>
                <button type="button" className="bd-btn bd-btn--green" onClick={() => answerDark(true)}>Ja, gehört</button>
                <button type="button" className="bd-btn bd-btn--ghost" onClick={() => answerDark(false)}>Nein</button>
              </>
            )}
          </div>
          {dark.text && <p className="tc-result">{dark.text}</p>}
          {dark.detail && <p className="tc-detail">{dark.detail}</p>}
        </li>

        <li className={`tc-card is-${awake.status}`}>
          <h3>Bildschirm bleibt an</h3>
          <p className="tc-meta">Damit das Tablet nicht einschläft, während Bestellungen kommen.</p>
          <div className="tc-row">
            <button type="button" className="bd-btn bd-btn--red" onClick={keepAwake}>Testen</button>
          </div>
          {awake.text && <p className="tc-result">{awake.text}</p>}
          {awake.detail && <p className="tc-detail">{awake.detail}</p>}
        </li>

        <li className={`tc-card is-${printer.status}`}>
          <h3>Probedruck auf dem Epson</h3>
          <p className="tc-meta">Im Fenster, das aufgeht, den Epson antippen. Es kommt ein kurzer Testbon.</p>
          <div className="tc-row">
            <button type="button" className="bd-btn bd-btn--red" onClick={testPrint} disabled={printer.status === 'busy'}>Drucker verbinden und Probedruck</button>
          </div>
          {printer.text && <p className="tc-result">{printer.text}</p>}
          {printer.detail && <p className="tc-detail">{printer.detail}</p>}
          {printer.status === 'ok' && (
            <div className="tc-row">
              <span className="tc-ask">Ist ein Bon herausgekommen?</span>
              <button type="button" className={'bd-btn bd-btn--green' + (printed === 'ja' ? ' is-picked' : '')} onClick={() => setPrinted('ja')}>Ja</button>
              <button type="button" className={'bd-btn bd-btn--ghost' + (printed === 'nein' ? ' is-picked' : '')} onClick={() => setPrinted('nein')}>Nein</button>
            </div>
          )}
          {printed === 'ja' && <p className="tc-detail">Super. Bitte den Bon fotografieren, darauf sehen wir Umlaute, €-Zeichen und die Papierbreite.</p>}
          {printed === 'nein' && <p className="tc-detail">Danke, auch das hilft uns. Ist Papier drin und der Deckel zu? Dann gerne noch einmal versuchen.</p>}
        </li>

        <li className={`tc-card is-${wv.status}`}>
          <h3>Bleibt die Seite wach?</h3>
          <p className="tc-meta">
            Starten und die Seite bis zum Ende des Termins offen lassen. Das Tablet dabei ganz normal benutzen, auch mal den Bildschirm
            ausschalten oder GloriaFood öffnen. Die Seite schreibt mit, ob sie wach bleibt, ob das Internet hält und ob das Tablet am Strom hängt.
          </p>
          <div className="tc-row">
            {!wach.state && <button type="button" className="bd-btn bd-btn--red" onClick={wach.start}>Wach-Test starten</button>}
            {wach.state?.running && <button type="button" className="bd-btn bd-btn--ghost" onClick={wach.stop}>Test beenden</button>}
            {wach.state && !wach.state.running && <button type="button" className="bd-btn bd-btn--ghost" onClick={wach.start}>Neu starten</button>}
            {wach.state?.running && !wach.state.soundOk && (
              <button type="button" className="bd-btn bd-btn--red" onClick={wach.unlockSound}>Ton wieder freigeben</button>
            )}
          </div>
          {wachStats.length > 0 && (
            <dl className="tc-stats">
              {wachStats.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {wv.text && <p className="tc-result">{wv.text}</p>}
          {wv.detail && <p className="tc-detail">{wv.detail}</p>}
          {wach.state && wach.state.log.length > 0 && (
            <details className="tc-log">
              <summary>Verlauf</summary>
              <ol>
                {wach.state.log.map((e, i) => (
                  <li key={`${e.at}-${i}`}><time>{clock(e.at)}</time> {e.text}</li>
                ))}
              </ol>
            </details>
          )}
        </li>
      </ol>

      <section className="tc-summary">
        <h2>Ergebnis an Hango schicken</h2>
        <pre>{summary}</pre>
        <div className="tc-row">
          <button type="button" className="bd-btn bd-btn--cream" onClick={copy}>{copied === 'ok' ? 'Kopiert ✓' : copied === 'fail' ? 'Geht nicht, bitte Screenshot' : 'Ergebnis kopieren'}</button>
          {canShare && (
            <button type="button" className="bd-btn bd-btn--ghost" onClick={() => navigator.share({ title: 'Tablet-Check', text: summary }).catch(() => {})}>Teilen …</button>
          )}
        </div>
        <p className="tc-detail">Oder einfach einen Screenshot machen und zusammen mit dem Foto vom Bon in die WhatsApp-Gruppe schicken.</p>
      </section>

      <section className="tc-before tc-after">
        <h2>Danach</h2>
        <p>GloriaFood wieder öffnen, eine Pause dort wieder aufheben und kurz einen Testdruck machen, damit für die nächste Bestellung alles wie gewohnt läuft. Der Wach-Test läuft dabei weiter.</p>
        <p>Zum Schluss Chrome wieder öffnen, den Wach-Test beenden und das Ergebnis noch einmal schicken.</p>
        <div className="tc-row">
          <button type="button" className="bd-btn bd-btn--ghost" onClick={resetAll}>Alles zurücksetzen</button>
        </div>
      </section>
    </main>
  );
}
