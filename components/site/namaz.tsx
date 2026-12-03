"use client";

import { useEffect, useState } from "react";
import { minutesNowIST, minutesOf, namazTimes, ramadan, type NamazTimes, type Ramadan } from "@/lib/namaz";
import pewe from "@/components/pewe/pewe.module.css";

/**
 * Today's namaz times in Pewe, the Hijri date, and Ramadan: how many days
 * to go, or which day it is with Sehri and Iftar and the minutes left to
 * Iftar. Worked out on the phone from the sun, so it is right every day,
 * and it refreshes itself every minute.
 */
export function NamazToday({ facts = pewe.facts, title = pewe.subTitle }: { facts?: string; title?: string }) {
  const [now, setNow] = useState<{ t: NamazTimes; r: Ramadan; minute: number } | null>(null);
  useEffect(() => {
    const tick = () => setNow({ t: namazTimes(), r: ramadan(), minute: minutesNowIST() });
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  const { t, r, minute } = now;
  const rows: [string, string][] = [
    ["Fajr", t.fajr],
    ["Sunrise", t.sunrise],
    ["Zuhr", t.zuhr],
    ["Asr", `${t.asr} · Shafi ${t.asrShafi}`],
    ["Maghrib", t.maghrib],
    ["Isha", t.isha],
  ];
  // the next one today, so the eye finds it
  const next = rows.find(([name, time]) => name !== "Sunrise" && minutesOf(time) > minute)?.[0] ?? null;
  const left = (to: string) => {
    const d = minutesOf(to) - minute;
    if (d <= 0) return null;
    return d >= 60 ? `${Math.floor(d / 60)} h ${d % 60} min` : `${d} min`;
  };
  return (
    <>
      <h3 className={title} style={{ marginTop: 36 }}>
        Namaz today in Pewe
      </h3>
      <p style={{ margin: "6px 0 0", fontSize: 14, opacity: 0.75 }}>{r.hijri}</p>
      <dl className={facts} style={{ marginTop: 12 }}>
        {rows.map(([name, time]) => (
          <div key={name}>
            <dt>{name}{name === next ? " · next" : ""}</dt>
            <dd style={name === next ? { fontWeight: 600 } : undefined}>{time}</dd>
          </div>
        ))}
        {r.day ? (
          <>
            <div>
              <dt>Ramadan</dt>
              <dd>Day {r.day}</dd>
            </div>
            <div>
              <dt>Sehri ends</dt>
              <dd>{t.fajr}</dd>
            </div>
            <div>
              <dt>Iftar</dt>
              <dd>
                {t.maghrib}
                {left(t.maghrib) ? ` · in ${left(t.maghrib)}` : ""}
              </dd>
            </div>
          </>
        ) : r.daysToGo !== null && r.startsOn ? (
          <div>
            <dt>Ramadan</dt>
            <dd>
              {r.daysToGo === 1 ? "Tomorrow" : `In ${r.daysToGo} days`}, about {r.startsOn.toLocaleDateString("en-IN", { day: "numeric", month: "long", timeZone: "UTC" })}, by the moon
            </dd>
          </div>
        ) : null}
      </dl>
    </>
  );
}
