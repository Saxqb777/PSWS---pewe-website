import { Go } from "@/components/site/go";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CALENDAR, CRICKET, NEWS } from "@/lib/i18n/pages";
import { PageHead } from "@/components/site/page-head";
import type { Metadata } from "next";
import { after } from "next/server";
import { ensureGuhagarNews, guhagarNews } from "@/lib/erp/guhagar-news";
import { GN_WORDS, GuhagarNewsList } from "@/components/site/guhagar-news";
import { latestPosts } from "@/lib/erp/board";
import { peweMember } from "@/lib/erp/readers";
import { PeweOnlyLine } from "@/components/site/pewe-only";
import { CHECK } from "@/lib/i18n/check";
import { CheckNote } from "@/components/site/check-note";
import { officeContacts } from "@/lib/erp/contacts";
import { PostCard } from "@/components/site/board-post";
import { UsefulLinks } from "@/components/site/useful-links";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";

export const metadata: Metadata = {
  title: "News",
  description: "Pewe news from the notice board, and the newspapers: Inquilab, Kokan Katta News, Konkan Today, Kokan Times, Sakal, Loksatta, Maharashtra Times, Navakal, Navbharat, Navbharat Times, Times of India.",
};

/** The papers the village reads, each with its website and, where it has one that opens, its ePaper. */
const PAPERS: { name: string; lang: string; site: string; epaper?: string }[] = [
  { name: "Inquilab", lang: "Urdu · Mumbai", site: "https://www.inquilab.com/", epaper: "https://epaper.inquilab.com/" },
  { name: "Kokan Katta News", lang: "Marathi · Konkan news: Ratnagiri, Chiplun, Guhagar", site: "https://kokankattanews.com/category/kokan/%e0%a4%95%e0%a5%8b%e0%a4%95%e0%a4%a3/" },
  { name: "Konkan Today", lang: "Marathi · Ratnagiri and the Konkan", site: "https://konkantoday.com/" },
  { name: "Kokan Times", lang: "Marathi · the Konkan", site: "https://kokantimes.in/" },
  { name: "eSakal Konkan", lang: "Marathi · Sakal's Konkan pages", site: "https://www.esakal.com/kokan", epaper: "https://epaper.esakal.com/" },
  { name: "Loksatta", lang: "Marathi · Maharashtra", site: "https://www.loksatta.com/", epaper: "https://epaper.loksatta.com/" },
  { name: "Maharashtra Times", lang: "Marathi · Maharashtra", site: "https://maharashtratimes.com/" },
  { name: "Navakal", lang: "Marathi · Mumbai", site: "https://navakal.in/", epaper: "https://epaper.navakal.in/" },
  { name: "Navbharat", lang: "Hindi · Mumbai", site: "https://navbharatlive.com/", epaper: "https://epaper.navbharatlive.com/" },
  { name: "Navbharat Times", lang: "Hindi · India", site: "https://navbharattimes.indiatimes.com/", epaper: "https://epaper.navbharattimes.com/" },
  { name: "Times of India", lang: "English · Mumbai", site: "https://timesofindia.indiatimes.com/", epaper: "https://epaper.indiatimes.com/timesepaper/publication-the-times-of-india,city-mumbai.cms" },
];

/** News: Pewe's own, from the board, then the papers. */
export default async function NewsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const tx = NEWS[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  // Pewe's own news is for its members: anyone else sees how many are up, and the sign-in
  const [all, member] = await Promise.all([latestPosts(["news", "function", "death", "marriage"], 8), peweMember()]);
  const ours = member ? all : [];
  const hidden = all.length - ours.length;
  const office = officeContacts();
  const gn = await guhagarNews();
  // the day's Guhagar stories, gathered again after the page has gone out when they are a day old
  after(() => ensureGuhagarNews());
  return (
    <>
      <PageHead lang={lang} title={tx.title} em={tx.titleEm} guide={tx.guide} />
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div {...say}>
            <p className={pewe.text}>{tx.lead}</p>
            <CheckNote lang={lang} text={CHECK[lang].news} />
            <div className={p.headActions}>
              <Go className={pewe.primary} href="/board/send?kind=news">
                {tx.h2.send}
              </Go>
              <Go className={pewe.secondary} href="/board">
                {tx.h2.board}
              </Go>
            </div>
          </div>
          {/* two ways down the page, not a second list of the papers below (Fable review) */}
          <nav className={`${pewe.plate} ${p.plateBody} ${b.newsJump}`} aria-label={tx.eyebrow} {...say}>
            <a href="#pewe">
              {tx.h2.pewe} <span aria-hidden="true">↓</span>
            </a>
            <a href="#papers">
              {tx.h2.papers} <span aria-hidden="true">↓</span>
            </a>
          </nav>
        </div>
      </section>

      <section id="guhagar" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div {...say}>
          <h2 className={pewe.sectionTitle}>{GN_WORDS[lang].title}</h2>
          <p className={pewe.text}>{GN_WORDS[lang].line}</p>
          <GuhagarNewsList news={gn} lang={lang} />
        </div>
      </section>

      <section id="pewe" className={pewe.section}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {tx.h2.pewe}
          </h2>
          {ours.length ? (
            <ul className={b.cards}>
              {ours.map((post) => (
                <PostCard key={post.id} p={post} office={office} />
              ))}
            </ul>
          ) : hidden > 0 ? (
            <PeweOnlyLine lang={lang} n={hidden} />
          ) : (
            <p className={b.empty}>
              No Pewe news yet. <Go href="/board/send">Send news</Go> to the notice board; a committee member checks it before
              it is shown.
            </p>
          )}
        </div>
      </section>

      <section id="papers" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {tx.h2.papers}
          </h2>
          <ul className={b.papers}>
            {PAPERS.map((x) => (
              <li key={x.name} className={b.paper}>
                <p className={b.paperName}>{x.name}</p>
                <p className={b.paperLang}>{x.lang}</p>
                <p className={b.paperLinks}>
                  <a href={x.site} target="_blank" rel="noopener noreferrer">
                    Website ↗
                  </a>
                  {x.epaper && (
                    <a href={x.epaper} target="_blank" rel="noopener noreferrer">
                      ePaper ↗
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

    </>
  );
}
