"use client";

import { useEffect, useState } from "react";
import { minutesOf, namazTimes, ramadan, todaysFive, type Jamaat } from "@/lib/namaz";
import { CITIES, PEWE_TZ, wallClock } from "@/lib/world";
import { durationIn, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS, namazName } from "@/lib/i18n/namaz-words";
import s from "./day-sky.module.css";

type Phase = "night" | "dawn" | "day" | "asr" | "dusk";

const W: Record<Lang, { next: string; now: string; jamaat: string; starts: string; tomorrow: string; sky: Record<Phase, string>; times: string }> = {
  en: { next: "Next namaz", now: "now", jamaat: "jamaat", starts: "starts", tomorrow: "tomorrow", times: "All namaz times", sky: { night: "Night in Pewe", dawn: "Dawn in Pewe", day: "Day in Pewe", asr: "Afternoon in Pewe", dusk: "Evening in Pewe" } },
  hn: { next: "Agli namaz", now: "abhi", jamaat: "jamaat", starts: "shuru", tomorrow: "kal", times: "Namaz ke sab waqt", sky: { night: "Pewe mein raat", dawn: "Pewe mein subah", day: "Pewe mein din", asr: "Pewe mein dopahar", dusk: "Pewe mein shaam" } },
  hi: { next: "अगली नमाज़", now: "अभी", jamaat: "जमात", starts: "शुरू", tomorrow: "कल", times: "नमाज़ के सब वक़्त", sky: { night: "पेवे में रात", dawn: "पेवे में सुबह", day: "पेवे में दिन", asr: "पेवे में दोपहर", dusk: "पेवे में शाम" } },
  mr: { next: "पुढची नमाज", now: "आत्ता", jamaat: "जमात", starts: "सुरू", tomorrow: "उद्या", times: "नमाजच्या सर्व वेळा", sky: { night: "पेवेत रात्र", dawn: "पेवेत पहाट", day: "पेवेत दिवस", asr: "पेवेत दुपार", dusk: "पेवेत संध्याकाळ" } },
  ur: { next: "اگلی نماز", now: "ابھی", jamaat: "جماعت", starts: "شروع", tomorrow: "کل", times: "نماز کے سب اوقات", sky: { night: "پیوے میں رات", dawn: "پیوے میں صبح", day: "پیوے میں دن", asr: "پیوے میں سہ پہر", dusk: "پیوے میں شام" } },
};

const minuteIST = () => Math.floor(((Date.now() / 1000 + 5.5 * 3600) % 86400) / 60);
const secondIST = () => Math.floor((Date.now() / 1000 + 5.5 * 3600) % 86400);

const hm = (m: number) => {
  const hr = Math.floor(m / 60) % 24;
  return { t: `${hr % 12 || 12}:${String(m % 60).padStart(2, "0")}`, ap: hr < 12 ? "am" : "pm" };
};

/** Which sky Pewe has at this minute, by its own namaz times. */
function phaseAt(m: number, fajr: number, sunrise: number, asr: number, maghrib: number, isha: number): Phase {
  if (m < fajr - 15) return "night";
  if (m < sunrise + 40) return "dawn";
  if (m < asr) return "day";
  if (m < maghrib - 25) return "asr";
  if (m < isha + 25) return "dusk";
  return "night";
}

