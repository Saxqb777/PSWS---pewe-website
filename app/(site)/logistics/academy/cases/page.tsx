import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { CASES } from "@/lib/logistics/res/academy";
import { BY_N, HUB, topicHref } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = await pageLang((await searchParams).lang);
  return { title: `${KIT[lang].a.cases} · ${LOGISTICS[lang].meta.title}`, description: KIT[lang].a.casesLine };
}

/** The case studies, each in the same order: facts, decision, cost, risk, outcome, then the lesson. */
export default async function CasesPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  return (
    <>
      <PageHead lang={lang} title={K.a.cases} lede={K.a.casesLine} guide={t.guide} kicker={`${t.nav.label} · ${K.nav.academy}`} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <ul className={k.jump} style={{ marginTop: 0 }} lang="en" dir="ltr">
            {CASES.map((x) => (
              <li key={x.slug}>
                <a className={s.chip} href={`#${x.slug}`}>
                  {x.name}
                </a>
              </li>
            ))}
          </ul>
          <p className={s.note}>{t.w.inEnglish}</p>
          <div style={{ marginTop: 18 }}>
            {CASES.map((x) => (
              <article key={x.slug} id={x.slug} className={k.doc} lang="en" dir="ltr">
                <h2 className={k.docTitle}>{x.name}</h2>
                <p className={k.docLine}>{x.line}</p>
                <dl className={k.facts}>
                  {(
                    [
                      ["What happened", x.facts],
                      ["The decision", x.decision],
                      ["The cost", x.cost],
                      ["The risk", x.risk],
                      ["How it ended", x.outcome],
                    ] as const
                  ).map(([h, text]) => (
                    <div key={h}>
                      <dt>{h}</dt>
                      <dd>{text}</dd>
                    </div>
                  ))}
                </dl>
                <p className={k.lesson}>
                  <b>Lesson: </b>
                  {x.lesson}
                </p>
                <ul className={k.checks}>
                  {x.topics
                    .filter((n) => BY_N.has(n))
                    .map((n) => (
                      <li key={n}>
                        <Go href={topicHref(n)}>
                          <b>{n}</b> {BY_N.get(n)!.t}
                        </Go>
                      </li>
                    ))}
                </ul>
              </article>
            ))}
          </div>
          <ul className={s.chips}>
            <li>
              <a className={s.chip} href={`${HUB}/academy`}>
                {K.nav.academy}
              </a>
            </li>
            <li>
              <a className={s.chip} href={`${HUB}/academy/interview`}>
                {K.a.interview}
              </a>
            </li>
          </ul>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
