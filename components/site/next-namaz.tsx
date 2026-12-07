"use client";

import { useEffect, useState } from "react";
import { minutesNowIST, minutesOf, namazTimes, nextOfFive, ramadan, type Jamaat } from "@/lib/namaz";
import { todayInPewe } from "@/lib/holidays";
import { dateIn, type Lang } from "@/lib/lang";
import { DAILY } from "@/lib/i18n/daily";
import dl from "./daily.module.css";

type Shown = { date: string; hijri: string; name: string; at: string; left: string | null };

function work(lang: Lang, jamaat: Jamaat | undefined): Shown {
  const minute = minutesNowIST();
  const next = nextOfFive(namazTimes(), jamaat, minute);
  const d = minutesOf(next.at) - minute;
  return {
    date: dateIn(lang, todayInPewe(), { long: true }),
    hijri: ramadan().hijri,
    name: next.name,
    at: next.at,
    left: d > 0 ? (d >= 60 ? `${Math.floor(d / 60)} h ${d % 60} min` : `${d} min`) : null,
  };
}

/**
 * The date and the next namaz, big. Worked out again on the phone every
 * half minute, so a page kept for no internet still says the right one.
 */
export function NextNamaz({ lang, jamaat, first }: { lang: Lang; jamaat?: Jamaat; first: Shown }) {
  const t = DAILY[lang].namaz;
  const [s, setS] = useState<Shown>(first);
  useEffect(() => {
    const tick = () => setS(work(lang, jamaat));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [lang, jamaat]);
  return (
    <>
      <p className={dl.date}>
        {s.date} · {s.hijri}
      </p>
      <div className={dl.answer}>
        <span className={dl.answerLabel}>{t.next}</span>
        <b>
          {s.name} {s.at}
        </b>
        {s.left && <span>{t.in(s.left)}</span>}
      </div>
    </>
  );
}

