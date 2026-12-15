"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { minutesOf, namazTimes, nextOfFive, ramadan, type Jamaat } from "@/lib/namaz";
import { nextBuses } from "@/components/pewe/content";
import { durationIn, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS, namazName } from "@/lib/i18n/namaz-words";
import { SunLine } from "./sun-line";
import s from "./pewe-now.module.css";

type Weather = { icon: string; temp: number; sky: string; today?: string; days: { label: string; icon: string; hi: number; lo: number }[] } | null;

const W: Record<Lang, { title: string; namaz: string; bus: string; weather: string; to: (p: string) => string; now: string; tomorrow: string; roza: (n: number) => string; zakat: string; ramadanIn: (n: number) => string }> = {
  en: { title: "Pewe now", namaz: "Next namaz", bus: "Next ST bus", weather: "Weather", to: (p) => `to ${p}`, now: "now", tomorrow: "tomorrow", roza: (n) => `Roza ${n}`, zakat: "Give Zakat", ramadanIn: (n) => `Ramadan in ${n} days` },
  hn: { title: "Abhi Pewe mein", namaz: "Agli namaz", bus: "Agli ST bus", weather: "Mausam", to: (p) => `${p} ke liye`, now: "abhi", tomorrow: "kal", roza: (n) => `${n}va roza`, zakat: "Zakat dijiye", ramadanIn: (n) => `Ramzan ${n} din mein` },
  hi: { title: "अभी पेवे में", namaz: "अगली नमाज़", bus: "अगली एसटी बस", weather: "मौसम", to: (p) => `${p} के लिए`, now: "अभी", tomorrow: "कल", roza: (n) => `${n}वाँ रोज़ा`, zakat: "ज़कात दीजिए", ramadanIn: (n) => `रमज़ान ${n} दिन में` },
  mr: { title: "आत्ता पेवेत", namaz: "पुढची नमाज", bus: "पुढची एसटी बस", weather: "हवामान", to: (p) => `${p}साठी`, now: "आत्ता", tomorrow: "उद्या", roza: (n) => `${n}वा रोजा`, zakat: "जकात द्या", ramadanIn: (n) => `रमजान ${n} दिवसांत` },
  ur: { title: "ابھی پیوے میں", namaz: "اگلی نماز", bus: "اگلی ایس ٹی بس", weather: "موسم", to: (p) => `${p} کے لیے`, now: "ابھی", tomorrow: "کل", roza: (n) => `${n}واں روزہ`, zakat: "زکوٰۃ دیجیے", ramadanIn: (n) => `رمضان ${n} دن میں` },
  ar: { title: "بيوي الآن", namaz: "الصلاة القادمة", bus: "حافلة إس تي القادمة", weather: "الطقس", to: (p) => `إلى ${p}`, now: "الآن", tomorrow: "غدًا", roza: (n) => `اليوم ${n} من رمضان`, zakat: "أخرج الزكاة", ramadanIn: (n) => `رمضان بعد ${n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n >= 3 && n <= 10 ? `${n} أيام` : `${n} يومًا`}` },
};

const PLACE: Record<string, Record<Lang, string>> = {
  Guhagar: { en: "Guhagar", hn: "Guhagar", hi: "गुहागर", mr: "गुहागर", ur: "گوہاگر", ar: "غوهاغار" },
  Chiplun: { en: "Chiplun", hn: "Chiplun", hi: "चिपलून", mr: "चिपळूण", ur: "چپلون", ar: "تشيبلون" },
};

/** Seconds after midnight in Pewe (IST), now. */
const secondsIST = () => Math.floor(Date.now() / 1000 + 5.5 * 3600) % 86400;

/** "in 1 h 18 min" while it is far; a ticking 04:32 in the last ten minutes; "now" when it is time. */
function Countdown({ lang, at, tomorrow = false }: { lang: Lang; at: string; tomorrow?: boolean }) {
  const now = secondsIST();
  let left = minutesOf(at) * 60 - now;
  if (tomorrow) left += 86400;
  const w = W[lang];
  if (left <= 0) return <span className={s.soon}>{w.now}</span>;
  if (left <= 600) {
    const m = Math.floor(left / 60);
    const sec = left % 60;
    return (
      <span className={`${s.soon} ${s.tick}`} dir="ltr">
        {String(m).padStart(2, "0")}:{String(sec).padStart(2, "0")}
      </span>
    );
  }
  return <span className={s.left}>{NAMAZ_WORDS[lang].in(durationIn(lang, Math.ceil(left / 60)))}</span>;
}

