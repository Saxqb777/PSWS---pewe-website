"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { LIVE } from "@/lib/i18n/live";
import s from "./sections.module.css";

export interface TickItem {
  key: string;
  label: string;
  value: string;
  /** up or down since yesterday */
  move?: "up" | "down" | null;
  href?: string;
  urgent?: boolean;
}

/** The same key and shape as the old flash strip, so what was put away today stays away. */
const AWAY_KEY = "pewe-flash-away";
const today = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/**
 * 02, live: two moving lines. The first carries the numbers that change
 * through the day (the rates, the weather and the air, the next ST buses,
 * Ramadan); the second the words (a janaza notice, the score, the office's
 * notices, what is new on the board, the day's news). The office's urgent
 * message stands still at the start, in gold, until it is put away for
 * today. A line stops under a finger or the mouse; the button at the start
 * stops and starts both, and only the button decides.
 */
export function Ticker({ lang, items, news, urgent }: { lang: Lang; items: TickItem[]; news: TickItem[]; urgent: { id: string; text: string; href: string | null } | null }) {
  const w = LIVE[lang];
  const [paused, setPaused] = useState(false);
  // the line under a finger right now (it moves again when the finger lifts)
  const [held, setHeld] = useState<0 | 1 | 2>(0);
  const [away, setAway] = useState(false);

  useEffect(() => {
    if (!urgent) return;
    try {
      const a = JSON.parse(localStorage.getItem(AWAY_KEY) ?? "null");
      if (a && a.day === today() && Array.isArray(a.ids) && a.ids.includes(urgent.id)) setAway(true);
    } catch {}
  }, [urgent]);

  const putAway = () => {
    if (!urgent) return;
    setAway(true);
    try {
      const a = JSON.parse(localStorage.getItem(AWAY_KEY) ?? "null");
      const ids: string[] = a && a.day === today() && Array.isArray(a.ids) ? a.ids : [];
      localStorage.setItem(AWAY_KEY, JSON.stringify({ day: today(), ids: [...new Set([...ids, urgent.id])] }));
    } catch {}
  };

  // a line's speed follows how much it says, so the words read at the same pace on both
  const seconds = (list: TickItem[]) => Math.max(40, Math.round(list.reduce((n, x) => n + x.label.length + x.value.length + 8, 0) * 0.32));

  const row = (list: TickItem[], n: 1 | 2) => (
    <div
      className={`${s.marquee} ${n === 2 ? s.tWords : ""}`}
      data-held={held === n || undefined}
      onTouchStart={() => setHeld(n)}
      onTouchEnd={() => setHeld(0)}
      onTouchCancel={() => setHeld(0)}
    >
      <div className={s.track} style={{ ["--dur" as string]: `${seconds(list)}s` }}>
        {[0, 1].map((copy) =>
          list.map((x) => {
            const inner = (
              <>
                <span className={s.tK}>{x.label}</span>
                <span className={`${s.tV} ${x.move === "up" ? s.up : x.move === "down" ? s.down : ""}`}>
                  <bdi dir="auto">{x.value}</bdi>
                  {x.move && <span aria-label={x.move}>{x.move === "up" ? " ▲" : " ▼"}</span>}
                </span>
              </>
            );
            const k = `${copy}-${x.key}`;
            const cls = `${s.tItem} ${x.urgent ? s.tUrgent : ""}`;
            // the second copy only carries the loop round; it is hidden from screen readers and from the keyboard
            return x.href ? (
              <Go key={k} className={cls} href={x.href} tabIndex={copy ? -1 : undefined} aria-hidden={copy ? true : undefined}>
                {inner}
              </Go>
            ) : (
              <span key={k} className={cls} aria-hidden={copy ? true : undefined}>
                {inner}
              </span>
            );
          }),
        )}
      </div>
    </div>
  );

  return (
    <section
      className={s.ticker}
      id="live"
      data-section="2"
      data-name={w.sections[1]}
      data-tone="ink"
      data-keep
      aria-label={w.sections[1]}
      lang={HTML_LANG[lang]}
      dir={RTL[lang] ? "rtl" : undefined}
      data-paused={paused || undefined}
    >
      <button type="button" className={s.pause} onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? w.play : w.pause} title={paused ? w.play : w.pause}>
        {paused ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 5v14l12-7z" />
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" />
          </svg>
        )}
      </button>
      {urgent && !away && (
        <div className={s.urgentPin} role="alert">
          <b>{w.urgent}</b>
          {urgent.href ? (
            <Go href={urgent.href}>
              <bdi dir="auto">{urgent.text}</bdi>
            </Go>
          ) : (
            <span>
              <bdi dir="auto">{urgent.text}</bdi>
            </span>
          )}
          <button type="button" onClick={putAway} aria-label={w.putAway} title={w.putAway}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      )}
      <div className={s.tRows}>
        {items.length > 0 && row(items, 1)}
        {news.length > 0 && row(news, 2)}
      </div>
    </section>
  );
}
