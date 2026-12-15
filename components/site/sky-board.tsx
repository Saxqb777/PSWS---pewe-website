"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { minutesNowIST, type Jamaat } from "@/lib/namaz";
import { ARABIC, LOCALE, PLACE, W, cssOf, dayEvents, hm, isoIST, skyAt, split, textOn, type Ev, type Five, type RGB } from "@/lib/sky-day";
import { CITIES, PEWE_TZ, offsetMinutes } from "@/lib/world";
import { HTML_LANG, RTL, durationIn, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS, namazName } from "@/lib/i18n/namaz-words";
import { PlaceIcon } from "./place-icon";
import { ThingIcon } from "./thing-icon";
import { SunLine } from "./sun-line";
import s from "./sky-board.module.css";


/**
 * The sky board: today at a glance. The date and Pewe's clock with Dubai
 * and Riyadh, the day line, and then the day itself as the masjid board and
 * the bus stand give it: the five with their jamaat, sunrise and sunset,
 * the next ST bus to Guhagar and to Chiplun (by the timetable, never "on
 * time"), each time on a plate hung on a ribbon painted with Pewe's sky at
 * that hour. The next jamaat is marked in brass and counts down; a line
 * says where now is; what has gone is greyed, and on a phone folded away.
 *
 * `at` is the minute of the day (IST) the server drew the page at, so the
 * page arrives already right and nothing moves when it wakes up.
 */
