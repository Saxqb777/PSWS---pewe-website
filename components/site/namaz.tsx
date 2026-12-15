"use client";

import { Fragment, useEffect, useState } from "react";
import { NO_JAMAAT, minutesNowIST, minutesOf, namazTimes, ramadan, todaysFive, type Jamaat, type NamazTimes, type Ramadan } from "@/lib/namaz";
import pewe from "@/components/pewe/pewe.module.css";
import { dateIn, durationIn, type Lang } from "@/lib/lang";
import { NAMAZ_WORDS, namazName } from "@/lib/i18n/namaz-words";
import { NamazWhere } from "./namaz-where";

/**
 * Today's namaz times in Pewe, the Hijri date, and Ramadan: how many days
 * to go, or which day it is with Sehri and Iftar and the minutes left to
 * Iftar. Worked out on the phone from the sun, so it is right every day,
 * and it refreshes itself every minute.
 */
export function NamazToday({ facts = pewe.facts, title = pewe.subTitle, jamaat = NO_JAMAAT, lang = "en", hijriShift = 0 }: { facts?: string; title?: string; jamaat?: Jamaat; lang?: Lang; /** the office's Hijri switch, -1, 0 or +1 day */ hijriShift?: number }) {
  const w = NAMAZ_WORDS[lang];
  const [now, setNow] = useState<{ t: NamazTimes; r: Ramadan; minute: number } | null>(null);
  useEffect(() => {
    const tick = () => setNow({ t: namazTimes(), r: ramadan(new Date(), hijriShift), minute: minutesNowIST() });
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, [hijriShift]);
  if (!now) {
    // worked out on the phone: until then the same room is kept (five namaz, sunrise, Jumu'ah, the Ramadan line), so nothing below jumps
    const rows = 7 + (jamaat.jumuah || jamaat.azaan?.jumuah || jamaat.khutba ? 1 : 0);
    return (
      <>
        <h3 className={title} style={{ marginTop: 36 }}>
          {w.today}
        </h3>
        <p style={{ margin: "6px 0 0", fontSize: 14, opacity: 0.75 }}>{"\u00a0"}</p>
        <dl className={facts} style={{ marginTop: 12, visibility: "hidden" }} aria-hidden="true">
          {Array.from({ length: rows }, (_, i) => (
            <div key={i}>
              <dt>{"\u00a0"}</dt>
              <dd>{"\u00a0"}</dd>
            </div>
          ))}
        </dl>
        <NamazWhere lang={lang} style={{ marginTop: 10 }} />
      </>
    );
  }
  const { t, r, minute } = now;
  const five = todaysFive(t, jamaat);
  // the next one today, by the time the village stands, so the eye finds it
  const next = five.find((x) => minutesOf(x.at) > minute)?.name ?? null;
  const anyJamaat = five.some((x) => x.jamaat);
  const left = (to: string) => {
    const d = minutesOf(to) - minute;
    if (d <= 0) return null;
    return durationIn(lang, d);
  };
  return (
    <>
      <h3 className={title} style={{ marginTop: 36 }}>
        {w.today}
      </h3>
      <p style={{ margin: "6px 0 0", fontSize: 14, opacity: 0.75 }}>
        <bdi>{r.hijri}</bdi>
        {anyJamaat ? ` · ${w.boardSays}` : ""}
      </p>
      <dl className={facts} style={{ marginTop: 12 }}>
        {five.map((x) => (
          <Fragment key={x.name}>
          <div data-next={x.name === next || undefined}>
            <dt>
              {namazName(lang, x.name)}
              {x.name === next ? ` · ${w.next}` : ""}
            </dt>
            <dd style={x.name === next ? { fontWeight: 600 } : undefined}>
              <bdi>{x.at}</bdi>
              {(x.jamaat || x.azaan) && x.starts !== x.at && (
                <span style={{ opacity: 0.7, fontWeight: 400 }}>
                  {" "}
                  · {x.azaan ? w.azaan : w.starts} <bdi>{x.starts}</bdi>
                </span>
              )}
              {x.name === "Asr" && (
                <span style={{ opacity: 0.7, fontWeight: 400 }}>
                  {" "}
                  · {w.shafi} <bdi>{t.asrShafi}</bdi>
                </span>
              )}
            </dd>
          </div>
          {/* sunrise on its own row, after Fajr */}
          {x.name === "Fajr" && (
            <div>
              <dt>{namazName(lang, "Sunrise")}</dt>
              <dd>
                <bdi>{t.sunrise}</bdi>
              </dd>
            </div>
          )}
          </Fragment>
        ))}
        {(jamaat.jumuah || jamaat.azaan?.jumuah || jamaat.khutba) && (
          <div>
            <dt>{namazName(lang, "Jumuah")}</dt>
            <dd>
              {jamaat.jumuah && <bdi>{jamaat.jumuah}</bdi>}
              {jamaat.azaan?.jumuah && (
                <span style={jamaat.jumuah ? { opacity: 0.7, fontWeight: 400 } : undefined}>
                  {jamaat.jumuah ? " · " : ""}
                  {w.azaan} <bdi>{jamaat.azaan.jumuah}</bdi>
                </span>
              )}
              {jamaat.khutba && (
                <span style={jamaat.jumuah ? { opacity: 0.7, fontWeight: 400 } : undefined}>
                  {jamaat.jumuah || jamaat.azaan?.jumuah ? " · " : ""}
                  {w.khutba} <bdi>{jamaat.khutba}</bdi>
                </span>
              )}
            </dd>
          </div>
        )}
        {r.day ? (
          <>
            <div>
              <dt>{w.ramadan}</dt>
              <dd>{w.day(r.day)}</dd>
            </div>
            <div>
              <dt>{w.sehri}</dt>
              <dd>
                <bdi>{t.fajr}</bdi>
              </dd>
            </div>
            <div>
              <dt>{w.iftar}</dt>
              <dd>
                <bdi>{t.maghrib}</bdi>
                {left(t.maghrib) ? ` · ${w.in(left(t.maghrib)!)}` : ""}
              </dd>
            </div>
          </>
        ) : r.daysToGo !== null && r.startsOn ? (
          <div data-wide>
            <dt>{w.ramadan}</dt>
            <dd>
              {r.daysToGo === 1 ? w.tomorrow : w.inDays(r.daysToGo)}, {w.byMoon(dateIn(lang, r.startsOn.toISOString().slice(0, 10), { year: false }))}
            </dd>
          </div>
        ) : null}
      </dl>
      {/* under the times: whose clock they are, for those reading from the Gulf */}
      <NamazWhere lang={lang} style={{ marginTop: 10 }} />
    </>
  );
}
