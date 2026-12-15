import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { GULF } from "@/lib/i18n/gulf";
import { HORMUZ_MONITOR, SEA_LANES, gulfWatch, portDelays } from "@/lib/erp/sea-lanes";
import { market } from "@/lib/erp/rates";
import { shippingView } from "@/lib/erp/shipping-check";
import { PORT_DELAYS } from "@/lib/i18n/port-delays";
import { shipQuotes } from "@/lib/markets";
import { inTime } from "@/lib/in-time";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { PageHead } from "@/components/site/page-head";
import { TapFrame } from "@/components/site/tap-frame";
import { ShippingDeskPart } from "@/components/site/shipping-desk";
import { PortDelaysPart } from "@/components/site/port-delays";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";
import s from "@/components/site/gulf.module.css";
import x from "@/components/site/logistics.module.css";

/** The tab's name and the search engines' line, in the reader's language. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const { meta } = GULF[await pageLang((await searchParams).lang)];
  return { title: meta.title, description: meta.description };
}
// as on the Rates page, where the shipping desk was: the office's numbers fresh on every visit
// (the outside prices keep their own caching: the money rates six hours, oil and shares 15 minutes)
export const dynamic = "force-dynamic";

const ZONE_ORDER = ["hormuz", "gulf", "redsea", "aden", "somalia"];

/**
 * Live, in Shipping & Clearance (it was /gulf, which now comes here): Hormuz
 * traffic against normal, then the seas, the news and the Gulf's ports, the
 * live map on a tap, then the shipping desk. The calculators are on Tools and
 * the explainers under the guide's topics.
 */
export default async function LivePage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = GULF[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  // the strait first; the shipping desk's prices as on the Rates page: a slow outside price is left out, never waited on
  // the port delays come from the same feed as the strait (one fetch, kept half an hour)
  const [g, ports, m, view, shipLive] = await Promise.all([
    gulfWatch(),
    portDelays(),
    inTime(market(), 3000, null),
    inTime(shippingView(), 3000, { desk: null, autoOn: null, india: null }),
    inTime(shipQuotes(), 3000, []),
  ]);
  const showPorts = !!ports || !!view.india;
  const showSeas = !!g && (g.zones.length > 0 || g.news.length > 0);
  const now = Date.now();
  const time = (iso: string) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} kicker={LOGISTICS[lang].nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say} className={s.top}>
          <div>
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

          {/* the parts further down, one tap each: the strait still leads */}
          <nav className={s.jumps} aria-label={t.jumps.label}>
            {showSeas && <a href="#seas">{t.jumps.seas}</a>}
            {showPorts && <a href="#ports">{PORT_DELAYS[lang].jump}</a>}
            <a href="#map">{t.jumps.map}</a>
            <a href="#shipping">{t.jumps.shipping}</a>
          </nav>
        </div>
      </section>

      {(showSeas || showPorts) && (
        <section id="seas" className={`${pewe.section} ${pewe.sectionAlt}`}>
          {g && showSeas && (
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
          )}
          {/* the Gulf's container ports: ships waiting for a berth, and Nhava Sheva and Mundra from the weekly check */}
          <div {...say}>
            <PortDelaysPart lang={lang} ports={ports} india={view.india} first={!showSeas} />
          </div>
        </section>
      )}

      <section id="map" className={pewe.section}>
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

      {/* the shipping desk (the Rates page keeps a card pointing here) */}
      <ShippingDeskPart lang={lang} desk={view.desk} autoOn={view.autoOn} live={shipLive} usdInr={m?.inr.USD ?? null} aedInr={m?.inr.AED ?? null} />

      {/* where the calculators and the explainers went */}
      <section className={pewe.section}>
        <div {...say}>
          <ul className={x.chips}>
            <li>
              <a className={x.chip} href="/logistics/tools/gulf">
                {KIT[lang].nav.gulf}
              </a>
            </li>
            <li>
              <a className={x.chip} href="/logistics/tools">
                {LOGISTICS[lang].nav.tools}
              </a>
            </li>
            <li>
              <a className={x.chip} href="/logistics#learn">
                {LOGISTICS[lang].w.learn}
              </a>
            </li>
            <li>
              <a className={x.chip} href="/logistics/countries">
                {LOGISTICS[lang].nav.countries}
              </a>
            </li>
            <li>
              <a className={x.chip} href="/logistics/glossary">
                {LOGISTICS[lang].nav.glossary}
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}
