"use client";

import { useState } from "react";
import type { Holiday } from "@/lib/holidays";
import type { Lang } from "@/lib/lang";
import m from "./month-grid.module.css";

/** The words of the month leaf, in each language. */
const W: Record<Lang, { prev: string; next: string; today: string; bank: string; moon: string; tentative: string; none: string; locale: string }> = {
  en: { prev: "Last month", next: "Next month", today: "Today", bank: "Banks shut", moon: "Moon", tentative: "Tentative", none: "No holidays this month.", locale: "en-GB" },
  hn: { prev: "Pichhla mahina", next: "Agla mahina", today: "Aaj", bank: "Bank band", moon: "Chaand", tentative: "Pakka nahin", none: "Is mahine koi chhutti nahin.", locale: "en-GB" },
  hi: { prev: "पिछला महीना", next: "अगला महीना", today: "आज", bank: "बैंक बंद", moon: "चाँद", tentative: "पक्का नहीं", none: "इस महीने कोई छुट्टी नहीं।", locale: "hi-IN" },
  mr: { prev: "मागील महिना", next: "पुढील महिना", today: "आज", bank: "बँका बंद", moon: "चंद्र", tentative: "निश्चित नाही", none: "या महिन्यात सुट्टी नाही.", locale: "mr-IN" },
  ur: { prev: "پچھلا مہینہ", next: "اگلا مہینہ", today: "آج", bank: "بینک بند", moon: "چاند", tentative: "پکا نہیں", none: "اس مہینے کوئی چھٹی نہیں۔", locale: "ur-IN" },
  ar: { prev: "الشهر السابق", next: "الشهر التالي", today: "اليوم", bank: "البنوك مغلقة", moon: "رؤية القمر", tentative: "غير مؤكد", none: "لا عطلات هذا الشهر.", locale: "ar-u-nu-latn" },
};

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);

/**
 * The year's holidays as a Kalnirnay leaf: one month at a time, Sundays and
 * holidays in red, the bank Saturdays grey, today a red square; the month's
 * holidays named under it. Arrows go to the months either side.
 */
export function MonthGrid({ holidays, today, lang }: { holidays: Holiday[]; today: string; lang: Lang }) {
  const w = W[lang];
  // the months the list covers, and today's month among them (else the first)
  const months = [...new Set(holidays.map((h) => h.date.slice(0, 7)))].sort();
  const start = Math.max(0, months.indexOf(today.slice(0, 7)));
  const [i, setI] = useState(start);
  const ym = months[i] ?? today.slice(0, 7);
  const first = utc(`${ym}-01`);
  const y = first.getUTCFullYear();
  const mo = first.getUTCMonth();
  const days = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  const lead = first.getUTCDay(); // Sunday first, as the leaf on the wall
  const byDate = new Map(holidays.filter((h) => h.date.startsWith(ym)).map((h) => [h.date, h]));
  const list = [...byDate.values()];
  const weekdays = Array.from({ length: 7 }, (_, d) => utc(`2026-11-${String(1 + d).padStart(2, "0")}`).toLocaleDateString(w.locale, { timeZone: "UTC", weekday: "short" }));
  const title = first.toLocaleDateString(w.locale, { timeZone: "UTC", month: "long", year: "numeric" });

  const cells: React.ReactNode[] = [];
  for (let b = 0; b < lead; b++) cells.push(<span key={`b${b}`} className={m.blank} aria-hidden="true" />);
  for (let d = 1; d <= days; d++) {
    const iso = `${ym}-${String(d).padStart(2, "0")}`;
    const h = byDate.get(iso);
    const sunday = (lead + d - 1) % 7 === 0;
    const cls = [m.cell, sunday ? m.sun : "", h && !h.saturday ? m.hol : "", h?.saturday ? m.sat : "", iso === today ? m.today : "", iso < today ? m.past : ""].filter(Boolean).join(" ");
    cells.push(
      <span key={iso} className={cls} title={h ? (h.saturday ? `${w.bank} (${h.name})` : h.name) : undefined}>
        <b>{d.toLocaleString(w.locale)}</b>
        {h && <i aria-hidden="true" />}
      </span>,
    );
  }

  return (
    <div className={m.leaf}>
      <div className={m.top}>
        <button type="button" className={m.arrow} onClick={() => setI(i - 1)} disabled={i <= 0} aria-label={w.prev}>
          ‹
        </button>
        <h3 className={m.title} aria-live="polite">
          {title}
        </h3>
        <button type="button" className={m.arrow} onClick={() => setI(i + 1)} disabled={i >= months.length - 1} aria-label={w.next}>
          ›
        </button>
      </div>
      <div className={m.grid} role="presentation">
        {weekdays.map((d, k) => (
          <span key={d} className={`${m.wd} ${k === 0 ? m.sun : ""}`}>
            {d}
          </span>
        ))}
        {cells}
      </div>
      {list.length ? (
        <ul className={m.list}>
          {list.map((h) => (
            <li key={h.date} className={`${h.saturday ? m.lSat : m.lHol} ${h.date < today ? m.past : ""} ${h.date === today ? m.lToday : ""}`}>
              <span className={m.lDay}>
                {utc(h.date).toLocaleDateString(w.locale, { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" })}
              </span>
              <span>
                {h.date === today && <b className={m.now}>{w.today}</b>}
                {h.saturday ? `${w.bank} (${h.name})` : h.name}
                {h.moon && <span className={m.tag}>{w.moon}</span>}
                {h.tentative && <span className={m.tag}>{w.tentative}</span>}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={m.none}>{w.none}</p>
      )}
    </div>
  );
}
