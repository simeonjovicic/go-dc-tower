import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deviceVerdict, MIN_CHROME, readDevice, withHints, type DeviceEnv } from './device.ts';

const env = (ua: string, o: Partial<DeviceEnv> = {}) =>
  readDevice({ ua, touchPoints: 5, serial: true, secure: true, screen: '1280×800', ...o });

const chromeAndroid = (v = 140) => `Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v}.0.0.0 Safari/537.36`;
const DESKTOP_SITE = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';
const SAMSUNG = 'Mozilla/5.0 (Linux; Android 13; SM-X200) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Safari/537.36';
const WEBVIEW = 'Mozilla/5.0 (Linux; Android 10; K; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0.0.0 Safari/537.36';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15';
const MAC_CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

test('Chrome auf Android: Version aus userAgentData, nicht das eingefrorene „Android 10“', () => {
  const d = env(chromeAndroid());
  assert.equal(d.android, true);
  assert.equal(d.androidVersion, null);
  assert.equal(d.os, 'Android');
  const h = withHints(d, { platform: 'Android', platformVersion: '14.0.0', model: 'SM-X200' });
  assert.equal(h.os, 'Android 14');
  assert.equal(h.model, 'SM-X200');
  assert.equal(deviceVerdict(h).status, 'ok');
});

test('Desktop-Ansicht am Tablet zählt als Android und darf drucken', () => {
  const d = env(DESKTOP_SITE);
  assert.equal(d.android, true);
  assert.equal(d.desktopSite, true);
  assert.equal(d.os, 'Android (Desktop-Ansicht)');
  assert.equal(withHints(d, { platform: 'Android', platformVersion: '13' }).os, 'Android 13 (Desktop-Ansicht)');
  assert.equal(deviceVerdict(d).status, 'ok');
});

test('Linux-Rechner ohne Touch bleibt Linux', () => {
  const d = env(DESKTOP_SITE, { touchPoints: 0 });
  assert.equal(d.android, false);
  assert.equal(d.os, 'Linux');
  assert.equal(withHints(d, { platform: 'Linux', platformVersion: '6.1.0' }).os, 'Linux');
});

test('ohne https sagt die Seite das, statt einen anderen Browser zu verlangen', () => {
  const v = deviceVerdict(env(chromeAndroid(), { secure: false, serial: false }));
  assert.equal(v.status, 'fail');
  assert.match(v.text, /https/);
});

test('Android 8 und 9: druckt mit Chrome 138, bekommt aber keine Updates mehr', () => {
  const v = deviceVerdict(withHints(env(chromeAndroid(MIN_CHROME)), { platform: 'Android', platformVersion: '9' }));
  assert.equal(v.status, 'warn');
  assert.match(v.detail ?? '', /Android 9/);
});

test('Android 7 ist zu alt, Aktualisieren hilft nicht', () => {
  const v = deviceVerdict(withHints(env(chromeAndroid(119), { serial: false }), { platform: 'Android', platformVersion: '7.1.2' }));
  assert.equal(v.status, 'fail');
  assert.match(v.text, /Android 7/);
});

test('altes Chrome auf neuem Android: im Play Store aktualisieren', () => {
  const v = deviceVerdict(withHints(env(chromeAndroid(120), { serial: false }), { platform: 'Android', platformVersion: '13' }));
  assert.equal(v.status, 'warn');
  assert.match(v.text, /Chrome ist zu alt/);
});

test('Samsung Internet und Seiten in anderen Apps: in Chrome öffnen', () => {
  const s = env(SAMSUNG, { serial: false });
  assert.equal(s.androidVersion, 13);
  assert.match(deviceVerdict(s).text, /Google Chrome/);
  const w = env(WEBVIEW, { serial: false });
  assert.equal(w.inApp, true);
  assert.match(deviceVerdict(w).text, /anderen App/);
});

test('iPad gibt sich als Mac aus und landet bei Plan B', () => {
  const d = env(IPAD, { serial: false });
  assert.equal(d.apple, true);
  assert.equal(d.os, 'iPadOS');
  assert.equal(deviceVerdict(d).status, 'fail');
});

test('Mac mit Chrome druckt auch, ist aber kein Tablet', () => {
  const d = env(MAC_CHROME, { touchPoints: 0 });
  assert.equal(d.android, false);
  assert.equal(d.os, 'macOS');
  assert.equal(deviceVerdict(d).status, 'warn');
});
