import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { LEVELS, QUESTIONS, CASES, INTERVIEW } from "@/lib/logistics/res/academy";
import { HUB } from "@/lib/logistics/hub";
import { CALCS } from "@/lib/logistics/calc";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = await pageLang((await searchParams).lang);
  return { title: `${KIT[lang].nav.academy} · ${LOGISTICS[lang].meta.title}`, description: KIT[lang].a.line };
}

/** The academy: four levels in order, then the case studies and the interview questions. */
export default async function AcademyPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  return (
    <>
      <PageHead lang={lang} title={K.nav.academy} lede={K.a.line} guide={t.guide} kicker={t.nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <h2 className={s.h2}>{K.a.levels}</h2>
          <ol className={s.tiles}>
            {LEVELS.map((x, i) => {
              const quiz = QUESTIONS.filter((q) => q.level === x.slug).length;
              return (
                <li key={x.slug}>
                  <a className={s.tile} href={`${HUB}/academy/${x.slug}`}>
                    <span className={s.count} aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className={s.tileName}>
                      <span className={s.sr}>{K.a.level(i + 1)}: </span>
                      <span lang="en" dir="ltr">
                        {x.name}
                      </span>
                    </span>
                    <span className={s.tileLine}>
                      <span lang="en" dir="ltr">
                        {x.line}
                      </span>
                      <span className={k.itemMeta}>
                        <span>{t.w.topics(x.topics.length)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{K.c.calcs(x.tools.length)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{K.a.qs(quiz)}</span>
                      </span>
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
          <p className={s.note}>{t.w.inEnglish}</p>
        </div>
      </section>

      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <ul className={s.tiles} style={{ marginTop: 0 }}>
            <li>
              <a className={s.tile} href={`${HUB}/academy/cases`}>
                <span className={s.count} aria-hidden="true">
                  {CASES.length}
                </span>
                <span className={s.tileName}>{K.a.cases}</span>
                <span className={s.tileLine}>{K.a.casesLine}</span>
              </a>
            </li>
            <li>
              <a className={s.tile} href={`${HUB}/academy/interview`}>
                <span className={s.count} aria-hidden="true">
                  {INTERVIEW.length}
                </span>
                <span className={s.tileName}>{K.a.interview}</span>
                <span className={s.tileLine}>{K.a.interviewLine}</span>
              </a>
            </li>
            <li>
              <a className={s.tile} href={`${HUB}/tools`}>
                <span className={s.count} aria-hidden="true">
                  {CALCS.length}
                </span>
                <span className={s.tileName}>{t.nav.tools}</span>
                <span className={s.tileLine}>{K.c.line}</span>
              </a>
            </li>
          </ul>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
