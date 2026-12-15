"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { CITIES, PEWE_TZ, wallClock } from "@/lib/world";
import type { Lang } from "@/lib/lang";
import h from "./home.module.css";

const hm = (m: number) => {
  const hr = Math.floor(m / 60) % 24;
  return { t: `${hr % 12 || 12}:${String(m % 60).padStart(2, "0")}`, ap: hr < 12 ? "am" : "pm" };
};

/**
 * Pewe's time beside the date, ticking, the seconds small; and under it the
 * Gulf, where most families have someone: Dubai and Riyadh, to the World clock.
 * The same time code as the World clock page. Shown once the page has loaded.
 */
export function LiveClock({ lang, label }: { lang: Lang; label: string }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  if (!now) return <span className={h.clock} aria-hidden="true" />;
  const pe = wallClock(PEWE_TZ, now);
  const secs = now.getSeconds();
  const p = hm(pe.minutes);
  const gulf = ["dubai", "riyadh"].map((id) => CITIES.find((c) => c.id === id)!);
  return (
    <>
      <span className={h.clock} aria-label={`${label} ${p.t} ${p.ap}`}>
        <span className={h.clockDot} aria-hidden="true" />
        {p.t}
        <small>:{String(secs).padStart(2, "0")}</small> {p.ap}
      </span>
      <Go className={h.gulfTime} href={`/world${lang === "en" ? "" : `?lang=${lang}`}`}>
        {gulf.map((c, i) => {
          const g = hm(wallClock(c.tz, now).minutes);
          return (
            <span key={c.id}>
              {i > 0 && " · "}
              {c.names[lang]} {g.t} {g.ap}
            </span>
          );
        })}
        {" "}<span className="fwd" aria-hidden="true">→</span>
      </Go>
    </>
  );
}
