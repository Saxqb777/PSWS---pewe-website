"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { minutesOf, ramadan } from "@/lib/namaz";
import { nextBuses } from "@/components/pewe/content";
import { durationIn, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS } from "@/lib/i18n/namaz-words";
import { PlaceIcon } from "./place-icon";
import { SkyIcon } from "./sky-icon";
import type { AirLevel, Sky } from "@/lib/erp/weather";
import { Move } from "./move";
import { AIR, AIR_SHORT } from "@/lib/i18n/air";
import s from "./now-cards.module.css";

type Weather = {
  icon: Sky;
  temp: number;
  sky: string;
  humidity?: number;
  wind?: number;
  /** the air, on India's AQI scale */
  air?: { aqi: number; level: AirLevel };
  today?: string;
  days: { label: string; icon: Sky; hi: number; lo: number }[];
} | null;

type Money = { label: string; value: string | null; move?: number | null }[];

const W: Record<Lang, { bus: string; timetable: string; to: (p: string) => string; tomorrow: string; weather: string; humidity: string; wind: string; money: string; zakat: string; all: string }> = {
  en: { bus: "Next ST bus", timetable: "by the timetable", to: (p) => `to ${p}`, tomorrow: "tomorrow", weather: "Weather in Pewe", humidity: "Humidity", wind: "Wind", money: "Gulf money and gold", zakat: "Give Zakat", all: "All rates" },
  hn: { bus: "Agli ST bus", timetable: "time-table ke hisaab se", to: (p) => `${p} ke liye`, tomorrow: "kal", weather: "Pewe ka mausam", humidity: "Nami", wind: "Hawa", money: "Gulf ka paisa aur sona", zakat: "Zakat dijiye", all: "Sab rate" },
  hi: { bus: "अगली एसटी बस", timetable: "टाइम-टेबल के अनुसार", to: (p) => `${p} के लिए`, tomorrow: "कल", weather: "पेवे का मौसम", humidity: "नमी", wind: "हवा", money: "खाड़ी का पैसा और सोना", zakat: "ज़कात दीजिए", all: "सभी रेट" },
  mr: { bus: "पुढची एसटी बस", timetable: "वेळापत्रकानुसार", to: (p) => `${p}साठी`, tomorrow: "उद्या", weather: "पेवेचे हवामान", humidity: "आर्द्रता", wind: "वारा", money: "आखाती पैसा आणि सोने", zakat: "जकात द्या", all: "सर्व दर" },
  ur: { bus: "اگلی ایس ٹی بس", timetable: "ٹائم ٹیبل کے مطابق", to: (p) => `${p} کے لیے`, tomorrow: "کل", weather: "پیوے کا موسم", humidity: "نمی", wind: "ہوا", money: "خلیج کا پیسہ اور سونا", zakat: "زکوٰۃ دیجیے", all: "سب ریٹ" },
  ar: { bus: "حافلة إس تي القادمة", timetable: "حسب جدول المواعيد", to: (p) => `إلى ${p}`, tomorrow: "غدًا", weather: "الطقس في بيوي", humidity: "الرطوبة", wind: "الرياح", money: "عملات الخليج والذهب", zakat: "أعطِ الزكاة", all: "كل الأسعار" },
};

const PLACE: Record<string, Record<Lang, string>> = {
  Guhagar: { en: "Guhagar", hn: "Guhagar", hi: "गुहागर", mr: "गुहागर", ur: "گوہاگر", ar: "غوهاغار" },
  Chiplun: { en: "Chiplun", hn: "Chiplun", hi: "चिपलून", mr: "चिपळूण", ur: "چپلون", ar: "تشيبلون" },
};

const secondsIST = () => Math.floor(Date.now() / 1000 + 5.5 * 3600) % 86400;

/**
 * Pewe now, under the sky: the next ST bus by the timetable (never "on
 * time": there is no live news of the bus), the weather with the humidity
 * and the wind, the air on India's AQI scale, and the money the Gulf
 * families watch. Each opens its page.
 *
 * `bus={false}` leaves the bus card out (the sky board shows the next buses);
 * `zakat={false}` leaves out the Ramadan "Give Zakat" bar (the care band has it).
 * Both are on unless a page says so.
 */
