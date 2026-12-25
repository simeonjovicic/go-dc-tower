// Testbestellungen. Gleiche Gerichte, Namen, Preise und Gäste wie in der Demo
// (order-menu.ts und OTHER_GUESTS in next-app/components/OrderDemo.tsx). Nur erfundene Daten.
import type { Order, Station } from './bons.ts';

const MENU: Record<string, { name: string; price: number; station: Station }> = {
  lamien: { name: 'La Mien mit Rind', price: 14.5, station: 'kueche' },
  bulgogi: { name: 'Bulgogi mit Rind', price: 16.9, station: 'kueche' },
  curry: { name: 'Kokos-Curry mit Reis, Huhn', price: 16.2, station: 'kueche' },
  poke: { name: 'Poké Bowl Lachs', price: 15.2, station: 'kueche' },
  xlb: { name: 'Xiao Long Bao', price: 6.9, station: 'kueche' },
  edamame: { name: 'Edamame', price: 6.0, station: 'kueche' },
  gyoza: { name: 'Gyoza Vegetarisch 10 Stk.', price: 13.2, station: 'kueche' },
  limo: { name: 'Hausgemachte Limonade 0,3 l', price: 3.5, station: 'bar' },
  matcha: { name: 'Matcha Latte', price: 5.5, station: 'bar' },
  asahi: { name: 'Asahi 0,33 l', price: 4.5, station: 'bar' },
};

/** [Gericht, Menge, Sauce/Sorte/Extras, Aufpreis pro Stück für die Extras] */
type Item = [id: string, qty: number, opts?: string[], plus?: number];

type OrderInput = {
  no: number;
  name: string;
  contact: string;
  note?: string;
  items: Item[];
  /** Minuten bis zur Abholung, wie Lisa sie beim Annehmen wählt. */
  prepMin: number;
  /** Vorbestellung: Der Gast wählt die Uhrzeit, auf die Viertelstunde nach `prepMin`. */
  later?: boolean;
  paid?: boolean;
  test?: boolean;
};

const QUARTER = 15 * 60_000;

export function order({ no, name, contact, note = '', items, prepMin, later, paid, test }: OrderInput, now = new Date()): Order {
  const at = now.getTime() + prepMin * 60_000;
  return {
    no,
    name,
    contact,
    note,
    later,
    paid,
    test,
    lines: items.map(([id, qty, opts, plus = 0]) => {
      const m = MENU[id];
      if (!m) throw new Error(`Unbekanntes Gericht: ${id}`);
      return { ...m, price: m.price + plus, qty, opts };
    }),
    placedAt: now,
    pickupAt: new Date(later ? Math.ceil(at / QUARTER) * QUARTER : at),
  };
}

/** Die Bestellung aus der Demo. */
export const anna = () =>
  order({
    no: 1041,
    name: 'Anna Berger',
    contact: 'anna.berger@example.com',
    note: 'Bitte ohne Koriander',
    items: [['lamien', 1], ['xlb', 1]],
    prepMin: 20,
  });

/** Mittags-Rush wie in der Demo: drei Bestellungen kurz hintereinander, 30 Minuten Wartezeit. */
export const rush = () => [
  order({ no: 1042, name: 'Markus Huber', contact: '+43 664 234 56 78', items: [['lamien', 2], ['asahi', 1]], prepMin: 30 }),
  order({
    no: 1043,
    name: 'Büro 14. Stock · Kerstin',
    contact: 'kerstin@example.com',
    note: 'Bitte Besteck für 5',
    items: [['bulgogi', 3], ['curry', 2], ['xlb', 2], ['limo', 3, ['Jasmin-Zitronengras']]],
    prepMin: 30,
  }),
  order({
    no: 1044,
    name: 'Sophie Wagner',
    contact: 'sophie.w@example.com',
    note: 'Ohne Gurke',
    items: [['poke', 1, ['Sauce: Mango', '+ extra Sauce'], 1.5], ['edamame', 1], ['matcha', 1, ['kalt']]],
    prepMin: 30,
  }),
];

/** Vorbestellung wie auf dem echten GloriaFood-Bon: Der Gast wählt eine spätere Uhrzeit und zahlt bei Abholung.
 *  Gibt es in der Demo noch nicht. */
export const vorbestellung = () =>
  order({
    no: 1047,
    name: 'Thomas Gruber',
    contact: 'thomas.gruber@example.com',
    items: [['gyoza', 2]],
    prepMin: 75,
    later: true,
  });

/** Für die Testwoche im Lokal: druckt überall „TEST · NICHT KOCHEN“. */
export const testOrder = () =>
  order({
    no: 9001,
    name: 'Hango Test',
    contact: 'test@example.com',
    note: 'Testbestellung, bitte nicht zubereiten',
    items: [['lamien', 1, ['+ extra Koriander'], 1.5], ['limo', 1, ['Ingwer-Limette']]],
    prepMin: 20,
    test: true,
  });
