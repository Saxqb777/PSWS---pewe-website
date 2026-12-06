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
  description: "Pewe news from the notice board, and the newspapers: Inquilab, Konkan Today, Kokan Times, Sakal, Loksatta, Maharashtra Times, Navakal, Navbharat, Navbharat Times, Times of India.",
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
  { name: "Navakal", lang: "Marathi · Mumbai", site: "https://navakal.in/", epaper: "https://epaper.navakal.in/" },
  { name: "Navbharat", lang: "Hindi · Mumbai", site: "https://navbharatlive.com/", epaper: "https://epaper.navbharatlive.com/" },
  { name: "Navbharat Times", lang: "Hindi · India", site: "https://navbharattimes.indiatimes.com/", epaper: "https://epaper.navbharattimes.com/" },
  { name: "Times of India", lang: "English · Mumbai", site: "https://timesofindia.indiatimes.com/", epaper: "https://epaper.indiatimes.com/timesepaper/publication-the-times-of-india,city-mumbai.cms" },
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
              Pewe news <em>and newspapers</em>
            </h1>
            <p className={pewe.text}>
              Pewe news from the notice board, then the newspapers people in Pewe read. Each paper opens on its own
              website.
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
            <p className={p.plateTitle}>Newspapers</p>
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
          <h2 className={pewe.sectionTitle}>Pewe news</h2>
          {ours.length ? (
            <ul className={b.cards}>
              {ours.map((post) => (
                <PostCard key={post.id} p={post} office={office} />
              ))}
            </ul>
          ) : (
            <p className={b.empty}>
              No Pewe news yet. <a href="/board/send">Send news</a> to the notice board; a committee member checks it before
              it is shown.
            </p>
          )}
        </div>
      </section>

      <section id="papers" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>The papers · Akhbaar</p>
          <h2 className={pewe.sectionTitle}>Newspapers</h2>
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
          <h2 className={pewe.sectionTitle}>Useful links</h2>
          <UsefulLinks />
          <div className={p.headActions}>
            <a className={pewe.secondary} href="/calendar">
              Calendar and holidays
            </a>
            <a className={pewe.secondary} href="/rates">
              Rates: money, gold, fuel
            </a>
            <a className={pewe.secondary} href="/cricket">
              Cricket
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
