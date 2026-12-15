import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { SHIPPING_MORE } from "@/lib/i18n/shipping-more";
import { letterOf, pageTopics, shorts, topicHref, type Short } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, TopicCard, sayOf } from "@/components/site/logistics";
import { TermFilter } from "@/components/site/logistics-filter";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  return { title: `${t.nav.glossary} · ${t.meta.title}`, description: t.w.glossaryLine };
}

/**
 * Every short form once, A to Z: the site's own (their meaning in the reader's
 * language) and the guide's (in English), each with the topics that use it.
 * It replaces the short-form list that was on Gulf & Shipping.
 */
export default async function GlossaryPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const say = sayOf(lang);
  const meaning = SHIPPING_MORE[lang].glossary.meaning;
  const all = shorts();
  const letters = [...new Set(all.map((x) => letterOf(x.k)))];
  const byLetter = (l: string): Short[] => all.filter((x) => letterOf(x.k) === l);
  return (
    <>
      <PageHead lang={lang} title={t.nav.glossary} lede={`${t.w.glossaryLine} (${all.length})`} guide={t.guide} kicker={t.nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <TermFilter label={t.w.filter} placeholder="FOB, VGM, CEPA…" target="terms" />
          <ul className={s.letters} lang="en" dir="ltr">
            {letters.map((l) => (
              <li key={l}>
                <a className={s.letterLink} href={`#l-${l === "#" ? "0" : l}`}>
                  {l}
                </a>
              </li>
            ))}
          </ul>
          <div id="terms" style={{ marginTop: 22 }}>
            {letters.map((l) => (
              <section key={l} id={`l-${l === "#" ? "0" : l}`} className={s.letter} data-letter={l}>
                <h2 className={s.letterName} lang="en" dir="ltr">
                  {l}
                </h2>
                <dl className={s.terms}>
                  {byLetter(l).map((x) => {
                    const local = x.local ? meaning[x.k] : "";
                    const m = local || x.m;
                    return (
                      <div key={x.k} className={s.term} data-find={`${x.k} ${x.full} ${x.m} ${local}`.toLowerCase()}>
                        <dt lang="en" dir="ltr">
                          <bdi className={s.termKey}>{x.k}</bdi>
                          {x.full && x.full !== x.k && <bdi className={s.termFull}>{x.full}</bdi>}
                        </dt>
                        {m && <dd {...(local ? say : { lang: "en", dir: "ltr" as const })}>{m}</dd>}
                        {x.used.length > 0 && (
                          <dd className={s.used}>
                            <span>{t.w.usedIn}</span>
                            {x.used.slice(0, 12).map((n) => (
                              <Go key={n} className={s.usedLink} href={topicHref(n)} title={t.w.topicOf(n)}>
                                {n}
                              </Go>
                            ))}
                            {x.used.length > 12 && <span lang="en">+{x.used.length - 12}</span>}
                          </dd>
                        )}
                      </div>
                    );
                  })}
                </dl>
              </section>
            ))}
          </div>
        </div>
      </section>
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          {pageTopics("glossary").map((x) => (
            <TopicCard key={x.n} t={x} lang={lang} />
          ))}
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
