import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { GULF } from "@/lib/i18n/gulf";
import { HORMUZ_MONITOR, SEA_LANES, gulfWatch } from "@/lib/erp/sea-lanes";
import { PageTools } from "@/components/site/page-tools";
import { TapFrame } from "@/components/site/tap-frame";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";
import s from "@/components/site/gulf.module.css";

export const metadata: Metadata = {
  title: "Gulf and Hormuz",
  description: "Live shipping through the Strait of Hormuz against normal, ships waiting, the level in each sea around the Gulf, and the latest serious reports.",
};

const ZONE_ORDER = ["hormuz", "gulf", "redsea", "aden", "somalia"];

/** Gulf watch: Hormuz traffic against normal, then the seas, the news, and the live map on a tap. */
export default async function GulfPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = GULF[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const g = await gulfWatch();
  const now = Date.now();
  const time = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say} className={s.top}>
          <div>
            <p className={pewe.eyebrow}>{t.eyebrow}</p>
            <h1 className={p.title}>
              {t.title} <em>{t.titleEm}</em>
            </h1>
            <p className={z.lead}>{t.lead}</p>
          </div>

          {g ? (
            <div className={s.status}>
              <p className={s.label}>{t.traffic}</p>
              <p className={s.big}>{t.ofNormal(g.pctNormal)}</p>
              {/* the strait's traffic against normal: the full bar is how it was before */}
              <div className={s.bar} aria-hidden="true">
                <span style={{ width: `${Math.min(100, g.pctNormal)}%` }} />
              </div>
              <p className={s.line}>{t.perDay(g.perDay.toFixed(1), g.baseline.toFixed(1))}</p>
              <dl className={s.facts}>
                <div>
                  <dt>{t.waiting}</dt>
                  <dd>{g.waiting.toLocaleString("en-IN")}</dd>
                </div>
                <div>
                  <dt>{t.crossed}</dt>
                  <dd>{g.last24h.toLocaleString("en-IN")}</dd>
                </div>
              </dl>
              <p className={s.updated}>{t.updated(time(g.updated))}</p>
            </div>
          ) : (
            <p className={s.down}>{t.down}</p>
          )}
        </div>
      </section>

      {g && (g.zones.length > 0 || g.news.length > 0) && (
        <section className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say} className={s.pair}>
          {g.zones.length > 0 && (
          <div>
            <h2 className={`${pewe.sectionTitle} ${s.h2}`}>{t.seas}</h2>
            <ul className={s.zones}>
              {[...g.zones]
                .sort((a, b) => ZONE_ORDER.indexOf(a.zone) - ZONE_ORDER.indexOf(b.zone))
                .map((zn) => (
                  <li key={zn.zone} className={s[`lv_${zn.level}`] ?? ""}>
                    <b>{t.zones[zn.zone] ?? zn.zone}</b>
                    <span className={s.level}>{t.levels[zn.level] ?? zn.level}</span>
                  </li>
                ))}
            </ul>
          </div>
          )}
          {g.news.length > 0 && (
          <div>
            <h2 className={`${pewe.sectionTitle} ${s.h2}`}>{t.news}</h2>
            <p className={s.small}>{t.newsLine}</p>
            <ul className={s.news} lang="en" dir="ltr">
              {g.news.map((n) => (
                <li key={n.url + n.title}>
                  <a href={n.url} target="_blank" rel="noopener noreferrer">
                    <span className={`${s.sev} ${n.severity === "critical" ? s.sevCritical : ""}`} aria-hidden="true" />
                    <span>
                      <b>{n.title}</b>
                      <small>
                        {n.by ? `${n.by} · ` : ""}
                        {t.ago(Math.max(0, Math.floor((now - Date.parse(n.at)) / 3600000)))}
                      </small>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          )}
          </div>
        </section>
      )}

      <section className={pewe.section}>
        <div {...say}>
          <div className={s.links}>
            <a className={s.primary} href={SEA_LANES} target="_blank" rel="noopener noreferrer">
              {t.open} ↗
            </a>
            <a className={s.secondary} href={HORMUZ_MONITOR} target="_blank" rel="noopener noreferrer">
              {t.monitor} ↗
            </a>
          </div>
          <div className={s.embed}>
            <TapFrame src={SEA_LANES} title="Sea Lanes Watch" label={t.live} line={t.liveLine} />
          </div>
          <p className={s.small}>{t.from}</p>
          <p className={s.small}>{t.notAdvice}</p>
        </div>
      </section>
    </>
  );
}
