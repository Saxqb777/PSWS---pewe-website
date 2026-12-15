import type { Metadata } from "next";
import { pageLang } from "@/lib/lang-server";
import { LOGISTICS } from "@/lib/i18n/logistics";
import { KIT } from "@/lib/i18n/logistics-kit";
import { SHEETS } from "@/lib/logistics/res/sheets";
import { SOPS } from "@/lib/logistics/res/sops";
import { MAILS } from "@/lib/logistics/res/mails";
import { fileHref, sheetName, sopName } from "@/lib/logistics/res/files";
import { HUB } from "@/lib/logistics/hub";
import { PageHead } from "@/components/site/page-head";
import { Disclaimer, sayOf } from "@/components/site/logistics";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import s from "@/components/site/logistics.module.css";
import k from "@/components/site/logistics-kit.module.css";

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = await pageLang((await searchParams).lang);
  return { title: `${KIT[lang].nav.downloads} · ${LOGISTICS[lang].meta.title}`, description: KIT[lang].d.line };
}

/** The practical library: Excel trackers to download, SOPs to read, print or download, and ready emails. */
export default async function DownloadsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = LOGISTICS[lang];
  const K = KIT[lang];
  const say = sayOf(lang);
  const parts = [
    { id: "excel", name: K.d.excel, n: SHEETS.length },
    { id: "sops", name: K.d.sops, n: SOPS.length },
    { id: "emails", name: K.d.emails, n: MAILS.length },
  ];
  return (
    <>
      <PageHead lang={lang} title={K.nav.downloads} lede={K.d.line} guide={t.guide} kicker={t.nav.label} />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <ul className={s.tiles} style={{ marginTop: 0 }}>
            {parts.map((x) => (
              <li key={x.id}>
                <a className={s.tile} href={`#${x.id}`}>
                  <span className={s.count} aria-hidden="true">
                    {x.n}
                  </span>
                  <span className={s.tileName}>{x.name}</span>
                  <span className={s.tileLine}>{x.id === "excel" ? K.d.excelLine : x.id === "sops" ? K.d.sopsLine : K.d.emailsLine}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className={s.note}>{K.d.inEnglish}</p>
        </div>
      </section>

      <section id="excel" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={s.h2}>{K.d.excel}</h2>
          <p className={s.sub}>{K.d.excelLine}</p>
          <ul className={k.items} lang="en" dir="ltr">
            {SHEETS.map((x) => (
              <li key={x.slug}>
                <div className={`${k.dl} ${k.english}`}>
                  <span className={k.itemName}>{x.name}</span>
                  <span className={k.itemMeta} style={{ marginTop: 0 }}>
                    <span className={k.fileTag}>XLSX</span>
                    <span {...say}>{K.d.cols(x.cols.length)}</span>
                  </span>
                  <span className={k.itemLine}>{x.line}</span>
                  <a className={k.dlGo} href={fileHref(sheetName(x.slug))} download={sheetName(x.slug)}>
                    <span {...say}>{K.d.download}</span>
                    <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="sops" className={pewe.section}>
        <div {...say}>
          <h2 className={s.h2}>{K.d.sops}</h2>
          <p className={s.sub}>{K.d.sopsLine}</p>
          <ul className={k.items} lang="en" dir="ltr">
            {SOPS.map((x) => (
              <li key={x.slug}>
                <div className={`${k.dl} ${k.english}`}>
                  <a className={k.itemName} href={`${HUB}/downloads/sop/${x.slug}`}>
                    {x.name}
                  </a>
                  <span className={k.itemMeta} style={{ marginTop: 0 }}>
                    <span className={k.fileTag}>SOP</span>
                    <span {...say}>{K.d.steps(x.steps.length)}</span>
                  </span>
                  <span className={k.itemLine}>{x.line}</span>
                  <a className={k.dlGo} href={fileHref(sopName(x.slug))} download={sopName(x.slug)}>
                    <span {...say}>{K.d.download}</span>
                    <span className={k.fileTag} style={{ background: "transparent", color: "inherit", padding: 0 }}>
                      DOCX
                    </span>
                    <span aria-hidden="true">↓</span>
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="emails" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={s.h2}>{K.d.emails}</h2>
          <p className={s.sub}>{K.d.emailsLine}</p>
          <ul className={k.items} lang="en" dir="ltr">
            {MAILS.map((x) => (
              <li key={x.slug}>
                <a className={`${k.item} ${k.english}`} href={`${HUB}/downloads/emails#${x.slug}`}>
                  <span className={k.itemName}>{x.name}</span>
                  <span className={k.itemLine}>{x.when}</span>
                </a>
              </li>
            ))}
          </ul>
          <Disclaimer lang={lang} />
        </div>
      </section>
    </>
  );
}
