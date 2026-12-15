"use client";

import { Go } from "@/components/site/go";
import { useEffect, useMemo, useRef, useState } from "react";
import { dayOfYearIST, minutesOf, namazTimes, type Jamaat } from "@/lib/namaz";
import { dayEvents } from "@/lib/sky-day";
import { RTL, durationIn, type Lang } from "@/lib/lang";
import { namazName } from "@/lib/i18n/namaz-words";
import { LIVE } from "@/lib/i18n/live";
import { COUNTDOWN } from "@/lib/i18n/live-more";
import { NamazWhere } from "@/components/site/namaz-where";
import { Creek } from "./creek";
import { skyNow } from "./sky";
import l from "./shell.module.css";
import s from "./sections.module.css";
import { Digits } from "./digits";

const IST = 330 * 60000;
const isoOf = (ms: number) => new Date(ms + IST).toISOString().slice(0, 10);
const minuteOf = (ms: number) => Math.floor(((ms + IST) / 60000) % 1440);
const dayStart = (ms: number) => Math.floor((ms + IST) / 86400000) * 86400000 - IST;
const two = (n: number) => String(n).padStart(2, "0");

/** The next jamaat (or namaz, where the masjid board gives no jamaat): its name, its clock time, when it is, and whether it has just begun. */
export function nextJamaat(ms: number, jamaat: Jamaat | undefined) {
  const minute = minuteOf(ms);
  const events = dayEvents(isoOf(ms), minute, jamaat).filter((e) => e.k === "namaz");
  const start = dayStart(ms);
  // a jamaat that began in the last ten minutes is "go" until then
  const now = events.find((e) => e.k === "namaz" && e.t <= minute && minute < e.t + 10);
  const next = events.find((e) => e.t > minute) ?? events[events.length - 1];
  const e = now ?? next;
  if (!e || e.k !== "namaz") return null;
  return { name: e.name, at: e.at, jamaat: e.jamaat, go: !!now, at_ms: start + e.t * 60000 };
}

const rows = (n: number, text: string) => Array.from({ length: n }, (_, i) => <span key={i}>{text}</span>);

/**
 * 01, the gate of Pewe: a tunnel of words drawn with CSS in 3D (no video,
 * no WebGL). Four walls greet in five scripts, one gold, one green,
 * one paper, one ink; at the far end a window onto Pewe by the creek under
 * this minute's sky, with the next namaz counting down in glowing
 * digits: what it is ("Next namaz", which one and when), the hours, minutes
 * and seconds each named, and what they are left until. Scrolling flies through it (the page's motion sets --fly).
 * Donate and Ask for help wait at the foot of the first screen.
 */
