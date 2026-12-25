'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import imageLoader from '@/image-loader';
import { DishSheet } from '@/components/DishSheet';
import { ALLERGENS, fmt, TAG_LABEL } from '@/components/menu-data';
import { dayText, nextDays, slotsFor } from '@/components/opening';
import {
  allergensOf, allergensVary, itemById, keyOf, lineFor, lineOf, ORDER_CATS, ORDER_ITEMS, withDefaults,
  type OrderLine, type Picks, type Station,
} from '@/components/order-menu';
import { BRAND, CONTACT } from '@/components/site-data';

/**
 * Verkaufs-Demo für die Kundin: zeigt, wie eine Bestellung über die eigene Website läuft,
 * vom Handy des Gasts über das Tablet im Lokal bis zum Bon in der Küche. Dazu die
 * Tischreservierung, die heute auch über GloriaFood läuft. Die Karte ist die echte
 * Abendkarte (menu-data.ts), bestellbar gemacht in order-menu.ts.
 * Alles läuft nur im Browser; es wird nichts gesendet oder gespeichert.
 */

type OrderStatus = 'sent' | 'accepted' | 'ready' | 'done' | 'rejected';
type Line = OrderLine;
type Channel = 'E-Mail' | 'SMS';
type CartEntry = { key: string; itemId: string; qty: number; picks: Picks };

function entryOf(itemId: string, qty: number, picks: Picks = {}): CartEntry {
  const item = itemById(itemId);
  const p = withDefaults(item, picks);
  return { key: keyOf(item, p), itemId, qty, picks: p };
}

type ResStatus = 'sent' | 'confirmed' | 'declined';
type Reservation = {
  id: number;
  mine: boolean;
  name: string;
  contact: string;
  notify: string;
  channel: Channel;
  /** „So 27.12.“ */
  day: string;
  time: string;
  persons: number;
  note: string;
  sentAt: number;
  status: ResStatus;
  reason?: string;
};
const RES_BADGE: Record<ResStatus, string> = { sent: 'TISCH-ANFRAGE', confirmed: 'TISCH BESTÄTIGT', declined: 'ABGESAGT' };
const RES_DECLINE = ['Leider ausgebucht', 'Geschlossene Gesellschaft', 'Bitte ruf uns an'];
const MAX_PERSONS = 8;
type Order = {
  no: number;
  /** true: die Bestellung vom Demo-Handy links */
  mine: boolean;
  name: string;
  /** Kontaktzeile fürs Tablet */
  contact: string;
  /** Wohin Bestätigung und „Abholbereit“ gehen */
  notify: string;
  channel: Channel;
  lines: Line[];
  note: string;
  total: number;
  sentAt: number;
  status: OrderStatus;
  pickupAt?: number;
  reason?: string;
  /** Epson am Tablet */
  printed: boolean;
  /** Metapace in Küche und Bar (Ausbaustufe); true heißt erledigt oder nicht nötig */
  printedK: boolean;
  printedB: boolean;
};

/** Andere Gäste, die beim „Mittags-Rush“ bestellen. [Gericht, Menge, Wahl] */
type GuestItem = [id: string, qty: number, picks?: Picks];
const OTHER_GUESTS: { name: string; contact: string; note: string; items: GuestItem[] }[] = [
  { name: 'Markus Huber', contact: '+43 664 234 56 78', note: '', items: [['lamien', 2, { v: ['mit Rind'] }], ['asahi', 1]] },
  { name: 'Büro 14. Stock · Kerstin', contact: 'kerstin@example.com', note: 'Bitte Besteck für 5', items: [['bulgogi', 3, { v: ['mit Rind'] }], ['kokos-curry', 2, { v: ['Huhn'] }], ['xiao-long-bao', 2], ['limo', 3]] },
  { name: 'Sophie Wagner', contact: 'sophie.w@example.com', note: 'Ohne Gurke', items: [['poke-lachs', 1, { sauce: ['Mango'], extra: ['extra Sauce'] }], ['edamame', 1], ['matcha', 1]] },
  { name: 'Daniel Novak', contact: '+43 676 555 12 34', note: '', items: [['kokos-curry', 1, { v: ['Huhn'] }], ['xiao-long-bao', 1]] },
  { name: 'Elif Yılmaz', contact: 'elif@example.com', note: 'Nicht zu scharf', items: [['lamien', 1, { v: ['mit Gemüse'] }], ['poke-tofu', 1]] },
];

/** Andere Gäste, die einen Tisch anfragen, jeweils für den nächsten offenen Tag. */
const OTHER_RES: { name: string; contact: string; persons: number; time: string; note: string }[] = [
  { name: 'Familie Gruber', contact: '+43 660 123 45 67', persons: 4, time: '12:30', note: 'Mit Kinderwagen' },
  { name: 'Team Leitner', contact: 'thomas.leitner@example.com', persons: 6, time: '19:00', note: 'Geburtstag, gerne ein ruhiger Tisch' },
];

const linesOf = (items: GuestItem[]): Line[] => items.map(([id, qty, picks]) => lineFor(id, qty, picks));
/** Welche Netzwerk-Drucker eine Bestellung braucht; false heißt: muss noch drucken. */
const needs = (lines: Line[]) => ({
  printedK: !lines.some((l) => l.station === 'kueche'),
  printedB: !lines.some((l) => l.station === 'bar'),
});
const STATION_LABEL: Record<Station, string> = { kueche: 'Küche', bar: 'Bar' };
const sumOf = (lines: Line[]) => lines.reduce((s, l) => s + l.price * l.qty, 0);
const countOf = (lines: Line[]) => lines.reduce((s, l) => s + l.qty, 0);

const STEPS: { key: string; title: string; text: string; who: string }[] = [
  { key: 'order', who: 'Gast', title: 'Bestellt auf godctower.com', text: 'Karte, Warenkorb, Name und E-Mail oder Telefon. Kein Umweg über eine fremde Plattform.' },
  { key: 'tablet', who: 'Lisa', title: 'Bestellung piept am Tablet', text: 'Eigene, direkte Verbindung. Lauter Ton, bis jemand reagiert.' },
  { key: 'decide', who: 'Lisa', title: 'Annehmen, ablehnen, Zeit wählen', text: 'Bei Rush einfach 30 oder 45 Minuten antippen oder Bestellungen kurz pausieren.' },
  { key: 'print', who: 'Küche', title: 'Bon kommt aus dem Epson', text: 'Sofort nach dem Annehmen, am Drucker neben dem Tablet. Der Bon geht wie heute in die Küche.' },
  { key: 'guest', who: 'Gast', title: 'Gast bekommt Bescheid', text: 'Per E-Mail oder SMS: Bestätigung mit Abholzeit, später „Abholbereit“. Bei Absage mit Grund.' },
  { key: 'pay', who: 'Lisa', title: 'Abholen und zahlen an der Kasse', text: 'Bar oder Karte wie bisher. Der Betrag wird in die Registrierkasse getippt.' },
];

function stepIndex(status: OrderStatus | 'browsing'): number {
  switch (status) {
    case 'browsing': return 0;
    case 'sent': return 2;
    case 'accepted': return 4;
    case 'ready': return 4;
    case 'done': return 5;
    case 'rejected': return 4;
  }
}

const PREP_TIMES = [15, 20, 30, 45];
const REJECT_REASONS = ['Gerade zu viel los', 'Gericht ausverkauft', 'Wir schließen bald'];
const AUTO_REJECT_MS = 5 * 60_000;
const BADGE: Record<OrderStatus, string> = { sent: 'NEU', accepted: 'IN DER KÜCHE', ready: 'ABHOLBEREIT', done: 'ERLEDIGT', rejected: 'ABGELEHNT' };

/** [Text, live in der Demo zu sehen] */
const FEATURES: { title: string; items: [string, boolean][] }[] = [
  { title: 'Für deine Gäste', items: [
    ['Bestellen in eurem Design auf godctower.com', true],
    ['Lunchkarte und Abendkarte je nach Uhrzeit', false],
    ['Vorbestellen, auch Tage im Voraus, z. B. Sushi-Platten', false],
    ['Online bezahlen: Apple Pay, Google Pay, Karte', false],
    ['Bestellseite auch auf Englisch', false],
    ['Einlage, Sauce und Extras wählen', true],
    ['Anmerkungen zur Bestellung', true],
    ['Allergene bei jedem Gericht, vor dem Bestellen', true],
    ['Bestätigung und „Abholbereit“ per E-Mail oder SMS', true],
    ['Tischreservierung: Anfrage am Tablet, Bestätigung per E-Mail', true],
  ] },
  { title: 'Für dich im Lokal', items: [
    ['Lauter Ton, bis jemand reagiert', true],
    ['Viele Bestellungen auf einen Blick, das Dringendste oben', true],
    ['Abholzeit pro Bestellung wählen', true],
    ['Rush-Modus und Pause per Knopfdruck', true],
    ['Automatische Absage nach 5 Minuten ohne Antwort', true],
    ['Gericht ausverkauft per Fingertipp', false],
    ['Bon nachdrucken', true],
    ['Optional: Bons direkt auf die Drucker in Küche und Bar', true],
    ['Tagesübersicht: Anzahl und Umsatz', true],
  ] },
  { title: 'Im Hintergrund', items: [
    ['Keine Bestellung geht verloren, auch ohne WLAN', true],
    ['Drucker und Verbindung werden überwacht', true],
    ['Schutz vor Spam- und Fake-Bestellungen', false],
    ['Feiertage und Urlaub im Voraus sperren', false],
    ['Tägliche Backups', false],
    ['DSGVO, Bestell-AGB, Allergenangaben nach EU-Recht', false],
  ] },
];

function clock(t: number) {
  return new Date(t).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' });
}

/** Nächster offener Tag, an dem `time` noch reservierbar ist; sonst der erste freie Termin. */
function nextSlot(now: number, time: string): { day: string; time: string } {
  const n = new Date(now);
  const days = nextDays(n, 14);
  const exact = days.find((d) => slotsFor(d.date, n).includes(time));
  if (exact) return { day: dayText(exact.date), time };
  const any = days.find((d) => slotsFor(d.date, n).length);
  return any ? { day: dayText(any.date), time: slotsFor(any.date, n)[0] } : { day: dayText(n), time };
}
function countdown(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Kurzer, gut hörbarer Doppelton wie ein Küchen-Pager. Nur nach Klick, sonst blockt der Browser. */
function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.22].forEach((t) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + t);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t + 0.16);
      osc.connect(gain).connect(ctx.destination);
      osc.start(ctx.currentTime + t);
      osc.stop(ctx.currentTime + t + 0.18);
    });
    setTimeout(() => ctx.close(), 800);
  } catch {
    /* Ton ist nur Beiwerk */
  }
}

