/**
 * Bestellkarte: die echte Karte aus menu-data.ts, bestellbar gemacht.
 *
 * - Einlage oder Größe bestimmt den Preis des Gerichts.
 * - Sauce, Sorte oder „kalt/warm“ ist eine Wahl ohne Aufpreis.
 * - Extras kommen mit Aufpreis dazu.
 * - Allergene: die des Gerichts plus die der gewählten Einlage.
 * - Sushi fehlt, solange Namen und Preise nicht da sind (priceOpen).
 *
 * Annahmen, die mit Lisa abgestimmt werden müssen (Liste in docs/online-bestellung/README.md):
 * welche Extras zu welchen Gerichten passen, welche Getränke es zum Mitnehmen gibt,
 * die Allergene der Getränke (stehen nicht in der Karte) und die Mittagskarte.
 */
import { ALLERGENS, CATEGORIES, DISHES, EXTRAS, POKE_SAUCEN, type Dish, type Tag } from '@/components/menu-data';

export type Station = 'kueche' | 'bar';

export type Choice = { label: string; price?: number; allergens?: string; tags?: Tag[] };

export type OptionGroup = {
  id: string;
  label: string;
  /** one: genau eine Wahl, die erste ist vorausgewählt; many: beliebig viele Extras */
  kind: 'one' | 'many';
  /** Der Preis der Wahl ist der Preis des Gerichts (Einlage, Größe) und steht im Namen. */
  sets?: boolean;
  /** Auf Bon und Tablet „Sauce: Mango“ statt nur „Mango“. */
  showLabel?: boolean;
  choices: Choice[];
};

export type OrderItem = {
  id: string;
  cat: string;
  /** Wie auf der Karte unter der Überschrift, z. B. „Huhn“ unter Gyoza */
  label: string;
  /** Eindeutig auf Bon und Tablet, z. B. „Gyoza Huhn“ */
  name: string;
  detail?: string;
  /** Preis ohne Wahl, bei Einlagen der kleinste */
  price: number;
  fromPrice: boolean;
  allergens?: string;
  tags?: Tag[];
  img?: string;
  station: Station;
  groups: OptionGroup[];
};

/** Gewählte Optionen pro Gruppe, als Labels. */
export type Picks = Record<string, string[]>;

export type OrderLine = { id: string; name: string; qty: number; price: number; station: Station; opts?: string[] };

const intro = (id: string) => CATEGORIES.find((c) => c.id === id)?.intro;

export const ORDER_CATS: { id: string; label: string; intro?: string }[] = [
  { id: 'nudelsuppen', label: 'Nudelsuppen', intro: intro('nudelsuppen') },
  { id: 'main', label: 'Hauptgerichte', intro: 'Alle mit Reis.' },
  { id: 'poke', label: 'Poké Bowls', intro: intro('poke') },
  { id: 'vorspeisen', label: 'Vorspeisen' },
  { id: 'gyoza', label: 'Gyoza', intro: 'Hausgemachte chinesische Teigtaschen.' },
  { id: 'kinder', label: 'Kinder' },
  { id: 'dessert', label: 'Dessert' },
  { id: 'getraenke', label: 'Getränke' },
];

const PREFIX: Record<string, string> = { gyoza: 'Gyoza ', poke: 'Poké Bowl ', kinder: 'Kinder: ' };

const extra = (label: string): Choice => {
  const e = EXTRAS.find((x) => x.label === label);
  if (!e) throw new Error(`Extra fehlt in menu-data.ts: ${label}`);
  return { label, price: e.price };
};

/** Welche Extras wo angeboten werden. Annahme, die Karte sagt nur „quer über die Karte“. */
function extrasFor(d: Dish): Choice[] {
  if (d.cat === 'nudelsuppen') {
    const curry = d.id === 'lamien' || d.id === 'pho' ? [{ label: 'Kokoscurry dazu', price: 1.0, tags: ['scharf'] as Tag[] }] : [];
    return [extra('extra Koriander'), ...curry];
  }
  if (d.cat === 'main') return [extra('extra Jasmin Reis'), extra('extra Sauce'), extra('extra Koriander')];
  if (d.cat === 'poke') return [extra('extra Sauce')];
  if (d.id === 'kinder-crispy-chicken') return [{ label: 'mit Gemüse', price: 1.0 }];
  return [];
}

