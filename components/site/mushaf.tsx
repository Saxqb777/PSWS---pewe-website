"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import type { MushafText } from "@/lib/i18n/mushaf";
import s from "./mushaf.module.css";

export type MAyah = { n: number; g: number; ar: string; tr: string | null; page: number; juz: number; hq: number; sajda: boolean };

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
/** A number in the digits of the mushaf. */
export const arNum = (x: number) => String(x).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);

/**
 * One surah as the pages of a printed mushaf: the same page breaks, the juz
 * at the head of each page. A wide screen
 * opens the book flat, two pages side by side, read from the right; a phone
 * shows one page. Swipe, the arrow keys or the buttons turn the page.
 */
export function Mushaf({
  w,
  n,
  arabicName,
  count,
  place,
  ayahs,
  bismillah,
  page,
  setPage,
  current,
  chosen,
  onChoose,
  onNextSurah,
  onPrevSurah,
}: {
  w: MushafText;
  n: number;
  arabicName: string;
  count: number;
  place: string | null;
  ayahs: MAyah[];
  bismillah: string | null;
  page: number;
  setPage: (p: number) => void;
  current: number | null;
  chosen: number | null;
  onChoose: (a: MAyah) => void;
  onNextSurah: (() => void) | null;
  onPrevSurah: (() => void) | null;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [spread, setSpread] = useState(false);
  const [turn, setTurn] = useState<"next" | "prev" | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  // two pages when the book has room for them
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSpread(el.clientWidth >= 760));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const first = ayahs[0]?.page ?? 1;
  const last = ayahs.at(-1)?.page ?? first;
  // odd pages on the right, as in the printed book
  const right = page % 2 === 1 ? page : page - 1;
  const shown: (number | null)[] = spread ? [right, right + 1].map((p) => (p >= first && p <= last ? p : null)) : [page];
  const lastShown = spread ? right + 1 : page;
  const firstShown = spread ? right : page;
  const canNext = lastShown < last;
  const canPrev = firstShown > first;

  // the page turns by itself when the recitation reaches the next one
  useEffect(() => {
    const a = current ? ayahs.find((x) => x.n === current) : null;
    if (!a || shown.includes(a.page)) return;
    setTurn(a.page > page ? "next" : "prev");
    setPage(a.page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const go = (dir: "next" | "prev") => {
    if (dir === "next") {
      if (canNext) setPage(Math.max(first, spread ? right + 2 : page + 1));
      else return onNextSurah?.();
    } else {
      if (canPrev) setPage(Math.max(first, spread ? right - 2 : page - 1));
      else return onPrevSurah?.();
    }
    setTurn(dir);
    wrap.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  // the arrow keys turn the page, as in a book read from the right
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if (e.key === "ArrowLeft") go("next");
      if (e.key === "ArrowRight") go("prev");
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const sheet = (p: number | null, side: "right" | "left" | "one") => {
    if (p === null) {
      const after = side === "left" ? onNextSurah : onPrevSurah;
      return (
        <section key={`o-${side}`} className={`${s.sheet} ${s.plain}`} data-side={side}>
          {after && (
            <button type="button" className={s.plainGo} onClick={after}>
              {side === "left" ? w.nextSurah : w.prevSurah}
            </button>
          )}
        </section>
      );
    }
    const list = ayahs.map((a, i) => ({ a, i })).filter(({ a }) => a.page === p);
    const juz = list[0]?.a.juz ?? 1;
    const opens = list[0]?.a.n === 1;
    return (
      <section key={p} className={s.sheet} data-side={side} aria-label={`${w.page} ${p}`}>
        <header className={s.head} lang="ar" dir="rtl">
          <span>سُورَةُ {arabicName}</span>
          <span>الجُزْءُ {arNum(juz)}</span>
        </header>
        <div className={s.text} lang="ar" dir="rtl">
          {opens && (
            <div className={s.opening}>
              <div className={s.cartouche}>
                <h3>سُورَةُ {arabicName}</h3>
              </div>
              <p className={s.facts}>
                {place && <span>{place === "Medinan" ? "مَدَنِيَّة" : "مَكِّيَّة"}</span>}
                <span>آيَاتُهَا {arNum(count)}</span>
              </p>
              {bismillah && <p className={s.bismillah}>{bismillah}</p>}
            </div>
          )}
          <p className={s.flow}>
            {list.map(({ a }) => (
              <Fragment key={a.n}>
                <span
                  className={`${s.ayah} ${current === a.n ? s.now : ""} ${chosen === a.n && current !== a.n ? s.chosen : ""}`}
                  data-ayah={a.n}
                  role="button"
                  tabIndex={0}
                  aria-label={`${w.ayah} ${a.n}`}
                  onClick={() => onChoose(a)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onChoose(a))}
                >
                  {a.ar}
                </span>
                <span className={`${s.end} ${current === a.n ? s.endNow : ""}`} aria-hidden="true">
                  {arNum(a.n)}
                </span>
                {a.sajda && (
                  <span className={s.sajda} aria-hidden="true">
                    ۩
                  </span>
                )}{" "}
              </Fragment>
            ))}
          </p>
        </div>
        <footer className={s.foot}>
          <span>{arNum(p)}</span>
        </footer>
      </section>
    );
  };

  return (
    <div
      ref={wrap}
      className={s.book}
      data-spread={spread ? "" : undefined}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        const t0 = touch.current;
        touch.current = null;
        if (!t0) return;
        const dx = e.changedTouches[0].clientX - t0.x;
        const dy = e.changedTouches[0].clientY - t0.y;
        // a sideways swipe: towards the right is the next page, as in a book read from the right
        if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx > 0 ? "next" : "prev");
      }}
    >
      <div key={shown.join("-")} className={`${s.pages} ${turn === "next" ? s.turnNext : turn === "prev" ? s.turnPrev : ""}`} dir="rtl">
        {spread ? [sheet(shown[0], "right"), sheet(shown[1], "left")] : sheet(shown[0], "one")}
      </div>
      <nav className={s.turns} dir="rtl" aria-label={w.page}>
        {/* the next page lies to the left in a book read from the right */}
        <button type="button" dir="ltr" onClick={() => go("prev")} disabled={!canPrev && !onPrevSurah}>
          <bdi>{canPrev ? w.prev : w.prevSurah}</bdi> <span aria-hidden="true">→</span>
        </button>
        <span className={s.where} dir="auto">
          {w.page} {spread && shown[1] !== null && shown[0] !== null ? `${shown[0]}–${shown[1]}` : (shown.find((x) => x !== null) ?? page)} · {w.juz} {ayahs.find((a) => a.page === (shown.find((x) => x !== null) ?? page))?.juz ?? ""}
        </span>
        <button type="button" dir="ltr" onClick={() => go("next")} disabled={!canNext && !onNextSurah}>
          <span aria-hidden="true">←</span> <bdi>{canNext ? w.next : w.nextSurah}</bdi>
        </button>
      </nav>
    </div>
  );
}
