import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageLang } from "@/lib/lang-server";
import { HTML_LANG, RTL } from "@/lib/lang";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { CHECK } from "@/lib/i18n/check";
import { KIT } from "@/lib/i18n/logistics-kit";
import { CALCS, CALC_BY_SLUG, calcHref, calcsIn } from "@/lib/logistics/calc";
import { BY_N, HUB, topicHref } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { CalcBox } from "@/components/site/calc";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> };

export function generateStaticParams() {
  return CALCS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const c = CALC_BY_SLUG.get((await params).slug);
  if (!c) return {};
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  return { title: `${c.title} · ${t.meta.title}`, description: `${c.line} ${c.example}`.slice(0, 300) };
}

/** One calculator: the boxes and the answer, then how it works, the worked example, what to watch for, the guide's topics and the rest of its group. */
export default async function CalcPage({ params, searchParams }: Props) {
  const c = CALC_BY_SLUG.get((await params).slug);
  if (!c) notFound();
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  const others = calcsIn(c.group).filter((x) => x.slug !== c.slug);
  const topics = c.topics.filter((n) => BY_N.has(n));
  return (
    <>
      <PageHead lang={lang} title={c.title} lede={<span lang="en" dir="ltr">{c.line}</span>} guide={t.guide} kicker={`${t.nav.tools} · ${K.groups[c.group].name}`} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <CalcBox
            slug={c.slug}
            words={{
              answer: K.c.answer,
              tryExample: K.c.tryExample,
              clear: K.c.clear,
              currency: K.c.currency,
              optional: K.c.optional,
              waiting: K.c.waiting,
              fix: K.c.fix,
              estimate: CHECK[lang].ship.calc,
              lang: HTML_LANG[lang],
              dir: RTL[lang] ? "rtl" : undefined,
            }}
          />
        </div>
      </section>

      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <div className={k.notes}>
            <div className={k.note}>
              <h2 className={k.noteHead} {...say}>
                {K.c.how}
              </h2>
              <ol className={k.formula} lang="en" dir="ltr">
                {c.how.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </div>
            <div className={k.note}>
              <h2 className={k.noteHead} {...say}>
                {K.c.example}
              </h2>
              <p className={k.prose} lang="en" dir="ltr">
                {c.example}
              </p>
            </div>
            <div className={k.note}>
              <h2 className={k.noteHead} {...say}>
                {K.c.know}
              </h2>
              <ul className={k.list} lang="en" dir="ltr">
                {c.know.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className={pewe.section}>
        <div {...say}>
          {topics.length > 0 && (
            <>
              <h2 className={s.h2}>{K.c.inGuide}</h2>
              <ul className={k.items} lang="en" dir="ltr">
                {topics.map((n) => (
                  <li key={n}>
                    <Go className={`${k.item} ${k.english}`} href={topicHref(n)}>
                      <span className={k.itemMeta} style={{ marginTop: 0 }}>
                        <span className={k.fileTag}>{n}</span>
                      </span>
                      <span className={k.itemName}>{BY_N.get(n)!.t}</span>
                    </Go>
                  </li>
                ))}
              </ul>
            </>
          )}
          {others.length > 0 && (
            <div style={{ marginTop: topics.length ? 30 : 0 }}>
              <h2 className={s.h2}>{K.c.more}</h2>
              <p className={s.sub}>{K.groups[c.group].name}</p>
              <ul className={s.chips} lang="en" dir="ltr">
                {others.map((x) => (
                  <li key={x.slug}>
                    <Go className={s.chip} href={calcHref(x.slug)}>
                      {x.title}
                    </Go>
                  </li>
                ))}
                <li>
                  <a className={s.chip} href={`${HUB}/tools#${c.group}`} {...say}>
                    {K.c.all}
                  </a>
                </li>
              </ul>
            </div>
          )}
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
