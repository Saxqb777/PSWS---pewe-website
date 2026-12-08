"use client";

import { Fragment, useEffect, useState } from "react";
import { NO_JAMAAT, minutesNowIST, minutesOf, namazTimes, ramadan, todaysFive, type Jamaat, type NamazTimes, type Ramadan } from "@/lib/namaz";
import pewe from "@/components/pewe/pewe.module.css";

/**
 * Today's namaz times in Pewe, the Hijri date, and Ramadan: how many days
 * to go, or which day it is with Sehri and Iftar and the minutes left to
 * Iftar. Worked out on the phone from the sun, so it is right every day,
 * and it refreshes itself every minute.
 */
export function NamazToday({ facts = pewe.facts, title = pewe.subTitle, jamaat = NO_JAMAAT }: { facts?: string; title?: string; jamaat?: Jamaat }) {
  const [now, setNow] = useState<{ t: NamazTimes; r: Ramadan; minute: number } | null>(null);
  useEffect(() => {
    const tick = () => setNow({ t: namazTimes(), r: ramadan(), minute: minutesNowIST() });
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);
  if (!now) return null;
  const { t, r, minute } = now;
  const five = todaysFive(t, jamaat);
  // the next one today, by the time the village stands, so the eye finds it
  const next = five.find((x) => minutesOf(x.at) > minute)?.name ?? null;
  const anyJamaat = five.some((x) => x.jamaat);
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
      <p style={{ margin: "6px 0 0", fontSize: 14, opacity: 0.75 }}>
        {r.hijri}
        {anyJamaat ? " · jamaat as the board says, start as the sun says" : ""}
      </p>
      <dl className={facts} style={{ marginTop: 12 }}>
        {five.map((x) => (
          <Fragment key={x.name}>
          <div data-next={x.name === next || undefined}>
            <dt>
              {x.name}
              {x.name === next ? " · next" : ""}
            </dt>
            <dd style={x.name === next ? { fontWeight: 600 } : undefined}>
              {x.at}
              {x.jamaat && <span style={{ opacity: 0.7, fontWeight: 400 }}> · starts {x.starts}</span>}
              {x.name === "Asr" && <span style={{ opacity: 0.7, fontWeight: 400 }}> · Shafi {t.asrShafi}</span>}
            </dd>
          </div>
          {/* sunrise on its own row, after Fajr */}
          {x.name === "Fajr" && (
            <div>
              <dt>Sunrise</dt>
              <dd>{t.sunrise}</dd>
            </div>
          )}
          </Fragment>
        ))}
        {jamaat.jumuah && (
          <div>
            <dt>Jumu&rsquo;ah</dt>
            <dd>{jamaat.jumuah}</dd>
          </div>
        )}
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
          <div data-wide>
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
