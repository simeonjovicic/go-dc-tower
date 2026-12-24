'use client';

import { useEffect, useRef, useState } from 'react';
import { parseAnswer, PRINTER_QUERY, probeBon } from '@/lib/bon/probe';
import { BRAND } from '@/components/site-data';

/**
 * Tablet-Check: Lisa öffnet die Seite am Tablet im Lokal und weiß in zwei Minuten,
 * ob unser Bestellsystem dort direkt drucken kann. Prüft Gerät und Browser, Ton,
 * „Bildschirm bleibt an“ und druckt per Bluetooth (Web Serial) einen Probebon mit
 * demselben Bon-Code wie das Bon-Labor. Fragt dabei Modell und Papierstatus beim Drucker ab.
 * Es wird nichts gespeichert und nichts gesendet: Lisa schickt uns das Ergebnis selbst.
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
type UAData = { getHighEntropyValues(h: string[]): Promise<{ model?: string; platformVersion?: string }> };

/** Ab dieser Chrome-Version druckt Android per Bluetooth aus dem Browser (Web Serial über RFCOMM). */
const MIN_CHROME = 138;

type Device = { os: string; browser: string; model: string; screen: string; android: boolean; apple: boolean; chrome: number | null; serial: boolean };

function detect(): Device {
  const ua = navigator.userAgent;
  const android = /Android (\d+(?:\.\d+)?)/.exec(ua);
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const apple = ipad || /iPhone|iPod/.test(ua);
  const samsung = /SamsungBrowser\/(\d+)/.exec(ua);
  const edge = /EdgA?\/(\d+)/.exec(ua);
  const firefox = /Firefox\/(\d+)/.exec(ua);
  const chrome = /Chrome\/(\d+)/.exec(ua);
  const os = android ? `Android ${android[1]}` : ipad ? 'iPadOS' : apple ? 'iOS'
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'unbekannt';
  const browser = samsung ? `Samsung Internet ${samsung[1]}` : edge ? `Edge ${edge[1]}` : firefox ? `Firefox ${firefox[1]}`
    : chrome && !apple ? `Chrome ${chrome[1]}` : /Safari/.test(ua) ? 'Safari' : 'unbekannt';
  return {
    os, browser, model: '', android: !!android, apple,
    chrome: chrome && !samsung && !edge && !apple ? Number(chrome[1]) : null,
    screen: `${screen.width}×${screen.height}`,
    serial: 'serial' in navigator,
  };
}

function deviceVerdict(d: Device): Result {
  if (d.apple) return { status: 'fail', text: 'iPad oder iPhone: Hier kann kein Browser direkt drucken.', detail: 'Kein Problem, dafür gibt es Plan B: eine kleine App fürs Tablet. Wir melden uns.' };
  if (d.android && d.serial) return { status: 'ok', text: 'Passt. Dieses Tablet kann aus dem Browser drucken.' };
  if (d.android && d.chrome !== null && d.chrome < MIN_CHROME) return { status: 'warn', text: `Chrome ist zu alt (Version ${d.chrome}).`, detail: `Bitte im Play Store „Chrome“ aktualisieren (mindestens Version ${MIN_CHROME}) und die Seite neu laden.` };
  if (d.android && d.chrome === null) return { status: 'warn', text: 'Bitte diese Seite in Google Chrome öffnen.', detail: 'Andere Browser können nicht direkt drucken.' };
  if (d.serial) return { status: 'warn', text: 'Das ist kein Tablet, aber drucken geht hier auch.', detail: 'Für den echten Test bitte am Tablet im Lokal öffnen.' };
  return { status: 'fail', text: 'Dieser Browser kann nicht direkt drucken.', detail: 'Bitte am Tablet im Lokal in Google Chrome öffnen.' };
}

/** Lauter Dreifach-Piepser wie später bei einer neuen Bestellung. */
function alarm() {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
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

export function TabletCheck() {
  const [device, setDevice] = useState<Device | null>(null);
  const [sound, setSound] = useState<Result>(IDLE);
  const [awake, setAwake] = useState<Result>(IDLE);
  const [printer, setPrinter] = useState<Result>(IDLE);
  const [printed, setPrinted] = useState<'ja' | 'nein' | null>(null);
  const [copied, setCopied] = useState(false);
  // Erst im Browser setzen: Zeit und Teilen-Knopf gibt es beim Vorrendern nicht.
  const [stamp, setStamp] = useState('');
  const [canShare, setCanShare] = useState(false);
  const lockRef = useRef<WakeLockSentinel | null>(null);
  const printerInfo = useRef('');

  useEffect(() => {
    const d = detect();
    setDevice(d);
    setStamp(new Date().toLocaleString('de-AT', { dateStyle: 'short', timeStyle: 'short' }));
    setCanShare('share' in navigator);
    const uad = (navigator as Navigator & { userAgentData?: UAData }).userAgentData;
    uad?.getHighEntropyValues(['model', 'platformVersion'])
      .then((v) => { if (v.model) setDevice((cur) => (cur ? { ...cur, model: v.model ?? '' } : cur)); })
      .catch(() => {});
    return () => { lockRef.current?.release().catch(() => {}); };
  }, []);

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

  async function keepAwake() {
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
    `Bildschirm bleibt an: ${awake.status === 'ok' ? 'geht' : awake.status === 'fail' ? 'geht nicht' : 'nicht getestet'}`,
    `Drucker: ${printerInfo.current || (printer.status === 'idle' ? 'nicht getestet' : printer.text)}`,
    `Probebon herausgekommen: ${printed ?? 'noch nicht beantwortet'}`,
  ].join('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      setCopied(false);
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
        Diese Seite prüft in zwei Minuten, ob unser Bestellsystem auf eurem Tablet mit eurem Epson-Drucker läuft.
        Es wird nichts installiert, gespeichert oder an uns gesendet. Am Ende schickst du uns das Ergebnis.
      </p>

      <section className="tc-before">
        <h2>Bevor du startest</h2>
        <ol>
          <li>Am besten außerhalb der Öffnungszeiten.</li>
          <li>Die GloriaFood-App ganz schließen. Der Drucker kann immer nur mit einer App reden.</li>
          <li>Diese Seite am Tablet in <b>Google Chrome</b> öffnen.</li>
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
          <p className="tc-meta">So piept es später, bis jemand reagiert.</p>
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
      </ol>

      <section className="tc-summary">
        <h2>Ergebnis an Hango schicken</h2>
        <pre>{summary}</pre>
        <div className="tc-row">
          <button type="button" className="bd-btn bd-btn--cream" onClick={copy}>{copied ? 'Kopiert ✓' : 'Ergebnis kopieren'}</button>
          {canShare && (
            <button type="button" className="bd-btn bd-btn--ghost" onClick={() => navigator.share({ title: 'Tablet-Check', text: summary }).catch(() => {})}>Teilen …</button>
          )}
        </div>
        <p className="tc-detail">Oder einfach einen Screenshot machen und zusammen mit dem Foto vom Bon in die WhatsApp-Gruppe schicken.</p>
      </section>

      <section className="tc-before tc-after">
        <h2>Danach</h2>
        <p>GloriaFood wieder öffnen und dort kurz einen Testdruck machen, damit für die nächste Bestellung alles wie gewohnt läuft.</p>
      </section>
    </main>
  );
}