/** Saucen, die in der Beschreibung zur Wahl stehen. */
const SAUCES: Record<string, string[]> = {
  'knusprige-ente': ['Teriyakisauce', 'Knoblauchsauce'],
  'lachs-gegrillt': ['Mangosauce', 'Teriyakisauce'],
  'kinder-crispy-chicken': ['Mangosauce', 'Teriyakisauce'],
};

function fromDish(d: Dish): OrderItem {
  const groups: OptionGroup[] = [];
  if (d.variants?.length) {
    const pieces = d.variants.every((v) => /Stk\./.test(v.label));
    groups.push({ id: 'v', label: pieces ? 'Menge' : 'Einlage', kind: 'one', sets: true, choices: d.variants });
  }
  if (d.cat === 'poke') groups.push({ id: 'sauce', label: 'Sauce', kind: 'one', showLabel: true, choices: POKE_SAUCEN.map((label) => ({ label })) });
  if (SAUCES[d.id]) groups.push({ id: 'sauce', label: 'Sauce', kind: 'one', choices: SAUCES[d.id].map((label) => ({ label })) });
  const extras = extrasFor(d);
  if (extras.length) groups.push({ id: 'extra', label: 'Extras', kind: 'many', choices: extras });

  const prices = d.variants?.length ? d.variants.map((v) => v.price) : [d.price ?? 0];
  return {
    id: d.id,
    cat: d.cat,
    label: d.name,
    name: (PREFIX[d.cat] ?? '') + d.name,
    detail: d.desc ?? d.sub,
    price: Math.min(...prices),
    fromPrice: new Set(prices).size > 1,
    allergens: d.allergens,
    tags: d.tags,
    img: d.img,
    station: 'kueche',
    groups,
  };
}

const size = (choices: [string, number][]): OptionGroup => ({
  id: 'size', label: 'Größe', kind: 'one', sets: true, choices: choices.map(([label, price]) => ({ label, price })),
});
const sorte = (labels: string[], label = 'Sorte'): OptionGroup => ({ id: 'sorte', label, kind: 'one', choices: labels.map((l) => ({ label: l })) });

function drink(id: string, name: string, price: number, groups: OptionGroup[] = [], detail?: string, allergens?: string): OrderItem {
  const sizes = groups.find((g) => g.sets)?.choices.map((c) => c.price ?? price);
  return {
    id, cat: 'getraenke', label: name, name, detail, price: sizes ? Math.min(...sizes) : price,
    fromPrice: !!sizes && new Set(sizes).size > 1, allergens, station: 'bar', groups,
  };
}

/**
 * Getränke zum Mitnehmen: Auszug aus DRINKS in menu-data.ts, ohne Fassbier, Sake und Schnaps.
 * Allergene stehen bei den Getränken nicht in der Karte. A (Gerste) beim Bier und G (Milch)
 * beim Matcha Latte sind eingetragen, weil sie sicher drin sind. Vor dem Livegang prüfen.
 */
const DRINK_ITEMS: OrderItem[] = [
  drink('limo', 'Hausgemachte Limonade', 3.5, [size([['0,3 l', 3.5], ['0,5 l', 5.5]]), sorte(['Jasmin-Zitronengras', 'Ingwer-Limette'])]),
  drink('voeslauer', 'Vöslauer', 3.4, [size([['0,33 l', 3.4], ['0,75 l', 6.2]]), sorte(['prickelnd', 'still'])]),
  drink('softdrink', 'Softdrink 0,33 l', 3.9, [sorte(['Coca Cola', 'Coca Cola Zero', 'Sprite', 'Fanta', 'Almdudler'])], 'Coca Cola, Zero, Sprite, Fanta oder Almdudler'),
  drink('pago', 'Pago Fruchtsaft 0,2 l', 4.2, [sorte(['Mango', 'Johannisbeere', 'Marille', 'Erdbeere', 'Drachenfrucht-Guava'])], 'Mango, Johannisbeere, Marille, Erdbeere oder Drachenfrucht-Guava'),
  drink('apfelsaft', 'Apfelsaft naturtrüb 0,25 l', 3.6),
  drink('lycheesaft', 'Lycheesaft 0,25 l', 3.8),
  drink('matcha', 'Matcha Latte', 5.5, [sorte(['kalt', 'warm'], 'Wie?')], 'kalt oder warm', 'G'),
  drink('asahi', 'Asahi 0,33 l', 4.5, [], 'japanisches Bier', 'A'),
  drink('tsingtao', 'Tsingtao 0,33 l', 4.5, [], 'chinesisches Bier', 'A'),
];