export function SkyBoard({
  lang,
  iso,
  at,
  jamaat,
  notes,
}: {
  lang: Lang;
  /** today in Pewe, "2026-12-10" (todayFacts().date) */
  iso: string;
  /** minutesNowIST() when the page was drawn */
  at: number;
  /** the masjid board's jamaat times (todayFacts().jamaat, from jamaatTimes()) */
  jamaat?: Jamaat;
  /** a line under a namaz, such as "Janaza after the jamaat" (never a name) */
  notes?: Partial<Record<Five, string>>;
}) {
  const [now, setNow] = useState({ min: at, iso });
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const tick = () => {
      const min = minutesNowIST();
      const day = isoIST();
      setNow((p) => (p.min === min && p.iso === day ? p : { min, iso: day }));
    };
    tick();
    const id = setInterval(tick, 5000);
    return () => clearInterval(id);
  }, []);

  const w = W[lang];
  const nw = NAMAZ_WORDS[lang];
  // Urdu and Arabic: the names are already in these letters, and the comma is "،"
  const ur = lang === "ur" || lang === "ar";
  const q = lang === "en" ? "" : `?lang=${lang}`;
  const min = now.min;
  const inText = (d: number) => (d < 1 ? w.now : nw.in(durationIn(lang, d)));

  // the date, written out
  const day = new Date(`${now.iso}T00:00:00Z`);
  const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(LOCALE[lang], { ...o, timeZone: "UTC" });
  const weekday = fmt(day, { weekday: "long" });
  const dateLine = fmt(day, { day: "numeric", month: "long", year: "numeric" });
  const tomorrowName = fmt(new Date(day.getTime() + 86400000), { weekday: "long" });

  // the clock, and the Gulf from Pewe's minute (none of the three moves its clocks)
  const clock = hm(min);
  const noon = new Date(`${now.iso}T06:30:00Z`);
  const gulf = ["dubai", "riyadh"].map((id) => {
    const c = CITIES.find((x) => x.id === id)!;
    return { id, name: c.names[lang], ...hm(min + offsetMinutes(c.tz, noon) - offsetMinutes(PEWE_TZ, noon)) };
  });

  // the board
  const events = dayEvents(now.iso, min, jamaat);
  const future = events.filter((e) => e.t > min);
  const nextN = future.find((e) => e.k === "namaz");
  const nextB = future.find((e) => e.k === "bus");
  const gone = events.filter((e) => e.t <= min && e.k !== "break");
  const folded = gone.length >= 3 ? gone.slice(0, -1) : [];
  const nameOf = (e: Ev) => (e.k === "namaz" ? namazName(lang, e.name) : e.k === "sun" ? (e.name === "Sunrise" ? namazName(lang, "Sunrise") : w.sunset) : e.k === "bus" ? w.busTo(PLACE[e.to]?.[lang] ?? e.to) : "");

  // the rows in order, the now line before the first still to come
  type Row = { key: string; t: number; e: Ev | "now" | "earlier" };
  const rows: Row[] = [];
  if (folded.length) rows.push({ key: "earlier", t: folded[0].t, e: "earlier" });
  let placed = false;
  for (const e of events) {
    if (!placed && e.t > min) {
      rows.push({ key: "now", t: min, e: "now" });
      placed = true;
    }
    rows.push({ key: `${e.k}-${e.t}`, t: e.t, e });
  }
  if (!placed) rows.push({ key: "now", t: min, e: "now" });
  // the sky of each row runs from its own time to the next row's
  const firstShown = rows.find((r) => r.e !== "earlier" && !(typeof r.e === "object" && folded.includes(r.e)));
  const skyOf = (r: Row, i: number) => {
    const c1 = skyAt(r.t);
    const nextT = r.e === "earlier" ? (firstShown?.t ?? r.t + 60) : (rows[i + 1]?.t ?? r.t + 60);
    const c2 = skyAt(nextT);
    const mid: RGB = [0, 1, 2].map((j) => Math.round((c1[j] + c2[j]) / 2)) as RGB;
    return { style: { "--c1": cssOf(c1), "--c2": cssOf(c2) } as React.CSSProperties, text: textOn(mid) };
  };

  const plate = (label: string, at: string, extra?: string) => {
    const p = split(at);
    return (
      <span className={s.plate}>
        <span className={s.plK}>{label}</span>
        <span className={s.plT} dir="ltr">
          <b>{p.t}</b>
          <small>{p.ap}</small>
        </span>
        {extra && <span className={s.plIn}>{extra}</span>}
      </span>
    );
  };

  return (
    <section className={s.board} aria-labelledby="sky-board-h" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={s.head}>
        <p className={s.date}>
          <span className={s.weekday}>{weekday}</span>
          <span className={s.dm}>{dateLine}</span>
        </p>
        <div className={s.clockBox}>
          <p className={s.clock}>
            <span className={s.sr}>{w.pewe} </span>
            <span dir="ltr" className={s.clockNum}>
              {clock.t}
              <small>{clock.ap}</small>
            </span>
          </p>
          <Go className={s.worlds} href={`/world${q}`}>
            {gulf.map((g) => (
              <span key={g.id} className={s.world}>
                {g.name}{" "}
                <b dir="ltr">
                  {g.t} {g.ap}
                </b>
              </span>
            ))}
          </Go>
        </div>
      </div>

      <SunLine lang={lang} />

      <div className={s.sky}>
        <div className={s.skyH}>
          <h2 id="sky-board-h">{w.title}</h2>
          <p className={s.lab} aria-hidden="true">
            {w.time}
          </p>
        </div>
        <ol className={s.day}>
          {rows.map((r, i) => {
            const sky = skyOf(r, i);
            if (r.e === "earlier") {
              const names = folded.map(nameOf).filter(Boolean).join(ur ? "، " : ", ");
              return (
                <li key={r.key} className={`${s.row} ${s.earlier} ${s.past}`}>
                  <div className={s.what}>
                    <button type="button" className={s.earlierBtn} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
                      {open ? w.hide : w.earlier(names)}
                    </button>
                  </div>
                  <div className={s.skyC} style={sky.style} />
                </li>
              );
            }
            if (r.e === "now") {
              return (
                <li key={r.key} className={`${s.row} ${s.nowRow}`}>
                  <div className={s.what}>
                    <span className={s.nowL}>{w.now}</span>
                  </div>
                  <div className={s.skyC} style={sky.style}>
                    <i className={s.bead} aria-hidden="true" />
                  </div>
                </li>
              );
            }
            const e = r.e;
            const past = e.t <= min && e.k !== "break";
            const fold = !open && folded.includes(e);
            const isNext = e === nextN;
            const cls = [s.row, s[e.k], past ? s.past : "", fold ? s.folded : "", isNext ? s.nextN : "", "tomorrow" in e && e.tomorrow ? s.tmw : ""].filter(Boolean).join(" ");
            if (e.k === "break") {
              return (
                <li key={r.key} className={cls}>
                  <div className={s.what}>
                    <p className={s.brkT}>
                      {nw.tomorrow}
                      {ur ? "، " : ", "}
                      {tomorrowName}
                    </p>
                  </div>
                  <div className={s.skyC} style={sky.style} />
                </li>
              );
            }
            if (e.k === "sun") {
              const p = split(e.at);
              return (
                <li key={r.key} className={cls}>
                  <div className={s.what}>
                    <p className={s.evN}>
                      <ThingIcon name={e.name === "Sunrise" ? "fajr" : "maghrib"} size={22} className={s.icSun} />
                      {nameOf(e)}
                    </p>
                  </div>
                  <div className={s.skyC} style={sky.style}>
                    <span className={`${s.sunT} ${sky.text === "light" ? s.light : sky.text === "chip" ? s.chip : ""}`} dir="ltr">
                      <b>{p.t}</b>
                      <small>{p.ap}</small>
                    </span>
                  </div>
                </li>
              );
            }
            if (e.k === "bus") {
              const d = e.t - min;
              return (
                <li key={r.key} className={cls}>
                  <div className={s.what}>
                    <p className={s.evN}>
                      <PlaceIcon name="bus" size={22} className={s.icBus} />
                      <span>{nameOf(e)}</span>
                    </p>
                    <p className={s.evS}>
                      {e.via && <>{w.via} · </>}
                      <span className={s.tag}>{w.timetable}</span>
                      {e === nextB && d <= 360 && <span className={s.in}> · {inText(d)}</span>}
                    </p>
                  </div>
                  <div className={s.skyC} style={sky.style}>
                    {plate(w.leaves, e.at)}
                  </div>
                </li>
              );
            }
            const note = !e.tomorrow ? notes?.[(e.name === "Jumuah" ? "Zuhr" : e.name) as Five] : undefined;
            const label = e.jamaat ? (isNext ? w.nextJamaat : w.jamaat) : isNext ? w.nextNamaz : w.begins;
            return (
              <li key={r.key} className={cls} aria-current={isNext ? "time" : undefined}>
                <div className={s.what}>
                  <p className={s.evN}>
                    {namazName(lang, e.name)}
                    {/* in Urdu the name is already in the same letters: not twice */}
                    {!ur && (
                      <>
                        {" "}
                        <span lang="ar" dir="rtl" className={s.ar}>
                          {ARABIC[e.name]}
                        </span>
                      </>
                    )}
                  </p>
                  {(e.jamaat || e.azaan) && (
                    <p className={s.evS}>
                      {e.azaan ? w.azaan : w.begins} <bdi>{e.starts}</bdi>
                    </p>
                  )}
                  {note && <p className={`${s.evS} ${s.note}`}>{note}</p>}
                </div>
                <div className={s.skyC} style={sky.style}>
                  {plate(label, e.at, isNext ? inText(e.t - min) : undefined)}
                </div>
              </li>
            );
          })}
        </ol>
        <div className={s.skyF}>
          <Go className={s.btn} href={`/namaz${q}`}>
            {w.allNamaz}
          </Go>
          <Go className={s.btn} href={`/bus${q}`}>
            {w.busTable}
          </Go>
        </div>
      </div>
    </section>
  );
}
