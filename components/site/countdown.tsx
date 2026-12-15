"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/lang";
import c from "./countdown.module.css";

const WORDS: Record<Lang, { days: string; hours: string; mins: string; to: string; today: string; tomorrow: string }> = {
  en: { days: "Days", hours: "Hours", mins: "Min", to: "to go", today: "Today", tomorrow: "Tomorrow" },
  hn: { days: "Din", hours: "Ghante", mins: "Minute", to: "baaki", today: "Aaj", tomorrow: "Kal" },
  hi: { days: "दिन", hours: "घंटे", mins: "मिनट", to: "बाक़ी", today: "आज", tomorrow: "कल" },
  mr: { days: "दिवस", hours: "तास", mins: "मिनिटे", to: "बाकी", today: "आज", tomorrow: "उद्या" },
  ur: { days: "دن", hours: "گھنٹے", mins: "منٹ", to: "باقی", today: "آج", tomorrow: "کل" },
  ar: { days: "أيام", hours: "ساعات", mins: "دقائق", to: "متبقية", today: "اليوم", tomorrow: "غدًا" },
};

/** The start of a day in India, as a moment. */
const startOf = (iso: string) => Date.parse(`${iso}T00:00:00+05:30`);

/**
 * A countdown to the day of a wedding, a function or a match: days, hours
 * and minutes to the start of that day in India, ticking once a minute;
 * "Today" on the day. Nothing once the day is over, and nothing before the
 * page has the time, so the server and the phone never disagree.
 */
export function Countdown({ iso, lang }: { iso: string; lang: Lang }) {
  const w = WORDS[lang];
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (now === null) return null;
  const start = startOf(iso);
  const end = start + 24 * 3600 * 1000;
  if (now >= end) return null;
  if (now >= start) return <p className={c.today}>{w.today}</p>;
  const left = start - now;
  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  const mins = Math.floor((left % 3_600_000) / 60_000);
  return (
    <div className={c.box} role="timer" aria-label={`${days} ${w.days}, ${hours} ${w.hours}, ${mins} ${w.mins} ${w.to}`}>
      <span className={c.cell}>
        <b>{days}</b>
        <small>{w.days}</small>
      </span>
      <span className={c.cell}>
        <b>{hours}</b>
        <small>{w.hours}</small>
      </span>
      <span className={c.cell}>
        <b>{mins}</b>
        <small>{w.mins}</small>
      </span>
      <span className={c.to}>{days === 0 ? w.tomorrow : w.to}</span>
    </div>
  );
}
