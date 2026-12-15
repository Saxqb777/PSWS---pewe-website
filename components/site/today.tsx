"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { minutesOf, namazTimes, ramadan, todaysFive, type Jamaat } from "@/lib/namaz";
import { CITIES, PEWE_TZ, wallClock } from "@/lib/world";
import { durationIn, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS, namazName } from "@/lib/i18n/namaz-words";
import { ThingIcon, type ThingName } from "./thing-icon";
import { PlaceIcon } from "./place-icon";
import s from "./today.module.css";

const LOCALE: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN", mr: "mr-IN", ur: "ur-IN", ar: "ar-u-nu-latn" };

const W: Record<Lang, { time: string; board: string; jamaat: string; starts: string; now: string; tomorrow: string; roza: (n: number) => string }> = {
  en: { time: "Pewe time", board: "Namaz in Pewe", jamaat: "Jamaat", starts: "starts", now: "now", tomorrow: "tomorrow", roza: (n) => `Roza ${n}` },
  hn: { time: "Pewe ka waqt", board: "Pewe mein namaz", jamaat: "Jamaat", starts: "shuru", now: "abhi", tomorrow: "kal", roza: (n) => `${n}va roza` },
  hi: { time: "पेवे का समय", board: "पेवे में नमाज़", jamaat: "जमात", starts: "शुरू", now: "अभी", tomorrow: "कल", roza: (n) => `${n}वाँ रोज़ा` },
  mr: { time: "पेवेची वेळ", board: "पेवेत नमाज", jamaat: "जमात", starts: "सुरू", now: "आत्ता", tomorrow: "उद्या", roza: (n) => `${n}वा रोजा` },
  ur: { time: "پیوے کا وقت", board: "پیوے میں نماز", jamaat: "جماعت", starts: "شروع", now: "ابھی", tomorrow: "کل", roza: (n) => `${n}واں روزہ` },
  ar: { time: "الوقت في بيوي", board: "الصلاة في بيوي", jamaat: "الجماعة", starts: "يبدأ", now: "الآن", tomorrow: "غدًا", roza: (n) => `اليوم ${n} من الصيام` },
};

/** The five as the board in the masjid writes them, in Arabic beside the village's own words. */
const ARABIC: Record<string, string> = { Fajr: "الفجر", Zuhr: "الظهر", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };

const secondIST = () => Math.floor((Date.now() / 1000 + 5.5 * 3600) % 86400);

const hm = (m: number) => {
  const hr = Math.floor(m / 60) % 24;
  return { t: `${hr % 12 || 12}:${String(m % 60).padStart(2, "0")}`, ap: hr < 12 ? "am" : "pm" };
};

/** Ticks once a second once the page is on the phone; nothing before, so the server and the phone agree. */
function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/**
 * The day at the top of the front page, as Pewe knows it: a leaf of the
 * wall calendar (the weekday in red, the date large, the month, the Hijri
 * date) and Pewe's clock with Dubai and Riyadh under it.
 */
export function TodayHead({ lang, iso, hijri, worldLabel }: { lang: Lang; iso: string; hijri: string; worldLabel: string }) {
  const now = useNow();
  const w = W[lang];
  const d = new Date(`${iso}T00:00:00Z`);
  const fmt = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(LOCALE[lang], { ...o, timeZone: "UTC" });
  const clock = now ? hm(wallClock(PEWE_TZ, now).minutes) : null;
  const gulf = ["dubai", "riyadh"].map((id) => CITIES.find((c) => c.id === id)!);

  return (
    <div className={s.head}>
      <p className={s.leaf}>
        <span className={s.weekday}>
          <ThingIcon name="calendar" size={15} />
          {fmt({ weekday: "long" })}
        </span>
        <b className={s.day}>{d.getUTCDate()}</b>
        <span className={s.month}>
          {fmt({ month: "long" })} {d.getUTCFullYear()}
        </span>
        <span className={s.hijri}>
          <bdi>{hijri}</bdi>
        </span>
      </p>
      <div className={s.clockBox}>
        <span className={s.label}>
          <ThingIcon name="clock" size={15} />
          {w.time}
        </span>
        <span className={s.clock} dir="ltr" aria-label={clock ? `${worldLabel} ${clock.t} ${clock.ap}` : undefined}>
          {clock ? (
            <>
              <bdi>{clock.t}</bdi>
              <small>{String(now!.getSeconds()).padStart(2, "0")}</small>
              <i>{clock.ap}</i>
            </>
          ) : (
            " "
          )}
        </span>
        <Go className={s.gulf} href={`/world${lang === "en" ? "" : `?lang=${lang}`}`}>
          {gulf.map((c) => {
            const g = now ? hm(wallClock(c.tz, now).minutes) : null;
            return (
              <span key={c.id}>
                <span className={s.city}>
                  <ThingIcon name="plane" size={13} />
                  {c.names[lang]}
                </span>
                <b dir="ltr">{g ? `${g.t} ${g.ap}` : " "}</b>
              </span>
            );
          })}
        </Go>
      </div>
    </div>
  );
}

