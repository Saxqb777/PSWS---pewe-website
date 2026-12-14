import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { OFFICIAL, LINK_GROUPS, CARRIERS, RESEARCH } from "@/lib/logistics/links";
import { pageTopics } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, SiteList, TopicCard, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  return { title: `${t.nav.links} · ${t.meta.title}`, description: t.w.linksLine };
}

/** The guide's official starting points (Appendix E) by region, then the shipping lines and the trade research sites. */
export default async function LinksPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const say = sayOf(lang);
  return (
    <>
      <PageHead lang={lang} title={t.nav.links} lede={t.w.linksLine} guide={t.guide} kicker={t.nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          {pageTopics("links").map((x) => (
            <TopicCard key={x.n} t={x} lang={lang} />
          ))}
          <div className={s.linkGroups}>
            {LINK_GROUPS.map((g) => (
              <section key={g} className={s.linkGroup}>
                <h3>{t.linkGroups[g]}</h3>
                <SiteList sites={OFFICIAL[g]} />
              </section>
            ))}
          </div>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <div className={s.linkGroups} style={{ marginTop: 0 }}>
            <section className={s.linkGroup}>
              <h3>{t.w.carriers}</h3>
              <p className={s.note}>{t.w.carriersLine}</p>
              <SiteList sites={CARRIERS} />
            </section>
            <section className={s.linkGroup}>
              <h3>{t.w.research}</h3>
              <p className={s.note}>{t.w.researchLine}</p>
              <SiteList sites={RESEARCH} />
            </section>
          </div>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