export function Gate({ lang, nowMs, jamaat }: { lang: Lang; nowMs: number; jamaat?: Jamaat }) {
  const w = LIVE[lang];
  const c = COUNTDOWN[lang];
  const [now, setNow] = useState(nowMs);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    let on = true;
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
    });
    if (ref.current) io.observe(ref.current);
    const tick = () => on && setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, []);

  const minute = minuteOf(now);
  const t = namazTimes(dayOfYearIST(new Date(now)));
  const sky = useMemo(() => skyNow(minute, minutesOf(t.sunrise), minutesOf(t.maghrib) - 3, now - (now % 60000)), [minute, t.sunrise, t.maghrib, now]);
  const j = nextJamaat(now, jamaat);
  const left = j ? Math.max(0, j.at_ms - now) : 0;
  const secs = Math.floor(left / 1000);
  const clock = `${two(Math.floor(secs / 3600))}:${two(Math.floor((secs % 3600) / 60))}:${two(secs % 60)}`;
  const name = j ? namazName(lang, j.name) : "";
  const mins = Math.ceil(left / 60000);
  const said = j ? `${j.jamaat ? w.jamaat : ""} ${name}, ${j.at}: ${j.go ? w.go : w.inLeft(durationIn(lang, mins))}` : "";

  const rtl = RTL[lang];
  const green = (
    <div className={`${s.wall} ${rtl ? s.wRight : s.wLeft} ${s.wBrown}`} aria-hidden="true">
      <div className={s.rows}>
        {Array.from({ length: 16 }, (_, i) => (
          <span key={i} lang={i % 2 ? "mr" : "hi"}>
            {i % 2 ? "पेवेत आपले स्वागत आहे · पेवेत आपले स्वागत आहे" : "पेवे में आपका स्वागत है · पेवे में आपका स्वागत है"}
          </span>
        ))}
      </div>
    </div>
  );
  const paper = (
    <div className={`${s.wall} ${rtl ? s.wLeft : s.wRight} ${s.wPaper}`} aria-hidden="true">
      {/* "Welcome to Pewe" in Urdu, drawn once as a tile (public/images/live/urdu-wall.svg): no Urdu font for the hero */}
      <div className={s.urduRows} />
    </div>
  );

  return (
    <section ref={ref} className={s.gate} id="gate" data-section="1" data-name={w.sections[0]} data-tone="paper" aria-labelledby="gate-h">
      <h1 id="gate-h" className={l.sr}>
        Pewe Social Welfare Society. {w.welcome}
      </h1>
      <div className={s.gateStick}>
        <div className={s.tunnel} data-tunnel>
          <div className={`${s.wall} ${s.wTop}`} aria-hidden="true">
            <div className={s.rows}>{rows(12, "Pewe · Welcome to Pewe · Pewe · Welcome to Pewe")}</div>
          </div>
          {green}
          {paper}
          <div className={`${s.wall} ${s.wBottom}`} aria-hidden="true">
            <div className={s.rows}>{rows(12, "Pewe mein aapka swagat hai · Pewe mein aapka swagat hai")}</div>
          </div>
        </div>

        <div className={`${s.window} ${j?.go ? s.go : ""}`} data-window>
          <Creek sky={sky} className={s.scene} title={w.windowAlt} />
          <div className={s.winTop} aria-hidden="true">
            <span>Pewe · Live</span>
            <span>17.56°N 73.24°E</span>
          </div>
          {j && (
            <div className={s.count}>
              <p className={l.sr}>{said}</p>
              <span className={s.countK} aria-hidden="true">
                <i className={s.liveDot} />
                <span>{c.next}</span>
              </span>
              <span className={s.countWhat} aria-hidden="true">
                {j.go ? (
                  c.now
                ) : (
                  <>
                    {`${name}${j.jamaat ? ` ${w.jamaat.toLowerCase()}` : ""} · `}
                    <bdi dir="ltr">{j.at}</bdi>
                  </>
                )}
              </span>
              <span className={s.countN} aria-hidden="true">
                {(j.go ? ["00", "00", "00"] : clock.split(":")).map((x, i) => (
                  <span key={i} className={s.unit}>
                    <b>
                      <Digits text={x} />
                    </b>
                    <small>{[c.hr, c.min, c.sec][i]}</small>
                  </span>
                ))}
              </span>
              {!j.go && (
                <span className={s.countLeft} aria-hidden="true">
                  {j.jamaat ? c.untilJamaat : c.untilNamaz}
                </span>
              )}
              {/* whose clock the time is, for those reading from the Gulf: small, under the count */}
              {!j.go && <NamazWhere lang={lang} className={s.countLeft} style={{ fontSize: `max(${rtl ? 13 : 11}px, 2.9cqw)`, opacity: 0.85 }} />}
            </div>
          )}
        </div>

        {/* the two things anyone may have come for, on the first screen; they go as the gate opens */}
        <div className={s.gateActs}>
          <Go className={`${l.btn} ${l.acc} ${s.gateBtn}`} href="/give">
            {w.donate}
          </Go>
          <Go className={`${l.btn} ${l.paper} ${s.gateBtn} ${s.gateHelp}`} href="/request">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />
            </svg>
            {w.askHelp}
          </Go>
        </div>

        <span className={s.hint} aria-hidden="true">
          {w.enter}
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M12 4v16M5 13l7 7 7-7" />
          </svg>
        </span>
      </div>
    </section>
  );
}
