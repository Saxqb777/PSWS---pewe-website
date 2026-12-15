import { Go } from "@/components/site/go";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { pageLang } from "@/lib/lang-server";
import { HTML_LANG, RTL } from "@/lib/lang";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { SOPS } from "@/lib/logistics/res/sops";
import { fileHref, sopName } from "@/lib/logistics/res/files";
import { BY_N, HUB, topicHref } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { PrintButton } from "@/components/site/kit-buttons";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lang?: string }> };

const bySlug = (slug: string) => SOPS.find((x) => x.slug === slug);

export function generateStaticParams() {
  return SOPS.map((x) => ({ slug: x.slug }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const sop = bySlug((await params).slug);
  if (!sop) return {};
  const t = LOGISTICS[await pageLang((await searchParams).lang)];
  return { title: `SOP: ${sop.name} · ${t.meta.title}`, description: `${sop.line} ${sop.purpose}`.slice(0, 300) };
}

/** One SOP on the page, in the same order as its Word file: purpose, scope, who does what, steps, controls, escalation, measures, records. */
export default async function SopPage({ params, searchParams }: Props) {
  const sop = bySlug((await params).slug);
  if (!sop) notFound();
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  const word = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const topics = sop.topics.filter((n) => BY_N.has(n));
  const list = (title: string, items: string[]) => (
    <>
      <h2 className={k.docH}>{title}</h2>
      <ul className={k.list}>
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </>
  );
  return (
    <>
      <PageHead lang={lang} title={`SOP: ${sop.name}`} lede={<span lang="en" dir="ltr">{sop.line}</span>} guide={t.guide} kicker={`${K.nav.downloads} · ${K.d.sops}`} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <div className={k.docActions} style={{ marginTop: 0, marginBottom: 14 }}>
            <a className={k.dlGo} style={{ marginTop: 0 }} href={fileHref(sopName(sop.slug))} download={sopName(sop.slug)}>
              <span {...say}>{K.d.download}</span> Word <span aria-hidden="true">↓</span>
            </a>
            <PrintButton label={K.d.print} {...word} />
          </div>
          <article className={k.doc} lang="en" dir="ltr">
            <h2 className={k.docH} style={{ marginTop: 0 }}>
              Purpose
            </h2>
            <p className={k.prose}>{sop.purpose}</p>
            <h2 className={k.docH}>Scope</h2>
            <p className={k.prose}>{sop.scope}</p>

            <h2 className={k.docH}>Who does what</h2>
            <div className={k.tableWrap}>
              <table className={k.table}>
                <thead>
                  <tr>
                    <th scope="col">Task</th>
                    <th scope="col">Responsible</th>
                    <th scope="col">Accountable</th>
                    <th scope="col">Consulted</th>
                    <th scope="col">Informed</th>
                  </tr>
                </thead>
                <tbody>
                  {sop.raci.map((x) => (
                    <tr key={x.task}>
                      <th scope="row" style={{ background: "transparent", color: "inherit", fontWeight: 600 }}>
                        {x.task}
                      </th>
                      <td>{x.r}</td>
                      <td>{x.a}</td>
                      <td>{x.c}</td>
                      <td>{x.i}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2 className={k.docH}>Steps</h2>
            <ol className={k.steps}>
              {sop.steps.map((x) => (
                <li key={x.step}>
                  <b>{x.step}</b>
                  {x.detail ? <span>{x.detail}</span> : <span />}
                </li>
              ))}
            </ol>

            {list("Controls", sop.controls)}
            {list("When to escalate", sop.escalation)}
            {list("Measures (KPIs)", sop.kpis)}
            {list("Records to keep", sop.records)}
          </article>
        </div>
      </section>

      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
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
          <h2 className={s.h2} style={{ marginTop: topics.length ? 30 : 0 }}>
            {K.d.sops}
          </h2>
          <ul className={s.chips} lang="en" dir="ltr">
            {SOPS.filter((x) => x.slug !== sop.slug).map((x) => (
              <li key={x.slug}>
                <a className={s.chip} href={`${HUB}/downloads/sop/${x.slug}`}>
                  {x.name}
                </a>
              </li>
            ))}
            <li>
              <a className={s.chip} href={`${HUB}/downloads`} {...say}>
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
