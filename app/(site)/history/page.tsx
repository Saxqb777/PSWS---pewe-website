import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { HISTORY } from "@/lib/i18n/history";
import { WADIS } from "@/lib/wadis";
import { PageTools } from "@/components/site/page-tools";
import { CreekMap } from "@/components/site/creek-map";
import { Reveal } from "@/components/site/reveal";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/history.module.css";

export const metadata: Metadata = {
  title: "History of Pewe",
  description:
    "Five hundred years of Pewe, Guhagar: Dabhol's port, the 1497 Adilshahi royal grant, the Portuguese, Shivaji Maharaj, the British Khoti years, and the village today.",
};

/** The History of Pewe: a timeline, the royal grant of 1497, the villages of the grant, then and now. */
export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = HISTORY[lang];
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
          <p className={s.lead}>{t.lead}</p>
          <dl className={s.facts}>
            {t.facts.map((f) => (
              <div key={f.k}>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="timeline" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.timeline}</h2>
          <ol className={s.timeline}>
            {t.eras.map((e) => (
              <li key={e.year} className={e.firman ? s.eraGrant : s.era} data-reveal>
                <span className={s.year}>{e.year}</span>
                <h3 className={s.eraTitle}>{e.title}</h3>
                <p className={s.eraText}>{e.text}</p>
                {e.firman && (
                  <a className={s.toGrant} href="#firman">
                    {t.seeGrant} ↓
                  </a>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="firman" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <article className={s.firman} data-reveal>
            <span className={s.seal} aria-hidden="true">
              {t.firman.seal}
            </span>
            <p className={s.kicker}>{t.firman.kicker}</p>
            <h2 className={s.firmanTitle}>{t.firman.title}</h2>
            <ul className={s.firmanLines}>
              {t.firman.lines.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </article>
        </div>
      </section>

      {/* side by side on a wide or opened-out screen; one after the other on a phone */}
      <div className={p.sectionPair}>
        <section id="villages" className={pewe.section}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.map.title}</h2>
            <p className={pewe.text}>{t.map.line}</p>
            <div className={s.mapBox} data-reveal dir="ltr">
              <CreekMap words={t.map} />
            </div>
            <p className={s.small}>{t.map.asWritten}</p>
          </div>
        </section>

        <section id="then-now" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.thenNow.title}</h2>
            <div className={s.thenNow} data-reveal>
              <p className={s.tnHead}>
                <span>{t.thenNow.then}</span>
                <span>{t.thenNow.now}</span>
              </p>
              {t.thenNow.pairs.map(([a, b]) => (
                <p key={a} className={s.tnRow}>
                  <span>{a}</span>
                  <span aria-hidden="true" className={`${s.arrow} fwd`}>
                    →
                  </span>
                  <b>{b}</b>
                </p>
              ))}
            </div>
            <h3 className={s.subTitle}>{t.quarters.title}</h3>
            <p className={s.small}>{t.quarters.line}</p>
            <ul className={s.quarters}>
              {WADIS.map((w) => (
                <li key={w.id} lang={lang === "mr" || lang === "hi" ? "mr" : "en"}>
                  {lang === "mr" || lang === "hi" ? w.mr : w.en}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      {/* side by side on a wide or opened-out screen; one after the other on a phone */}
      <div className={p.sectionPair}>
        <section id="people" className={pewe.section}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.people.title}</h2>
            <div className={s.people}>
              {t.people.list.map((x) => (
                <div key={x.name} className={s.person} data-reveal>
                  <b>{x.name}</b>
                  <p>{x.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="sources" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.sources.title}</h2>
            <p className={pewe.text}>{t.sources.text}</p>
            <p className={s.small}>{t.sources.notMandangad}</p>
            <a className={s.share} href="/board/send?kind=news">
              {t.sources.share} <span className="fwd" aria-hidden="true">→</span>
            </a>
          </div>
        </section>
      </div>
      <Reveal />
    </>
  );
}