export function OrderDemo() {
  const [cart, setCart] = useState<CartEntry[]>(() => [entryOf('lamien', 1, { v: ['mit Rind'] }), entryOf('xiao-long-bao', 1)]);
  // Gericht mit Auswahl (Einlage, Sauce, Extras): öffnet die Auswahl über dem Handy-Bildschirm
  const [sheetItem, setSheetItem] = useState<string | null>(null);
  // Handy: Bestellen oder Tisch reservieren
  const [view, setView] = useState<'order' | 'reserve'>('order');
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [myResId, setMyResId] = useState<number | null>(null);
  const [selectedRes, setSelectedRes] = useState<number | null>(null);
  const [resDay, setResDay] = useState<string | null>(null);
  const [resTime, setResTime] = useState<string | null>(null);
  const [resPersons, setResPersons] = useState(2);
  const [resNote, setResNote] = useState('');
  const [resTried, setResTried] = useState(false);
  const resNoRef = useRef(12);
  const [orders, setOrders] = useState<Order[]>([]);
  const [myNo, setMyNo] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [prepPick, setPrepPick] = useState(20);
  const [rush, setRush] = useState(false);
  const [paused, setPaused] = useState(false);
  // Störung zum Vorführen: Drucker antwortet nicht.
  const [printerDown, setPrinterDown] = useState(false);
  // Ausbaustufe: Online-Bestellungen drucken direkt auf den Metapace-Druckern in Küche und Bar.
  const [directPrint, setDirectPrint] = useState(false);
  const [lastK, setLastK] = useState<{ no: number; seq: number } | null>(null);
  const [lastB, setLastB] = useState<{ no: number; seq: number } | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [lastPrinted, setLastPrinted] = useState<{ no: number; seq: number } | null>(null);
  // Erst nach dem Laden setzen: sonst weicht die vorgerenderte Uhrzeit von der echten ab.
  const [now, setNow] = useState<number | null>(null);
  const [guest, setGuest] = useState({ name: 'Anna Berger', email: 'anna.berger@example.com', phone: '', note: 'Bitte ohne Koriander' });
  const [tried, setTried] = useState(false);
  // „Problem melden“ am Tablet
  const [reportOpen, setReportOpen] = useState(false);
  const [reportKind, setReportKind] = useState('');
  const [reportText, setReportText] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const noRef = useRef(1040);
  const poolRef = useRef(0);
  const printSeq = useRef(0);
  const screenRef = useRef<HTMLDivElement>(null);
  const checkoutRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  // Geführte Vorführung: null = aus, sonst Index in TOUR
  const [tour, setTour] = useState<number | null>(null);
  const [tourRan, setTourRan] = useState(false);
  const [activeCat, setActiveCat] = useState(ORDER_CATS[0].id);
  const [atCheckout, setAtCheckout] = useState(false);

  // Uhr und zwei Bestellungen, die schon vor der Demo da waren: so wirkt das Tablet wie mitten im Betrieb.
  useEffect(() => {
    const t = Date.now();
    setNow(t);
    const id = setInterval(() => setNow(Date.now()), 1000);
    const seed = (no: number, g: (typeof OTHER_GUESTS)[number], status: OrderStatus, agoMin: number, prepMin: number): Order => {
      const lines = linesOf(g.items);
      const email = g.contact.includes('@');
      return {
        no, mine: false, name: g.name, contact: g.contact, notify: g.contact, channel: email ? 'E-Mail' : 'SMS',
        lines, note: g.note, total: sumOf(lines), sentAt: t - agoMin * 60_000, status,
        pickupAt: t + (prepMin - agoMin) * 60_000, printed: true, printedK: true, printedB: true,
      };
    };
    setOrders([seed(1038, OTHER_GUESTS[3], 'ready', 24, 20), seed(1039, OTHER_GUESTS[4], 'accepted', 7, 20)]);
    setReservations([{
      id: 11, mine: false, name: 'Büro Kaiser & Partner', contact: 'office@example.com', notify: 'office@example.com', channel: 'E-Mail',
      ...nextSlot(t, '12:00'), persons: 5, note: '', sentAt: t - 90 * 60_000, status: 'confirmed',
    }]);
    return () => clearInterval(id);
  }, []);

  const defaultPrep = rush ? 30 : 20;

  // ── Gast-Seite ──────────────────────────────────────────
  const cartLines = useMemo(() => cart.map((e) => lineOf(itemById(e.itemId), e.picks, e.qty)), [cart]);
  const cartTotal = sumOf(cartLines);
  const cartCount = countOf(cartLines);

  // Name ist Pflicht, dazu E-Mail oder Telefon: eines reicht, damit wir den Gast erreichen.
  const email = guest.email.trim();
  const phone = guest.phone.trim();
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  const phoneOk = phone.replace(/\D/g, '').length >= 7;
  const nameOk = guest.name.trim().length > 0;
  const emailBad = email !== '' && !emailOk;
  const phoneBad = phone !== '' && !phoneOk;
  const contactOk = (emailOk || phoneOk) && !emailBad && !phoneBad;
  const formOk = nameOk && contactOk;
  // E-Mail kostet nichts; SMS nur, wenn der Gast keine E-Mail angibt.
  const channel: Channel = emailOk ? 'E-Mail' : 'SMS';

  const myOrder = orders.find((o) => o.no === myNo) ?? null;
  const phoneStatus: OrderStatus | 'browsing' = myOrder?.status ?? 'browsing';
  const activeStep = stepIndex(phoneStatus);
  const firstName = (myOrder?.name ?? guest.name).trim().split(' ')[0];

  // Bei jedem Statuswechsel zeigt das Handy wieder den Anfang, wie nach einem Seitenwechsel.
  useEffect(() => { screenRef.current?.scrollTo({ top: 0 }); setAtCheckout(false); }, [phoneStatus]);

  /** Scrollt nur im Handy-Bildschirm, nie die ganze Seite. */
  function scrollScreenTo(el: HTMLElement | null) {
    const screen = screenRef.current;
    if (!screen || !el) return;
    screen.scrollTo({ top: el.offsetTop - 96, behavior: 'smooth' });
  }

  function onScreenScroll() {
    const screen = screenRef.current;
    if (!screen) return;
    const y = screen.scrollTop + 120;
    let current = ORDER_CATS[0].id;
    screen.querySelectorAll<HTMLElement>('[data-cat]').forEach((el) => { if (el.offsetTop <= y) current = el.dataset.cat!; });
    setActiveCat(current);
    const co = checkoutRef.current;
    setAtCheckout(!!co && screen.scrollTop + screen.clientHeight > co.offsetTop + 120);
  }

  /** Menge einer Zusammenstellung ändern; bei 0 fliegt sie aus dem Warenkorb. */
  function addEntry(itemId: string, picks: Picks, delta: number) {
    if (phoneStatus !== 'browsing') return;
    const e = entryOf(itemId, 1, picks);
    setCart((c) => {
      if (!c.some((x) => x.key === e.key)) return delta > 0 ? [...c, { ...e, qty: delta }] : c;
      return c.map((x) => (x.key === e.key ? { ...x, qty: x.qty + delta } : x)).filter((x) => x.qty > 0);
    });
  }
  function stepLine(key: string, delta: number) {
    if (phoneStatus !== 'browsing') return;
    setCart((c) => c.map((x) => (x.key === key ? { ...x, qty: x.qty + delta } : x)).filter((x) => x.qty > 0));
  }
  const qtyOf = (itemId: string) => cart.filter((e) => e.itemId === itemId).reduce((s, e) => s + e.qty, 0);
  const closeSheet = useCallback(() => setSheetItem(null), []);

  function receive(o: Order) {
    setOrders((list) => [...list, o]);
    beep();
  }

  function placeOrder() {
    setTried(true);
    if (!cartCount || paused || !formOk) return;
    const no = noRef.current++;
    const contact = [phoneOk ? phone : '', emailOk ? email : ''].filter(Boolean).join(' · ');
    receive({
      no, mine: true, name: guest.name.trim(), contact, notify: emailOk ? email : phone, channel,
      lines: cartLines, note: guest.note.trim(), total: cartTotal, sentAt: Date.now(), status: 'sent', printed: false, ...needs(cartLines),
    });
    setMyNo(no);
  }

  /** Ein anderer Gast bestellt; gibt die Bestellnummer zurück. */
  function otherOrder(g: (typeof OTHER_GUESTS)[number]) {
    const lines = linesOf(g.items);
    const no = noRef.current++;
    receive({
      no, mine: false, name: g.name, contact: g.contact, notify: g.contact,
      channel: g.contact.includes('@') ? 'E-Mail' : 'SMS', lines, note: g.note, total: sumOf(lines),
      sentAt: Date.now(), status: 'sent', printed: false, ...needs(lines),
    });
    return no;
  }

  /** Drei andere Gäste bestellen kurz hintereinander. */
  function lunchRush(force = false) {
    if (paused && !force) return;
    [0, 1400, 2800].forEach((delay) => {
      setTimeout(() => otherOrder(OTHER_GUESTS[poolRef.current++ % 3]), delay);
    });
  }

  function newGuestOrder() {
    setMyNo(null);
    setTried(false);
  }

  // ── Tischreservierung ───────────────────────────────────
  const myRes = reservations.find((r) => r.id === myResId) ?? null;
  const nowDate = now ? new Date(now) : null;
  const days = nowDate ? nextDays(nowDate, 6) : [];
  const pickable = days.filter((d) => !d.closed && nowDate && slotsFor(d.date, nowDate).length);
  const resDayObj = pickable.find((d) => d.key === resDay) ?? pickable[0] ?? null;
  const slots = resDayObj && nowDate ? slotsFor(resDayObj.date, nowDate) : [];
  const timeOk = !!resTime && slots.includes(resTime);

  function requestTable() {
    setResTried(true);
    if (!formOk || !resDayObj || !timeOk || !resTime) return;
    const id = resNoRef.current++;
    const contact = [phoneOk ? phone : '', emailOk ? email : ''].filter(Boolean).join(' · ');
    setReservations((list) => [...list, {
      id, mine: true, name: guest.name.trim(), contact, notify: emailOk ? email : phone, channel,
      day: dayText(resDayObj.date), time: resTime, persons: resPersons, note: resNote.trim(), sentAt: Date.now(), status: 'sent',
    }]);
    beep();
    setMyResId(id);
  }

  /** Ein anderer Gast fragt einen Tisch an; gibt die Nummer zurück. */
  function otherRes(i: number) {
    const g = OTHER_RES[i % OTHER_RES.length];
    const id = resNoRef.current++;
    const t = Date.now();
    setReservations((list) => [...list, {
      id, mine: false, name: g.name, contact: g.contact, notify: g.contact, channel: g.contact.includes('@') ? 'E-Mail' : 'SMS',
      ...nextSlot(t, g.time), persons: g.persons, note: g.note, sentAt: t, status: 'sent',
    }]);
    beep();
    return id;
  }

  const updateRes = (id: number, patch: Partial<Reservation>) =>
    setReservations((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  function confirmRes(r: Reservation) {
    updateRes(r.id, { status: 'confirmed' });
    setSelectedRes(null);
  }
  function declineRes(r: Reservation, reason: string) {
    updateRes(r.id, { status: 'declined', reason });
    setSelectedRes(null);
  }
  function newReservation() {
    setMyResId(null);
    setResTried(false);
    setResTime(null);
  }

  // ── Tablet ──────────────────────────────────────────────
  const update = (no: number, patch: Partial<Order>) =>
    setOrders((list) => list.map((o) => (o.no === no ? { ...o, ...patch } : o)));

  const groups = useMemo(() => {
    const by = (s: OrderStatus) => orders.filter((o) => o.status === s);
    return [
      { key: 'sent', label: 'Neu', list: by('sent').sort((a, b) => a.sentAt - b.sentAt) },
      { key: 'accepted', label: 'In der Küche', list: by('accepted').sort((a, b) => a.pickupAt! - b.pickupAt!) },
      { key: 'ready', label: 'Abholbereit', list: by('ready').sort((a, b) => a.pickupAt! - b.pickupAt!) },
      { key: 'closed', label: 'Erledigt', list: orders.filter((o) => o.status === 'done' || o.status === 'rejected').sort((a, b) => b.no - a.no) },
    ].filter((g) => g.list.length);
  }, [orders]);

  const resNew = reservations.filter((r) => r.status === 'sent').sort((a, b) => a.sentAt - b.sentAt);
  const resBooked = reservations.filter((r) => r.status !== 'sent').sort((a, b) => b.id - a.id);
  const newCount = orders.filter((o) => o.status === 'sent').length + resNew.length;
  // Ohne Auswahl zeigt das Tablet die älteste neue Bestellung, dann die älteste Tisch-Anfrage,
  // sonst die zuletzt eingegangene aktive Bestellung.
  const pickedRes = reservations.find((r) => r.id === selectedRes) ?? null;
  const pickedOrder = pickedRes ? null : orders.find((o) => o.no === selected) ?? null;
  const firstNew = groups.find((g) => g.key === 'sent')?.list[0] ?? null;
  const fallbackRes = !pickedRes && !pickedOrder && !firstNew ? resNew[0] ?? null : null;
  const currentRes = pickedRes ?? fallbackRes;
  const current = currentRes
    ? null
    : pickedOrder ?? firstNew ??
      [...orders].filter((o) => o.status === 'accepted' || o.status === 'ready').sort((a, b) => b.sentAt - a.sentAt)[0] ?? null;
  const [resDeclining, setResDeclining] = useState(false);

  useEffect(() => { setPrepPick(defaultPrep); setRejecting(false); }, [current?.no, defaultPrep]);
  useEffect(() => { setResDeclining(false); }, [currentRes?.id]);
  // Bestellung abgeschickt oder Ansicht gewechselt: Auswahl-Ebene schließen, Bildschirm nach oben.
  useEffect(() => { setSheetItem(null); }, [phoneStatus, view]);
  useEffect(() => { screenRef.current?.scrollTo({ top: 0 }); }, [view, myRes?.status]);

  function acceptWith(no: number, prep: number) {
    update(no, { status: 'accepted', pickupAt: Date.now() + prep * 60_000, printed: false });
  }
  function accept(o: Order) {
    acceptWith(o.no, prepPick);
    setSelected(null); // weiter zur nächsten neuen Bestellung
  }
  function reject(o: Order, r: string) {
    update(o.no, { status: 'rejected', reason: r });
    setSelected(null);
  }

  // Ohne Antwort wird eine Bestellung automatisch abgesagt, damit kein Gast umsonst kommt.
  useEffect(() => {
    if (!now) return;
    const late = orders.filter((o) => o.status === 'sent' && now - o.sentAt >= AUTO_REJECT_MS).map((o) => o.no);
    if (late.length) {
      setOrders((list) => list.map((o) => (late.includes(o.no) ? { ...o, status: 'rejected', reason: 'Keine Rückmeldung vom Restaurant' } : o)));
    }
  }, [now, orders]);

  // Der Drucker arbeitet die angenommenen Bestellungen der Reihe nach ab. Fällt er aus, holt er alles
  // nach, sobald er wieder da ist; die Bestellungen selbst sind sicher gespeichert.
  useEffect(() => {
    if (printerDown) return;
    const next = orders.filter((o) => !o.printed && o.pickupAt && o.status !== 'sent' && o.status !== 'rejected').sort((a, b) => a.no - b.no)[0];
    if (!next) return;
    const t = setTimeout(() => {
      update(next.no, { printed: true });
      setLastPrinted({ no: next.no, seq: ++printSeq.current });
    }, 650);
    return () => clearTimeout(t);
  }, [orders, printerDown]);

  // Küche und Bar hängen am Netzwerk, nicht am Tablet: Sie drucken auch, wenn der Epson ausfällt.
  useEffect(() => {
    if (!directPrint) return;
    const next = orders
      .filter((o) => o.pickupAt && o.status !== 'sent' && o.status !== 'rejected' && (!o.printedK || !o.printedB))
      .sort((a, b) => a.no - b.no)[0];
    if (!next) return;
    const t = setTimeout(() => {
      update(next.no, { printedK: true, printedB: true });
      if (!next.printedK) setLastK({ no: next.no, seq: ++printSeq.current });
      if (!next.printedB) setLastB({ no: next.no, seq: ++printSeq.current });
    }, 900);
    return () => clearTimeout(t);
  }, [orders, directPrint]);

  /** Ausbaustufe ein/aus. Beim Einschalten druckt sie nur, was ab jetzt angenommen wird. */
  function toggleDirect() {
    const on = !directPrint;
    if (on) setOrders((list) => list.map((o) => (o.status === 'sent' ? o : { ...o, printedK: true, printedB: true })));
    setDirectPrint(on);
  }

  function printState(o: Order) {
    if (!directPrint) return o.printed ? 'Bon gedruckt' : printerDown ? 'Bon wartet auf Drucker' : 'Bon wird gedruckt …';
    const parts = [o.printed ? 'Epson ✓' : printerDown ? 'Epson wartet' : 'Epson …'];
    if (o.lines.some((l) => l.station === 'kueche')) parts.push(o.printedK ? 'Küche ✓' : 'Küche …');
    if (o.lines.some((l) => l.station === 'bar')) parts.push(o.printedB ? 'Bar ✓' : 'Bar …');
    return parts.join(' · ');
  }

  const printing = !printerDown && orders.some((o) => !o.printed && o.pickupAt && o.status !== 'sent' && o.status !== 'rejected');
  const waitingBons = orders.filter((o) => !o.printed && o.pickupAt && o.status !== 'sent' && o.status !== 'rejected').length;
  const receipt = lastPrinted ? orders.find((o) => o.no === lastPrinted.no) ?? null : null;
  const printedCount = orders.filter((o) => o.printed && o.status !== 'rejected').length;

  const dayOrders = orders.filter((o) => o.status !== 'sent' && o.status !== 'rejected');
  const dayRevenue = dayOrders.reduce((s, o) => s + o.total, 0);
  const dayRejected = orders.filter((o) => o.status === 'rejected').length;
  const latestNo = orders.length ? Math.max(...orders.map((o) => o.no)) : null;

  function openReport() {
    setReportOpen(true);
    setReportKind(printerDown ? 'Drucker druckt nicht' : '');
    setReportText('');
    setReportSent(false);
  }

  // ── Geführte Vorführung ─────────────────────────────────
  /** Gast-Bestellung vom Handy, auch wenn das Formular gerade unvollständig ist. */
  function tourGuestOrder() {
    setPaused(false);
    setView('order');
    const lines = cartCount ? cartLines : linesOf([['lamien', 1, { v: ['mit Rind'] }], ['xiao-long-bao', 1]]);
    const g = formOk
      ? { name: guest.name.trim(), email: emailOk ? email : '', phone: phoneOk ? phone : '' }
      : { name: 'Anna Berger', email: 'anna.berger@example.com', phone: '' };
    const no = noRef.current++;
    receive({
      no, mine: true, name: g.name, contact: [g.phone, g.email].filter(Boolean).join(' · '), notify: g.email || g.phone,
      channel: g.email ? 'E-Mail' : 'SMS', lines, note: guest.note.trim(), total: sumOf(lines),
      sentAt: Date.now(), status: 'sent', printed: false, ...needs(lines),
    });
    setMyNo(no);
  }

  const TOUR: { focus: 'phone' | 'tablet' | 'printer'; title: string; text: string; run: () => void }[] = [
    {
      focus: 'phone', title: 'Ein Gast bestellt',
      text: 'Anna bestellt am Handy auf godctower.com: Gerichte wählen, Name und E-Mail, fertig. Kein Konto, keine fremde Plattform.',
      run: tourGuestOrder,
    },
    {
      focus: 'tablet', title: 'Das Tablet piept',
      text: 'Die Bestellung ist sofort am Tablet, mit Ton und rotem Rahmen. Lisa wählt die Zeit und nimmt an. Der Bon druckt, Anna bekommt die Abholzeit per E-Mail.',
      run: () => {
        const o = orders.find((x) => x.mine && x.status === 'sent');
        if (o) acceptWith(o.no, 20);
        setSelected(null);
      },
    },
    {
      focus: 'tablet', title: 'Mittags-Rush',
      text: 'Drei Bestellungen kurz hintereinander, darunter ein Büro mit sieben Gerichten. Lisa schaltet den Rush-Modus ein: Neue Gäste sehen gleich eine längere Abholzeit.',
      run: () => { setPaused(false); setRush(true); lunchRush(true); },
    },
    {
      focus: 'printer', title: 'Von oben nach unten abarbeiten',
      text: 'Lisa nimmt eine Bestellung nach der anderen an. Der Epson gibt die Bons der Reihe nach aus, die Küche hat alles auf Papier.',
      run: () => {
        orders.filter((o) => o.status === 'sent').sort((a, b) => a.sentAt - b.sentAt)
          .forEach((o, i) => setTimeout(() => acceptWith(o.no, 30), i * 900));
        setSelected(null);
      },
    },
    {
      focus: 'printer', title: 'Der Drucker fällt aus',
      text: 'Papier leer oder Bluetooth getrennt. Die nächste Bestellung kommt trotzdem an und ist sicher gespeichert. Das Tablet sagt Bescheid, und Hango wird automatisch informiert.',
      run: () => {
        setPrinterDown(true);
        setTimeout(() => {
          const no = otherOrder(OTHER_GUESTS[3]);
          setTimeout(() => acceptWith(no, 30), 1600);
        }, 700);
      },
    },
    {
      focus: 'printer', title: 'Drucker wieder da',
      text: 'Sobald der Drucker wieder läuft, kommt der wartende Bon von selbst. Nichts ist verloren gegangen.',
      run: () => setPrinterDown(false),
    },
    {
      focus: 'printer', title: 'Ausbaustufe: direkt in Küche und Bar',
      text: 'Optional: Online-Bestellungen kommen direkt auf euren Metapace-Druckern heraus. Das Essen in der Küche, die Getränke an der Bar. Niemand muss Bons tragen.',
      run: () => {
        if (!directPrint) toggleDirect();
        setTimeout(() => {
          const no = otherOrder(OTHER_GUESTS[2]);
          setTimeout(() => acceptWith(no, 30), 1500);
        }, 600);
      },
    },
    {
      focus: 'tablet', title: 'Tischreservierung',
      text: 'Auch Tisch-Anfragen laufen nicht mehr über GloriaFood. Sie piepen am gleichen Tablet, Lisa bestätigt mit einem Tipp, der Gast bekommt eine E-Mail. Samstage und Feiertage sind automatisch gesperrt.',
      run: () => {
        const id = otherRes(1);
        setSelectedRes(id);
        setTimeout(() => updateRes(id, { status: 'confirmed' }), 1800);
      },
    },
    {
      focus: 'tablet', title: 'Problem melden',
      text: 'Wenn doch etwas komisch ist: ein Knopf am Tablet. Lisa tippt an, was los ist. Foto, Uhrzeit und Gerätestatus schicken wir automatisch mit.',
      run: () => { openReport(); setReportKind('Drucker druckt nicht'); },
    },
    {
      focus: 'phone', title: 'Abholen und zahlen',
      text: 'Annas Essen ist fertig: Sie bekommt „Abholbereit“, holt ab und zahlt an der Kasse wie bisher. Unten am Tablet steht der Tagesumsatz.',
      run: () => {
        setReportOpen(false);
        setView('order');
        setSelectedRes(null);
        // Die Bestellung, die das Handy gerade zeigt; sonst irgendeine eigene, noch offene.
        const open = (x: Order) => x.mine && (x.status === 'accepted' || x.status === 'ready');
        const o = orders.find((x) => x.no === myNo && open(x)) ?? orders.find(open);
        if (!o) return;
        update(o.no, { status: 'ready' });
        setSelected(o.no);
        setTimeout(() => update(o.no, { status: 'done' }), 2500);
      },
    },
  ];

  function startTour() {
    newGuestOrder();
    newReservation();
    setView('order');
    setSelectedRes(null);
    setRush(false);
    setPaused(false);
    setPrinterDown(false);
    setDirectPrint(false);
    setReportOpen(false);
    setSelected(null);
    setTour(0);
    setTourRan(false);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function runTourStep() {
    if (tour === null) return;
    TOUR[tour].run();
    setTourRan(true);
  }
  function nextTourStep() {
    if (tour === null) return;
    setTourRan(false);
    setTour(tour < TOUR.length - 1 ? tour + 1 : null);
  }
  const focus = tour === null ? null : TOUR[tour].focus;
  const deviceClass = (d: 'phone' | 'tablet' | 'printer') =>
    focus === null ? '' : focus === d ? ' is-focus' : ' is-dim';

  /** Name und E-Mail oder Telefon: gleich beim Bestellen und beim Reservieren. */
  const guestFields = (shown: boolean, why: string) => (
    <>
      <label className="bd-site-field">
        <span>Name *</span>
        <input value={guest.name} autoComplete="name" aria-invalid={shown && !nameOk}
          onChange={(e) => setGuest({ ...guest, name: e.target.value })} />
      </label>
      {shown && !nameOk && <p className="bd-site-err">Bitte gib deinen Namen an.</p>}

      <fieldset className={'bd-site-contact' + (shown && !contactOk ? ' is-bad' : '')}>
        <legend>E-Mail oder Telefon * <em>eines reicht</em></legend>
        <label className="bd-site-field">
          <span>E-Mail</span>
          <input type="email" inputMode="email" autoComplete="email" value={guest.email} aria-invalid={emailBad}
            placeholder="name@beispiel.at" onChange={(e) => setGuest({ ...guest, email: e.target.value })} />
        </label>
        {emailBad && <p className="bd-site-err">Diese E-Mail-Adresse stimmt noch nicht.</p>}
        <label className="bd-site-field">
          <span>Telefon</span>
          <input type="tel" inputMode="tel" autoComplete="tel" value={guest.phone} aria-invalid={phoneBad}
            placeholder="+43 …" onChange={(e) => setGuest({ ...guest, phone: e.target.value })} />
        </label>
        {phoneBad && <p className="bd-site-err">Diese Nummer ist zu kurz.</p>}
        {shown && !emailOk && !phoneOk && !emailBad && !phoneBad && <p className="bd-site-err">Bitte E-Mail oder Telefonnummer angeben, {why}</p>}
        {contactOk && <p className="bd-site-hint">Bestätigung kommt per {channel}.</p>}
      </fieldset>
    </>
  );

  const orderGroup = (g: (typeof groups)[number]) => (
    <div key={g.key} className="bd-queue-group">
      <p className="bd-queue-label">{g.label} <span>{g.list.length}</span></p>
      {g.list.map((o) => (
        <button key={o.no} type="button"
          className={'bd-q bd-q--' + o.status + (current?.no === o.no ? ' is-current' : '')}
          onClick={() => { setSelected(o.no); setSelectedRes(null); }} aria-current={current?.no === o.no}>
          <span className="bd-q-top">
            <b>#{o.no}</b>
            {o.mine && <span className="bd-q-mine">Handy</span>}
            <span className="bd-q-when">
              {o.status === 'sent' && now ? countdown(AUTO_REJECT_MS - (now - o.sentAt))
                : (o.status === 'accepted' || o.status === 'ready') && o.pickupAt ? clock(o.pickupAt)
                : o.status === 'rejected' ? 'abgelehnt' : 'bezahlt'}
            </span>
          </span>
          <span className="bd-q-name">{o.name}</span>
          <span className="bd-q-meta">{countOf(o.lines)} Artikel · € {fmt(o.total)}</span>
        </button>
      ))}
    </div>
  );

  const resGroup = (key: string, label: string, list: Reservation[]) =>
    list.length > 0 && (
      <div key={key} className="bd-queue-group">
        <p className="bd-queue-label">{label} <span>{list.length}</span></p>
        {list.map((r) => (
          <button key={r.id} type="button"
            className={'bd-q bd-q--res bd-q--res-' + r.status + (currentRes?.id === r.id ? ' is-current' : '')}
            onClick={() => setSelectedRes(r.id)} aria-current={currentRes?.id === r.id}>
            <span className="bd-q-top">
              <b>R{r.id}</b>
              <span className="bd-q-tag">Tisch</span>
              {r.mine && <span className="bd-q-mine">Handy</span>}
              <span className="bd-q-when">{r.time}</span>
            </span>
            <span className="bd-q-name">{r.name}</span>
            <span className="bd-q-meta">{r.day} · {r.persons} Pers.{r.status === 'declined' ? ' · abgesagt' : ''}</span>
          </button>
        ))}
      </div>
    );

  return (
    <div className={'bd' + (tour !== null ? ' has-tour' : '')}>
      <header className="bd-top">
        <div className="bd-wrap bd-top-row">
          <img className="bd-logo" src="/ramien-go-logo.png" alt={BRAND.name} />
          <span className="bd-top-tag">Demo · nur zur Ansicht</span>
        </div>
      </header>

      <main>
        <section className="bd-wrap bd-hero">
          <p className="bd-eyebrow">Für Lisa · {BRAND.name} {BRAND.place}</p>
          <h1 className="bd-title">Online bestellen.<br />Direkt bei euch.</h1>
          <p className="bd-lead">
            GloriaFood wird am 30. April 2027 eingestellt, ein Umstieg kommt also so oder so. Hier siehst du,
            wie es mit uns laufen würde: auf eurer eigenen Website, mit eurem Tablet und eurem Epson-Drucker im Lokal und mit
            uns als direktem Ansprechpartner. Probier es unten aus.
          </p>
          <button type="button" className="bd-btn bd-btn--red bd-hero-cta" onClick={startTour}>Vorführung starten · 2 Minuten</button>
        </section>

        {/* ── Ihre drei Fragen ───────────────────────────────── */}
        <section className="bd-wrap bd-qa" aria-labelledby="fragen">
          <h2 id="fragen" className="bd-h2">Deine drei Fragen</h2>
          <div className="bd-qa-grid">
            <a className="bd-qa-card" href="#umstieg">
              <span className="bd-qa-no">1</span>
              <h3>Funktioniert es sofort?</h3>
              <p>Ja, und ohne Risiko. Wir testen eine Woche parallel zu GloriaFood. Erst wenn alles sitzt, stellen wir um, und bis dahin ist GloriaFood mit einem Klick zurück.</p>
              <span className="bd-qa-more">Der Umstieg ↓</span>
            </a>
            <a className="bd-qa-card" href="#ausgereift">
              <span className="bd-qa-no">2</span>
              <h3>Denkt es an Dinge, an die ich nicht denke?</h3>
              <p>Von der automatischen Absage bis zum Schutz vor Fake-Bestellungen: Unten steht alles, was eine ausgereifte Bestell-Software können muss. Vieles davon kannst du live ausprobieren.</p>
              <span className="bd-qa-more">Alle Funktionen ↓</span>
            </a>
            <a className="bd-qa-card" href="#hilfe">
              <span className="bd-qa-no">3</span>
              <h3>Was, wenn etwas nicht geht?</h3>
              <p>Du musst nichts erklären. Ein Knopf am Tablet schickt uns alles, was wir brauchen. Fällt Drucker oder Verbindung aus, merken wir es oft, bevor du es merkst.</p>
              <span className="bd-qa-more">So meldest du ein Problem ↓</span>
            </a>
          </div>
        </section>

        {/* ── Ablauf ─────────────────────────────────────────── */}
        <section className="bd-wrap" aria-labelledby="ablauf">
          <h2 id="ablauf" className="bd-h2">Der Ablauf</h2>
          <ol className="bd-pipe">
            {STEPS.map((step, i) => ({
              ...step,
              ...(directPrint && step.key === 'print'
                ? { who: 'Küche & Bar', title: 'Bons kommen in Küche und Bar', text: 'Abholbon am Epson, das Essen direkt in der Küche, Getränke an der Bar. Niemand muss Bons tragen.' }
                : {}),
            })).map((s, i) => (
              <li key={s.key} className={'bd-step' + (i < activeStep ? ' is-done' : '') + (i === activeStep ? ' is-now' : '')}>
                <span className="bd-step-no">{i + 1}</span>
                <span className="bd-step-who">{s.who}</span>
                <strong className="bd-step-title">{s.title}</strong>
                <span className="bd-step-text">{s.text}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Live-Demo ──────────────────────────────────────── */}
        <section className="bd-wrap bd-live" aria-labelledby="live">
          <div className="bd-live-head">
            <div>
              <h2 id="live" className="bd-h2">Live ausprobieren</h2>
              <p className="bd-sub">Links bestellst du als Gast aus eurer echten Abendkarte oder fragst einen Tisch an. Mit „Mittags-Rush“ kommen drei weitere Bestellungen dazu.</p>
            </div>
            <div className="bd-live-tools">
              <button type="button" className="bd-btn bd-btn--cream" onClick={startTour}>Vorführung starten</button>
              <button type="button" className="bd-btn bd-btn--red" onClick={() => lunchRush()} disabled={paused}>Mittags-Rush: 3 Bestellungen</button>
              <button type="button" className={'bd-btn bd-btn--ghost' + (printerDown ? ' is-alert' : '')} onClick={() => setPrinterDown((d) => !d)} aria-pressed={printerDown}>
                {printerDown ? 'Drucker wieder einschalten' : 'Störung zeigen: Drucker aus'}
              </button>
              <button type="button" className={'bd-btn bd-btn--ghost' + (directPrint ? ' is-on' : '')} onClick={toggleDirect} aria-pressed={directPrint}>
                {directPrint ? 'Ausbaustufe an: Küche & Bar' : 'Ausbaustufe: Küche & Bar direkt'}
              </button>
            </div>
          </div>

          <div className="bd-stage" ref={stageRef}>
            {/* Handy des Gasts */}
            <div className={'bd-device' + deviceClass('phone')}>
              <p className="bd-device-label">1 · Handy des Gasts</p>
              <div className="bd-phone">
                <div className="bd-phone-notch" />
                <div className="bd-phone-screen bd-site" ref={screenRef} onScroll={onScreenScroll}>
                  <div className="bd-site-bar">
                    <span className="bd-site-burger" aria-hidden><i /><i /></span>
                    <img src="/ramien-go-logo.png" alt="" />
                    <span className="bd-site-bag" aria-hidden>
                      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 8h14l-1.2 12H6.2L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
                      {cartCount > 0 && phoneStatus === 'browsing' && <b>{cartCount}</b>}
                    </span>
                  </div>

                  <div className="bd-site-switch" role="tablist" aria-label="Bestellen oder reservieren">
                    <button type="button" role="tab" aria-selected={view === 'order'} className={view === 'order' ? 'is-on' : ''} onClick={() => setView('order')}>Bestellen</button>
                    <button type="button" role="tab" aria-selected={view === 'reserve'} className={view === 'reserve' ? 'is-on' : ''} onClick={() => setView('reserve')}>Tisch reservieren</button>
                  </div>

                  {view === 'order' && phoneStatus === 'browsing' && (
                    <>
                      <div className="bd-site-hero">
                        <p className="bd-site-kicker">Online bestellen · Abholung</p>
                        <h3 className="bd-site-title">Was darf’s<br />heute sein?</h3>
                        <p className="bd-site-lead">Frisch gekocht im DC Tower. Abholung im Erdgeschoss, fertig in ca. {defaultPrep} Min. Allergene stehen bei jedem Gericht.</p>
                      </div>
                      {paused && <p className="bd-site-banner is-warn">Online-Bestellung ist gerade pausiert. Bitte in ein paar Minuten nochmal versuchen.</p>}
                      {!paused && rush && <p className="bd-site-banner">Gerade viel los bei uns: Abholung in ca. {defaultPrep} Min.</p>}

                      <nav className="bd-site-cats" aria-label="Kategorien">
                        {ORDER_CATS.map((c) => (
                          <button key={c.id} type="button" className={activeCat === c.id ? 'is-on' : ''}
                            onClick={() => scrollScreenTo(screenRef.current?.querySelector<HTMLElement>(`[data-cat="${c.id}"]`) ?? null)}>
                            {c.label}
                          </button>
                        ))}
                      </nav>

                      {ORDER_CATS.map((c) => (
                        <section key={c.id} className="bd-site-section" data-cat={c.id}>
                          <h4 className="bd-site-group">{c.label}</h4>
                          {c.intro && <p className="bd-site-intro">{c.intro}</p>}
                          <ul className="bd-site-dishes">
                            {ORDER_ITEMS.filter((m) => m.cat === c.id).map((m) => {
                              const n = qtyOf(m.id);
                              const simple = m.groups.length === 0;
                              const letters = allergensOf(m);
                              const vary = allergensVary(m);
                              return (
                                <li key={m.id} className={'bd-site-dish' + (n ? ' is-in' : '')}>
                                  {m.img ? (
                                    <img src={imageLoader({ src: m.img, width: 480 })} alt="" loading="lazy" />
                                  ) : (
                                    <span className="bd-site-noimg" aria-hidden>
                                      {m.station === 'bar' ? (
                                        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M6 4h12l-1.6 16.2a1 1 0 0 1-1 .8H8.6a1 1 0 0 1-1-.8L6 4Z" /><path d="M6.6 10h10.8" /></svg>
                                      ) : (
                                        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 12h18a9 8 0 0 1-18 0Z" /><path d="M9 20h6" /><path d="M8.5 8.5c0-1.2 1-1.2 1-2.5M12 8.5c0-1.2 1-1.2 1-2.5M15.5 8.5c0-1.2 1-1.2 1-2.5" /></svg>
                                      )}
                                    </span>
                                  )}
                                  <div className="bd-site-copy">
                                    <h5>{m.label}</h5>
                                    {m.detail && <p>{m.detail}</p>}
                                    {m.tags && (
                                      <span className="bd-site-tags">
                                        {m.tags.map((t) => <span key={t} className={'bd-site-tag bd-site-tag--' + t}>{TAG_LABEL[t]}</span>)}
                                      </span>
                                    )}
                                    {(letters.length > 0 || vary) && (
                                      <p className="bd-site-allergens" title={letters.map((l) => `${l}: ${ALLERGENS[l]}`).join(', ')}>
                                        Allergene {letters.join(' ')}{vary ? `${letters.length ? ' +' : ''} je nach Einlage` : ''}
                                      </p>
                                    )}
                                    <div className="bd-site-buy">
                                      <span className="bd-site-price">{m.fromPrice ? 'ab ' : ''}€ {fmt(m.price)}</span>
                                      {simple && n > 0 ? (
                                        <span className="bd-site-stepper">
                                          <button type="button" onClick={() => addEntry(m.id, {}, -1)} aria-label={`${m.label}: eins weniger`}>−</button>
                                          <span>{n}</span>
                                          <button type="button" onClick={() => addEntry(m.id, {}, 1)} aria-label={`${m.label}: eins mehr`}>+</button>
                                        </span>
                                      ) : (
                                        <button type="button" className={'bd-site-add' + (n > 0 ? ' has-n' : '')}
                                          onClick={() => (simple ? addEntry(m.id, {}, 1) : setSheetItem(m.id))}
                                          aria-label={simple ? `${m.label} in den Warenkorb` : `${m.label}: auswählen${n > 0 ? `, ${n} im Warenkorb` : ''}`}>
                                          +{n > 0 && <b className="bd-site-add-n" aria-hidden>{n}</b>}
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        </section>
                      ))}

                      <details className="bd-site-allergen-key">
                        <summary>Allergene erklärt</summary>
                        <dl>
                          {Object.entries(ALLERGENS).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
                        </dl>
                        <p>Fragen zu Allergenen? Ruf uns an: {CONTACT.phone}</p>
                      </details>

                      <section className="bd-site-checkout" ref={checkoutRef}>
                        <h4 className="bd-site-group">Deine Bestellung</h4>
                        {cartLines.length ? (
                          <ul className="bd-site-lines">
                            {cartLines.map((l) => (
                              <li key={l.id}>
                                <span>{l.qty}×</span>
                                <span className="bd-site-line-name">{l.name}{l.opts && <small>{l.opts.join(' · ')}</small>}</span>
                                <b>€ {fmt(l.price * l.qty)}</b>
                                <span className="bd-site-line-step">
                                  <button type="button" onClick={() => stepLine(l.id, -1)} aria-label={`${l.name}: eins weniger`}>−</button>
                                  <button type="button" onClick={() => stepLine(l.id, 1)} aria-label={`${l.name}: eins mehr`}>+</button>
                                </span>
                              </li>
                            ))}
                            <li className="bd-site-sum"><span />Summe<b>€ {fmt(cartTotal)}</b></li>
                          </ul>
                        ) : (
                          <p className="bd-site-empty">Noch nichts im Warenkorb.</p>
                        )}

                        {guestFields(tried, 'damit wir dir die Abholzeit schicken können.')}

                        <label className="bd-site-field">
                          <span>Anmerkung</span>
                          <input value={guest.note} placeholder="z. B. ohne Koriander" onChange={(e) => setGuest({ ...guest, note: e.target.value })} />
                        </label>

                        <p className="bd-site-hint">Abholung: {CONTACT.building}<br />Zahlung bei Abholung, bar oder Karte. Alle Preise inkl. USt.</p>
                        <p className="bd-site-legal">
                          Es gelten unsere Bestellbedingungen. Wie wir deine Daten verwenden, steht in der{' '}
                          <a href="/datenschutz/" target="_blank" rel="noopener">Datenschutzerklärung</a>.
                        </p>
                        <button type="button" className="bd-site-btn bd-site-btn--two" disabled={!cartCount || paused} onClick={placeOrder}>
                          Zahlungspflichtig bestellen
                          <small>€ {fmt(cartTotal)} · Zahlung bei Abholung</small>
                        </button>
                      </section>

                      {cartCount > 0 && (
                        <button type="button" className={'bd-site-cartbar' + (atCheckout ? ' is-hidden' : '')} onClick={() => scrollScreenTo(checkoutRef.current)} tabIndex={atCheckout ? -1 : 0}>
                          <span className="bd-site-cartbar-count">{cartCount}</span>
                          Zur Bestellung
                          <b>€ {fmt(cartTotal)}</b>
                        </button>
                      )}
                    </>
                  )}

                  {view === 'order' && myOrder && myOrder.status === 'sent' && (
                    <div className="bd-site-state">
                      <span className="bd-site-spinner" aria-hidden />
                      <p className="bd-site-kicker">Bestellung #{myOrder.no}</p>
                      <h3 className="bd-site-title">Gesendet.</h3>
                      <p className="bd-site-lead">Das Restaurant bestätigt gleich und sagt dir die Abholzeit.</p>
                    </div>
                  )}

                  {view === 'order' && myOrder && (myOrder.status === 'accepted' || myOrder.status === 'ready') && myOrder.pickupAt && (
                    <div className="bd-site-state">
                      <span className={'bd-site-mark' + (myOrder.status === 'ready' ? ' is-ready' : '')} aria-hidden>✓</span>
                      <p className="bd-site-kicker">Bestellung #{myOrder.no}</p>
                      <h3 className="bd-site-title">{myOrder.status === 'ready' ? 'Abholbereit!' : 'Bestätigt.'}</h3>
                      <p className="bd-site-lead">
                        {myOrder.status === 'ready' ? 'Deine Bestellung wartet im Lokal auf dich.' : <>Abholung um <b>{clock(myOrder.pickupAt)} Uhr</b>.</>}
                      </p>
                      <div className="bd-site-msg">
                        <span>{myOrder.channel} an {myOrder.notify}</span>
                        {myOrder.status === 'ready'
                          ? `Hallo ${firstName}, deine Bestellung #${myOrder.no} ist fertig. Bis gleich!`
                          : `Hallo ${firstName}, danke! Deine Bestellung #${myOrder.no} ist um ${clock(myOrder.pickupAt)} abholbereit.`}
                      </div>
                      <p className="bd-site-hint">{CONTACT.building}, {CONTACT.street}<br />Zahlung bei Abholung · € {fmt(myOrder.total)}</p>
                    </div>
                  )}

                  {view === 'order' && myOrder && myOrder.status === 'done' && (
                    <div className="bd-site-state">
                      <span className="bd-site-mark is-ready" aria-hidden>♥</span>
                      <p className="bd-site-kicker">Bestellung #{myOrder.no}</p>
                      <h3 className="bd-site-title">Guten Appetit!</h3>
                      <p className="bd-site-lead">Danke, dass du bei uns bestellt hast.</p>
                      <button type="button" className="bd-site-again" onClick={newGuestOrder}>Nochmal bestellen</button>
                    </div>
                  )}

                  {view === 'order' && myOrder && myOrder.status === 'rejected' && (
                    <div className="bd-site-state">
                      <span className="bd-site-mark is-no" aria-hidden>!</span>
                      <p className="bd-site-kicker">Bestellung #{myOrder.no}</p>
                      <h3 className="bd-site-title">Leider nicht möglich.</h3>
                      <p className="bd-site-lead">Grund: {myOrder.reason}. Es wurde nichts verrechnet.</p>
                      <p className="bd-site-hint">Diese Info kam auch per {myOrder.channel}.<br />Fragen? {CONTACT.phone}</p>
                      <button type="button" className="bd-site-again" onClick={newGuestOrder}>Zurück zur Karte</button>
                    </div>
                  )}

                  {/* Tischreservierung: Anfrage, Lisa bestätigt am Tablet */}
                  {view === 'reserve' && !myRes && (
                    <>
                      <div className="bd-site-hero">
                        <p className="bd-site-kicker">Tisch reservieren</p>
                        <h3 className="bd-site-title">Wann kommt<br />ihr vorbei?</h3>
                        <p className="bd-site-lead">Du schickst eine Anfrage, wir bestätigen sie meistens innerhalb weniger Minuten.</p>
                      </div>
                      <section className="bd-site-checkout bd-site-resform">
                        <fieldset className="bd-site-pick">
                          <legend>Tag</legend>
                          <div className="bd-site-chips">
                            {days.map((d) => {
                              const open = pickable.includes(d);
                              return (
                                <button key={d.key} type="button" disabled={!open}
                                  className={resDayObj?.key === d.key ? 'is-on' : ''}
                                  title={d.closed ? `${d.closed}: geschlossen` : open ? undefined : 'heute keine Zeiten mehr frei'}
                                  onClick={() => { setResDay(d.key); setResTime(null); }}>
                                  {d.label}
                                  {d.closed && <small>{d.closed === 'Samstag' ? 'zu' : d.closed}</small>}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>
                        <fieldset className="bd-site-pick">
                          <legend>Uhrzeit</legend>
                          <div className="bd-site-chips">
                            {slots.map((t) => (
                              <button key={t} type="button" className={resTime === t ? 'is-on' : ''} onClick={() => setResTime(t)}>{t}</button>
                            ))}
                          </div>
                          {resTried && !timeOk && <p className="bd-site-err">Bitte wähle eine Uhrzeit.</p>}
                        </fieldset>
                        <div className="bd-site-persons">
                          <span>Personen</span>
                          <span className="bd-site-stepper">
                            <button type="button" onClick={() => setResPersons((p) => Math.max(1, p - 1))} aria-label="eine Person weniger">−</button>
                            <span>{resPersons}</span>
                            <button type="button" onClick={() => setResPersons((p) => Math.min(MAX_PERSONS, p + 1))} disabled={resPersons >= MAX_PERSONS} aria-label="eine Person mehr">+</button>
                          </span>
                        </div>
                        {resPersons >= MAX_PERSONS && <p className="bd-site-hint">Mehr als {MAX_PERSONS} Personen? Ruf uns an: {CONTACT.phone}</p>}

                        {guestFields(resTried, 'damit wir dir den Tisch bestätigen können.')}

                        <label className="bd-site-field">
                          <span>Anmerkung</span>
                          <input value={resNote} placeholder="z. B. Kinderstuhl, Geburtstag" onChange={(e) => setResNote(e.target.value)} />
                        </label>
                        <p className="bd-site-hint">Die Reservierung ist kostenlos. Wenn ihr nicht kommen könnt, sag bitte kurz ab: {CONTACT.phone}</p>
                        <button type="button" className="bd-site-btn" onClick={requestTable}>Tisch anfragen</button>
                      </section>
                    </>
                  )}

                  {view === 'reserve' && myRes && (
                    <div className="bd-site-state">
                      {myRes.status === 'sent' && (
                        <>
                          <span className="bd-site-spinner" aria-hidden />
                          <p className="bd-site-kicker">Anfrage R{myRes.id}</p>
                          <h3 className="bd-site-title">Angefragt.</h3>
                          <p className="bd-site-lead">Tisch für {myRes.persons} am <b>{myRes.day} um {myRes.time} Uhr</b>. Das Restaurant bestätigt gleich.</p>
                        </>
                      )}
                      {myRes.status === 'confirmed' && (
                        <>
                          <span className="bd-site-mark is-ready" aria-hidden>✓</span>
                          <p className="bd-site-kicker">Reservierung R{myRes.id}</p>
                          <h3 className="bd-site-title">Tisch bestätigt.</h3>
                          <p className="bd-site-lead"><b>{myRes.day} um {myRes.time} Uhr</b> · {myRes.persons} {myRes.persons === 1 ? 'Person' : 'Personen'}</p>
                          <div className="bd-site-msg">
                            <span>{myRes.channel} an {myRes.notify}</span>
                            {`Hallo ${myRes.name.split(' ')[0]}, dein Tisch für ${myRes.persons} am ${myRes.day} um ${myRes.time} Uhr ist reserviert. Bis bald im DC Tower!`}
                          </div>
                          <p className="bd-site-hint">{CONTACT.building}, {CONTACT.street}</p>
                          <button type="button" className="bd-site-again" onClick={newReservation}>Noch einen Tisch anfragen</button>
                        </>
                      )}
                      {myRes.status === 'declined' && (
                        <>
                          <span className="bd-site-mark is-no" aria-hidden>!</span>
                          <p className="bd-site-kicker">Anfrage R{myRes.id}</p>
                          <h3 className="bd-site-title">Leider nicht möglich.</h3>
                          <p className="bd-site-lead">{myRes.reason}.</p>
                          <p className="bd-site-hint">Diese Info kam auch per {myRes.channel}.<br />Fragen? {CONTACT.phone}</p>
                          <button type="button" className="bd-site-again" onClick={newReservation}>Andere Zeit wählen</button>
                        </>
                      )}
                    </div>
                  )}
                </div>
                {sheetItem && (
                  <DishSheet key={sheetItem} item={itemById(sheetItem)} onClose={closeSheet}
                    onAdd={(picks, qty) => { addEntry(sheetItem, picks, qty); setSheetItem(null); }} />
                )}
              </div>
            </div>

            {/* Tablet im Lokal */}
            <div className={'bd-device bd-device--tablet' + deviceClass('tablet')}>
              <p className="bd-device-label">2 · Tablet im Lokal (Lisa)</p>
              <div className="bd-tablet">
                <div className="bd-tablet-screen">
                  <div className="bd-tab-bar">
                    <strong>Bestellungen</strong>
                    {newCount > 0 && <span className="bd-new-count">{newCount} neu</span>}
                    <span className={'bd-online' + (paused ? ' is-off' : '')}>{paused ? 'Pausiert' : 'Online'}</span>
                    <span className="bd-tab-clock">{now ? clock(now) : ''}</span>
                    <button type="button" className="bd-help" onClick={openReport}>Problem melden</button>
                  </div>
                  <div className="bd-tab-row">
                    <div className="bd-tab-toggles">
                      <button type="button" className={'bd-toggle' + (rush ? ' is-on' : '')} onClick={() => setRush((r) => !r)} aria-pressed={rush}>
                        Rush-Modus {rush ? 'an' : 'aus'}
                      </button>
                      <button type="button" className={'bd-toggle' + (paused ? ' is-on' : '')} onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
                        {paused ? 'Bestellungen wieder öffnen' : 'Bestellungen pausieren'}
                      </button>
                    </div>
                    <div className="bd-health" aria-label="Gerätestatus">
                      <span className="is-ok">Verbindung</span>
                      <span className={printerDown ? 'is-bad' : 'is-ok'}>Epson (Bluetooth)</span>
                      {directPrint && <span className="is-ok">Küche</span>}
                      {directPrint && <span className="is-ok">Bar</span>}
                      <span className={printerDown ? 'is-muted' : 'is-ok'}>Papier</span>
                    </div>
                  </div>
                  {printerDown && (
                    <p className="bd-alert">
                      <b>Epson-Drucker antwortet nicht.</b> Bestellungen kommen trotzdem an und sind sicher gespeichert.
                      {waitingBons > 0
                        ? ` ${waitingBons} ${waitingBons === 1 ? 'Bon wartet und wird' : 'Bons warten und werden'} automatisch gedruckt, sobald er wieder da ist.`
                        : ' Offene Bons werden automatisch gedruckt, sobald er wieder da ist.'}
                      {directPrint && ' Küche und Bar bekommen ihre Bons trotzdem übers Netzwerk.'}
                      {' '}Hango wurde automatisch informiert.
                    </p>
                  )}

                  <div className="bd-tab-body">
                    {/* Liste: das Dringendste oben */}
                    <nav className="bd-queue" aria-label="Alle Bestellungen und Reservierungen">
                      {groups.filter((g) => g.key === 'sent').map(orderGroup)}
                      {resGroup('res-new', 'Tisch-Anfragen', resNew)}
                      {groups.filter((g) => g.key === 'accepted' || g.key === 'ready').map(orderGroup)}
                      {resGroup('res-booked', 'Reservierungen', resBooked)}
                      {groups.filter((g) => g.key === 'closed').map(orderGroup)}
                    </nav>

                    {/* Details der gewählten Bestellung oder Reservierung */}
                    <div className="bd-detail">
                      {!current && !currentRes && (
                        <div className="bd-tab-empty">
                          <p>Keine offenen Bestellungen.</p>
                          <span>Neue Bestellungen erscheinen hier sofort, mit Ton.</span>
                        </div>
                      )}

                      {current && (
                        <article key={current.no} className={'bd-ticket' + (current.status === 'sent' ? ' is-new' : '')}>
                          <header className="bd-ticket-head">
                            <span className={'bd-badge bd-badge--' + current.status}>{BADGE[current.status]}</span>
                            <strong>#{current.no}</strong>
                            <span>{clock(current.sentAt)} · Abholung</span>
                          </header>
                          <p className="bd-ticket-guest">{current.name} · {current.contact}</p>
                          <ul className="bd-ticket-lines">
                            {current.lines.map((l) => (
                              <li key={l.id}>
                                <b>{l.qty}×</b>
                                <div className="bd-ticket-item">{l.name}{l.opts && <small>{l.opts.join(' · ')}</small>}</div>
                                <span>€ {fmt(l.price * l.qty)}</span>
                              </li>
                            ))}
                          </ul>
                          {current.note && <p className="bd-ticket-note">„{current.note}“</p>}
                          <p className="bd-ticket-total">Summe <b>€ {fmt(current.total)}</b> <span>offen, Zahlung bei Abholung</span></p>

                          {current.status === 'sent' && !rejecting && (
                            <div className="bd-actions">
                              <p className="bd-actions-label">Fertig in</p>
                              <div className="bd-chips">
                                {PREP_TIMES.map((t) => (
                                  <button key={t} type="button" className={'bd-chip' + (prepPick === t ? ' is-on' : '')} onClick={() => setPrepPick(t)} disabled={rush && t < 30}>
                                    {t} Min
                                  </button>
                                ))}
                              </div>
                              <div className="bd-action-row">
                                <button type="button" className="bd-btn bd-btn--green" onClick={() => accept(current)}>Annehmen · {prepPick} Min</button>
                                <button type="button" className="bd-btn bd-btn--ghost-dark" onClick={() => setRejecting(true)}>Ablehnen</button>
                              </div>
                              {now && <p className="bd-auto">Ohne Antwort automatisch abgesagt in {countdown(AUTO_REJECT_MS - (now - current.sentAt))}</p>}
                            </div>
                          )}

                          {current.status === 'sent' && rejecting && (
                            <div className="bd-actions">
                              <p className="bd-actions-label">Warum? Der Gast bekommt den Grund.</p>
                              <div className="bd-chips">
                                {REJECT_REASONS.map((r) => (
                                  <button key={r} type="button" className="bd-chip" onClick={() => reject(current, r)}>{r}</button>
                                ))}
                              </div>
                              <button type="button" className="bd-link" onClick={() => setRejecting(false)}>Zurück</button>
                            </div>
                          )}

                          {current.status === 'accepted' && current.pickupAt && (
                            <div className="bd-actions">
                              <p className="bd-actions-label">
                                Abholung um {clock(current.pickupAt)} · {printState(current)}
                              </p>
                              <div className="bd-action-row">
                                <button type="button" className="bd-btn bd-btn--green" onClick={() => update(current.no, { status: 'ready' })}>Fertig, Gast benachrichtigen</button>
                                <button type="button" className="bd-btn bd-btn--ghost-dark" onClick={() => update(current.no, { printed: false })}>Bon nochmal drucken</button>
                              </div>
                            </div>
                          )}

                          {current.status === 'ready' && (
                            <div className="bd-actions">
                              <p className="bd-kasse">In die Registrierkasse tippen: <b>€ {fmt(current.total)}</b></p>
                              <button type="button" className="bd-btn bd-btn--green" onClick={() => { update(current.no, { status: 'done' }); setSelected(null); }}>Abgeholt und bezahlt</button>
                            </div>
                          )}

                          {current.status === 'rejected' && <p className="bd-ticket-note">Abgelehnt: {current.reason}. Gast wurde per {current.channel} informiert.</p>}
                          {current.status === 'done' && <p className="bd-ticket-note">Abgeholt und bezahlt.</p>}
                        </article>
                      )}

                      {currentRes && (
                        <article key={'r' + currentRes.id} className={'bd-ticket bd-ticket--res' + (currentRes.status === 'sent' ? ' is-new' : '')}>
                          <header className="bd-ticket-head">
                            <span className={'bd-badge bd-badge--res-' + currentRes.status}>{RES_BADGE[currentRes.status]}</span>
                            <strong>R{currentRes.id}</strong>
                            <span>angefragt {clock(currentRes.sentAt)}</span>
                          </header>
                          <p className="bd-res-when">
                            <b>{currentRes.day}</b> · {currentRes.time} Uhr · {currentRes.persons} {currentRes.persons === 1 ? 'Person' : 'Personen'}
                          </p>
                          <p className="bd-ticket-guest">{currentRes.name} · {currentRes.contact}</p>
                          {currentRes.note && <p className="bd-ticket-note">„{currentRes.note}“</p>}

                          {currentRes.status === 'sent' && !resDeclining && (
                            <div className="bd-actions">
                              <div className="bd-action-row">
                                <button type="button" className="bd-btn bd-btn--green" onClick={() => confirmRes(currentRes)}>Tisch bestätigen</button>
                                <button type="button" className="bd-btn bd-btn--ghost-dark" onClick={() => setResDeclining(true)}>Absagen</button>
                              </div>
                              <p className="bd-auto">Die Antwort geht per {currentRes.channel} an den Gast.</p>
                            </div>
                          )}
                          {currentRes.status === 'sent' && resDeclining && (
                            <div className="bd-actions">
                              <p className="bd-actions-label">Warum? Der Gast bekommt den Grund.</p>
                              <div className="bd-chips">
                                {RES_DECLINE.map((r) => (
                                  <button key={r} type="button" className="bd-chip" onClick={() => declineRes(currentRes, r)}>{r}</button>
                                ))}
                              </div>
                              <button type="button" className="bd-link" onClick={() => setResDeclining(false)}>Zurück</button>
                            </div>
                          )}
                          {currentRes.status === 'confirmed' && <p className="bd-ticket-note">Bestätigt. Der Gast wurde per {currentRes.channel} informiert.</p>}
                          {currentRes.status === 'declined' && <p className="bd-ticket-note">Abgesagt: {currentRes.reason}. Der Gast wurde per {currentRes.channel} informiert.</p>}
                        </article>
                      )}
                    </div>
                  </div>

                  <footer className="bd-tab-foot">
                    <span>Heute</span>
                    <b>{dayOrders.length} Bestellungen</b>
                    <b>€ {fmt(dayRevenue)}</b>
                    {dayRejected > 0 && <span>{dayRejected} abgelehnt</span>}
                  </footer>

                  {reportOpen && (
                    <div className="bd-report" role="dialog" aria-modal="true" aria-labelledby="report-title">
                      <div className="bd-report-card">
                        {!reportSent ? (
                          <>
                            <h3 id="report-title">Was ist los?</h3>
                            <div className="bd-chips">
                              {['Tablet bekommt keine Bestellungen', 'Drucker druckt nicht', 'Gericht oder Preis ändern', 'Etwas anderes'].map((k) => (
                                <button key={k} type="button" className={'bd-chip' + (reportKind === k ? ' is-on' : '')} onClick={() => setReportKind(k)}>{k}</button>
                              ))}
                            </div>
                            <label className="bd-report-field">
                              In eigenen Worten <span>(optional, ein Satz reicht)</span>
                              <textarea rows={2} value={reportText} onChange={(e) => setReportText(e.target.value)} placeholder="z. B. seit 12 Uhr kommt nichts mehr" />
                            </label>
                            <div className="bd-report-auto">
                              <p>Schicken wir automatisch mit, damit du nichts erklären musst:</p>
                              <ul>
                                <li>Foto vom Tablet-Bildschirm</li>
                                <li>Uhrzeit {now ? clock(now) : ''} und letzte Bestellung {latestNo ? '#' + latestNo : '—'}</li>
                                <li>Verbindung ok · Drucker {printerDown ? 'antwortet nicht' : 'ok'}</li>
                              </ul>
                            </div>
                            <div className="bd-action-row">
                              <button type="button" className="bd-btn bd-btn--green" disabled={!reportKind} onClick={() => setReportSent(true)}>An Hango senden</button>
                              <button type="button" className="bd-btn bd-btn--ghost-dark" onClick={() => setReportOpen(false)}>Abbrechen</button>
                            </div>
                          </>
                        ) : (
                          <>
                            <span className="bd-report-ok" aria-hidden>✓</span>
                            <h3 id="report-title">Ist bei uns angekommen.</h3>
                            <p>Meldung H-142: {reportKind}. Wir melden uns per WhatsApp, während der Öffnungszeiten innerhalb von 2 Stunden.</p>
                            <p className="bd-report-small">Bestellungen laufen in der Zwischenzeit normal weiter.</p>
                            <button type="button" className="bd-btn bd-btn--green" onClick={() => setReportOpen(false)}>Schließen</button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bondrucker */}
            <div className={'bd-device bd-device--printer' + deviceClass('printer')}>
              <p className="bd-device-label">3 · Epson am Tablet (Bluetooth)</p>
              <div className="bd-printer">
                <div className="bd-printer-body"><span className={'bd-led' + (printerDown ? ' is-down' : printing ? ' is-busy' : '')} /></div>
                <div className="bd-paper-slot">
                  {receipt && receipt.pickupAt && lastPrinted && (
                    // Aufgebaut wie der GloriaFood-Bon, den das Team kennt. Gleicher Bon wie im Bon-Labor (printer-lab/bons.ts).
                    <div className="bd-receipt" key={lastPrinted.seq}>
                      <p className="bd-r-bar">Zahlung bei Abholung</p>
                      <p className="bd-r-bar"><span>Fertig um</span><b>{clock(receipt.pickupAt)}</b></p>
                      <p className="bd-r-bar"><span>Abholung</span><b>#{receipt.no}</b></p>
                      <p className="bd-r-line bd-r-field"><span>Bestellt</span><span>{clock(receipt.sentAt)}</span></p>
                      <p className="bd-r-head">Kundendaten</p>
                      <p className="bd-r-line bd-r-field"><span>Name</span><span>{receipt.name}</span></p>
                      <p className="bd-r-line bd-r-field"><span>{receipt.notify.includes('@') ? 'E-Mail' : 'Telefon'}</span><span>{receipt.notify}</span></p>
                      <p className="bd-r-head">Artikel</p>
                      {receipt.lines.map((l) => (
                        <div key={l.id}>
                          <p className="bd-r-line bd-r-item"><span>{l.qty}× {l.name}</span><span>{fmt(l.price * l.qty)}</span></p>
                          {l.opts?.map((x) => <p key={x} className="bd-r-opt">{x}</p>)}
                        </div>
                      ))}
                      {receipt.note && <p className="bd-r-note">!! {receipt.note}</p>}
                      <hr className="bd-r-dots" />
                      <p className="bd-r-line bd-r-total"><span>Total</span><span>{fmt(receipt.total)} €</span></p>
                      <p className="bd-r-paid"><span>[ ] Bezahlt</span><b>[X] NICHT BEZAHLT</b></p>
                      <p className="bd-r-center bd-r-small">Küchenbon · kein Zahlungsbeleg</p>
                    </div>
                  )}
                </div>
              </div>
              <p className="bd-small bd-printer-hint">
                {printerDown
                  ? `Drucker aus: Nichts geht verloren.${waitingBons ? ` ${waitingBons} ${waitingBons === 1 ? 'Bon wartet' : 'Bons warten'}.` : ''} Schalte ihn oben wieder ein, dann druckt er alles nach.`
                  : `Heute ${printedCount} Bons gedruckt. Der Bon kommt erst, wenn Lisa annimmt, der Reihe nach.`}
              </p>

              {directPrint && (
                <div className="bd-net">
                  <p className="bd-device-label">Ausbaustufe · Metapace (Netzwerk)</p>
                  <div className="bd-net-grid">
                    {([['kueche', lastK], ['bar', lastB]] as const).map(([station, last]) => {
                      const o = last ? orders.find((x) => x.no === last.no) : null;
                      const items = o ? o.lines.filter((l) => l.station === station) : [];
                      const busy = orders.some((x) => x.pickupAt && x.status !== 'sent' && x.status !== 'rejected' && (station === 'kueche' ? !x.printedK : !x.printedB));
                      return (
                        <div key={station} className="bd-net-printer">
                          <div className="bd-net-body"><span>{STATION_LABEL[station]}</span><i className={'bd-led' + (busy ? ' is-busy' : '')} /></div>
                          <div className="bd-net-slot">
                            {o && last && o.pickupAt && (
                              <div className="bd-receipt bd-receipt--mini" key={last.seq}>
                                <p className="bd-r-big">{STATION_LABEL[station].toUpperCase()} #{o.no}</p>
                                <p className="bd-r-center">Abholung {clock(o.pickupAt)}</p>
                                <hr />
                                {items.map((l) => (
                                  <div key={l.id}>
                                    <p><b>{l.qty}×</b> {l.name}</p>
                                    {l.opts?.map((x) => <p key={x} className="bd-r-opt">{x}</p>)}
                                  </div>
                                ))}
                                {station === 'kueche' && o.note && <p className="bd-r-note">!! {o.note}</p>}
                                <hr />
                                <p className="bd-r-center bd-r-small">{o.name}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="bd-small bd-printer-hint">Essen kommt in der Küche heraus, Getränke an der Bar. Beide hängen am Netzwerk und drucken auch, wenn der Epson ausfällt.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── Ausgereift ─────────────────────────────────────── */}
        <section className="bd-wrap bd-notes" id="ausgereift" aria-labelledby="ausgereift-t">
          <h2 id="ausgereift-t" className="bd-h2">Auch an das ist gedacht</h2>
          <p className="bd-sub">Was eine ausgereifte Bestell-Software können muss. ★ heißt: oben live ausprobieren.</p>
          <div className="bd-feat-grid">
            {FEATURES.map((g) => (
              <div key={g.title} className="bd-feat">
                <h3>{g.title}</h3>
                <ul>
                  {g.items.map(([text, live]) => (
                    <li key={text}>{text}{live && <span className="bd-live-star" title="Live in der Demo">★</span>}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ── Hilfe ───────────────────────────────────────────── */}
        <section className="bd-wrap bd-notes" id="hilfe" aria-labelledby="hilfe-t">
          <h2 id="hilfe-t" className="bd-h2">Wenn doch etwas ist</h2>
          <div className="bd-note-grid">
            <div className="bd-note">
              <h3>Ein Knopf statt einer Erklärung</h3>
              <p>„Problem melden“ am Tablet: antippen, was los ist, senden. Foto vom Bildschirm, Uhrzeit, letzte Bestellung und Gerätestatus schicken wir automatisch mit. Probier es oben aus.</p>
            </div>
            <div className="bd-note">
              <h3>Wir merken es oft zuerst</h3>
              <p>Tablet, Verbindung und Drucker melden sich laufend bei uns. Antwortet etwas nicht, bekommen wir eine Nachricht, meistens bevor ein Gast etwas merkt.</p>
            </div>
            <div className="bd-note">
              <h3>Ein fester Ansprechpartner</h3>
              <p>Eine eigene WhatsApp-Gruppe mit Hango. Während der Öffnungszeiten antworten wir innerhalb von 2 Stunden. Kleine Änderungen an Karte und Preisen sind in der Betreuung enthalten.</p>
            </div>
          </div>
        </section>

        {/* ── Umstieg ─────────────────────────────────────────── */}
        <section className="bd-wrap bd-notes" id="umstieg" aria-labelledby="umstieg-t">
          <h2 id="umstieg-t" className="bd-h2">Der Umstieg, ohne Risiko</h2>
          <ol className="bd-plan">
            <li><b>Karte übernehmen</b><span>Wir tragen Gerichte, Varianten, Preise, Allergene und Fotos ein. Du kontrollierst nur.</span></li>
            <li><b>Geräte einrichten</b><span>Euer Tablet und euer Epson-Drucker bleiben. Wir verbinden sie per Bluetooth mit dem neuen System und gehen alles einmal gemeinsam mit dir durch.</span></li>
            <li><b>Testwoche</b><span>Beide Systeme laufen parallel. GloriaFood bleibt die Absicherung, bis alles sitzt.</span></li>
            <li><b>Umstellen</b><span>Der Button „Online bestellen“ zeigt auf das neue System. Fertig, kein Neuanfang für deine Gäste.</span></li>
          </ol>
        </section>
      </main>

      {tour !== null && (
        <div className="bd-tour" role="region" aria-label="Vorführung" aria-live="polite">
          <div className="bd-tour-progress" aria-hidden>
            {TOUR.map((t, i) => <span key={t.title} className={i < tour ? 'is-done' : i === tour ? 'is-now' : ''} />)}
          </div>
          <div className="bd-tour-body">
            <p className="bd-tour-step">Schritt {tour + 1} von {TOUR.length}</p>
            <h3>{TOUR[tour].title}</h3>
            <p>{TOUR[tour].text}</p>
          </div>
          <div className="bd-tour-actions">
            {!tourRan ? (
              <button type="button" className="bd-btn bd-btn--red" onClick={runTourStep}>Zeig es</button>
            ) : (
              <button type="button" className="bd-btn bd-btn--cream" onClick={nextTourStep}>
                {tour < TOUR.length - 1 ? 'Weiter →' : 'Fertig'}
              </button>
            )}
            <button type="button" className="bd-tour-close" onClick={() => setTour(null)}>Beenden</button>
          </div>
        </div>
      )}

      <footer className="bd-wrap bd-foot">
        <p>Demo mit Beispieldaten. Es wird nichts gesendet, gespeichert oder verrechnet.</p>
      </footer>
    </div>
  );
}
