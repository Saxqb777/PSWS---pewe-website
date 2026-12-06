import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CALENDAR, CRICKET, NEWS } from "@/lib/i18n/pages";
import { PageTools } from "@/components/site/page-tools";
import type { Metadata } from "next";
import { cricket } from "@/lib/erp/cricket";
import { latestPosts } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { holidayDate } from "@/lib/holidays";
import { PostCard } from "@/components/site/board-post";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";
import r from "@/components/site/rates.module.css";

export const metadata: Metadata = {
  title: "Cricket",
  description: "International cricket being played today, India's next match, and tournaments in Pewe. Live scores on ESPNcricinfo.",
};
export const dynamic = "force-dynamic";

const ESPN = "https://www.espncricinfo.com/live-cricket-score";

/** Cricket: today's international matches, India's next match, and Pewe's own tournaments from the notice board. */
export default async function CricketPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const tx = CRICKET[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const [day, tournaments] = await Promise.all([cricket(), latestPosts(["tournament"], 12)]);
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const fresh = day && day.date === today;
  const next = day?.next_india && day.next_india.date >= today ? day.next_india : null;
  const office = officeContacts();
  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <PageTools lang={lang} guide={tx.guide} />
        <div className={p.headGrid}>
          <div style={{ minWidth: 0 }} {...say}>
            <p className={pewe.eyebrow}>{tx.eyebrow}</p>
            <h1 className={p.title}>
              {tx.title} <em>{tx.titleEm}</em>
            </h1>
            <p className={pewe.text}>{tx.lead}</p>
            <div className={p.headActions}>
              <a className={pewe.primary} href={ESPN} target="_blank" rel="noopener noreferrer">
                {tx.h2.live}
              </a>
              <a className={pewe.secondary} href="/board/send?kind=tournament">
                {tx.h2.add}
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>{tx.h2.next}</p>
            {next ? (
              <ul className={r.big}>
                <li>
                  <span>
                    <b style={{ display: "block" }}>{next.teams}</b>
                    {next.kind} · {next.series}
                  </span>
                </li>
                <li>
                  {holidayDate(next.date)}
                  {next.time_ist ? `, ${next.time_ist}` : ""}
                  {next.venue ? ` · ${next.venue}` : ""}
                </li>
              </ul>
            ) : (
              <p className={r.note}>Not fixed yet.</p>
            )}
          </div>
        </div>
      </section>

      <section id="today" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Today · {holidayDate(today)}</p>
          <h2 className={pewe.sectionTitle} {...say}>
            {tx.h2.today}
          </h2>
          {fresh && day.today.length ? (
            <ul className={r.rows} style={{ maxWidth: 760, marginTop: 22 }}>
              {day.today.map((m, i) => (
                <li key={i} className={r.row}>
                  <span>
                    <b>{m.teams}</b>
                    <span className={r.sub}>
                      {m.kind}
                      {m.series ? ` · ${m.series}` : ""}
                      {m.venue ? ` · ${m.venue}` : ""}
                    </span>
                  </span>
                  <span className={r.price} style={{ fontSize: 17 }}>
                    {m.time_ist || ""}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={r.note}>{fresh ? "No international match is being played today." : "Today's matches are checked each morning. Please look again a little later."}</p>
          )}
          <p className={r.note}>
            Checked each morning by the AI from cricket websites
            {day?.sources.length ? (
              <>
                {" "}
                (
                {day.sources.slice(0, 3).map((s, i) => (
                  <span key={s.url}>
                    {i > 0 && ", "}
                    <a href={s.url} target="_blank" rel="noopener noreferrer">
                      {(() => {
                        try {
                          return new URL(s.url).hostname.replace(/^www\./, "");
                        } catch {
                          return "source";
                        }
                      })()}
                    </a>
                  </span>
                ))}
                )
              </>
            ) : null}
            . Times are Indian time. For live scores, open{" "}
            <a href={ESPN} target="_blank" rel="noopener noreferrer">
              ESPNcricinfo ↗
            </a>
            .
          </p>
        </div>
      </section>

      <section id="pewe" className={pewe.section}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {tx.h2.pewe}
          </h2>
          {tournaments.length ? (
            <ul className={b.cards}>
              {tournaments.map((post) => (
                <PostCard key={post.id} p={post} office={office} />
              ))}
            </ul>
          ) : (
            <p className={b.empty}>
              No tournament has been added. <a href="/board/send">Add one</a> on the notice board; a committee member puts it
              up.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
