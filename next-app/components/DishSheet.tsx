'use client';

import { useEffect, useRef, useState } from 'react';
import { ALLERGENS, fmt, TAG_LABEL } from '@/components/menu-data';
import { allergensOf, nameOf, priceOf, tagsOf, withDefaults, type OrderItem, type Picks } from '@/components/order-menu';

/**
 * Auswahl beim Gericht, wie auf der echten Bestellseite: Einlage oder Größe, Sauce, Extras,
 * Menge. Allergene stehen da, bevor das Gericht in den Warenkorb kommt (LMIV Art. 14).
 * Liegt als Ebene über dem Handy-Bildschirm der Demo.
 */
export function DishSheet({ item, onAdd, onClose }: {
  item: OrderItem;
  onAdd: (picks: Picks, qty: number) => void;
  onClose: () => void;
}) {
  const [picks, setPicks] = useState<Picks>(() => withDefaults(item));
  const [qty, setQty] = useState(1);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cardRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function toggle(groupId: string, label: string, one: boolean) {
    setPicks((p) => {
      const cur = p[groupId] ?? [];
      if (one) return { ...p, [groupId]: [label] };
      return { ...p, [groupId]: cur.includes(label) ? cur.filter((l) => l !== label) : [...cur, label] };
    });
  }

  const letters = allergensOf(item, picks);
  const tags = tagsOf(item, picks);
  const unit = priceOf(item, picks);

  return (
    <div className="bd-sheet bd-site" role="dialog" aria-modal="true" aria-labelledby="bd-sheet-title" onClick={onClose}>
      <div className="bd-sheet-card" ref={cardRef} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="bd-sheet-close" onClick={onClose} aria-label="Schließen">×</button>
        <h4 id="bd-sheet-title" className="bd-sheet-title">{nameOf(item, picks)}</h4>
        {item.detail && <p className="bd-sheet-detail">{item.detail}</p>}
        {tags.length > 0 && (
          <span className="bd-site-tags">
            {tags.map((t) => <span key={t} className={'bd-site-tag bd-site-tag--' + t}>{TAG_LABEL[t]}</span>)}
          </span>
        )}

        {item.groups.map((g) => {
          const one = g.kind === 'one';
          return (
            <fieldset key={g.id} className="bd-sheet-group">
              <legend>{g.label} <em>{one ? 'bitte wählen' : 'optional'}</em></legend>
              {g.choices.map((c) => {
                const on = picks[g.id]?.includes(c.label) ?? false;
                return (
                  <label key={c.label} className={'bd-sheet-choice' + (on ? ' is-on' : '')}>
                    <input type={one ? 'radio' : 'checkbox'} name={`${item.id}-${g.id}`} checked={on} onChange={() => toggle(g.id, c.label, one)} />
                    <span>{c.label}</span>
                    {c.price !== undefined && <b>{g.sets ? `€ ${fmt(c.price)}` : `+ € ${fmt(c.price)}`}</b>}
                  </label>
                );
              })}
            </fieldset>
          );
        })}

        <p className="bd-sheet-allergens">
          <span>Allergene</span>
          {letters.length ? letters.map((l) => `${l} ${ALLERGENS[l]}`).join(' · ') : 'noch nicht hinterlegt'}
        </p>

        <div className="bd-sheet-foot">
          <span className="bd-site-stepper bd-sheet-qty">
            <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="eins weniger">−</button>
            <span>{qty}</span>
            <button type="button" onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="eins mehr">+</button>
          </span>
          <button type="button" className="bd-site-btn bd-sheet-add" onClick={() => onAdd(picks, qty)}>
            Hinzufügen · € {fmt(unit * qty)}
          </button>
        </div>
      </div>
    </div>
  );
}
