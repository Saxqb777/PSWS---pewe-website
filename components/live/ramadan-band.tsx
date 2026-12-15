"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import { HTML_LANG, RTL, dateIn, type Lang } from "@/lib/lang";
import { COUNTDOWN } from "@/lib/i18n/live-more";
import { RAMADAN_BAND } from "@/lib/i18n/ramadan-band";
import { NAMAZ_WORDS } from "@/lib/i18n/namaz-words";
import { NamazWhere } from "@/components/site/namaz-where";
import { moonPath, ramadanNow } from "@/lib/ramadan-now";
import { Digits } from "./digits";
import l from "./shell.module.css";
import r from "./ramadan-band.module.css";

const two = (n: number) => String(n).padStart(2, "0");

/**
 * The Ramadan countdown, right under the first screen: from about four months
 * before, the days, hours, minutes and seconds to the first night (Maghrib on
 * the eve of the first roza); in Ramadan, to Iftar by day and to the end of
 * Sehri by night. Under it the thirty nights of the month, each moon drawn
 * as it is lit that night, the nights gone filled in gold.
 */
export function RamadanBand({ lang, nowMs, shift }: { lang: Lang; nowMs: number; shift: number }) {
  const w = RAMADAN_BAND[lang];
  const c = COUNTDOWN[lang];
  const [now, setNow] = useState(nowMs);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let on = false;
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on) setNow(Date.now());
    });
    if (ref.current) io.observe(ref.current);
    const id = window.setInterval(() => on && setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, []);

  const s = ramadanNow(now, shift);
  if (!s) return null;

  const rtl = RTL[lang];
  const left = "at" in s ? Math.max(0, s.at - now) : 0;
  const secs = Math.floor(left / 1000);
  const days = Math.floor(secs / 86400);
  const units: [string, string][] = [
    ...(s.k === "before" ? ([[two(days), w.days(days)]] as [string, string][]) : []),
    [two(Math.floor((secs % 86400) / 3600) + (s.k === "before" ? 0 : days * 24)), c.hr],
    [two(Math.floor((secs % 3600) / 60)), c.min],
    [two(secs % 60), c.sec],
  ];

  const date = (iso: string) => dateIn(lang, iso, { year: false, long: false, weekday: true });
  // a clock time keeps its own order inside Urdu
  const at = (t: string) => `\u2066${t}\u2069`;

  let kicker = w.kicker(s.year);
  let head = w.coming;
  let until = "";
  let line = "";
  if (s.k === "before") {
    until = w.untilFirst(date(s.eveIso));
    line = w.firstRoza(date(s.firstIso));
  } else if (s.k === "eve") {
    kicker += ` · ${w.rozaN(1)}`;
    head = w.mubarak;
    until = w.sehriIn;
    line = w.eveLine(at(s.time));
  } else if (s.k === "fast") {
    kicker += ` · ${w.rozaN(s.n)}`;
    head = w.iftarHead;
    until = w.iftarIn;
    line = w.iftarAt(at(s.time));
  } else if (s.k === "night") {
    kicker += ` · ${w.rozaN(s.n)}`;
    head = w.sehriHead;
    until = w.sehriIn;
    line = w.sehriAt(at(s.time));
  } else if (s.k === "eid") {
    head = w.eid;
    line = w.eidLine;
  } else {
    head = w.eidDay;
    line = w.eidDayLine;
  }
  // the nights gone, and the one being kept
  const done = s.k === "fast" || s.k === "night" || s.k === "eve" ? s.n - 1 : s.k === "eid" || s.k === "eidDay" ? 30 : 0;
  const keeping = s.k === "fast" || s.k === "night" || s.k === "eve" ? s.n - 1 : -1;
  const counting = "at" in s;
  // a line with an Iftar or Sehri time says, small under it, whose clock that is (for those reading from the Gulf)
  const timed = s.k === "eve" || s.k === "fast" || s.k === "night";
  const said = (counting ? `${head}. ${units.map(([n, u]) => `${Number(n)} ${u}`).join(", ")} ${until}. ${line}` : `${head}. ${line}`) + (timed ? `. ${NAMAZ_WORDS[lang].where}` : "");

  return (
    <section ref={ref} className={r.band} id="ramadan" aria-labelledby="ramadan-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={`${l.wrap} ${r.inner}`}>
        <p className={r.kicker}>
          <span>{kicker}</span>
          <span className={r.moonWord}>{w.moon}</span>
        </p>
        <h2 className={r.head} id="ramadan-h">
          {head}
        </h2>
        <p className={l.sr} aria-live="off">
          {said}
        </p>

        {counting && (
          <div className={r.count} aria-hidden="true">
            <span className={r.digits}>
              {units.map(([n, u], i) => (
                <span key={i} className={r.unit}>
                  <b>
                    <Digits text={n} />
                  </b>
                  <small>{u}</small>
                </span>
              ))}
            </span>
            <span className={r.until}>{until}</span>
          </div>
        )}

        {line && (
          <p className={r.line} aria-hidden="true">
            {line}
            {timed && <NamazWhere lang={lang} style={{ marginTop: 4 }} />}
          </p>
        )}

        <figure className={r.nights}>
          <ol className={r.moons} aria-label={w.nights}>
            {Array.from({ length: 30 }, (_, i) => (
              <li key={i} className={i < done ? r.gone : i === keeping ? r.keep : undefined} title={w.rozaN(i + 1)}>
                <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" className={r.dark} />
                  <path d={moonPath(i)} className={r.lit} />
                </svg>
                <span className={l.sr}>{w.rozaN(i + 1)}</span>
              </li>
            ))}
          </ol>
          <figcaption className={r.caption}>{w.nights}</figcaption>
        </figure>

        <div className={r.foot}>
          {s.k === "before" || s.k === "eid" ? <p className={r.note}>{w.note}</p> : <span />}
          <span className={r.links}>
            <Go href="/namaz">{w.namaz}</Go>
            <Go href="/calendar">{w.calendar}</Go>
          </span>
        </div>
      </div>
    </section>
  );
}
