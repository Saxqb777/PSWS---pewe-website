import type { Metadata } from "next";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { DOCS } from "@/lib/i18n/docs";
import { PageHead } from "@/components/site/page-head";
import { DocHelper } from "@/components/site/docs/doc-helper";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import y from "@/components/site/yojana.module.css";
import s from "@/components/site/docs/docs.module.css";

export const metadata: Metadata = {
  title: "Document helper",
  description:
    "Free tools that work on your phone: photos of papers into a PDF, join PDFs, arrange pages, make a file smaller for a form, cut a photo and signature to size, PDF to photos, lock or unlock a PDF, and send it on WhatsApp. Your files stay on your phone; nothing is uploaded.",
};

/** The Document helper: eight tools for the papers a form asks for, all done on the visitor's own phone. */
export default async function DocsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = DOCS[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };

  return (
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} icon="papers" />
      <section className={`${pewe.section} ${p.head} ${dl.head}`}>
        <div {...say}>
          <p className={y.lead}>{t.lead}</p>
          <p className={s.stays}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="6.5" y="2.5" width="11" height="19" rx="2" />
              <path d="M10.5 18.5h3M9.5 11.5l2 2 3.5-4" />
            </svg>
            <span>{t.stays}</span>
          </p>
          <p className={y.checked}>{t.free}</p>
        </div>
      </section>
      <section id="tools" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{t.toolsTitle}</h2>
          <DocHelper lang={lang} />
        </div>
      </section>
    </>
  );
}
