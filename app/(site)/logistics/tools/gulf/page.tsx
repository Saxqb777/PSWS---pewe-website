import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { market } from "@/lib/erp/rates";
import { shippingView } from "@/lib/erp/shipping-check";
import { inTime } from "@/lib/in-time";
import { PageHead } from "@/components/site/page-head";
import { ShipTools } from "@/components/site/ship-tools";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  return { title: `${KIT[lang].nav.gulf} · ${t.meta.title}`, description: KIT[lang].c.gulfLine };
}
// this week's freight from the office, fresh on every visit, as on Live
export const dynamic = "force-dynamic";

/** The Gulf tools (moved here from the shipping desk): will it fit, Dubai landed cost, freight by route, the route map, the containers to scale, with this week's rates. */
export default async function GulfToolsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const [m, view] = await Promise.all([inTime(market(), 3000, null), inTime(shippingView(), 3000, { desk: null, autoOn: null, india: null })]);
  const desk = view.desk;
  return (
    <>
      <PageHead lang={lang} title={KIT[lang].nav.gulf} lede={KIT[lang].c.gulfLine} guide={t.guide} kicker={t.nav.label} icon="gulf" />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...sayOf(lang)}>
          {/* the calculator's "rates for the week of": the check's day when the office typed nothing shown */}
          <ShipTools lang={lang} desk={desk && !desk.week && view.autoOn ? { ...desk, week: view.autoOn } : desk} usdInr={m?.inr.USD ?? null} aedInr={m?.inr.AED ?? null} />
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
