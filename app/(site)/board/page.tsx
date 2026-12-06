import type { Metadata } from "next";
import { livePosts, marriageDates, yearCounts, type Post } from "@/lib/erp/board";
import { officeContacts } from "@/lib/erp/contacts";
import { DIRECTORY, POST_KINDS, SECTIONS, boardDate, type Section } from "@/lib/board";
import { ContactLines } from "@/components/site/contact-links";
import { PostCard, postContact } from "@/components/site/board-post";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";

export const metadata: Metadata = {
  title: "Pewe board",
  description: "What is happening in Pewe: marriages, deaths, functions, jobs, graduates, things for sale and the numbers the village needs.",
  // posts name families: shared by link, not found by search
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

const WEEK = ["M", "T", "W", "T", "F", "S", "S"];

/** Three months from this one, each a grid of days with the taken marriage dates filled. */
function MarriageCalendar({ taken }: { taken: { date: string; title: string }[] }) {
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const takenOn = new Map(taken.map((t) => [t.date, t.title]));
  const [y, m] = today.split("-").map(Number);
  const months = [0, 1, 2].map((i) => {
    const first = new Date(Date.UTC(y, m - 1 + i, 1));
    const days = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    const lead = (first.getUTCDay() + 6) % 7; // Monday first
    return { first, days, lead };
  });
  return (
    <div className={b.months}>
      {months.map(({ first, days, lead }) => (
        <div key={first.toISOString()} className={b.month}>
          <p className={b.monthName}>{first.toLocaleDateString("en-GB", { timeZone: "UTC", month: "long", year: "numeric" })}</p>
          <div className={b.days}>
            {WEEK.map((w, i) => (
              <span key={i} className={b.dayName} aria-hidden="true">
                {w}
              </span>
            ))}
            {Array.from({ length: lead }, (_, i) => (
              <span key={`x${i}`} />
            ))}
            {Array.from({ length: days }, (_, i) => {
              const iso = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), i + 1)).toISOString().slice(0, 10);
              const who = takenOn.get(iso);
              return (
                <span
                  key={iso}
                  className={`${b.day} ${who ? b.taken : ""} ${iso < today ? b.past : ""}`}
                  title={who ? `Taken: ${who}` : undefined}
                  aria-label={who ? `${boardDate(iso)}: taken, ${who}` : undefined}
                >
                  {i + 1}
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

function Empty({ what }: { what: string }) {
  return (
    <p className={b.empty}>
      Nothing here yet. <a href="/board/send">Send {what}</a>: one of the committee reads it and puts it up.
    </p>
  );
}

/** The Pewe board: everything that is up, by section, with the marriage dates and this year's count. */
export default async function BoardPage() {
  const [posts, taken, year] = await Promise.all([livePosts(), marriageDates(), yearCounts()]);
  const office = officeContacts();
  const of = (s: Section) => posts.filter((x) => POST_KINDS[x.kind].section === s);
  const parts: { id: Section; what: string; list: Post[] }[] = [
    { id: "announce", what: "an announcement", list: of("announce") },
    { id: "jobs", what: "a job or a CV", list: of("jobs") },
    { id: "graduates", what: "a graduate", list: of("graduates") },
    { id: "market", what: "something for sale, needed, lost or found", list: of("market") },
    { id: "help", what: "a scheme, a scholarship or a blood donor", list: of("help") },
  ];
  const numbers = of("directory");
  const jump: { id: Section; n?: number }[] = [
    { id: "announce", n: parts[0].list.length },
    { id: "calendar" },
    { id: "jobs", n: parts[1].list.length },
    { id: "graduates", n: parts[2].list.length },
    { id: "market", n: parts[3].list.length },
    { id: "help", n: parts[4].list.length },
    { id: "directory", n: numbers.length },
  ];

  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          {/* min-width 0: the row of section buttons scrolls inside, instead of widening the page */}
          <div style={{ minWidth: 0 }}>
            <p className={pewe.eyebrow}>Pewe board · Gaon ka notice board</p>
            <h1 className={p.title}>
              What is happening <em>in Pewe.</em>
            </h1>
            <p className={pewe.text}>
              Marriages, deaths, functions, jobs, graduates, things for sale and the numbers the village needs, in one
              place. Anyone can send a post. One of the committee reads it, then it goes up here.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="/board/send">
                Send a post
              </a>
              <a className={pewe.secondary} href="/news">
                News
              </a>
            </div>
            <nav className={b.jump} aria-label="Sections of the board">
              {jump.map((j) => (
                <a key={j.id} href={`#${j.id}`}>
                  {SECTIONS[j.id].en}
                  {j.n !== undefined && <span className={b.count}>{j.n}</span>}
                </a>
              ))}
            </nav>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>
              {SECTIONS.year.en} · {year.year}
            </p>
            <dl className={b.year}>
              <div>
                <dt>Marriages</dt>
                <dd>{year.marriages}</dd>
              </div>
              <div>
                <dt>Deaths</dt>
                <dd>{year.deaths}</dd>
              </div>
              <div>
                <dt>Graduates</dt>
                <dd>{year.graduates}</dd>
              </div>
              <div>
                <dt>Doctors from Pewe</dt>
                <dd>{year.doctors}</dd>
              </div>
            </dl>
            <p className={pewe.text} style={{ fontSize: 14, marginTop: 10 }}>
              Counted from what is sent to the board.
            </p>
          </div>
        </div>
      </section>

      {parts.slice(0, 1).map((x) => (
        <section key={x.id} id={x.id} className={`${pewe.section} ${b.part}`}>
          <div>
            <p className={pewe.eyebrow}>
              {SECTIONS[x.id].en} · {SECTIONS[x.id].hi}
            </p>
            <h2 className={pewe.sectionTitle}>Marriages, deaths, functions and news.</h2>
            {x.list.length ? (
              <ul className={b.cards}>
                {x.list.map((post) => (
                  <PostCard key={post.id} p={post} office={office} />
                ))}
              </ul>
            ) : (
              <Empty what={x.what} />
            )}
          </div>
        </section>
      ))}

      <section id="calendar" className={`${pewe.section} ${pewe.sectionAlt} ${b.part}`}>
        <div>
          <p className={pewe.eyebrow}>
            {SECTIONS.calendar.en} · {SECTIONS.calendar.hi}
          </p>
          <h2 className={pewe.sectionTitle}>One marriage a day.</h2>
          <p className={pewe.text}>
            A date in red is taken. Pick a free day before printing the cards, and send the marriage to the board: the
            date is then kept for you.
          </p>
          <MarriageCalendar taken={taken} />
          {taken.length > 0 && (
            <ul className={b.takenList}>
              {taken.map((t) => (
                <li key={t.date}>
                  <b>{boardDate(t.date)}</b> · {t.title}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {parts.slice(1).map((x, i) => (
        <section key={x.id} id={x.id} className={`${pewe.section} ${i % 2 ? pewe.sectionAlt : ""} ${b.part}`}>
          <div>
            <p className={pewe.eyebrow}>
              {SECTIONS[x.id].en} · {SECTIONS[x.id].hi}
            </p>
            <h2 className={pewe.sectionTitle}>
              {x.id === "jobs"
                ? "Work going, and people looking for it."
                : x.id === "graduates"
                  ? "Pewe's graduates."
                  : x.id === "help"
                    ? "Schemes, scholarships, and people ready to give blood."
                    : "For sale, needed, lost and found."}
            </h2>
            {x.id === "jobs" && (
              <p className={pewe.text}>
                Looking for work? Send a post with your CV: only the committee sees the CV. New to CVs? Keep it to one
                page: your name and number, what you studied, where you have worked, what you can do. A photo of a neat
                handwritten page is fine.
              </p>
            )}
            {x.list.length ? (
              <ul className={b.cards}>
                {x.list.map((post) => (
                  <PostCard key={post.id} p={post} office={office} />
                ))}
              </ul>
            ) : (
              <Empty what={x.what} />
            )}
          </div>
        </section>
      ))}

      <section id="directory" className={`${pewe.section} ${pewe.sectionAlt} ${b.part}`}>
        <div>
          <p className={pewe.eyebrow}>
            {SECTIONS.directory.en} · {SECTIONS.directory.hi}
          </p>
          <h2 className={pewe.sectionTitle}>Doctors, hospital, panchayat and shops.</h2>
          {numbers.length ? (
            <ul className={b.dir}>
              {(Object.keys(DIRECTORY) as (keyof typeof DIRECTORY)[])
                .filter((k) => numbers.some((n) => n.field === k))
                .map((k) => (
                  <li key={k}>
                    <p className={b.dirGroup}>{DIRECTORY[k]}</p>
                    {numbers
                      .filter((n) => n.field === k)
                      .map((n) => (
                        <div key={n.id} className={b.dirRow}>
                          <span className={b.dirName}>
                            {n.title}
                            {(n.place || n.body) && <span className={b.dirPlace}>{[n.place, n.body].filter(Boolean).join(" · ")}</span>}
                          </span>
                          <span className={b.dirNumber}>
                            {n.contact ? <ContactLines contacts={[postContact(n.contact)]} /> : "Ask the office"}
                          </span>
                        </div>
                      ))}
                  </li>
                ))}
            </ul>
          ) : (
            <Empty what="a number" />
          )}
        </div>
      </section>
    </>
  );
}