/**
 * Pewe now: the two questions asked many times a day, answered at the top
 * of the front page and kept right by the phone itself: the next namaz and
 * the next ST bus, each counting down (by the second in the last ten
 * minutes), with the weather beside them and the day's sun line below. In
 * Ramadan the namaz half becomes Sehri and Iftar.
 */
export function PeweNow({ lang, jamaat, weather }: { lang: Lang; jamaat?: Jamaat; weather: Weather }) {
  const [, setTick] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const w = W[lang];
  const nw = NAMAZ_WORDS[lang];
  const t = namazTimes();
  const minute = Math.floor(secondsIST() / 60);
  const next = nextOfFive(t, jamaat, minute);
  const r = ramadan();
  const buses = nextBuses(minute).sort((a, b) => (a.tomorrow === b.tomorrow ? minutesOf(a.time) - minutesOf(b.time) : a.tomorrow ? 1 : -1));
  const [bus, other] = buses;
  // in Ramadan: Sehri until Fajr has begun, then Iftar until Maghrib, then tomorrow's Sehri
  const sehriNext = minute < minutesOf(t.fajr) || minute >= minutesOf(t.maghrib);
  const fasting = r.day !== null;

  return (
    <section className={`${s.band} ${fasting ? s.ramadan : ""}`} aria-label={w.title}>
      <p className={s.title}>
        <span className={s.live} aria-hidden="true" />
        {w.title}
        {fasting && <span className={s.roza}>{w.roza(r.day!)}</span>}
        {!fasting && r.daysToGo !== null && r.daysToGo <= 30 && <span className={s.roza}>{w.ramadanIn(r.daysToGo)}</span>}
      </p>
      <div className={s.cells}>
        {fasting ? (
          <Go className={s.cell} href="/namaz">
            <span className={s.label}>{sehriNext ? nw.sehri : nw.iftar}</span>
            <b className={s.big}>
              <bdi>{sehriNext ? t.fajr : t.maghrib}</bdi>
            </b>
            {ready && <Countdown lang={lang} at={sehriNext ? t.fajr : t.maghrib} tomorrow={sehriNext && minute >= minutesOf(t.maghrib)} />}
          </Go>
        ) : (
          <Go className={s.cell} href="/namaz">
            <span className={s.label}>{w.namaz}</span>
            <b className={s.big}>
              {namazName(lang, next.name)} <bdi>{next.at}</bdi>
            </b>
            {ready && <Countdown lang={lang} at={next.at} tomorrow={minutesOf(next.at) < minute} />}
          </Go>
        )}
        <Go className={s.cell} href="/bus">
          <span className={s.label}>{w.bus}</span>
          <b className={s.big}>
            <bdi>{bus.time}</bdi>
          </b>
          <span className={s.sub}>
            {w.to(PLACE[bus.to]?.[lang] ?? bus.to)}
            {bus.tomorrow ? ` · ${w.tomorrow}` : ""}
          </span>
          {ready && !bus.tomorrow && <Countdown lang={lang} at={bus.time} />}
          {other && (
            <span className={s.other}>
              {w.to(PLACE[other.to]?.[lang] ?? other.to)} <bdi>{other.time}</bdi>
              {other.tomorrow ? ` · ${w.tomorrow}` : ""}
            </span>
          )}
        </Go>
        {weather && (
          <a className={`${s.cell} ${s.weather}`} href="https://mausam.imd.gov.in/" target="_blank" rel="noopener noreferrer">
            <span className={s.label}>{w.weather}</span>
            <b className={s.big}>
              <span aria-hidden="true">{weather.icon}</span> {weather.temp}°
            </b>
            <span className={s.sub}>{weather.sky}</span>
            {weather.today && <span className={s.other}>{weather.today}</span>}
            {weather.days.length > 0 && (
              <span className={s.days}>
                {weather.days.map((d) => (
                  <span key={d.label}>
                    <small>{d.label}</small> <span aria-hidden="true">{d.icon}</span> {d.hi}°/{d.lo}°
                  </span>
                ))}
              </span>
            )}
          </a>
        )}
      </div>
      {fasting && (
        <Go className={s.zakat} href="/give#zakat">
          {w.zakat} →
        </Go>
      )}
      <SunLine lang={lang} />
    </section>
  );
}
