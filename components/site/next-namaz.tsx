"use client";

import { useEffect, useState } from "react";
import { minutesNowIST, minutesOf, namazTimes, nextOfFive, ramadan, type Jamaat } from "@/lib/namaz";
import { todayInPewe } from "@/lib/holidays";
import { dateIn, durationIn, type Lang } from "@/lib/lang";
import { namazName } from "@/lib/i18n/namaz-words";
import { DAILY } from "@/lib/i18n/daily";
import { NamazWhere } from "./namaz-where";
import dl from "./daily.module.css";

type Shown = { date: string; hijri: string; name: string; at: string; left: string | null };

function work(lang: Lang, jamaat: Jamaat | undefined, shift: number): Shown {
  const minute = minutesNowIST();
  const next = nextOfFive(namazTimes(), jamaat, minute);
  const d = minutesOf(next.at) - minute;
  return {
    date: dateIn(lang, todayInPewe(), { long: true }),
    hijri: ramadan(new Date(), shift).hijri,
    name: next.name,
    at: next.at,
    left: d > 0 ? durationIn(lang, d) : null,
  };
}

/**
 * The date and the next namaz, big. Worked out again on the phone every
 * half minute, so a page kept for no internet still says the right one.
 */
export function NextNamaz({ lang, jamaat, first, hijriShift = 0 }: { lang: Lang; jamaat?: Jamaat; first: Shown; /** the office's Hijri switch, -1, 0 or +1 day */ hijriShift?: number }) {
  const t = DAILY[lang].namaz;
  const [s, setS] = useState<Shown>(first);
  useEffect(() => {
    const tick = () => setS(work(lang, jamaat, hijriShift));
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [lang, jamaat, hijriShift]);
  return (
    <>
      <p className={dl.date}>
        {/* each part kept whole, so an Urdu line never scrambles the English Hijri month */}
        <bdi>{s.date}</bdi> · <bdi>{s.hijri}</bdi>
      </p>
      <div className={dl.answer}>
        <span className={dl.answerLabel}>{t.next}</span>
        <b>
          {namazName(lang, s.name)} <bdi>{s.at}</bdi>
        </b>
        {/* right under the time: whose clock it is, for those reading from the Gulf */}
        <NamazWhere lang={lang} />
        {s.left && <span>{t.in(s.left)}</span>}
      </div>
    </>
  );
}

