"use client";

import { useState } from "react";
import s from "./travel.module.css";

/** Our side of the Konkan Railway, and Mumbai's stations: the codes the booking sites use. */
const KONKAN = [
  { code: "CHI", name: "Chiplun" },
  { code: "KHED", name: "Khed" },
  { code: "RN", name: "Ratnagiri" },
];
const MUMBAI = [
  { code: "LTT", name: "Mumbai LTT" },
  { code: "CSMT", name: "Mumbai CSMT" },
  { code: "DR", name: "Dadar" },
  { code: "TNA", name: "Thane" },
  { code: "PNVL", name: "Panvel" },
];

export interface TrainWords {
  toMumbai: string;
  fromMumbai: string;
  from: string;
  to: string;
  date: string;
  today: string;
  tomorrow: string;
  show: string;
}

const iso = (d: Date) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);

/**
 * The train between our stations and Mumbai, either way, on a day: it opens
 * ConfirmTkt (an IRCTC partner) with the trains and seats for that route and
 * date, ready to book.
 */
export function TrainPlanner({ w }: { w: TrainWords }) {
  const [toMumbai, setToMumbai] = useState(true);
  const [konkan, setKonkan] = useState("CHI");
  const [mumbai, setMumbai] = useState("LTT");
  const today = iso(new Date());
  const tomorrow = iso(new Date(Date.now() + 86400000));
  const [day, setDay] = useState(today);
  const [from, to] = toMumbai ? [konkan, mumbai] : [mumbai, konkan];
  const [y, m, d] = day.split("-");
  const href = `https://www.confirmtkt.com/rbooking/trains/from/${from}/to/${to}/${d}-${m}-${y}`;
  const pick = (list: typeof KONKAN, value: string, set: (v: string) => void, label: string) => (
    <label className={s.pick}>
      <span>{label}</span>
      <select value={value} onChange={(e) => set(e.target.value)}>
        {list.map((x) => (
          <option key={x.code} value={x.code}>
            {x.name} ({x.code})
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <div className={s.planner}>
      <div className={s.way} role="group">
        <button type="button" aria-pressed={toMumbai} onClick={() => setToMumbai(true)}>
          {w.toMumbai}
        </button>
        <button type="button" aria-pressed={!toMumbai} onClick={() => setToMumbai(false)}>
          {w.fromMumbai}
        </button>
      </div>
      <div className={s.stations}>
        {toMumbai ? pick(KONKAN, konkan, setKonkan, w.from) : pick(MUMBAI, mumbai, setMumbai, w.from)}
        {toMumbai ? pick(MUMBAI, mumbai, setMumbai, w.to) : pick(KONKAN, konkan, setKonkan, w.to)}
      </div>
      <div className={s.days} role="group" aria-label={w.date}>
        <button type="button" aria-pressed={day === today} onClick={() => setDay(today)}>
          {w.today}
        </button>
        <button type="button" aria-pressed={day === tomorrow} onClick={() => setDay(tomorrow)}>
          {w.tomorrow}
        </button>
        <input type="date" value={day} min={today} onChange={(e) => e.target.value && setDay(e.target.value)} aria-label={w.date} />
      </div>
      <a className={s.main} href={href} target="_blank" rel="noopener noreferrer">
        {w.show} ↗
      </a>
    </div>
  );
}
