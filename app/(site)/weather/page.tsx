import type { Metadata } from "next";
import { HTML_LANG, RTL, dateIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { peweAirDetail, peweForecast, worldWeather } from "@/lib/erp/weather";
import { inTime } from "@/lib/in-time";
import { CITIES } from "@/lib/world";
import { HOME2 } from "@/lib/i18n/home2";
import { AIR } from "@/lib/i18n/air";
import { WEATHER_PAGE, clockLabel, hourLabel, uvLevel } from "@/lib/i18n/weather";
import { PageTools } from "@/components/site/page-tools";
import { PlaceIcon } from "@/components/site/place-icon";
import { SkyIcon } from "@/components/site/sky-icon";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";
import s from "@/components/site/weather-page.module.css";

export const metadata: Metadata = {
  title: "Weather",
  description: "Pewe's weather now, the next 24 hours and the week, and today's weather in Dubai, Abu Dhabi, Riyadh, Jeddah, Makkah, Doha, Muscat, Kuwait, Bahrain, Africa, London and North America.",
};

/** The weather in Pewe in full, and today's weather where Pewe's people are. */
export default async function WeatherPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = WEATHER_PAGE[lang];
  const skyWord = HOME2[lang].sky;
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const withLang = (href: string) => (lang === "en" ? href : `${href}?lang=${lang}`);
  // each source gets a few seconds; a slow one is left out this time rather than holding the page
  const [f, air, world] = await Promise.all([inTime(peweForecast(), 6000, null), inTime(peweAirDetail(), 6000, null), inTime(worldWeather(CITIES), 5000, [])]);
  const byId = new Map(world.map((c) => [c.id, c]));
  const today = f?.days[0];
  // the week's coolest and warmest, so each day's bar sits on the same scale
  const lo = f ? Math.min(...f.days.map((d) => d.min)) : 0;
  const hi = f ? Math.max(...f.days.map((d) => d.max)) : 1;
  const span = Math.max(1, hi - lo);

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
          {!f ? (
            <p className={s.panel}>{t.unavailable}</p>
          ) : (
            <>
              <div>
                <h2 className={s.h2}>{t.now}</h2>
                <div className={`${s.panel} ${s.now}`}>
                  <div className={s.nowMain}>
                    <span className={s.nowIcon}>
                      <SkyIcon sky={f.now.sky} size={68} />
                    </span>
                    <b className={s.nowTemp} dir="ltr">
                      {f.now.temp}°
                    </b>
                    <span className={s.nowWords}>
                      <b>{skyWord[f.now.sky]}</b>
                      <span>
                        {t.feels} <bdi>{f.now.feels}°</bdi>
                      </span>
                    </span>
                  </div>
                  <dl className={s.facts}>
                    <div>
                      <dt>{t.humidity}</dt>
                      <dd dir="ltr">{f.now.humidity}%</dd>
                    </div>
                    <div>
                      <dt>{t.wind}</dt>
                      <dd dir="ltr">{f.now.wind} km/h</dd>
                    </div>
                    {today && (
                      <div>
                        <dt>{t.uv}</dt>
                        <dd>{t.uvLevel[uvLevel(today.uv)].split(":")[0]}</dd>
                      </div>
                    )}
                    {today?.sunrise && (
                      <div>
                        <dt>{t.sunrise}</dt>
                        <dd dir="ltr">{clockLabel(today.sunrise)}</dd>
                      </div>
                    )}
                    {today?.sunset && (
                      <div>
                        <dt>{t.sunset}</dt>
                        <dd dir="ltr">{clockLabel(today.sunset)}</dd>
                      </div>
                    )}
                    {air && (
                      <div>
                        <dt>{AIR[lang].name}</dt>
                        <dd>
                          <a href={withLang("/air")}>
                            <i className={s.chip} data-air={air.level}>
                              <bdi>AQI {air.aqi}</bdi> · {AIR[lang].level[air.level]}
                            </i>
                          </a>
                        </dd>
                      </div>
                    )}
                  </dl>
                  {today && uvLevel(today.uv) !== "low" && uvLevel(today.uv) !== "moderate" && <p className={s.note}>{t.uvLevel[uvLevel(today.uv)]}</p>}
                </div>
              </div>

              <div>
                <h2 className={s.h2}>{t.next24}</h2>
                <ol className={s.hours}>
                  {f.hours.map((h, i) => (
                    <li key={h.hour} className={`${s.hour} ${i === 0 ? s.hourNow : ""}`}>
                      <small dir="ltr">{hourLabel(h.hour)}</small>
                      <SkyIcon sky={h.sky} size={26} />
                      <b dir="ltr">{h.temp}°</b>
                      <span className={`${s.rain} ${h.rain < 20 ? s.rainDry : ""}`} dir="ltr">
                        {h.rain}%
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h2 className={s.h2}>{t.week}</h2>
                <ol className={s.week}>
                  {f.days.map((d, i) => (
                    <li key={d.date} className={s.day}>
                      <span className={s.dayName}>{i === 0 ? t.today : dateIn(lang, d.date, { year: false })}</span>
                      <SkyIcon sky={d.sky} size={26} />
                      <span className={s.dayMid}>
                        <span className={s.daySky}>
                          {skyWord[d.sky]}
                          {d.rain >= 20 && (
                            <span className={s.rain}>
                              {" "}
                              · <bdi>{d.rain}%</bdi> {t.rain}
                            </span>
                          )}
                        </span>
                        <span className={s.range} dir="ltr" aria-hidden="true">
                          <i style={{ insetInlineStart: `${((d.min - lo) / span) * 100}%`, width: `${Math.max(4, ((d.max - d.min) / span) * 100)}%` }} />
                        </span>
                      </span>
                      <span className={s.dayTemps} dir="ltr">
                        {d.max}° <span>{d.min}°</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
            </>
          )}

          <div data-tour="weather">
            <h2 className={s.h2}>{t.world}</h2>
            <p className={s.line}>{t.worldLine}</p>
            {world.length === 0 ? (
              <p className={s.panel}>{t.worldUnavailable}</p>
            ) : (
              <ul className={s.cities}>
                {CITIES.filter((c) => byId.has(c.id)).map((c) => {
                  const w = byId.get(c.id)!;
                  return (
                    <li key={c.id} className={s.city}>
                      <span className={s.cityName}>{c.names[lang]}</span>
                      <span className={s.cityIcon}>
                        <SkyIcon sky={w.sky} size={34} />
                      </span>
                      <span className={s.cityFacts}>
                        <span>{skyWord[w.sky]}</span>
                        <span>
                          {t.high} <bdi>{w.max}°</bdi> · {t.low} <bdi>{w.min}°</bdi>
                          {w.rain >= 20 && (
                            <>
                              {" "}
                              · <bdi>{w.rain}%</bdi> {t.rain}
                            </>
                          )}
                        </span>
                      </span>
                      <b className={s.cityTemp} dir="ltr">
                        {w.temp}°
                      </b>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className={s.links}>
            <a className={s.link} href={withLang("/world")}>
              <PlaceIcon name="world" size={20} /> {t.times}
            </a>
            <a className={s.link} href={withLang("/air")}>
              <PlaceIcon name="air" size={20} /> {t.airLink}
            </a>
          </div>
          <p className={s.note}>{t.source}</p>
        </div>
      </section>
    </>
  );
}