export function NowCards({
  lang,
  weather,
  money,
  lead,
  bus: showBus = true,
  zakat: showZakat = true,
  hijriShift = 0,
}: {
  /** the office's Hijri switch, -1, 0 or +1 day: Ramadan by the same date as every page */
  hijriShift?: number;
  lang: Lang;
  weather: Weather;
  money: Money;
  lead?: React.ReactNode;
  bus?: boolean;
  zakat?: boolean;
}) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(secondsIST());
    const id = setInterval(() => setNow(secondsIST()), 1000);
    return () => clearInterval(id);
  }, []);
  const w = W[lang];
  const minute = Math.floor((now ?? secondsIST()) / 60);
  const buses = nextBuses(minute).sort((a, b) => (a.tomorrow === b.tomorrow ? minutesOf(a.time) - minutesOf(b.time) : a.tomorrow ? 1 : -1));
  const [bus, other] = buses;
  const left = now !== null && !bus.tomorrow ? minutesOf(bus.time) * 60 - now : null;
  const fasting = showZakat && ramadan(new Date(), hijriShift).day !== null;
  const arrow = lang === "ur" || lang === "ar" ? "←" : "→";

  return (
    <section className={`${s.cards} ${lead ? s.cardsThree : ""}`} aria-label="Pewe now">
      {lead}
      {showBus && (
      <Go className={`${s.card} ${s.bus}`} href="/bus">
        <span className={s.top}>
          <span className={`${s.icon} ${s.iconBus}`}>
            <PlaceIcon name="bus" size={22} />
          </span>
          <span className={s.label}>{w.bus}</span>
          <span className={s.tag}>{w.timetable}</span>
        </span>
        <b className={s.big}>
          <bdi>{bus.time}</bdi>
        </b>
        <span className={s.sub}>
          {w.to(PLACE[bus.to]?.[lang] ?? bus.to)}
          {bus.tomorrow ? ` · ${w.tomorrow}` : ""}
          {left !== null && left > 0 && <span className={s.in}> · {NAMAZ_WORDS[lang].in(durationIn(lang, Math.ceil(left / 60)))}</span>}
        </span>
        {other && (
          <span className={s.other}>
            <bdi>{other.time}</bdi> {w.to(PLACE[other.to]?.[lang] ?? other.to)}
            {other.tomorrow ? ` · ${w.tomorrow}` : ""}
          </span>
        )}
        <span className={s.go} aria-hidden="true">
          {arrow}
        </span>
      </Go>
      )}

      {weather && (
        <Go className={`${s.card} ${s.sky}`} href="/weather">
          <span className={s.top}>
            <span className={`${s.icon} ${s.iconSky}`}>
              <PlaceIcon name="weather" size={22} />
            </span>
            <span className={s.label}>{w.weather}</span>
          </span>
          <b className={s.big}>
            <span className={s.skyIcon}><SkyIcon sky={weather.icon} size={38} /></span> {weather.temp}°
            <small>{weather.sky}</small>
          </b>
          {weather.today && <span className={s.sub}>{weather.today}</span>}
          {(weather.humidity !== undefined || weather.wind !== undefined) && (
            <span className={s.facts}>
              {weather.humidity !== undefined && (
                <span>
                  {w.humidity} <b>{weather.humidity}%</b>
                </span>
              )}
              {weather.wind !== undefined && (
                <span>
                  {w.wind} <b dir="ltr">{weather.wind} km/h</b>
                </span>
              )}
            </span>
          )}
          {weather.days.length > 0 && (
            <span className={s.days}>
              {weather.days.map((d) => (
                <span key={d.label}>
                  <small>{d.label}</small> <SkyIcon sky={d.icon} size={16} /> {d.hi}°/{d.lo}°
                </span>
              ))}
            </span>
          )}
          <span className={s.go} aria-hidden="true">
            {arrow}
          </span>
        </Go>
      )}

      {weather?.air && (
        <Go className={`${s.card} ${s.airCard}`} href="/air" data-air={weather.air.level}>
          <span className={s.top}>
            <span className={s.icon}>
              <PlaceIcon name="air" size={22} />
            </span>
            <span className={s.label}>{AIR[lang].name}</span>
            <span className={s.tag}>AQI</span>
          </span>
          <b className={s.big}>
            <span className={s.aqi} dir="ltr">
              {weather.air.aqi}
            </span>
            <small>{AIR[lang].level[weather.air.level]}</small>
          </b>
          <span className={s.sub}>{AIR_SHORT[lang][weather.air.level]}</span>
          <span className={s.go} aria-hidden="true">
            {arrow}
          </span>
        </Go>
      )}

      {money.length > 0 && (
      <Go className={`${s.card} ${s.gulf}`} href="/rates">
        <span className={s.top}>
          <span className={`${s.icon} ${s.iconMoney}`}>
            <PlaceIcon name="gulf" size={22} />
          </span>
          <span className={s.label}>{w.money}</span>
        </span>
        <span className={s.money}>
          {money
            .filter((m) => m.value)
            .map((m) => (
              <span key={m.label}>
                <small>{m.label}</small>
                <b>{m.value}</b>
                <Move v={m.move} className={s.move} />
              </span>
            ))}
        </span>
        <span className={s.more}>
          {w.all} <span aria-hidden="true">{arrow}</span>
        </span>
      </Go>
      )}

      {fasting && showZakat && (
        <Go className={s.zakat} href="/give#zakat">
          {w.zakat} {arrow}
        </Go>
      )}
    </section>
  );
}
