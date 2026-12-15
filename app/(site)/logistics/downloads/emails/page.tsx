import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { HTML_LANG, RTL } from "@/lib/lang";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { MAILS } from "@/lib/logistics/res/mails";
import { BY_N, HUB, topicHref } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { CopyText } from "@/components/site/kit-buttons";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = await pageLang((await searchParams).lang);
  return { title: `${KIT[lang].d.emails} · ${LOGISTICS[lang].meta.title}`, description: KIT[lang].d.emailsLine };
}

/** The [blanks] stand out, so none is sent unfilled. */
const withBlanks = (text: string) =>
  text.split(/(\[[^\]\n]+\])/g).map((x, i) =>
    i % 2 ? (
      <span key={i} className={k.blank}>
        {x}
      </span>
    ) : (
      x
    ),
  );

/** Every ready email: when to send it, the subject and the body, to copy or open in an email app. */
export default async function EmailsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  const word = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <PageHead lang={lang} title={K.d.emails} lede={K.d.emailsLine} guide={t.guide} kicker={`${t.nav.label} · ${K.nav.downloads}`} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <ul className={k.jump} style={{ marginTop: 0 }} lang="en" dir="ltr">
            {MAILS.map((x) => (
              <li key={x.slug}>
                <a className={s.chip} href={`#${x.slug}`}>
                  {x.name}
                </a>
              </li>
            ))}
          </ul>
          <p className={s.note}>{K.d.inEnglish}</p>
          <div style={{ marginTop: 18 }}>
            {MAILS.map((x) => (
              <article key={x.slug} id={x.slug} className={k.doc} lang="en" dir="ltr">
                <h2 className={k.docTitle}>{x.name}</h2>
                <p className={k.docLine}>{x.when}</p>
                <p className={k.mailSubject}>
                  <b>Subject:</b> {withBlanks(x.subject)}
                </p>
                <div className={k.mail}>{withBlanks(x.body)}</div>
                <div className={k.docActions}>
                  <CopyText text={`Subject: ${x.subject}\n\n${x.body}`} label={K.d.copy} done={K.d.copied} {...word} />
                  <a className={k.btnGhost} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }} href={`mailto:?subject=${encodeURIComponent(x.subject)}&body=${encodeURIComponent(x.body)}`} {...word}>
                    {K.d.openMail}
                  </a>
                </div>
                <ul className={k.checks} aria-label={K.c.inGuide}>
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
              <a className={s.chip} href={`${HUB}/downloads`}>
                {K.d.all}
              </a>
            </li>
          </ul>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
