"use client";

import { useEffect, useState } from "react";
import { minutesOf, namazTimes } from "@/lib/namaz";
import { type Lang } from "@/lib/lang";
import { namazName } from "@/lib/i18n/namaz-words";
import s from "./sun-line.module.css";

const minuteIST = () => Math.floor((Date.now() / 1000 + 5.5 * 3600) % 86400 / 60);

/**
 * The day in one line: from Fajr to Isha, sunrise and the five namaz
 * marked on it, the sunlit hours lighter, and a dot for now that moves
 * along as the day goes. One glance says where the day stands.
 */
export function SunLine({ lang }: { lang: Lang }) {
  const [minute, setMinute] = useState<number | null>(null);
  useEffect(() => {
    setMinute(minuteIST());
    const id = setInterval(() => setMinute(minuteIST()), 30000);
    return () => clearInterval(id);
  }, []);
  const t = namazTimes();
  const marks = [
    { name: "Fajr", at: t.fajr },
    { name: "Sunrise", at: t.sunrise },
    { name: "Zuhr", at: t.zuhr },
    { name: "Asr", at: t.asr },
    { name: "Maghrib", at: t.maghrib },
    { name: "Isha", at: t.isha },
  ].map((m) => ({ ...m, min: minutesOf(m.at) }));
  // the line runs a little before Fajr to a little after Isha
  const start = marks[0].min - 40;
  const end = marks[marks.length - 1].min + 40;
  const pos = (min: number) => Math.min(100, Math.max(0, ((min - start) / (end - start)) * 100));
  const sunUp = pos(marks[1].min);
  const sunDown = pos(marks[4].min);
  const passed = minute === null ? -1 : minute;
  return (
    <div className={s.wrap} dir="ltr" aria-hidden="true">
      <div className={s.line}>
        <span className={s.day} style={{ left: `${sunUp}%`, width: `${sunDown - sunUp}%` }} />
        {marks.map((m, i) => (
          <span key={m.name} className={`${s.mark} ${passed >= m.min ? s.done : ""} ${m.name === "Sunrise" ? s.sun : ""}`} style={{ left: `${pos(m.min)}%` }}>
            {/* names above and below in turn, so close ones never sit on each other; sunrise is the sun itself */}
            <span className={`${s.markName} ${i % 2 ? s.below : s.above}`} lang={lang}>
              {m.name === "Sunrise" ? "☀" : namazName(lang, m.name)}
            </span>
          </span>
        ))}
        {minute !== null && minute >= start && minute <= end && <span className={s.now} style={{ left: `${pos(minute)}%` }} />}
      </div>
    </div>
  );
}