export const ORDER_ITEMS: OrderItem[] = [...DISHES.filter((d) => !d.priceOpen && d.cat !== 'sushi').map(fromDish), ...DRINK_ITEMS];

const BY_ID = new Map(ORDER_ITEMS.map((i) => [i.id, i]));
export function itemById(id: string): OrderItem {
  const item = BY_ID.get(id);
  if (!item) throw new Error(`Unbekanntes Gericht: ${id}`);
  return item;
}

/**
 * Vorauswahl: bei Einlage oder Größe die günstigste (passt zu „ab €“ auf der Karte), sonst die erste
 * Möglichkeit, keine Extras. Übergebene Wahl gewinnt.
 */
export function withDefaults(item: OrderItem, picks: Picks = {}): Picks {
  const out: Picks = {};
  for (const g of item.groups) {
    const given = (picks[g.id] ?? []).filter((l) => g.choices.some((c) => c.label === l));
    const first = g.sets ? g.choices.reduce((a, c) => ((c.price ?? 0) < (a.price ?? 0) ? c : a)) : g.choices[0];
    out[g.id] = g.kind === 'one' ? [given[0] ?? first.label] : given;
  }
  return out;
}

const chosen = (item: OrderItem, picks: Picks) =>
  item.groups.flatMap((g) => g.choices.filter((c) => picks[g.id]?.includes(c.label)).map((c) => ({ g, c })));

/** Eindeutiger Schlüssel für eine Zusammenstellung, z. B. zwei La Mien mit verschiedener Einlage. */
export const keyOf = (item: OrderItem, picks: Picks) =>
  [item.id, ...item.groups.map((g) => `${g.id}=${[...(picks[g.id] ?? [])].sort().join('+')}`)].join('|');

export function priceOf(item: OrderItem, picks: Picks): number {
  let price = item.price;
  let extras = 0;
  for (const { g, c } of chosen(item, picks)) {
    if (g.sets && c.price !== undefined) price = c.price;
    else extras += c.price ?? 0;
  }
  return Math.round((price + extras) * 100) / 100;
}

/** Name auf Bon und Tablet: Einlage und Größe gehören zum Namen. */
export function nameOf(item: OrderItem, picks: Picks): string {
  let name = item.name;
  for (const { g, c } of chosen(item, picks)) {
    if (g.sets) name += /^(mit |\d)/.test(c.label) ? ` ${c.label}` : `, ${c.label}`;
  }
  return name;
}

/** Zeilen unter dem Gericht: Sauce, Sorte und Extras. */
export function optsOf(item: OrderItem, picks: Picks): string[] {
  return chosen(item, picks)
    .filter(({ g }) => !g.sets)
    .map(({ g, c }) => (g.kind === 'many' ? `+ ${c.label}` : g.showLabel ? `${g.label}: ${c.label}` : c.label));
}

const ALLERGEN_ORDER = Object.keys(ALLERGENS);

/** Allergene des Gerichts samt gewählter Einlage, als sortierte Buchstaben. */
export function allergensOf(item: OrderItem, picks: Picks = {}): string[] {
  const letters = new Set((item.allergens ?? '').split(''));
  for (const { c } of chosen(item, picks)) for (const l of c.allergens ?? '') letters.add(l);
  return ALLERGEN_ORDER.filter((l) => letters.has(l));
}

/** true, wenn die Allergene von der Einlage abhängen: dann zeigt die Karte „je nach Einlage“. */
export const allergensVary = (item: OrderItem) => item.groups.some((g) => g.choices.some((c) => c.allergens));

export function tagsOf(item: OrderItem, picks: Picks = {}): Tag[] {
  const tags = new Set(item.tags ?? []);
  for (const { c } of chosen(item, picks)) for (const t of c.tags ?? []) tags.add(t);
  return [...tags];
}

export function lineOf(item: OrderItem, picks: Picks, qty: number): OrderLine {
  const p = withDefaults(item, picks);
  const opts = optsOf(item, p);
  return { id: keyOf(item, p), name: nameOf(item, p), qty, price: priceOf(item, p), station: item.station, opts: opts.length ? opts : undefined };
}

/** Kurzform für Beispieldaten: lineFor('lamien', 2, { v: ['mit Rind'] }) */
export const lineFor = (id: string, qty: number, picks: Picks = {}) => lineOf(itemById(id), picks, qty);
