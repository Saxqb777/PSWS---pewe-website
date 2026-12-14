import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { PANCHAYAT, PANCHAYAT_LINKS } from "@/lib/panchayat";
import { PANCHAYAT_T } from "@/lib/i18n/panchayat";
import { PANCHAYAT_MORE } from "@/lib/i18n/panchayat-more";
import { PageHead } from "@/components/site/page-head";
import { LetterMaker } from "@/components/site/letter-maker";
import { RtiButtons, WadiFinder } from "@/components/site/wadi-finder";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import y from "@/components/site/yojana.module.css";
import s from "@/components/site/panchayat.module.css";

export const metadata: Metadata = {
  title: "Gram Panchayat Pewe (Peve), Guhagar",
  description:
    "Pewe Gram Panchayat, Taluka Guhagar, Ratnagiri (LGD code 187734): villages and census figures from government records, how to check the Panchayat's plan and funds on eGramSwaraj, government links, and ready letters for complaints, requests and RTI.",
};

const n = (x: number) => x.toLocaleString("en-IN");

/** Gram Panchayat: checked facts only, what is still waiting for the office, and letters people print themselves. */
export default async function PanchayatPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = PANCHAYAT_T[lang];
  const m = PANCHAYAT_MORE[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const mr = lang === "mr" || lang === "hi";
  const c = PANCHAYAT.census;

  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={y.lead}>{t.lead}</p>
          <p className={y.noMoney}>{t.notPanchayat}</p>
        </div>
      </section>

      <section id="wadi" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{m.wadiTitle}</h2>
          <p className={y.checked}>{m.wadiLine}</p>
          <WadiFinder t={m} mr={mr} />
        </div>
      </section>

      <section id="facts" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.factsTitle}</h2>
          <dl className={s.ids}>
            <dt>{t.lgd}</dt>
            <dd dir="ltr">{PANCHAYAT.lgd}</dd>
            <dt>{t.taluka}</dt>
            <dd>{mr ? PANCHAYAT.taluka.mr : PANCHAYAT.taluka.en}</dd>
            <dt>{t.district}</dt>
            <dd>{mr ? PANCHAYAT.district.mr : PANCHAYAT.district.en}</dd>
          </dl>
          <ul className={s.stats}>
            <li className={s.stat}>
              <b>{n(c.people)}</b>
              <span>{t.people}</span>
            </li>
            <li className={s.stat}>
              <b>{n(c.households)}</b>
              <span>{t.households}</span>
            </li>
            <li className={s.stat}>
              <b>{n(c.men)}</b>
              <span>{t.men}</span>
            </li>
            <li className={s.stat}>
              <b>{n(c.women)}</b>
              <span>{t.women}</span>
            </li>
            <li className={s.stat}>
              <b>{PANCHAYAT.villages.length}</b>
              <span>{t.villages}</span>
            </li>
          </ul>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th scope="col">{t.village}</th>
                  <th scope="col">{t.people}</th>
                  <th scope="col">{t.households}</th>
                  <th scope="col">{t.code}</th>
                  <th scope="col">{t.censusName}</th>
                </tr>
              </thead>
              <tbody>
                {PANCHAYAT.villages.map((v) => (
                  <tr key={v.code}>
                    <td>
                      <b>{mr ? v.mr : v.en}</b>
                    </td>
                    <td className={s.num}>{n(v.people)}</td>
                    <td className={s.num}>{n(v.households)}</td>
                    <td className={s.num} dir="ltr">
                      {v.code}
                    </td>
                    <td dir="ltr">{v.censusName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className={s.source}>{t.factsLine(c.year)}</p>
          <p className={s.watch}>{t.watchOut(PANCHAYAT.otherPeve.taluka, PANCHAYAT.otherPeve.lgd)}</p>
        </div>
      </section>

      <section id="team" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.teamTitle}</h2>
          <p className={y.checked}>{t.teamLine}</p>
          <ul className={s.team}>
            {(["sarpanch", "upSarpanch", "gramSevak", "office"] as const).map((k) => (
              <li key={k}>
                <b>{t.team[k]}</b>
                <span>{t.waiting}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="funds" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.fundsTitle}</h2>
          <ol className={s.steps}>
            {t.fundsSteps.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
          <p className={y.checked}>{t.fundsTip}</p>
          <div className={s.fundsLinks}>
            <a className={y.apply} href="https://meripanchayat.gov.in/" target="_blank" rel="noopener noreferrer">
              Meri Panchayat ↗
            </a>
            <a className={s.fundsAlt} href="https://egramswaraj.gov.in/" target="_blank" rel="noopener noreferrer">
              eGramSwaraj ↗ <em>{t.indiaOnly}</em>
            </a>
          </div>
        </div>
      </section>

      <section id="rti" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{m.rtiTitle}</h2>
          <p className={s.rtiWhat}>{m.rtiWhat}</p>
          <ol className={s.rtiSteps}>
            {m.rtiSteps.map((x, i) => (
              <li key={x.head} className={i >= 4 ? s.appeal : undefined}>
                <b>{x.head}</b>
                <span>{x.text}</span>
              </li>
            ))}
          </ol>
          <dl className={s.rtiFacts}>
            {m.rtiFacts.map((x) => (
              <div key={x.k} style={{ display: "contents" }}>
                <dt>{x.k}</dt>
                <dd>{x.v}</dd>
              </div>
            ))}
          </dl>
          <RtiButtons t={m.rtiWrite} />
          <p className={s.source}>{m.rtiNote}</p>
        </div>
      </section>

      <section id="letters" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.letterTitle}</h2>
          <p className={y.checked}>{t.letterLine}</p>
          <LetterMaker
            t={{
              letterTitle: t.letterTitle,
              letterLang: t.letterLang,
              kind: t.kind,
              f: t.f,
              optional: t.optional,
              copy: t.copy,
              copied: t.copied,
              print: t.print,
              more: { kind: m.kind, f: m.f, tidy: m.tidy, privateLine: m.privateLine },
            }}
            lang={lang}
          />
        </div>
      </section>

      <section id="links" className={pewe.section}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.linksTitle}</h2>
          <ul className={s.links}>
            {PANCHAYAT_LINKS.map((l) => (
              <li key={l.id}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  <b>{t.links[l.id].name} ↗</b>
                  <span>{t.links[l.id].line}</span>
                  <small dir="ltr">{l.host}</small>
                  {l.india && <em className={s.indiaOnly}>{t.indiaOnly}</em>}
                </a>
              </li>
            ))}
          </ul>
          <p className={s.abroad}>{t.abroadNote}</p>
        </div>
      </section>
    </>
  );
}
