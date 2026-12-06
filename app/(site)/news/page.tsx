import type { Metadata } from "next";
import { latestPosts } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { PostCard } from "@/components/site/board-post";
import { UsefulLinks } from "@/components/site/useful-links";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";

export const metadata: Metadata = {
  title: "News",
  description: "Pewe's own news from the Pewe board, and the papers the village reads: Inquilab, Konkan Today, Kokan Times, Sakal, Loksatta, Maharashtra Times, Navbharat Times.",
};
export const dynamic = "force-dynamic";

/** The papers the village reads, each with its website and, where it has one that opens, its ePaper. */
const PAPERS: { name: string; lang: string; site: string; epaper?: string }[] = [
  { name: "Inquilab", lang: "Urdu · Mumbai", site: "https://www.inquilab.com/", epaper: "https://epaper.inquilab.com/" },
  { name: "Konkan Today", lang: "Marathi · Ratnagiri and the Konkan", site: "https://konkantoday.com/" },
  { name: "Kokan Times", lang: "Marathi · the Konkan", site: "https://kokantimes.in/" },
  { name: "eSakal Konkan", lang: "Marathi · Sakal's Konkan pages", site: "https://www.esakal.com/kokan", epaper: "https://epaper.esakal.com/" },
  { name: "Loksatta", lang: "Marathi · Maharashtra", site: "https://www.loksatta.com/", epaper: "https://epaper.loksatta.com/" },
  { name: "Maharashtra Times", lang: "Marathi · Maharashtra", site: "https://maharashtratimes.com/" },
  { name: "Navbharat Times", lang: "Hindi · India", site: "https://navbharattimes.indiatimes.com/", epaper: "https://epaper.navbharattimes.com/" },
];

/** News: Pewe's own, from the board, then the papers. */
export default async function NewsPage() {
  const ours = await latestPosts(["news", "function", "death", "marriage"], 8);
  const office = officeContacts();
  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div>
            <p className={pewe.eyebrow}>News · Khabar</p>
            <h1 className={p.title}>
              Pewe&rsquo;s news, <em>and the papers.</em>
            </h1>
            <p className={pewe.text}>
              What is happening in Pewe comes first, from the Pewe board. Below it, the papers the village reads, in Urdu,
              Marathi and Hindi. They open on their own websites.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="/board/send">
                Send Pewe news
              </a>
              <a className={pewe.secondary} href="/board">
                The Pewe board
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>Read the papers</p>
            <dl className={pewe.facts} style={{ marginTop: 12 }}>
              {PAPERS.slice(0, 5).map((x) => (
                <div key={x.name}>
                  <dt>{x.lang.split(" · ")[0]}</dt>
                  <dd>
                    <a href={x.site} target="_blank" rel="noopener noreferrer">
                      {x.name} ↗
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="pewe" className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>Pewe news · Gaon ki khabar</p>
          <h2 className={pewe.sectionTitle}>From the Pewe board.</h2>
          {ours.length ? (
            <ul className={b.cards}>
              {ours.map((post) => (
                <PostCard key={post.id} p={post} office={office} />
              ))}
            </ul>
          ) : (
            <p className={b.empty}>
              No Pewe news yet. <a href="/board/send">Send the first</a>: one of the committee reads it and puts it up.
            </p>
          )}
        </div>
      </section>

      <section id="papers" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>The papers · Akhbaar</p>
          <h2 className={pewe.sectionTitle}>Urdu, Marathi and Hindi.</h2>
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

      <section id="links" className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>Useful links · Kaam ki links</p>
          <h2 className={pewe.sectionTitle}>Light bill, Kalnirnay, bank holidays.</h2>
          <UsefulLinks />
          <a className={p.more} href="/calendar">
            Calendar and holidays →
          </a>
        </div>
      </section>
    </>
  );
}
