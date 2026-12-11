"use client";

import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/lang";
import { MY_CARDS } from "@/lib/i18n/my-cards";
import { DEFAULT_CARDS, MY_CARDS_KEY, cleanCards, type CardKey } from "@/lib/my-cards";
import { PlaceIcon, type IconName } from "@/components/site/place-icon";
import l from "./shell.module.css";
import s from "./sections.module.css";

export type ChoiceItem = { key: CardKey; name: string; icon: IconName; live: boolean };

const read = (): CardKey[] | null => {
  try {
    const raw = window.localStorage.getItem(MY_CARDS_KEY);
    return raw ? cleanCards(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
};
const write = (x: CardKey[] | null) => {
  try {
    if (x) window.localStorage.setItem(MY_CARDS_KEY, JSON.stringify(x));
    else window.localStorage.removeItem(MY_CARDS_KEY);
  } catch {
    /* a private window: the choice lasts this visit */
  }
};

/**
 * The chooser of My cards: a button, and a sheet with the person's cards in
 * their order (up, down, remove) and the rest to add. It only says which
 * cards show and in what order, as a small style rule over the cards the
 * server drew; the choice is kept on the phone and nowhere else.
 */
export function MyCardsChoose({ lang, items, rtl }: { lang: Lang; items: ChoiceItem[]; rtl: boolean }) {
  const m = MY_CARDS[lang];
  const sheet = useRef<HTMLDialogElement>(null);
  const [mine, setMine] = useState<CardKey[] | null>(null);

  useEffect(() => {
    setMine(read());
  }, []);

  const list = mine ?? DEFAULT_CARDS;
  const by = new Map(items.map((x) => [x.key, x]));
  const save = (next: CardKey[]) => {
    setMine(next);
    write(next);
  };
  const shift = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    save(next);
  };
  const rest = items.filter((x) => !list.includes(x.key));

  // the person's own order, over the cards as drawn: those not chosen hide
  const rule =
    mine === null
      ? null
      : `#mine [data-mc]{display:none}` + mine.map((k, i) => `#mine [data-mc="${k}"]{display:block;order:${i}}`).join("");

  const row = (x: ChoiceItem, tools: React.ReactNode) => (
    <li key={x.key} className={s.mcRow}>
      <PlaceIcon name={x.icon} size={20} />
      <span className={s.mcRowName}>{x.name}</span>
      <span className={s.mcTools}>{tools}</span>
    </li>
  );

  return (
    <>
      {rule && <style>{rule}</style>}
      {mine !== null && mine.length === 0 && <p className={s.mcNone}>{m.none}</p>}
      <div className={s.mcActs}>
        <button type="button" className={`${l.btn} ${l.ink}`} onClick={() => sheet.current?.showModal()} aria-haspopup="dialog">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
            <circle cx="16" cy="7" r="2" />
            <circle cx="10" cy="17" r="2" />
          </svg>
          {m.choose}
        </button>
      </div>

      <dialog
        ref={sheet}
        className={s.mcSheet}
        aria-labelledby="mc-sheet-h"
        dir={rtl ? "rtl" : undefined}
        onClick={(e) => {
          // a tap on the dim space around the sheet closes it
          if (e.target === sheet.current) sheet.current.close();
        }}
      >
        <div className={s.mcSheetIn}>
          <div className={s.mcSheetHead}>
            <h2 id="mc-sheet-h">{m.choose}</h2>
            <button type="button" className={`${l.btn} ${l.acc}`} onClick={() => sheet.current?.close()}>
              {m.done}
            </button>
          </div>

          <h3 className={l.mono}>{m.onPage}</h3>
          {list.length ? (
            <ol className={s.mcRows}>
              {list.map((k, i) => {
                const x = by.get(k);
                if (!x) return null;
                return row(
                  x,
                  <>
                    <button type="button" onClick={() => shift(i, -1)} disabled={i === 0} aria-label={`${m.up}: ${x.name}`}>
                      ↑
                    </button>
                    <button type="button" onClick={() => shift(i, 1)} disabled={i === list.length - 1} aria-label={`${m.down}: ${x.name}`}>
                      ↓
                    </button>
                    <button type="button" onClick={() => save(list.filter((y) => y !== k))} aria-label={`${m.remove}: ${x.name}`}>
                      ✕
                    </button>
                  </>,
                );
              })}
            </ol>
          ) : (
            <p className={s.mcEmpty}>{m.none}</p>
          )}

          {[
            { h: m.live, xs: rest.filter((x) => x.live) },
            { h: m.pages, xs: rest.filter((x) => !x.live) },
          ]
            .filter((g) => g.xs.length)
            .map((g) => (
              <div key={g.h}>
                <h3 className={l.mono}>
                  {m.addMore} · {g.h}
                </h3>
                <ul className={s.mcRows}>
                  {g.xs.map((x) =>
                    row(
                      x,
                      <button type="button" className={s.mcAdd} onClick={() => save([...list, x.key])} aria-label={`${m.add}: ${x.name}`}>
                        + {m.add}
                      </button>,
                    ),
                  )}
                </ul>
              </div>
            ))}

          <div className={s.mcSheetFoot}>
            <button
              type="button"
              className={`${l.btn} ${l.ghost}`}
              onClick={() => {
                setMine(null);
                write(null);
              }}
            >
              {m.reset}
            </button>
            <button type="button" className={`${l.btn} ${l.ink}`} onClick={() => sheet.current?.close()}>
              {m.done}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
