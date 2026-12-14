import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { pageTopics } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { CountryTiles, Disclaimer, TopicCard, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  return { title: `${t.nav.countries} · ${t.meta.title}`, description: t.w.countriesLine };
}

/** The countries: twenty tiles by part of the world, then the guide's topic on customs portals. */
export default async function CountriesPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  return (
    <>
      <PageHead lang={lang} title={t.nav.countries} lede={t.w.countriesLine} guide={t.guide} kicker={t.nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...sayOf(lang)}>
          <CountryTiles lang={lang} />
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...sayOf(lang)}>
          {pageTopics("countries").map((x) => (
            <TopicCard key={x.n} t={x} lang={lang} />
          ))}
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