const NEXT_WORDS: Record<Lang, { next: string; jamaat: string }> = {
  en: { next: "Next namaz", jamaat: "jamaat time" },
  hn: { next: "Agli namaz", jamaat: "jamaat ka waqt" },
  hi: { next: "अगली नमाज़", jamaat: "जमात का वक़्त" },
  mr: { next: "पुढची नमाज", jamaat: "जमातची वेळ" },
  ur: { next: "اگلی نماز", jamaat: "جماعت کا وقت" },
  ar: { next: "الصلاة القادمة", jamaat: "وقت الجماعة" },
};

/** Papa's "Next namaz" card: the next one, its jamaat time large, how long to go, and a bar of the time since the last. */
export function NamazCard({ lang, jamaat }: { lang: Lang; jamaat?: Jamaat }) {
  const now = useNow();
  const nw = NAMAZ_WORDS[lang];
  const t = namazTimes();
  const five = todaysFive(t, jamaat);
  const sec = now ? secondIST() : null;
  const minute = sec === null ? -1 : Math.floor(sec / 60);
  const i = sec === null ? 0 : five.findIndex((x) => minutesOf(x.at) > minute);
  const next = five[i >= 0 ? i : 0];
  const tomorrow = sec !== null && i < 0;
  // after Isha the last was today's Isha; before Fajr it was last night's
  const prevAt = i > 0 ? minutesOf(five[i - 1].at) : i < 0 ? minutesOf(five[four(five)].at) : minutesOf(five[four(five)].at) - 1440;
  const nextAt = minutesOf(next.at) + (tomorrow ? 1440 : 0);
  const left = sec === null ? null : Math.max(0, nextAt * 60 - sec);
  const done = sec === null ? 0 : Math.min(100, Math.max(0, ((minute - prevAt) / Math.max(1, nextAt - prevAt)) * 100));
  const [at, ap] = next.at.split(" ");
  return (
    <Go className={s.namazCard} href={`/namaz${lang === "en" ? "" : `?lang=${lang}`}`}>
      <span className={s.namazIcon} aria-hidden="true">
        <ThingIcon name={next.name.toLowerCase() as ThingName} size={26} />
      </span>
      <span className={s.namazText}>
        <span className={s.namazLabel}>{NEXT_WORDS[lang].next}</span>
        <b className={s.namazWhat}>
          {namazName(lang, next.name)} · <bdi className={s.namazAt}>{at}</bdi> <small>{ap}</small>
        </b>
        <span className={s.namazLeft}>
          {left !== null ? (left <= 60 ? NOW_WORD[lang] : nw.in(durationIn(lang, Math.ceil(left / 60)))) : "\u00a0"} · {NEXT_WORDS[lang].jamaat}
        </span>
        <span className={s.namazBar} aria-hidden="true">
          <span style={{ width: `${done}%` }} />
        </span>
      </span>
    </Go>
  );
}

const NOW_WORD: Record<Lang, string> = { en: "now", hn: "abhi", hi: "अभी", mr: "आत्ता", ur: "ابھی", ar: "الآن" };
/** the last of the five */
const four = (five: unknown[]) => five.length - 1;

/**
 * Papa's date row: the date written out with the Hijri date as a small tag,
 * the clock large in a green box with Dubai and Riyadh under it, and on the
 * right whatever the page passes (the language, the text size, the guide).
 */
