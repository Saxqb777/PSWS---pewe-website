"use client";

import { useEffect, useState } from "react";
import { minutesNowIST, minutesOf, namazTimes, todaysFive, type Jamaat } from "@/lib/namaz";
import { PEWE_DEPARTURES, nextBuses } from "@/components/pewe/content";
import { CITIES, PEWE_TZ, offsetMinutes } from "@/lib/world";
import { HTML_LANG, RTL, durationIn, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS, namazName } from "@/lib/i18n/namaz-words";
import { PlaceIcon } from "./place-icon";
import { ThingIcon } from "./thing-icon";
import { SunLine } from "./sun-line";
import s from "./sky-board.module.css";

type Five = "Fajr" | "Zuhr" | "Asr" | "Maghrib" | "Isha";

const W: Record<
  Lang,
  {
    title: string;
    time: string;
    pewe: string;
    begins: string;
    jamaat: string;
    nextJamaat: string;
    nextNamaz: string;
    sunset: string;
    busTo: (p: string) => string;
    leaves: string;
    via: string;
    timetable: string;
    now: string;
    earlier: (names: string) => string;
    hide: string;
    allNamaz: string;
    busTable: string;
  }
> = {
  en: { title: "Namaz and ST bus", time: "Time", pewe: "Time in Pewe", begins: "Begins", jamaat: "Jamaat", nextJamaat: "Next jamaat", nextNamaz: "Next namaz", sunset: "Sunset", busTo: (p) => `ST bus to ${p}`, leaves: "Leaves", via: "via Pangari", timetable: "by the timetable", now: "Now", earlier: (n) => `Earlier today: ${n}`, hide: "Hide earlier today", allNamaz: "All namaz times", busTable: "Bus timetable" },
  hn: { title: "Namaz aur ST bus", time: "Waqt", pewe: "Pewe ka waqt", begins: "Shuru", jamaat: "Jamaat", nextJamaat: "Agli jamaat", nextNamaz: "Agli namaz", sunset: "Sooraj doobna", busTo: (p) => `${p} ki ST bus`, leaves: "Chhootegi", via: "Pangari hote hue", timetable: "time-table ke hisaab se", now: "Abhi", earlier: (n) => `Aaj pehle: ${n}`, hide: "Pehle wale chhupaiye", allNamaz: "Namaz ke saare waqt", busTable: "Bus ka time-table" },
  hi: { title: "नमाज़ और एसटी बस", time: "समय", pewe: "पेवे का समय", begins: "शुरू", jamaat: "जमात", nextJamaat: "अगली जमात", nextNamaz: "अगली नमाज़", sunset: "सूर्यास्त", busTo: (p) => `${p} की एसटी बस`, leaves: "छूटेगी", via: "पांगारी होकर", timetable: "टाइम-टेबल के अनुसार", now: "अभी", earlier: (n) => `आज पहले: ${n}`, hide: "पहले वाले छिपाएँ", allNamaz: "नमाज़ के सभी वक़्त", busTable: "बस टाइम-टेबल" },
  mr: { title: "नमाज आणि एसटी बस", time: "वेळ", pewe: "पेवेची वेळ", begins: "सुरू", jamaat: "जमात", nextJamaat: "पुढची जमात", nextNamaz: "पुढची नमाज", sunset: "सूर्यास्त", busTo: (p) => `${p}साठी एसटी बस`, leaves: "सुटते", via: "पांगारीमार्गे", timetable: "वेळापत्रकानुसार", now: "आत्ता", earlier: (n) => `आज आधी: ${n}`, hide: "आधीचे लपवा", allNamaz: "नमाजच्या सर्व वेळा", busTable: "बसचे वेळापत्रक" },
  ur: { title: "نماز اور ایس ٹی بس", time: "وقت", pewe: "پیوے کا وقت", begins: "شروع", jamaat: "جماعت", nextJamaat: "اگلی جماعت", nextNamaz: "اگلی نماز", sunset: "غروبِ آفتاب", busTo: (p) => `${p} کی ایس ٹی بس`, leaves: "روانگی", via: "پانگاری ہو کر", timetable: "ٹائم ٹیبل کے مطابق", now: "ابھی", earlier: (n) => `آج پہلے: ${n}`, hide: "پہلے والے چھپائیں", allNamaz: "نماز کے سب اوقات", busTable: "بس ٹائم ٹیبل" },
};

const PLACE: Record<string, Record<Lang, string>> = {
  Guhagar: { en: "Guhagar", hn: "Guhagar", hi: "गुहागर", mr: "गुहागर", ur: "گوہاگر" },
  Chiplun: { en: "Chiplun", hn: "Chiplun", hi: "चिपलून", mr: "चिपळूण", ur: "چپلون" },
};

/** The five as the board in the masjid writes them, in Arabic beside the village's own words. */
const ARABIC: Record<string, string> = { Fajr: "الفجر", Zuhr: "الظهر", Jumuah: "الجمعة", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };

/** Each language's own day names, the digits kept as 1 2 3. */
const LOCALE: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN-u-nu-latn", mr: "mr-IN-u-nu-latn", ur: "ur-IN-u-nu-latn" };

/*
 * Pewe's sky on a clear day, hour by hour: a drawing, like the sun-line's
 * wash, not a colour of the site. Each row of the board is painted with the
 * sky at its own time, so the column reads from night to dawn to noon to
 * dusk. Minutes after midnight, then the colour.
 */
