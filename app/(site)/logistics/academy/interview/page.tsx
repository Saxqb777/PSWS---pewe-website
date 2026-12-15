import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { INTERVIEW } from "@/lib/logistics/res/academy";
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
  return { title: `${KIT[lang].a.interview} · ${LOGISTICS[lang].meta.title}`, description: KIT[lang].a.interviewLine };
}

/** Interview questions: think of an answer first, then open the model answer. */
export default async function InterviewPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  return (
    <>
      <PageHead lang={lang} title={K.a.interview} lede={K.a.interviewLine} guide={t.guide} kicker={`${t.nav.label} · ${K.nav.academy}`} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={s.note} style={{ marginTop: 0 }}>
            {t.w.inEnglish}
          </p>
          <div style={{ marginTop: 14 }}>
            {INTERVIEW.map((x, i) => (
              <details key={x.q} className={`${k.doc} ${k.qa}`} lang="en" dir="ltr">
                <summary>
                  {i + 1}. {x.q}
                </summary>
                <p className={k.docH} style={{ marginTop: 4 }} {...say}>
                  {K.a.answer}
                </p>
                <p className={k.prose}>{x.a}</p>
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
              </details>
            ))}
          </div>
          <ul className={s.chips}>
            <li>
              <a className={s.chip} href={`${HUB}/academy`}>
                {K.nav.academy}
              </a>
            </li>
            <li>
              <a className={s.chip} href={`${HUB}/academy/cases`}>
                {K.a.cases}
              </a>
            </li>
          </ul>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
