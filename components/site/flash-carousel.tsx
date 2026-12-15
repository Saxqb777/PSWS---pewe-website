"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { FlashKind } from "@/lib/flash";
import s from "./flash-strip.module.css";

/** One flash as the strip shows it: the words are made on the server, in the reader's language. */
export interface FlashSlide {
  id: string;
  kind: FlashKind;
  chip: ReactNode;
  body: ReactNode;
  href: string | null;
  when: string | null;
}

export interface FlashCarouselWords {
  region: string;
  prev: string;
  next: string;
  close: string;
  /** "{i} of {n}" */
  count: string;
  gone: string;
  back: string;
}

/** Where this phone keeps the flashes put away today (the before-paint script in flash-strip.tsx reads the same key). */
const AWAY_KEY = "pewe-flash-away";
const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

function readAway(): string[] {
  try {
    const a = JSON.parse(localStorage.getItem(AWAY_KEY) ?? "null") as { day?: string; ids?: unknown } | null;
    return a && a.day === todayIST() && Array.isArray(a.ids) ? a.ids.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeAway(ids: string[]) {
  try {
    if (ids.length) localStorage.setItem(AWAY_KEY, JSON.stringify({ day: todayIST(), ids }));
    else localStorage.removeItem(AWAY_KEY);
  } catch {}
}

const Chevron = ({ back }: { back?: boolean }) => (
  <svg className={`${s.ic} ${s.flip}`} viewBox="0 0 24 24" aria-hidden="true">
    <path d={back ? "m15 5-7 7 7 7" : "m9 5 7 7-7 7"} />
  </svg>
);

/**
 * The flash, one at a time: previous and next, "2 of 3", and put away for
 * today (kept on this phone). It never turns by itself and never pops up;
 * a new one only shows when the page is opened again.
 */
export function FlashCarousel({ slides, words, lang, dir }: { slides: FlashSlide[]; words: FlashCarouselWords; lang: string; dir?: "rtl" }) {
  // null until the page is on the phone: the server shows every flash, the phone then leaves out those put away
  const [away, setAway] = useState<string[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [swap, setSwap] = useState(0);
  const backRef = useRef<HTMLButtonElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);
  const [justGone, setJustGone] = useState(false);

  useEffect(() => {
    const a = readAway();
    setAway(a);
    // something is still to show: undo the before-paint hiding (a new flash since the others were put away)
    if (slides.some((x) => !a.includes(x.id))) document.documentElement.removeAttribute("data-flash-away");
  }, [slides]);

  useEffect(() => {
    if (justGone) backRef.current?.focus();
  }, [justGone]);

  const shown = slides.filter((x) => !(away ?? []).includes(x.id));
  if (!shown.length) {
    if (!justGone) return null;
    return (
      <section id="flash" className={s.flash} aria-label={words.region} lang={lang} dir={dir}>
        <div className={s.gone}>
          <p role="status">{words.gone}</p>
          <button
            ref={backRef}
            type="button"
            className={s.back}
            onClick={() => {
              writeAway([]);
              setAway([]);
              setIdx(0);
              setJustGone(false);
              document.documentElement.removeAttribute("data-flash-away");
              requestAnimationFrame(() => msgRef.current?.querySelector<HTMLElement>("a,button")?.focus());
            }}
          >
            {words.back}
          </button>
        </div>
      </section>
    );
  }

  const i = Math.min(idx, shown.length - 1);
  const f = shown[i];
  const go = (to: number) => {
    if (to < 0 || to >= shown.length || to === i) return;
    setIdx(to);
    setSwap((n) => n + 1);
  };
  const putAway = () => {
    const next = [...(away ?? []), f.id];
    writeAway(next);
    setAway(next);
    setSwap((n) => n + 1);
    if (shown.length === 1) setJustGone(true);
  };
  // keyed, so a new flash slides in (when motion is welcome) while the live region itself stays put
  const text = (
    <span className={s.t} key={`t${swap}`}>
      {f.body}
    </span>
  );

  return (
    <section id="flash" className={`${s.flash} ${swap ? s.swap : ""}`} data-k={f.kind} aria-label={words.region} lang={lang} dir={dir}>
      <div className={s.in}>
        <span className={s.chip} key={`c${swap}`}>
          {f.chip}
        </span>
        <div className={s.msgBox} ref={msgRef} aria-live="polite" aria-atomic="true">
          {f.href ? (
            <Go className={s.msg} href={f.href}>
              {text}
            </Go>
          ) : (
            <p className={s.msg}>{text}</p>
          )}
        </div>
        <div className={s.nav}>
          <span className={s.when}>{f.when}</span>
          {shown.length > 1 && (
            <>
              <button type="button" aria-label={words.prev} aria-disabled={i === 0} onClick={() => go(i - 1)}>
                <Chevron back />
              </button>
              <span className={s.n} dir="auto">
                {words.count.replace("{i}", String(i + 1)).replace("{n}", String(shown.length))}
              </span>
              <button type="button" aria-label={words.next} aria-disabled={i === shown.length - 1} onClick={() => go(i + 1)}>
                <Chevron />
              </button>
            </>
          )}
          <button type="button" className={s.x} aria-label={words.close} onClick={putAway}>
            <svg className={s.ic} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
