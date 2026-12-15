import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageLang } from "@/lib/lang-server";
import { HTML_LANG, RTL } from "@/lib/lang";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { LEVELS, QUESTIONS } from "@/lib/logistics/res/academy";
import { CALC_BY_SLUG, calcHref } from "@/lib/logistics/calc";
import { BY_N, HUB, topicHref } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Quiz, type QuizItem } from "@/components/site/quiz";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

type Props = { params: Promise<{ level: string }>; searchParams: Promise<{ lang?: string }> };

export function generateStaticParams() {
  return LEVELS.map((x) => ({ level: x.slug }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { level } = await params;
  const x = LEVELS.find((l) => l.slug === level);
  if (!x) return {};
  const lang = await pageLang((await searchParams).lang);
  return { title: `${x.name} · ${KIT[lang].nav.academy} · ${LOGISTICS[lang].meta.title}`, description: x.line };
}

/** One level: the topics to read in order, the calculators to try, then its quiz. */
export default async function LevelPage({ params, searchParams }: Props) {
  const { level } = await params;
  const i = LEVELS.findIndex((l) => l.slug === level);
  if (i < 0) notFound();
  const x = LEVELS[i];
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  const topics = x.topics.filter((n) => BY_N.has(n));
  const tools = x.tools.map((slug) => CALC_BY_SLUG.get(slug)).filter((c) => !!c);
  const items: QuizItem[] = QUESTIONS.filter((q) => q.level === x.slug).map((q) => ({
    q: q.q,
    options: [...q.options],
    answer: q.answer,
    why: q.why,
    topic: { n: q.topic, title: BY_N.get(q.topic)?.t ?? "", href: topicHref(q.topic) },
  }));
  const counts = Array.from({ length: items.length + 1 }, (_, n) => n);
  const prev = LEVELS[i - 1];
  const next = LEVELS[i + 1];
  return (
    <>
      <PageHead lang={lang} title={x.name} lede={<span lang="en" dir="ltr">{x.line}</span>} guide={t.guide} kicker={`${K.nav.academy} · ${K.a.level(i + 1)}`} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <h2 className={s.h2}>{K.a.read}</h2>
          <p className={s.sub}>
            {t.w.topics(topics.length)} · {t.w.inEnglish}
          </p>
          <ol className={k.items} lang="en" dir="ltr">
            {topics.map((n, j) => (
              <li key={n}>
                <Go className={`${k.item} ${k.english}`} href={topicHref(n)}>
                  <span className={k.itemMeta} style={{ marginTop: 0 }}>
                    <span className={k.fileTag}>{j + 1}</span>
                    <span>Topic {n}</span>
                  </span>
                  <span className={k.itemName}>{BY_N.get(n)!.t}</span>
                </Go>
              </li>
            ))}
          </ol>
          {tools.length > 0 && (
            <>
              <h2 className={s.h2} style={{ marginTop: 30 }}>
                {K.a.tools}
              </h2>
              <ul className={s.chips} lang="en" dir="ltr">
                {tools.map((c) => (
                  <li key={c.slug}>
                    <Go className={s.chip} href={calcHref(c.slug)}>
                      {c.title}
                    </Go>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>

      {items.length > 0 && (
        <section id="quiz" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={s.h2}>{K.a.quiz}</h2>
            <p className={s.sub}>{K.a.quizLine(items.length)}</p>
            <div style={{ marginTop: 16 }}>
              <Quiz
                id={x.slug}
                items={items}
                words={{
                  right: K.a.right,
                  wrong: K.a.wrong,
                  next: K.a.next,
                  finish: K.a.finish,
                  again: K.a.again,
                  question: items.map((_, n) => K.a.question(n + 1, items.length)),
                  score: counts.map((n) => K.a.score(n, items.length)),
                  best: counts.map((n) => K.a.best(n, items.length)),
                  lang: HTML_LANG[lang],
                  dir: RTL[lang] ? "rtl" : undefined,
                }}
              />
            </div>
          </div>
        </section>
      )}

      <section className={pewe.section}>
        <div {...say}>
          <nav className={s.pager} aria-label={K.a.levels} style={{ marginTop: 0 }}>
            {prev ? (
              <a href={`${HUB}/academy/${prev.slug}`}>
                <small>
                  <span aria-hidden="true">{RTL[lang] ? "→" : "←"}</span> {K.a.level(i)}
                </small>
                <b lang="en" dir="ltr">
                  {prev.name}
                </b>
              </a>
            ) : (
              <a href={`${HUB}/academy`}>
                <small>
                  <span aria-hidden="true">{RTL[lang] ? "→" : "←"}</span> {K.nav.academy}
                </small>
                <b>{K.a.levels}</b>
              </a>
            )}
            {next ? (
              <a href={`${HUB}/academy/${next.slug}`} className={s.next}>
                <small>
                  {K.a.level(i + 2)} <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
                </small>
                <b lang="en" dir="ltr">
                  {next.name}
                </b>
              </a>
            ) : (
              <a href={`${HUB}/academy/cases`} className={s.next}>
                <small>
                  {K.nav.academy} <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
                </small>
                <b>{K.a.cases}</b>
              </a>
            )}
          </nav>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