/** Pewe's skyline at the foot of the sky: the laterite hills, the coconut palms, a few roofs. */
function Skyline() {
  return (
    <svg className={s.skyline} viewBox="0 0 1200 90" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 62 C 120 40, 220 44, 330 56 S 560 30, 700 46 S 930 60, 1040 40 S 1160 44, 1200 50 L1200 90 L0 90 Z" className={s.hillFar} />
      <path
        d="M0 74 C 90 66, 180 70, 260 74 L 300 74 L300 64 L318 56 L336 64 L336 74 L 420 76 C 520 70, 600 64, 690 70 L 760 72 L760 62 L780 53 L800 62 L800 72 L 880 74 C 980 68, 1080 72, 1200 66 L1200 90 L0 90 Z"
        className={s.hillNear}
      />
      {/* coconut palms: a leaning trunk and a crown of fronds */}
      {[
        [120, 72, 1],
        [168, 74, 0.8],
        [520, 68, 1.1],
        [612, 70, 0.85],
        [960, 72, 1],
        [1010, 70, 0.75],
      ].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`} className={s.palm}>
          <path d="M0 0 C 2 -14, 6 -26, 10 -38" fill="none" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 -38 c -8 -2 -16 2 -22 8 M10 -38 c -6 -6 -14 -8 -22 -6 M10 -38 c 2 -8 8 -12 16 -12 M10 -38 c 8 -2 16 2 20 8 M10 -38 c 4 4 6 10 6 16" fill="none" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  );
}

/**
 * The top of the front page: the sky over Pewe as it is now. Its colour
 * follows the village's own namaz times (night, dawn, day, Asr gold, the
 * evening); the sun or the moon crosses it on the day's path; under it the
 * date and the Hijri date, Pewe's clock with the Gulf beside it, the next
 * namaz counting down, and the five of the day, the next one lit. In
 * Ramadan the next one is Sehri or Iftar.
 */
export function DaySky({ lang, date, hijri, jamaat, worldLabel, minute0 }: { lang: Lang; date: string; hijri: string; jamaat?: Jamaat; worldLabel: string; minute0: number }) {
  const [minute, setMinute] = useState(minute0);
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => {
      setNow(new Date());
      setMinute(minuteIST());
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const w = W[lang];
  const nw = NAMAZ_WORDS[lang];
  const t = namazTimes();
  const five = todaysFive(t, jamaat);
  const fajr = minutesOf(t.fajr);
  const sunrise = minutesOf(t.sunrise);
  const asr = minutesOf(t.asr);
  const maghrib = minutesOf(t.maghrib);
  const isha = minutesOf(t.isha);
  const phase = phaseAt(minute, fajr, sunrise, asr, maghrib, isha);

  // the next one: in Ramadan Sehri (until Fajr) or Iftar (until Maghrib); else the next of the five, or tomorrow's Fajr
  const r = ramadan();
  const fasting = r.day !== null;
  const nextIndex = five.findIndex((x) => minutesOf(x.at) > minute);
  const next = fasting
    ? minute < fajr || minute >= maghrib
      ? { name: nw.sehri, at: t.fajr, tomorrow: minute >= maghrib }
      : { name: nw.iftar, at: t.maghrib, tomorrow: false }
    : nextIndex >= 0
      ? { name: namazName(lang, five[nextIndex].name), at: five[nextIndex].at, tomorrow: false }
      : { name: namazName(lang, five[0].name), at: five[0].at, tomorrow: true };
  let left = minutesOf(next.at) * 60 - (now ? secondIST() : minute * 60);
  if (next.tomorrow) left += 86400;

  // the day's path, from a little before Fajr to a little after Isha; the sun is up from sunrise to Maghrib
  const start = fajr - 40;
  const end = isha + 40;
  const x = (m: number) => Math.min(100, Math.max(0, ((m - start) / (end - start)) * 100));
  const sunY = (m: number) => (m <= sunrise || m >= maghrib ? 86 : 86 - 70 * Math.sin((Math.PI * (m - sunrise)) / (maghrib - sunrise)));
  const path = (from: number, to: number) => {
    const pts: string[] = [];
    for (let m = from; m <= to; m += 6) pts.push(`${(x(m) * 10).toFixed(1)},${sunY(m).toFixed(1)}`);
    pts.push(`${(x(to) * 10).toFixed(1)},${sunY(to).toFixed(1)}`);
    return `M${pts.join(" L")}`;
  };
  const up = minute > sunrise && minute < maghrib;
  const inDay = minute >= start && minute <= end;

  const clock = now ? hm(wallClock(PEWE_TZ, now).minutes) : null;
  const gulf = ["dubai", "riyadh"].map((id) => CITIES.find((c) => c.id === id)!);

  return (
    <section className={`${s.sky} ${s[phase]}`} aria-label={w.sky[phase]} data-phase={phase}>
      <div className={s.head}>
        <p className={s.date}>
          <b>{date}</b>
          <span className={s.hijri}>{hijri}</span>
        </p>
        <div className={s.time}>
          {clock ? (
            <span className={s.clock} aria-label={`${worldLabel} ${clock.t} ${clock.ap}`}>
              {clock.t}
              <small>:{String(now!.getSeconds()).padStart(2, "0")}</small>
              <span className={s.ap}>{clock.ap}</span>
            </span>
          ) : (
            <span className={s.clock} aria-hidden="true">
              &nbsp;
            </span>
          )}
          <a className={s.gulf} href={`/world${lang === "en" ? "" : `?lang=${lang}`}`}>
            {now &&
              gulf.map((c) => {
                const g = hm(wallClock(c.tz, now).minutes);
                return (
                  <span key={c.id}>
                    {c.names[lang]} <bdi>{g.t} {g.ap}</bdi>
                  </span>
                );
              })}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      {/* the day's path over Pewe's hills, with the sun on it, or the moon at night */}
      <div className={s.path} dir="ltr" aria-hidden="true">
        <div className={s.plot}>
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" className={s.arc}>
          <line x1="0" y1="86" x2="1000" y2="86" className={s.horizon} />
          <path d={path(sunrise, maghrib)} className={s.route} />
          {inDay && minute > sunrise && <path d={path(sunrise, Math.min(minute, maghrib))} className={s.done} />}
        </svg>
        {five.map((f) => {
          const m = minutesOf(f.starts);
          return <span key={f.name} className={`${s.dot} ${m <= minute ? s.dotPast : ""}`} style={{ left: `${x(m)}%`, top: `${sunY(m)}%` }} />;
        })}
        {inDay && up ? (
          <span className={s.sun} style={{ left: `${x(minute)}%`, top: `${sunY(minute)}%` }} />
        ) : (
          <span className={s.moon} style={{ left: `${inDay ? x(minute) : minute > end ? 92 : 8}%`, top: "30%" }} />
        )}
        </div>
        <Skyline />
      </div>

      <a className={s.next} href="/namaz">
        <span className={s.nextLabel}>{w.next}</span>
        <b className={s.nextName}>
          {next.name} <bdi>{next.at}</bdi>
          {next.tomorrow && <small> · {w.tomorrow}</small>}
        </b>
        {now && (
          <span className={`${s.left} ${left <= 600 ? s.leftSoon : ""}`}>
            {left <= 0 ? w.now : left <= 600 ? <bdi>{`${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`}</bdi> : nw.in(durationIn(lang, Math.ceil(left / 60)))}
          </span>
        )}
      </a>

      <ol className={s.five} aria-label={w.times}>
        {five.map((f, i) => {
          const isNext = !fasting && (nextIndex >= 0 ? i === nextIndex : i === 0);
          const past = minutesOf(f.at) <= minute && !isNext;
          return (
            <li key={f.name} className={`${s.one} ${isNext ? s.oneNext : ""} ${past ? s.onePast : ""}`}>
              <a href="/namaz">
                <span className={s.oneName}>{namazName(lang, f.name)}</span>
                <b>
                  <bdi>{f.at.replace(/ (am|pm)$/, "")}</bdi>
                </b>
                <small>{f.jamaat ? w.jamaat : w.starts}</small>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
