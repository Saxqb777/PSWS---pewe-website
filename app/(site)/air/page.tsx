import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { inTime } from "@/lib/in-time";
import { peweAirDetail } from "@/lib/erp/weather";
import { AIR, AIR_BANDS, AIR_PAGE } from "@/lib/i18n/air";
import { hourLabel } from "@/lib/i18n/weather";
import { PageTools } from "@/components/site/page-tools";
import { PlaceIcon } from "@/components/site/place-icon";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";
import s from "@/components/site/weather-page.module.css";

export const metadata: Metadata = {
  title: "Air quality",
  description: "How clean the air is in Pewe today, on India's AQI scale: the level, what it means, the last 24 hours and tomorrow.",
};

/** Where a value sits along the six bands, each band an equal width: 0 to 100 (%). */
function along(aqi: number): number {
  const i = AIR_BANDS.findIndex((b) => aqi <= b.to);
  const k = i < 0 ? AIR_BANDS.length - 1 : i;
  const b = AIR_BANDS[k];
  const into = Math.min(1, Math.max(0, (aqi - b.from) / (b.to - b.from)));
  return ((k + into) / AIR_BANDS.length) * 100;
}

/** The air in Pewe, on India's own scale: today, what it means, the last day and tomorrow. */
export default async function AirPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = AIR_PAGE[lang];
  const words = AIR[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const withLang = (href: string) => (lang === "en" ? href : `${href}?lang=${lang}`);
  const a = await inTime(peweAirDetail(), 6000, null);
  const top = a ? Math.max(100, ...a.hours.map((h) => h.aqi)) : 100;

  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <p className={z.lead}>{t.lead}</p>
        </div>
      </section>

      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div className={s.wrap} {...say}>
          {!a ? (
            <p className={s.panel}>{t.unavailable}</p>
          ) : (
            <>
              <div>
                <h2 className={s.h2}>{t.now}</h2>
                <div className={`${s.panel} ${s.airNow}`} data-air={a.level} data-tour="air">
                  <div className={s.airTop}>
                    <span className={s.airNum}>
                      <b dir="ltr">{a.aqi}</b>
                      <small>AQI</small>
                    </span>
                    <span className={s.airWords}>
                      <b className={s.airLevel}>{words.level[a.level]}</b>
                      <p className={s.airAdvice}>{t.advice[a.level]}</p>
                    </span>
                  </div>
                  {a.tomorrow && (
                    <p className={s.airTomorrow}>
                      <b>{t.tomorrow}</b> ({t.expected}):
                      <i className={s.chip} data-air={a.tomorrow.level}>
                        <bdi>AQI {a.tomorrow.aqi}</bdi> · {words.level[a.tomorrow.level]}
                      </i>
                    </p>
                  )}
                  <div>
                    <h3 className={s.note}>{t.scale}</h3>
                    <ol className={s.scale}>
                      <li className={s.pointer} style={{ insetInlineStart: `${along(a.aqi)}%` }} aria-hidden="true" />
                      {AIR_BANDS.map((b) => (
                        <li key={b.level} className={s.band} data-air={b.level}>
                          <i />
                          <small>
                            <b>{words.level[b.level]}</b>
                            <bdi dir="ltr">
                              {b.from}–{b.to === 500 ? "500+" : b.to}
                            </bdi>
                          </small>
                        </li>
                      ))}
                    </ol>
                    <ul className={s.legend}>
                      {AIR_BANDS.map((b) => (
                        <li key={b.level} className={s.legendItem} data-air={b.level}>
                          <i aria-hidden="true" />
                          <b>{words.level[b.level]}</b>
                          <bdi dir="ltr">
                            {b.from}–{b.to === 500 ? "500+" : b.to}
                          </bdi>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {a.hours.length >= 6 && (
                <div>
                  <h2 className={s.h2}>{t.last24}</h2>
                  <div className={s.panel}>
                    <ol className={s.bars} dir="ltr">
                      {a.hours.map((h) => (
                        <li
                          key={h.hour}
                          className={s.bar}
                          data-air={h.level}
                          style={{ height: `${Math.max(3, (h.aqi / top) * 100)}%` }}
                          title={`${hourLabel(h.hour)} · AQI ${h.aqi} · ${words.level[h.level]}`}
                        />
                      ))}
                    </ol>
                    {/* the bars run left to right in every language, so their two ends are labelled the same way */}
                    <p className={s.barsFoot} dir="ltr">
                      <span dir={say.dir}>{t.hoursAgo}</span>
                      <span dir={say.dir}>{t.nowShort}</span>
                    </p>
                  </div>
                </div>
              )}

              {(a.pm25 !== null || a.pm10 !== null) && (
                <div>
                  <h2 className={s.h2}>{t.behind}</h2>
                  <dl className={s.pm}>
                    {a.pm25 !== null && (
                      <div>
                        <dt>{t.pm25}</dt>
                        <dd dir="ltr">
                          {a.pm25} <small>µg/m³</small>
                        </dd>
                      </div>
                    )}
                    {a.pm10 !== null && (
                      <div>
                        <dt>{t.pm10}</dt>
                        <dd dir="ltr">
                          {a.pm10} <small>µg/m³</small>
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}
            </>
          )}

          <p className={s.note}>{t.source}</p>
          <div className={s.links}>
            <a className={s.link} href={withLang("/weather")}>
              <PlaceIcon name="weather" size={20} /> {t.weatherLink}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
