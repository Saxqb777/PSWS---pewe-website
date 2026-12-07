import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { WORLD } from "@/lib/i18n/world";
import { PageTools } from "@/components/site/page-tools";
import { WorldClock } from "@/components/site/world-clock";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";

export const metadata: Metadata = {
  title: "World clock",
  description: "The time in Dubai, Abu Dhabi, Riyadh, Jeddah, Makkah, Doha, Muscat, Kuwait, Bahrain, Africa, London and North America beside Pewe's, with a call planner.",
};

/** The world clock and call planner. */
export default async function WorldPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = WORLD[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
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
          <WorldClock lang={lang} />
        </div>
      </section>
    </>
  );
}
