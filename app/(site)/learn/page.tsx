import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { LEARN } from "@/lib/i18n/learn";
import { STUDY_LINKS } from "@/lib/learn";
import { PageTools } from "@/components/site/page-tools";
import { CountGame, LearnWords, Letters, PictureQuiz } from "@/components/site/learn";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import l from "@/components/site/learn.module.css";

export const metadata: Metadata = {
  title: "Learn",
  description: "Learn everyday English and Arabic with sound, games for children (counting, letters, pictures), and free official school books, results and scholarships.",
};

/** Learn: English and Arabic words with sound, children's games, and places to study. */
export default async function LearnPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LEARN[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div {...say}>
          <p className={pewe.eyebrow}>{t.eyebrow}</p>
          <h1 className={p.title}>
            {t.title} <em>{t.titleEm}</em>
          </h1>
          <h2 className={pewe.sectionTitle} style={{ marginTop: 22 }}>
            {t.words}
          </h2>
          <p className={pewe.text}>{t.wordsLine}</p>
          <LearnWords lang={lang} />
        </div>
      </section>
      <section id="children" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.kids}</h2>
          <p className={pewe.text}>{t.kidsLine}</p>
          <div className={l.games}>
            <CountGame lang={lang} />
            <Letters lang={lang} />
            <PictureQuiz lang={lang} />
          </div>
        </div>
      </section>
      <section id="study" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.study}</h2>
          <p className={pewe.text}>{t.studyLine}</p>
          <ul className={l.links}>
            {STUDY_LINKS.map((x) => (
              <li key={x.href}>
                <a href={x.href} target="_blank" rel="noopener noreferrer">
                  <b>{x.name} ↗</b>
                  <span>{x.line[lang]}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
