"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import type { Jamaat } from "@/lib/namaz";
import { ARABIC, PLACE, W, cssOf, dayEvents, skyAt, split, type Ev, type Five } from "@/lib/sky-day";
import { RTL, type Lang } from "@/lib/lang";
import { namazName } from "@/lib/i18n/namaz-words";
import { LIVE } from "@/lib/i18n/live";
import { COUNTDOWN } from "@/lib/i18n/live-more";
import { NamazWhere } from "@/components/site/namaz-where";
import { nextJamaat } from "./gate";
import l from "./shell.module.css";
import s from "./sections.module.css";
import { Digits } from "./digits";

const IST = 330 * 60000;
const isoOf = (ms: number) => new Date(ms + IST).toISOString().slice(0, 10);
const minuteOf = (ms: number) => Math.floor(((ms + IST) / 60000) % 1440);
const two = (n: number) => String(n).padStart(2, "0");

/* the bar runs from 4 am to 11 pm */
const FROM = 240;
const TO = 1380;
const pos = (t: number) => `${(((t - FROM) / (TO - FROM)) * 100).toFixed(2)}%`;
const BAR = `linear-gradient(90deg, ${Array.from({ length: 20 }, (_, i) => `${cssOf(skyAt(FROM + i * 60))} ${((i * 60) / (TO - FROM)) * 100}%`).join(", ")})`;

function BusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="4" y="3" width="16" height="14" rx="3" />
      <path d="M4 11h16M8 20v-3M16 20v-3M7.5 14h.01M16.5 14h.01" />
    </svg>
  );
}

/**
 * The big tile of Today in Pewe: the next jamaat counting down, the day as
 * one bar of Pewe's sky from 4 am to 11 pm with the namaz and the buses
 * marked on it and a glowing dot for now, then the day itself as the masjid
 * board and the bus stand give it.
 */
export function DayLine({ lang, nowMs, jamaat, notes }: { lang: Lang; nowMs: number; jamaat?: Jamaat; notes?: Partial<Record<Five, string>> }) {
  const w = LIVE[lang];
  const c = COUNTDOWN[lang];
  const sw = W[lang];
  const [now, setNow] = useState(nowMs);
  const ref = useRef<HTMLDivElement>(null);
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

  const minute = minuteOf(now);
  const events = dayEvents(isoOf(now), minute, jamaat);
  const j = nextJamaat(now, jamaat);
  const left = j ? Math.max(0, j.at_ms - now) : 0;
  const secs = Math.floor(left / 1000);
  const clock = `${two(Math.floor(secs / 3600))}:${two(Math.floor((secs % 3600) / 60))}:${two(secs % 60)}`;
  const nameOf = (e: Ev) =>
    e.k === "namaz" ? namazName(lang, e.name) : e.k === "sun" ? (e.name === "Sunrise" ? namazName(lang, "Sunrise") : sw.sunset) : e.k === "bus" ? sw.busTo(PLACE[e.to]?.[lang] ?? e.to) : "";
  const isNext = (e: Ev) => !!j && e.k === "namaz" && e.name === j.name && e.at === j.at;
  const onBar = events.filter((e) => e.k !== "break" && e.t >= FROM && e.t <= TO && e.k !== "sun");
  const rtl = RTL[lang];

  const time = (at: string) => {
    const p = split(at);
    return (
      <b dir="ltr">
        {p.t} <small>{p.ap}</small>
      </b>
    );
  };

  return (
    <div ref={ref}>
      <div className={s.next}>
        <p className={s.nextK} style={{ margin: 0 }}>
          <span className={l.mono}>
            {j?.jamaat === false ? c.next : w.nextJamaat} · {j ? namazName(lang, j.name) : ""}
          </span>
          {j && (
            <span className={`${l.pill} ${j.go ? l.pillGo : ""}`} dir="ltr">
              {j.go ? c.now : j.at}
            </span>
          )}
        </p>
        <span className={s.nextN} aria-hidden="true">
          <Digits text={j?.go ? "00:00:00" : clock} />
        </span>
        {j && !j.go && (
          <span className={s.nextLeft} aria-hidden="true">
            {c.hr} : {c.min} : {c.sec} · {j.jamaat ? c.untilJamaat : c.untilNamaz}
          </span>
        )}
        {/* whose clock the times in this tile are, for those reading from the Gulf */}
        <NamazWhere lang={lang} />
      </div>

      <div className={s.skyBar} style={{ background: BAR, direction: "ltr", scale: rtl ? "-1 1" : undefined }} aria-hidden="true">
        {onBar.map((e, i) => {
          // every other namaz name sits a row higher, so Asr, Maghrib and Isha never run into each other
          const high = e.k !== "bus" && onBar.filter((x, j) => j < i && x.k !== "bus").length % 2 === 1;
          return (
            <i key={i} className={`${s.mark} ${e.k === "bus" ? s.bus : ""} ${high ? s.high : ""}`} style={{ left: pos(e.t), scale: rtl ? "-1 1" : undefined }}>
              <span>{e.k === "bus" ? <BusIcon /> : nameOf(e)}</span>
            </i>
          );
        })}
        {minute >= FROM && minute <= TO && <i className={s.nowDot} style={{ left: pos(minute) }} />}
      </div>

      <ol className={s.dayList}>
        {events.map((e, i) => {
          if (e.k === "break")
            return (
              <li key={`b${i}`} className={s.dSplit}>
                {new Date(Date.parse(`${isoOf(now)}T00:00:00Z`) + 86400000).toLocaleDateString(lang === "en" || lang === "hn" ? "en-GB" : `${lang}-IN-u-nu-latn`, { weekday: "long", timeZone: "UTC" })}
              </li>
            );
          const past = e.t <= minute;
          const cls = `${s.dayRow} ${past ? s.past : ""} ${isNext(e) ? s.nextRow : ""} ${e.k === "sun" ? s.dSun : ""} ${e.k === "bus" ? s.dBus : ""}`;
          const note = e.k === "namaz" && !e.tomorrow ? notes?.[e.name === "Jumuah" ? "Zuhr" : (e.name as Five)] : undefined;
          return (
            <li key={`${e.k}-${e.t}-${i}`} className={cls}>
              <span className={s.dName}>
                {e.k === "bus" && <BusIcon />}
                {nameOf(e)}
                {e.k === "namaz" && ARABIC[e.name] && (
                  <span className={s.dAr} lang="ar" dir="rtl">
                    {ARABIC[e.name]}
                  </span>
                )}
                {e.k === "bus" && e.via && <small style={{ fontWeight: 400, fontSize: 15 }}>{sw.via}</small>}
              </span>
              {e.k === "namaz" ? (
                <>
                  <span className={s.dT}>
                    <small>{e.azaan ? sw.azaan : sw.begins}</small>
                    {time(e.starts)}
                  </span>
                  <span className={`${s.dT} ${s.jam}`}>
                    <small>{e.jamaat ? sw.jamaat : sw.time}</small>
                    {time(e.at)}
                  </span>
                </>
              ) : (
                <>
                  <span />
                  <span className={s.dT}>
                    {e.k === "bus" && <small>{sw.leaves}</small>}
                    {time(e.at)}
                  </span>
                </>
              )}
              {note && <p className={s.dNote}>{note}</p>}
            </li>
          );
        })}
      </ol>
      <div className={s.tileLinks}>
        <Go className={s.more} href={`/namaz${lang === "en" ? "" : `?lang=${lang}`}`}>
          {w.allNamaz} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
        </Go>
        <Go className={s.more} href="/bus">
          {w.busTable} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
        </Go>
      </div>
    </div>
  );
}
