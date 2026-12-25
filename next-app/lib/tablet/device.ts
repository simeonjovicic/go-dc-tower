/**
 * Gerät und Browser für den Tablet-Check: Geht dort Plan A, also eine Website,
 * die per Bluetooth (Web Serial) auf den Epson druckt? Ohne Browser-Zugriff, damit es testbar bleibt.
 */

/** Ab dieser Chrome-Version druckt Android per Bluetooth aus dem Browser (Web Serial über RFCOMM). */
export const MIN_CHROME = 138;

export type Device = {
  os: string;
  browser: string;
  model: string;
  screen: string;
  android: boolean;
  /** Echte Android-Version, null wenn unbekannt. */
  androidVersion: number | null;
  /** Chrome zeigt die Desktop-Ansicht, wie oft auf großen Tablets. Der User-Agent sagt dann Linux statt Android. */
  desktopSite: boolean;
  /** Die Seite ist in einer anderen App aufgegangen (WebView), nicht in Chrome selbst. */
  inApp: boolean;
  apple: boolean;
  chrome: number | null;
  serial: boolean;
  /** https oder localhost. Nur dann gibt es Web Serial, Wake Lock und die Zwischenablage. */
  secure: boolean;
};

export type DeviceEnv = { ua: string; touchPoints: number; serial: boolean; secure: boolean; screen: string };
/** Was Chrome über navigator.userAgentData verrät. */
export type DeviceHints = { platform?: string; model?: string; platformVersion?: string };
export type DeviceVerdict = { status: 'ok' | 'warn' | 'fail'; text: string; detail?: string };

const androidName = (version: number | null, desktopSite: boolean) =>
  `Android${version === null ? '' : ` ${version}`}${desktopSite ? ' (Desktop-Ansicht)' : ''}`;

export function readDevice({ ua, touchPoints, serial, secure, screen }: DeviceEnv): Device {
  const androidUA = /Android (\d+)/.exec(ua);
  const desktopSite = !androidUA && /X11; Linux/.test(ua) && touchPoints > 1;
  const android = !!androidUA || desktopSite;
  // Chrome schreibt inzwischen immer „Android 10; K“ hinein. Die echte Version kommt dann über withHints.
  const androidVersion = androidUA && !/Android 10; K[;)]/.test(ua) ? Number(androidUA[1]) : null;
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);
  const apple = ipad || /iPhone|iPod/.test(ua);
  const samsung = /SamsungBrowser\/(\d+)/.exec(ua);
  const edge = /EdgA?\/(\d+)/.exec(ua);
  const firefox = /Firefox\/(\d+)/.exec(ua);
  const chrome = /Chrome\/(\d+)/.exec(ua);
  const os = android ? androidName(androidVersion, desktopSite) : ipad ? 'iPadOS' : apple ? 'iOS'
    : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'unbekannt';
  const browser = samsung ? `Samsung Internet ${samsung[1]}` : edge ? `Edge ${edge[1]}` : firefox ? `Firefox ${firefox[1]}`
    : chrome && !apple ? `Chrome ${chrome[1]}` : /Safari/.test(ua) ? 'Safari' : 'unbekannt';
  return {
    os, browser, model: '', screen, android, androidVersion, desktopSite, inApp: /; wv\)/.test(ua), apple,
    chrome: chrome && !samsung && !edge && !apple ? Number(chrome[1]) : null,
    serial, secure,
  };
}

/** Trägt Modell und echte Android-Version nach, sobald Chrome sie liefert. */
export function withHints(d: Device, h: DeviceHints): Device {
  const major = h.platform === 'Android' && h.platformVersion ? parseInt(h.platformVersion, 10) : NaN;
  const androidVersion = d.android && major > 0 ? major : d.androidVersion;
  return { ...d, model: h.model || d.model, androidVersion, os: d.android ? androidName(androidVersion, d.desktopSite) : d.os };
}

export function deviceVerdict(d: Device): DeviceVerdict {
  if (!d.secure) return { status: 'fail', text: 'Die Seite läuft nicht über https.', detail: 'Ohne https darf Chrome weder drucken noch den Bildschirm anlassen. Bitte den https-Link öffnen, nicht die Adresse eines Laptops im WLAN.' };
  if (d.apple) return { status: 'fail', text: 'iPad oder iPhone: Hier kann kein Browser direkt drucken.', detail: 'Kein Problem, dafür gibt es Plan B: eine kleine App fürs Tablet. Wir melden uns.' };
  if (d.inApp) return { status: 'warn', text: 'Die Seite ist in einer anderen App aufgegangen.', detail: 'Bitte die Chrome-App öffnen und die Adresse dort eintippen.' };
  if (d.android && d.androidVersion !== null && d.androidVersion < 8) return { status: 'fail', text: `Android ${d.androidVersion} ist zu alt, um aus dem Browser zu drucken.`, detail: `Chrome kommt hier nicht mehr auf Version ${MIN_CHROME}. Dafür gibt es Plan B oder ein neueres Tablet.` };
  if (d.android && d.serial && d.androidVersion !== null && d.androidVersion < 10) return { status: 'warn', text: 'Druckt, aber Chrome bekommt hier keine Updates mehr.', detail: `Für Android ${d.androidVersion} ist Chrome ${MIN_CHROME} die letzte Version. Für den Dauerbetrieb lieber ein neueres Tablet.` };
  if (d.android && d.serial) return { status: 'ok', text: 'Passt. Dieses Tablet kann aus dem Browser drucken.' };
  if (d.android && d.chrome !== null && d.chrome < MIN_CHROME) return { status: 'warn', text: `Chrome ist zu alt (Version ${d.chrome}).`, detail: `Bitte im Play Store „Chrome“ aktualisieren (mindestens Version ${MIN_CHROME}) und die Seite neu laden.` };
  if (d.android && d.chrome === null) return { status: 'warn', text: 'Bitte diese Seite in Google Chrome öffnen.', detail: 'Andere Browser können nicht direkt drucken.' };
  if (d.serial) return { status: 'warn', text: 'Das ist kein Tablet, aber drucken geht hier auch.', detail: 'Für den echten Test bitte am Tablet im Lokal öffnen.' };
  return { status: 'fail', text: 'Dieser Browser kann nicht direkt drucken.', detail: 'Bitte am Tablet im Lokal in Google Chrome öffnen.' };
}
