import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS, SECTIONS, COUNTRY_LIST, FLAG } from "@/lib/i18n/logistics";
import { SHIPPING_MORE } from "@/lib/i18n/shipping-more";
import { KIT } from "@/lib/i18n/logistics-kit";
import { CALCS, calcHref } from "@/lib/logistics/calc";
import { SOPS } from "@/lib/logistics/res/sops";
import { SHEETS } from "@/lib/logistics/res/sheets";
import { MAILS } from "@/lib/logistics/res/mails";
import { BY_N, HUB, searchShorts, searchTopics, textOf, topicHref, type Hit } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, SearchBox, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";

type Props = { searchParams: Promise<{ lang?: string; q?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  return { title: `${t.nav.search} · ${t.meta.title}`, description: t.meta.description, robots: { index: false } };
}

/** The guide's often-wanted topics, shown before anything is typed. */
const POPULAR = [12, 24, 17, 19, 22, 148, 153, 6, 54, 34, 29, 196];

/** Search the guide: a topic's number goes straight to it; words find short forms, sections, countries and topics. */
export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const lang = await pageLang(sp.lang);
  const t = LOGISTICS[lang];
  const say = sayOf(lang);
  const K = KIT[lang];
  const q = (sp.q ?? "").slice(0, 80).trim();
  const low = q.toLowerCase();
  const num = /^#?\s*([0-9]{1,3})$/.exec(q)?.[1];
  const direct = num && BY_N.has(Number(num)) ? BY_N.get(Number(num)) : undefined;
  const hits: Hit[] = q ? searchTopics(q) : [];
  if (direct) hits.unshift({ t: direct, bit: textOf(direct).slice(0, 190), score: 999 });
  const terms = q && !direct ? searchShorts(q) : [];
  const places =
    q.length > 1
      ? [
          ...SECTIONS.filter((k) => t.sections[k].name.toLowerCase().includes(low) || LOGISTICS.en.sections[k].name.toLowerCase().includes(low)).map((k) => ({ href: `${HUB}/${k}`, name: t.sections[k].name })),
          ...COUNTRY_LIST.filter((c) => t.countries[c].toLowerCase().includes(low) || LOGISTICS.en.countries[c].toLowerCase().includes(low)).map((c) => ({ href: `${HUB}/countries/${c}`, name: `${FLAG[c]} ${t.countries[c]}` })),
        ]
      : [];
  // the practical kit by its English names: calculators, SOPs, Excel templates, emails
  const kit =
    q.length > 1 && !direct
      ? [
          ...(/\bgri\b|rate increase/.test(low) ? [{ href: `${HUB}/costs#gri`, name: SHIPPING_MORE[lang].gri.title, tag: t.sections.costs.name }] : []),
          ...CALCS.filter((c) => `${c.title} ${c.slug.replace(/-/g, " ")}`.toLowerCase().includes(low)).map((c) => ({ href: calcHref(c.slug), name: c.title, tag: K.c.calculator })),
          ...SOPS.filter((x) => x.name.toLowerCase().includes(low)).map((x) => ({ href: `${HUB}/downloads/sop/${x.slug}`, name: x.name, tag: "SOP" })),
          ...SHEETS.filter((x) => x.name.toLowerCase().includes(low)).map((x) => ({ href: `${HUB}/downloads#excel`, name: x.name, tag: "Excel" })),
          ...MAILS.filter((x) => x.name.toLowerCase().includes(low)).map((x) => ({ href: `${HUB}/downloads/emails#${x.slug}`, name: x.name, tag: "Email" })),
        ].slice(0, 16)
      : [];
  const meaning = SHIPPING_MORE[lang].glossary.meaning;
  const found = hits.length + terms.length + places.length + kit.length;
  return (
    <>
      <PageHead lang={lang} title={t.nav.search} guide={t.guide} kicker={t.nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <SearchBox lang={lang} q={q} />
          {q && <p className={s.note}>{found ? t.w.results(found, q) : t.w.none(q)}</p>}

          {places.length > 0 && (
            <ul className={s.chips}>
              {places.map((x) => (
                <li key={x.href}>
                  <Go className={s.chip} href={x.href}>
                    {x.name}
                  </Go>
                </li>
              ))}
            </ul>
          )}

          {kit.length > 0 && (
            <ul className={s.sites} lang="en" dir="ltr">
              {kit.map((x) => (
                <li key={x.href + x.name}>
                  <Go className={`${s.site} ${s.calcChip}`} href={x.href}>
                    <span className={s.calcTag} {...(x.tag === K.c.calculator ? say : {})}>
                      {x.tag}
                    </span>
                    {x.name}
                  </Go>
                </li>
              ))}
            </ul>
          )}

          {terms.length > 0 && (
            <dl className={s.terms} style={{ marginTop: 16 }}>
              {terms.map((x) => {
                const local = x.local ? meaning[x.k] : "";
                return (
                  <div key={x.k} className={s.term}>
                    <dt lang="en" dir="ltr">
                      <bdi className={s.termKey}>{x.k}</bdi>
                      {x.full && x.full !== x.k && <bdi className={s.termFull}>{x.full}</bdi>}
                    </dt>
                    {(local || x.m) && <dd {...(local ? say : { lang: "en", dir: "ltr" as const })}>{local || x.m}</dd>}
                    {x.used.length > 0 && (
                      <dd className={s.used}>
                        <span>{t.w.usedIn}</span>
                        {x.used.slice(0, 12).map((n) => (
                          <Go key={n} className={s.usedLink} href={topicHref(n)}>
                            {n}
                          </Go>
                        ))}
                      </dd>
                    )}
                  </div>
                );
              })}
            </dl>
          )}

          {hits.length > 0 && (
            <ul className={s.hits}>
              {hits.map((h) => (
                <li key={h.t.n} className={s.hit}>
                  <Go className={s.hitLink} href={topicHref(h.t.n)} lang="en" dir="ltr">
                    <span className={s.num}>{h.t.n}</span>
                    <b>{h.t.t}</b>
                    <p>{h.bit}</p>
                    <small {...say}>
                      {(() => {
                        const home = h.t.h;
                        return (SECTIONS as readonly string[]).includes(home)
                          ? t.sections[home as (typeof SECTIONS)[number]].name
                          : (COUNTRY_LIST as readonly string[]).includes(home)
                            ? t.countries[home as (typeof COUNTRY_LIST)[number]]
                            : home === "glossary"
                              ? t.nav.glossary
                              : home === "links"
                                ? t.nav.links
                                : t.nav.countries;
                      })()}
                    </small>
                  </Go>
                </li>
              ))}
            </ul>
          )}

          {!q && (
            <>
              <h2 className={s.h2} style={{ marginTop: 26, fontSize: 24 }}>
                {t.w.popular}
              </h2>
              <ul className={s.hits}>
                {POPULAR.map((n) => {
                  const x = BY_N.get(n);
                  if (!x) return null;
                  return (
                    <li key={n} className={s.hit}>
                      <Go className={s.hitLink} href={topicHref(n)} lang="en" dir="ltr">
                        <span className={s.num}>{n}</span>
                        <b>{x.t}</b>
                      </Go>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
