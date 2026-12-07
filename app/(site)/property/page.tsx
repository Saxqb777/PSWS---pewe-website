import type { Metadata } from "next";
import { after } from "next/server";
import { HTML_LANG, RTL, dateIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { PROPERTY } from "@/lib/i18n/property";
import { READY_RECKONER, RATE_ROWS } from "@/lib/property";
import { ensurePropertyFresh, propertyRates } from "@/lib/erp/property";
import { PageTools } from "@/components/site/page-tools";
import { LandTools, type ShownRate } from "@/components/site/land-tools";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";

export const metadata: Metadata = {
  title: "Property and land",
  description: "Guntha, acre, square feet and metres converted; a plot calculator; and approximate land and flat rates for Pewe, Chiplun, Guhagar, Mumbai, Thane and Mira Road.",
};
// the monthly check runs after the page is sent: give it the time
export const maxDuration = 300;

/** Property and land: the converters, the plot, the rate book. */
export default async function PropertyPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = PROPERTY[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const pr = await propertyRates();
  // the starting figures, or a month old: check after the page has gone out
  after(() => ensurePropertyFresh());
  const rates: ShownRate[] = RATE_ROWS.map((r) => ({
    id: r.id,
    group: r.group,
    unit: r.unit,
    name: t.rows[r.id] ?? r.en,
    band: pr.rows[r.id] ?? r.start,
    flat: r.kind === "flat",
  }));
  const checked = pr.by === "start" ? t.rates.start : t.rates.checked(dateIn(lang, pr.checked_on));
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
        <div {...say}>
          <LandTools lang={lang} rates={rates} checked={checked} sources={pr.sources} reckoner={READY_RECKONER} />
        </div>
      </section>
    </>
  );
}
