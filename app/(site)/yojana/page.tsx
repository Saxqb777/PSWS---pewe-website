import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { YOJANAS, YOJANA_CHECKED, YOJANA_GROUPS } from "@/lib/yojana";
import { YOJANA } from "@/lib/i18n/yojana";
import { PageHead } from "@/components/site/page-head";
import { ShareWA, shareRow } from "@/components/site/share-wa";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/yojana.module.css";

export const metadata: Metadata = {
  title: "Sarkari yojana: government schemes",
  description:
    "Government schemes for families in Pewe, Guhagar: pensions, PM-KISAN, Ladki Bahin, PM Awas, scholarships, Ayushman health cover, Ujjwala gas, job card and certificates. Who can get each one, what you get, the papers and where to apply.",
};

/** Sarkari yojana: twenty schemes, grouped, each with who, what, papers and where; and a poster for the notice board. */
export default async function YojanaPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = YOJANA[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const q = lang === "en" ? "" : `?lang=${lang}`;
  // Marathi and Hindi readers see the Marathi name first; the details are in English
  const mrFirst = lang === "mr" || lang === "hi";
  const groups = YOJANA_GROUPS.filter((g) => YOJANAS.some((y) => y.group === g));

  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={s.lead}>{t.lead}</p>
          <p className={s.checked}>{t.checked(YOJANA_CHECKED)}</p>
          <p className={s.noMoney}>{t.noMoney}</p>
          <ul className={s.jump}>
            {groups.map((g) => (
              <li key={g}>
                <a href={`#${g}`}>{t.group[g]}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {groups.map((g, i) => (
        <section key={g} id={g} className={i % 2 ? `${pewe.section} ${pewe.sectionAlt}` : pewe.section}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{t.group[g]}</h2>
            <ul className={s.list}>
              {YOJANAS.filter((y) => y.group === g).map((y) => (
                <li key={y.id} id={y.id} className={s.item}>
                  <h3 className={s.name} lang={mrFirst ? "mr" : "en"}>
                    {mrFirst ? y.mr : y.en}
                  </h3>
                  <p className={s.nameMr} lang={mrFirst ? "en" : "mr"}>
                    {mrFirst ? y.en : y.mr}
                  </p>
                  <dl className={s.facts}>
                    <dt>{t.who}</dt>
                    <dd lang="en" dir="ltr">{y.who}</dd>
                    <dt>{t.gets}</dt>
                    <dd lang="en" dir="ltr">{y.gets}</dd>
                    <dt>{t.papers}</dt>
                    <dd lang="en" dir="ltr">
                      <ul className={s.papers}>
                        {y.papers.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </dd>
                    <dt>{t.where}</dt>
                    <dd lang="en" dir="ltr">
                      {y.offline}
                      {y.online && (
                        <>
                          <br />
                          <a className={s.apply} href={y.online} target="_blank" rel="noopener noreferrer">
                            {t.online} ↗
                          </a>
                        </>
                      )}
                    </dd>
                  </dl>
                  <details className={s.more}>
                    <summary>{t.know}</summary>
                    <p lang="en" dir="ltr">{y.note}</p>
                    {y.sources.length > 0 && (
                      <>
                        <p>{t.sources}:</p>
                        <ul dir="ltr">
                          {y.sources.map((u) => (
                            <li key={u}>
                              <a href={u} target="_blank" rel="noopener noreferrer">
                                {new URL(u).hostname.replace(/^www\./, "")}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                  </details>
                  <div className={shareRow}>
                    <ShareWA lang={lang} text={`${y.en} · ${y.mr}\n\n${t.who}: ${y.who}\n${t.gets}: ${y.gets}`} path={`/yojana#${y.id}`} label={y.en} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ))}

      <section id="poster" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.poster}</h2>
          <p className={s.checked}>{t.posterLine}</p>
          <div className={s.posterBox}>
            <Go className={s.apply} href={`/yojana/poster${q}`}>
              {t.poster} →
            </Go>
          </div>
        </div>
      </section>
    </>
  );
}