export function DayRow({ lang, iso, hijri, worldLabel, children }: { lang: Lang; iso: string; hijri: string; worldLabel: string; children?: React.ReactNode }) {
  const now = useNow();
  const d = new Date(`${iso}T00:00:00Z`);
  const date = d.toLocaleDateString(LOCALE[lang], { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const clock = now ? hm(wallClock(PEWE_TZ, now).minutes) : null;
  const gulf = ["dubai", "riyadh"].map((id) => CITIES.find((c) => c.id === id)!);
  return (
    <div className={s.dayRow}>
      <div className={s.dayDate}>
        <b>{date}</b>
        <span className={s.hijriTag}>
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5 7 7 0 0 1-6-14.5Z" />
          </svg>
          <bdi>{hijri}</bdi>
        </span>
      </div>
      <div className={s.dayClock}>
        <span className={s.bigClock} dir="ltr" aria-label={clock ? `${worldLabel} ${clock.t} ${clock.ap}` : undefined}>
          {clock ? (
            <>
              <bdi>{clock.t}</bdi>
              <small>:{String(now!.getSeconds()).padStart(2, "0")}</small>
              <i>{clock.ap}</i>
            </>
          ) : (
            "\u00a0"
          )}
        </span>
        <Go className={s.gulfLine} href={`/world${lang === "en" ? "" : `?lang=${lang}`}`}>
          {gulf.map((c) => {
            const g = now ? hm(wallClock(c.tz, now).minutes) : null;
            return (
              <span key={c.id}>
                {c.names[lang]} <b dir="ltr">{g ? `${g.t} ${g.ap}` : "\u00a0"}</b>
              </span>
            );
          })}
        </Go>
      </div>
      <div className={s.dayTools}>{children}</div>
    </div>
  );
}

/**
 * The namaz board, as it hangs in the masjid: a green board, the five in
 * Arabic and in the village's words, the jamaat time large in white and the
 * start time small beside it. The next one is marked and counts down; those
 * gone today are dimmed. A thin line under them shows where the day stands.
 * In Ramadan, Sehri and Iftar come first.
 */
export function NamazBoard({ lang, jamaat }: { lang: Lang; jamaat?: Jamaat }) {
  const now = useNow();
  const w = W[lang];
  const nw = NAMAZ_WORDS[lang];
  const t = namazTimes();
  const five = todaysFive(t, jamaat);
  const sec = now ? secondIST() : null;
  const minute = sec === null ? -1 : Math.floor(sec / 60);
  const nextIndex = sec === null ? -1 : five.findIndex((x) => minutesOf(x.at) > minute);
  const nextI = sec === null ? -1 : nextIndex >= 0 ? nextIndex : 0;
  const r = ramadan();
  const fasting = r.day !== null;

  const left = (at: string, tomorrow: boolean) => {
    if (sec === null) return null;
    let l = minutesOf(at) * 60 - sec;
    if (tomorrow) l += 86400;
    if (l <= 0) return w.now;
    if (l <= 600) return `${String(Math.floor(l / 60)).padStart(2, "0")}:${String(l % 60).padStart(2, "0")}`;
    return nw.in(durationIn(lang, Math.ceil(l / 60)));
  };

  // the line of the day: from a little before Fajr to a little after Isha
  const fajr = minutesOf(t.fajr);
  const isha = minutesOf(t.isha);
  const start = fajr - 40;
  const end = isha + 40;
  const x = (m: number) => Math.min(100, Math.max(0, ((m - start) / (end - start)) * 100));
  const up = minute >= minutesOf(t.sunrise) && minute < minutesOf(t.maghrib);

  return (
    <section className={s.board} aria-label={w.board}>
      <header className={s.boardHead}>
        <span>
          <PlaceIcon name="namaz" size={20} />
          {w.board}
        </span>
        {fasting && <span className={s.roza}>{w.roza(r.day!)}</span>}
        <span className={s.colHead}>{w.jamaat}</span>
      </header>
      {fasting && (
        <ol className={s.rows}>
          {[
            { name: nw.sehri, at: t.fajr, tomorrow: minute >= minutesOf(t.maghrib), icon: "isha" as ThingName },
            { name: nw.iftar, at: t.maghrib, tomorrow: false, icon: "maghrib" as ThingName },
          ].map((x) => (
            <li key={x.name} className={`${s.row} ${s.rowFast}`}>
              <span className={s.name}>
                <b>
                  <ThingIcon name={x.icon} size={20} className={s.rowIcon} />
                  {x.name}
                </b>
                <small>{left(x.at, x.tomorrow)}</small>
              </span>
              <span className={s.at}>
                <bdi>{x.at.replace(/ (am|pm)$/, "")}</bdi>
              </span>
            </li>
          ))}
        </ol>
      )}
      <ol className={s.rows}>
        {five.map((f, i) => {
          const isNext = i === nextI;
          const past = sec !== null && !isNext && minutesOf(f.at) <= minute;
          return (
            <li key={f.name} className={`${s.row} ${isNext ? s.rowNext : ""} ${past ? s.rowPast : ""}`} aria-current={isNext ? "time" : undefined}>
              <span className={s.name}>
                <b>
                  <ThingIcon name={f.name.toLowerCase() as ThingName} size={20} className={s.rowIcon} />
                  {namazName(lang, f.name)}
                  <span lang="ar">{ARABIC[f.name]}</span>
                </b>
                {isNext ? (
                  <small className={s.left}>{left(f.at, nextIndex < 0)}</small>
                ) : (
                  f.jamaat && (
                    <small>
                      {w.starts} <bdi>{f.starts.replace(/ (am|pm)$/, "")}</bdi>
                    </small>
                  )
                )}
              </span>
              <span className={s.at}>
                <bdi>{f.at.replace(/ (am|pm)$/, "")}</bdi>
              </span>
            </li>
          );
        })}
      </ol>
      <div className={s.line} dir="ltr" aria-hidden="true">
        <span className={s.lineDay} style={{ left: `${x(minutesOf(t.sunrise))}%`, width: `${x(minutesOf(t.maghrib)) - x(minutesOf(t.sunrise))}%` }} />
        {five.map((f) => (
          <span key={f.name} className={s.tick} style={{ left: `${x(minutesOf(f.starts))}%` }} />
        ))}
        {sec !== null && minute >= start && minute <= end && <span className={up ? s.sun : s.moon} style={{ left: `${x(minute)}%` }} />}
      </div>
      <Go className={s.more} href="/namaz">
        {nw.today} <span aria-hidden="true">{lang === "ur" || lang === "ar" ? "←" : "→"}</span>
      </Go>
    </section>
  );
}