const SKY: [number, string][] = [
  [0, "#151c2c"], [300, "#1c2541"], [342, "#33416b"], [385, "#8a6f88"], [416, "#e2a965"], [470, "#dcdcc6"],
  [540, "#bfd7de"], [660, "#a8cde0"], [780, "#9dc5dc"], [930, "#b8d3d4"], [1000, "#e3c98f"], [1055, "#e0935a"],
  [1082, "#c25533"], [1105, "#6f4a66"], [1160, "#2f3655"], [1260, "#1c2434"], [1440, "#151c2c"],
];
type RGB = [number, number, number];
const rgbOf = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function skyAt(minute: number): RGB {
  const m = ((minute % 1440) + 1440) % 1440;
  for (let i = 1; i < SKY.length; i++) {
    if (m <= SKY[i][0]) {
      const [a, ca] = SKY[i - 1];
      const [b, cb] = SKY[i];
      const f = (m - a) / (b - a);
      const x = rgbOf(ca);
      const y = rgbOf(cb);
      return [0, 1, 2].map((j) => Math.round(x[j] + (y[j] - x[j]) * f)) as RGB;
    }
  }
  return rgbOf(SKY[0][1]);
}
const cssOf = (c: RGB) => `rgb(${c.join(",")})`;
const lum = (c: RGB) => {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
const INK = lum(rgbOf("#141b29"));
/** Text straight on the sky: ink or white, whichever reads better; on a middling sky that gives neither 4.5:1, a pale chip under it. */
function textOn(c: RGB): "ink" | "light" | "chip" {
  const l = lum(c);
  const ink = (l + 0.05) / (INK + 0.05);
  const white = 1.05 / (l + 0.05);
  if (Math.max(ink, white) < 4.5) return "chip";
  return ink >= white ? "ink" : "light";
}

const hm = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440;
  const hr = Math.floor(x / 60);
  return { t: `${hr % 12 || 12}:${String(x % 60).padStart(2, "0")}`, ap: hr < 12 ? "am" : "pm" };
};
const split = (at: string) => {
  const [t, ap] = at.split(" ");
  return { t, ap: ap ?? "" };
};
const dayOf = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
};
const isoIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

type Ev =
  | { k: "namaz"; t: number; name: string; at: string; starts: string; jamaat: boolean; tomorrow: boolean }
  | { k: "sun"; t: number; name: "Sunrise" | "Sunset"; at: string }
  | { k: "bus"; t: number; to: string; at: string; via: boolean; tomorrow: boolean }
  | { k: "break"; t: number };

/** The day in order: the five (Jumu'ah on a Friday), sunrise and sunset, the next bus to each town, then tomorrow's Fajr. */
function dayEvents(iso: string, minute: number, jamaat: Jamaat | undefined): Ev[] {
  const doy = dayOf(iso);
  const friday = new Date(`${iso.slice(0, 10)}T00:00:00Z`).getUTCDay() === 5;
  const t = namazTimes(doy);
  const list: Ev[] = todaysFive(t, jamaat).map((f) => {
    const jum = friday && f.name === "Zuhr";
    const own = jum ? jamaat?.jumuah ?? null : null;
    const at = own ?? f.at;
    return { k: "namaz" as const, t: minutesOf(at), name: jum ? "Jumuah" : f.name, at, starts: f.starts, jamaat: own ? true : f.jamaat, tomorrow: false };
  });
  list.push({ k: "sun", t: minutesOf(t.sunrise), name: "Sunrise", at: t.sunrise });
  // Maghrib is worked out as sunset and three minutes
  const sunset = minutesOf(t.maghrib) - 3;
  const ss = hm(sunset);
  list.push({ k: "sun", t: sunset, name: "Sunset", at: `${ss.t} ${ss.ap}` });
  for (const b of nextBuses(minute)) {
    const run = PEWE_DEPARTURES.find((d) => d.time === b.time && d.to.startsWith(b.to));
    list.push({ k: "bus", t: minutesOf(b.time) + (b.tomorrow ? 1440 : 0), to: b.to, at: b.time, via: !!run?.to.includes("Pangari"), tomorrow: b.tomorrow });
  }
  list.push({ k: "break", t: 1440 });
  const fajr = todaysFive(namazTimes(doy + 1), jamaat)[0];
  list.push({ k: "namaz", t: minutesOf(fajr.at) + 1440, name: "Fajr", at: fajr.at, starts: fajr.starts, jamaat: fajr.jamaat, tomorrow: true });
  // the break sits before tomorrow's first; same-minute rows keep their order
  return list.map((e, i) => ({ e, i })).sort((a, b) => a.e.t - b.e.t || (a.e.k === "break" ? -1 : b.e.k === "break" ? 1 : a.i - b.i)).map((x) => x.e);
}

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
  const ur = lang === "ur";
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
          <a className={s.worlds} href={`/world${q}`}>
            {gulf.map((g) => (
              <span key={g.id} className={s.world}>
                {g.name}{" "}
                <b dir="ltr">
                  {g.t} {g.ap}
                </b>
              </span>
            ))}
          </a>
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
                  {e.jamaat && (
                    <p className={s.evS}>
                      {w.begins} <bdi>{e.starts}</bdi>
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
          <a className={s.btn} href={`/namaz${q}`}>
            {w.allNamaz}
          </a>
          <a className={s.btn} href={`/bus${q}`}>
            {w.busTable}
          </a>
        </div>
      </div>
    </section>
  );
}
