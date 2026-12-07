"use client";

import { useEffect, useState } from "react";
import { CITIES, PEWE_TZ, awake, offsetMinutes, wallClock } from "@/lib/world";
import { WORLD } from "@/lib/i18n/world";
import type { Lang } from "@/lib/lang";
import w from "./world.module.css";

/** "8:05 pm" from minutes after midnight. */
const clock = (m: number) => {
  const h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/** A sun by day, a moon by night. */
function Sky({ minutes }: { minutes: number }) {
  const day = minutes >= 6 * 60 && minutes < 18 * 60 + 30;
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className={day ? w.sun : w.moon}>
      {day ? (
        <>
          <circle cx="12" cy="12" r="4.2" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </>
      ) : (
        <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" />
      )}
    </svg>
  );
}

/**
 * The world clock: Pewe's time large, every city beside it with the
 * difference and whether it is a good hour to ring; slide the Pewe time to
 * plan a call. It reads the phone's clock, so it shows only once loaded.
 */
export function WorldClock({ lang }: { lang: Lang }) {
  const t = WORLD[lang];
  const [now, setNow] = useState<Date | null>(null);
  // the Pewe time chosen on the slider, in minutes after midnight; null follows the clock
  const [plan, setPlan] = useState<number | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <div className={w.loading} aria-hidden="true" />;

  const pewe = wallClock(PEWE_TZ, now);
  // the moment being shown: now, or today in Pewe at the slider's time
  const at = plan == null ? now : new Date(now.getTime() + (plan - pewe.minutes) * 60000);
  const pe = wallClock(PEWE_TZ, at);
  const peOff = offsetMinutes(PEWE_TZ, at);

  return (
    <div className={w.wrap}>
      <section className={w.pewe} aria-label={t.pewe}>
        <div>
          <p className={w.label}>{t.pewe}</p>
          <p className={w.bigTime}>{clock(pe.minutes)}</p>
        </div>
        <Sky minutes={pe.minutes} />
      </section>

      <section className={w.planner} aria-labelledby="plan-t">
        <h2 id="plan-t" className={w.h2}>
          {t.plan}
        </h2>
        <p className={w.small}>{t.planLine}</p>
        <input
          className={w.slider}
          type="range"
          min={0}
          max={1425}
          step={15}
          value={plan ?? pewe.minutes - (pewe.minutes % 15)}
          onChange={(e) => setPlan(Number(e.target.value))}
          aria-label={t.plan}
          aria-valuetext={clock(plan ?? pewe.minutes)}
        />
        <div className={w.planFoot}>
          <span>{plan == null ? "" : t.at(clock(plan))}</span>
          {plan != null && (
            <button type="button" onClick={() => setPlan(null)}>
              {t.now}
            </button>
          )}
        </div>
      </section>

      <ul className={w.cities}>
        {CITIES.map((c) => {
          const there = wallClock(c.tz, at);
          const diff = offsetMinutes(c.tz, at) - peOff;
          const a = awake(there.minutes);
          const day = there.date < pe.date ? t.day.yesterday : there.date > pe.date ? t.day.tomorrow : null;
          return (
            <li key={c.id} className={`${w.city} ${w[a]}`}>
              <div className={w.cityTop}>
                <b>{c.names[lang]}</b>
                <Sky minutes={there.minutes} />
              </div>
              <p className={w.time}>
                {clock(there.minutes)}
                {day && <small>{day}</small>}
              </p>
              <p className={w.diff}>{diff === 0 ? t.same : t.diff(Math.floor(Math.abs(diff) / 60), Math.abs(diff) % 60, diff > 0)}</p>
              <p className={w.awake}>{t.awake[a]}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
