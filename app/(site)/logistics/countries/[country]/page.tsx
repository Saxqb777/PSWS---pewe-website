import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS, COUNTRY_LIST, REGIONS, FLAG, type Region } from "@/lib/i18n/logistics";
import { COUNTRY_ALSO, COUNTRY_SITES, GULF_COUNTRIES, HUB, countryTopics, isCountry } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, SiteList, TopicsLayout, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";

type Props = { params: Promise<{ country: string }>; searchParams: Promise<{ lang?: string }> };

export function generateStaticParams() {
  return COUNTRY_LIST.map((country) => ({ country }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { country } = await params;
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  if (!isCountry(country)) return {};
  return { title: `${t.countries[country]} · ${t.meta.title}`, description: `${t.countries[country]}: ${t.w.countriesLine}` };
}

/** One country: its topics in the guide's words, its official sites, then the sections and neighbours worth reading next to it. */
export default async function CountryPage({ params, searchParams }: Props) {
  const { country } = await params;
  if (!isCountry(country)) notFound();
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const say = sayOf(lang);
  const topics = countryTopics(country);
  const sites = COUNTRY_SITES[country];
  const region = (Object.keys(REGIONS) as Region[]).find((r) => (REGIONS[r] as readonly string[]).includes(country)) as Region;
  const near = (REGIONS[region] as readonly (typeof COUNTRY_LIST)[number][]).filter((c) => c !== country);
  const gulf = GULF_COUNTRIES.includes(country);
  return (
    <>
      <PageHead lang={lang} title={`${FLAG[country]} ${t.countries[country]}`} lede={`${t.regions[region]} · ${t.w.topics(topics.length)}`} guide={t.guide} kicker={t.nav.label} icon="world" />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          {gulf && (
            <ul className={s.chips} style={{ marginTop: 0, marginBottom: 16 }}>
              <li>
                <a className={s.chip} href={`${HUB}/live`}>
                  {t.w.liveFor} <span aria-hidden="true">{lang === "ur" || lang === "ar" ? "←" : "→"}</span>
                </a>
              </li>
            </ul>
          )}
          <p className={s.note}>{t.w.inEnglish}</p>
          <div style={{ marginTop: 16 }}>
            <TopicsLayout topics={topics} lang={lang} />
          </div>
        </div>
      </section>

      {sites.length > 0 && (
        <section className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={s.h2}>{t.w.officialSites}</h2>
            <div className={s.linkGroup} style={{ marginTop: 14 }}>
              <SiteList sites={sites} />
            </div>
          </div>
        </section>
      )}

      <section className={pewe.section}>
        <div {...say}>
          <h2 className={s.h2}>{t.w.alsoSee}</h2>
          <ul className={s.chips}>
            {COUNTRY_ALSO.map((k) => (
              <li key={k}>
                <a className={s.chip} href={`${HUB}/${k}`}>
                  {t.sections[k].name}
                </a>
              </li>
            ))}
            {near.map((c) => (
              <li key={c}>
                <a className={s.chip} href={`${HUB}/countries/${c}`}>
                  <span aria-hidden="true">{FLAG[c]}</span> {t.countries[c]}
                </a>
              </li>
            ))}
            <li>
              <a className={s.chip} href={`${HUB}/countries`}>
                {t.nav.countries}
              </a>
            </li>
          </ul>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
