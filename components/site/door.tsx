import { siteHighlights } from "@/lib/erp/notices";
import { BottomSpace, SiteBar } from "@/components/site/bar";
import { pageLang } from "@/lib/lang-server";
import type { Lang } from "@/lib/lang";
import { SiteFooter } from "@/components/site/footer";
import pewe from "@/components/pewe/pewe.module.css";
import pg from "@/components/site/pages.module.css";
import daily from "@/components/site/daily.module.css";
import { HeadFrame, PageHead, type Guide } from "@/components/site/page-head";
import { Related } from "@/components/site/related";
import { CloseLine } from "@/components/site/close-line";
import d from "./door.module.css";

/**
 * The door to the office and the members' portal, in the website's own
 * look: the same bar, head and footer as the pages, with the form on a
 * plate at the right. On a phone the plate drops under the words.
 */
export async function Door({
  eyebrow,
  title,
  children,
  plate,
  lang,
  dir,
  navLang,
  tools,
  site,
}: {
  /** the page's language and writing direction, when not the site's English */
  lang?: string;
  dir?: "ltr" | "rtl";
  eyebrow: string;
  title: React.ReactNode;
  /** what the page says, beside the plate */
  children?: React.ReactNode;
  /** the form, on the plate */
  plate: React.ReactNode;
  /** the bars' language: the page's own, else the reader's last choice */
  navLang?: Lang;
  /** the language switch, A+ and the ? guide, as on every other page */
  tools?: React.ReactNode;
  /** a public page (Ask for help): the navy page head with its title, and the pages' own foot, instead of the office's door */
  site?: { lang: Lang; title: string; em?: string; guide: Guide; look?: "ask" | "give" };
}) {
  const bars = navLang ?? (await pageLang());
  if (site)
    return (
      <div className={`${pewe.site} ${pewe.pages} ${daily.pages} ${pg.pages} ${d.door} pewe-frame`}>
        <SiteBar lang={bars} notices={await siteHighlights()} />
        <HeadFrame>
          <main>
            <PageHead lang={site.lang} title={site.title} em={site.em} guide={site.guide} look={site.look} />
            <section className={`${pewe.section} ${pg.head} ${d.head}`}>
              <div className={`${pg.headGrid} ${d.grid}`} lang={lang} dir={dir}>
                <div className={`${pewe.plate} ${d.plate}`}>{plate}</div>
                <div className={d.lead}>{children}</div>
              </div>
            </section>
          </main>
        </HeadFrame>
        <Related lang={site.lang} />
        <CloseLine lang={site.lang} />
        <SiteFooter lang={bars} />
        <BottomSpace />
      </div>
    );
  return (
    <div className={`${pewe.site} ${d.door}`}>
      <SiteBar lang={bars} notices={await siteHighlights()} />
      <main>
        <section className={`${pewe.section} ${pg.head} ${d.head}`}>
          {tools}
          <div className={`${pg.headGrid} ${d.grid}`} lang={lang} dir={dir}>
            <div className={d.titleBlock}>
              <p className={pewe.eyebrow}>{eyebrow}</p>
              <h1 className={pg.title}>{title}</h1>
            </div>
            <div className={`${pewe.plate} ${d.plate}`}>{plate}</div>
            <div className={d.lead}>{children}</div>
          </div>
        </section>
      </main>
      <SiteFooter lang={bars} />
      <BottomSpace />
    </div>
  );
}
