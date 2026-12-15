import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { GULF } from "@/lib/i18n/gulf";
import { KIT } from "@/lib/i18n/logistics-kit";
import { CALCS } from "@/lib/logistics/calc";
import { SHEETS } from "@/lib/logistics/res/sheets";
import { SOPS } from "@/lib/logistics/res/sops";
import { MAILS } from "@/lib/logistics/res/mails";
import { LEVELS } from "@/lib/logistics/res/academy";
import { gulfWatch } from "@/lib/erp/sea-lanes";
import { inTime } from "@/lib/in-time";
import { shorts, HUB } from "@/lib/logistics/hub";
import { OFFICIAL, LINK_GROUPS, CARRIERS } from "@/lib/logistics/links";
import { PageHead } from "@/components/site/page-head";
import { CountryTiles, Disclaimer, SearchBox, SectionTiles, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import z from "@/components/site/zakat-page.module.css";
import s from "@/components/site/logistics.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const { meta } = LOGISTICS[await pageLang((await searchParams).lang)];
  return { title: meta.title, description: meta.description };
}
// the strait's figure on the Live strip is fresh on each visit (the feed keeps its own half hour)
export const dynamic = "force-dynamic";

/** Shipping & Clearance: search, the live Gulf picture, the twelve sections of the guide, the countries, then the tools, short forms and official links. */
export default async function LogisticsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const G = GULF[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  const g = await inTime(gulfWatch(), 2500, null);
  const links = LINK_GROUPS.reduce((n, k) => n + OFFICIAL[k].length, 0) + CARRIERS.length;
  const more = [
    { href: `${HUB}/tools`, name: t.nav.tools, line: K.c.line, count: CALCS.length },
    { href: `${HUB}/downloads`, name: K.nav.downloads, line: K.d.line, count: SHEETS.length + SOPS.length + MAILS.length },
    { href: `${HUB}/academy`, name: K.nav.academy, line: K.a.line, count: LEVELS.length },
    { href: `${HUB}/glossary`, name: t.nav.glossary, line: t.w.glossaryLine, count: shorts().length },
    { href: `${HUB}/links`, name: t.nav.links, line: t.w.linksLine, count: links },
  ];
  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={z.lead}>{t.lead}</p>
          <SearchBox lang={lang} />
          <p className={s.motto}>{t.motto}</p>
        </div>
      </section>

      <section id="live" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say} className={s.live}>
          <div>
            <p className={s.liveLabel}>
              {t.w.liveNow}
              {g ? ` · ${G.traffic}` : ""}
            </p>
            {g && <p className={s.liveBig}>{G.ofNormal(g.pctNormal)}</p>}
            <p className={s.liveLine}>{t.w.liveLine}</p>
          </div>
          <a className={s.liveGo} href={`${HUB}/live`}>
            {t.w.openLive} <span aria-hidden="true">{lang === "ur" || lang === "ar" ? "←" : "→"}</span>
          </a>
        </div>
      </section>

      <section id="learn" className={pewe.section}>
        <div {...say}>
          <div className={s.headRow}>
            <h2 className={s.h2}>{t.w.learn}</h2>
            <a className={s.chip} href={`${HUB}/search`}>
              {t.nav.search}
            </a>
          </div>
          <p className={s.sub}>
            {t.w.learnLine} {t.w.inEnglish}
          </p>
          <SectionTiles lang={lang} />
        </div>
      </section>

      <section id="countries" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={s.h2}>{t.nav.countries}</h2>
          <p className={s.sub}>{t.w.countriesLine}</p>
          <div style={{ marginTop: 18 }}>
            <CountryTiles lang={lang} />
          </div>
        </div>
      </section>

      <section className={pewe.section}>
        <div {...say}>
          <ul className={s.tiles}>
            {more.map((x) => (
              <li key={x.href}>
                <a className={s.tile} href={x.href}>
                  <span className={s.count} aria-hidden="true">
                    {x.count}
                  </span>
                  <span className={s.tileName}>{x.name}</span>
                  <span className={s.tileLine}>{x.line}</span>
                </a>
              </li>
            ))}
          </ul>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
