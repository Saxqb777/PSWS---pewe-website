import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, dateIn } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { CALENDAR, CRICKET, NEWS } from "@/lib/i18n/pages";
import { PageHead } from "@/components/site/page-head";
import type { Metadata } from "next";
import { cricket } from "@/lib/erp/cricket";
import { liveCricket } from "@/lib/erp/live-cricket";
import { AutoRefresh } from "@/components/site/auto-refresh";
import type { Lang } from "@/lib/lang";
import { latestPosts } from "@/lib/erp/board";
import { peweMember } from "@/lib/erp/readers";
import { PeweOnlyLine } from "@/components/site/pewe-only";
import { officeContacts } from "@/lib/erp/contacts";
import { holidayDate } from "@/lib/holidays";
import { PostCard } from "@/components/site/board-post";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import b from "@/components/site/board.module.css";
import r from "@/components/site/rates.module.css";
import k from "@/components/site/cricket.module.css";
import { after } from "next/server";
import { GUESS_COOKIE, cricketPrize, matchId, pickCounts, pickMatches, pickTable, readGuesses, recentResults, settlePicks } from "@/lib/erp/cricket-pick";
import { cookies } from "next/headers";
import { officeWhatsApp } from "@/lib/erp/bank";
import { GREETING, waLink } from "@/components/site/contact-links";
import { PICK } from "@/lib/i18n/cricket-pick";
import { CricketPickForm } from "@/components/site/cricket-pick-form";
import { footballNews } from "@/lib/football";
import { FOOTBALL } from "@/lib/i18n/football";
import { inTime } from "@/lib/in-time";

/** The ICC's own YouTube channel: its newest videos, highlights first among them. */
const ICC_UPLOADS = "https://www.youtube-nocookie.com/embed/videoseries?list=UUt2JXOLNxqry7B_4rRZME3Q&rel=0&playsinline=1";
const HOTSTAR = "https://www.hotstar.com/in/sports/cricket";

export const metadata: Metadata = {
  title: "Cricket & Football",
  description: "International cricket being played today, India's next match, tournaments in Pewe, and the big football news. Live cricket scores on ESPNcricinfo.",
};

const ESPN = "https://www.espncricinfo.com/live-cricket-score";

const LIVE: Record<Lang, { title: string; lead: string; none: string; every: (n: number) => string; detail: string }> = {
  en: { title: "Live scores", lead: "India's next match with the live score, today's international matches, and tournaments in Pewe.", none: "No international match is live right now.", every: (n) => (n === 1 ? "Updated every minute." : `Updated every ${n} minutes.`), detail: "Ball by ball on ESPNcricinfo ↗" },
  hn: { title: "Live score", lead: "India ka agla match live score ke saath, aaj ke international match, aur Pewe ke tournament.", none: "Abhi koi international match live nahin hai.", every: (n) => `Har ${n} minute mein naya.`, detail: "Ball by ball ESPNcricinfo par ↗" },
  hi: { title: "लाइव स्कोर", lead: "भारत का अगला मैच लाइव स्कोर के साथ, आज के अंतरराष्ट्रीय मैच, और पेवे के टूर्नामेंट।", none: "अभी कोई अंतरराष्ट्रीय मैच लाइव नहीं है।", every: (n) => `हर ${n} मिनट में नया।`, detail: "गेंद दर गेंद ESPNcricinfo पर ↗" },
  mr: { title: "थेट धावफलक", lead: "भारताचा पुढचा सामना थेट धावफलकासह, आजचे आंतरराष्ट्रीय सामने, आणि पेवेतील स्पर्धा.", none: "आत्ता कोणताही आंतरराष्ट्रीय सामना थेट सुरू नाही.", every: (n) => `दर ${n} मिनिटांनी नवा.`, detail: "चेंडूनुसार ESPNcricinfo वर ↗" },
  ur: { title: "لائیو اسکور", lead: "بھارت کا اگلا میچ لائیو اسکور کے ساتھ، آج کے بین الاقوامی میچ، اور پیوے کے ٹورنامنٹ۔", none: "ابھی کوئی بین الاقوامی میچ لائیو نہیں ہے۔", every: (n) => `ہر ${n} منٹ میں نیا۔`, detail: "گیند بہ گیند ESPNcricinfo پر ↗" },
  ar: { title: "النتائج المباشرة", lead: "مباراة الهند القادمة مع النتيجة المباشرة، ومباريات اليوم الدولية، وبطولات بيوي.", none: "لا توجد مباراة دولية مباشرة الآن.", every: (n) => (n === 1 ? "تحديث كل دقيقة." : n === 2 ? "تحديث كل دقيقتين." : n >= 3 && n <= 10 ? `تحديث كل ${n} دقائق.` : `تحديث كل ${n} دقيقة.`), detail: "كرة بكرة على ESPNcricinfo ↗" },
};

/** Cricket: today's international matches, India's next match, and Pewe's own tournaments from the notice board. */
export default async function CricketPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const tx = CRICKET[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const [day, upNow, live, football, member] = await Promise.all([cricket(), latestPosts(["tournament"], 12), liveCricket(), inTime(footballNews(), 9000, []), peweMember()]);
  // Pewe's tournaments are notices on the board: for its members; anyone else sees how many
  const tournaments = member ? upNow : [];
  const fw = FOOTBALL[lang];
  const nowMs = Date.now();
  // only real matches: two sides named "A v B"; a line where the morning check could not name the sides is left out
  const todayList = (day?.today ?? []).filter((m) => /^\s*[^\s].{0,60}\s+(v|vs\.?)\s+[^\s].{0,60}$/i.test(m.teams) && !/not confirmed|unknown|tbc|tba|sources/i.test(m.teams));
  const lv = LIVE[lang];
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const fresh = day && day.date === today;
  const next = day?.next_india && day.next_india.date >= today ? day.next_india : null;
  const office = officeContacts();
  // "Who will win?": today's big matches and India's next; a finished match is settled after the page is sent
  after(() => settlePicks().catch(() => {}));
  const pt = PICK[lang];
  const [guessable, results, table, prize] = await Promise.all([
    pickMatches().catch(() => []),
    recentResults().catch(() => []),
    pickTable().catch(() => []),
    cricketPrize(),
  ]);
  const counts = await pickCounts(guessable.map((m) => m.key)).catch(() => ({}) as Record<string, Record<string, number>>);
  const open = guessable.filter((m) => m.open);
  // what this phone has guessed: a thank-you in place of the form; a new match is not in it, so its form shows
  const mine = readGuesses((await cookies()).get(GUESS_COOKIE)?.value);
  const myGuess = (key: string) => mine.picks[matchId(key)];
  const guessedHere = open.filter((m) => myGuess(m.key));
  const toGuess = open.filter((m) => !myGuess(m.key));
  const when = (m: { date: string; time: string; venue: string }) =>
    [holidayDate(m.date) + (m.time ? `, ${m.time}` : ""), m.venue].filter(Boolean).join(" · ");
  return (
    <>
      <PageHead lang={lang} title={tx.title} em={tx.titleEm} guide={tx.guide} />
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div style={{ minWidth: 0 }} {...say}>
            {/* with the live feed on, the scores are here: no sending people to ESPN */}
            <p className={pewe.text}>{live ? lv.lead : tx.lead}</p>
            {live && (
              <div className={r.live}>
                <AutoRefresh seconds={120} />
                <p className={r.liveTitle}>
                  <span className={r.liveDot} aria-hidden="true" /> {lv.title}
                </p>
                {live.matches.length ? (
                  <ul className={r.liveList}>
                    {live.matches.slice(0, 6).map((x) => (
                      <li key={x.id} className={x.india ? r.liveIndia : ""}>
                        <b>{x.name.split(",")[0]}</b>
                        <span className={r.liveStatus}>{x.name.split(",").slice(1).join(",").trim()}</span>
                        {x.scores.map((sc) => (
                          <span key={sc.inning} className={r.liveScore}>
                            {sc.team}
                            {sc.n === 2 ? " (2nd)" : ""}: <b>{sc.r}/{sc.w}</b>
                            {sc.o != null && ` (${sc.o} ov)`}
                          </span>
                        ))}
                        {x.status && <span className={r.liveStatus}>{x.status}</span>}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={r.note}>{lv.none}</p>
                )}
                <p className={r.note}>{lv.every(live.refreshMinutes)}</p>
              </div>
            )}
            <div className={p.headActions}>
              <a className={live ? pewe.secondary : pewe.primary} href={ESPN} target="_blank" rel="noopener noreferrer">
                {live ? lv.detail : tx.h2.live}
              </a>
              <Go className={pewe.secondary} href="/board/send?kind=tournament">
                {tx.h2.add}
              </Go>
              <a className={pewe.secondary} href="#football">
                ⚽ {fw.jump} {RTL[lang] ? "↙" : "↓"}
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

      {(guessable.length > 0 || results.length > 0 || table.length > 0) && (
        <section id="guess" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{pt.title}</h2>
            <p className={pewe.text}>{pt.lead}</p>
            {prize ? (
              <p className={k.prize}>
                <span aria-hidden="true">🏆</span>
                <span>
                  <b>
                    {pt.prize}: {prize.prize}
                  </b>
                  <small>
                    {pt.sponsoredBy} {prize.sponsor}
                  </small>
                </span>
              </p>
            ) : (
              <p className={k.noPrize}>
                {pt.noPrize}{" "}
                <a href={waLink(officeWhatsApp() ?? office[0]?.wa ?? "", `${GREETING}\n\n${pt.sponsorText}`)} target="_blank" rel="noopener noreferrer">
                  {pt.sponsorAsk} ↗
                </a>
              </p>
            )}
            <div className={k.guess}>
              <div>
                {results.map((x) => (
                  <div key={x.key} className={k.result}>
                    <small>
                      {x.title} · {dateIn(lang, x.date, { year: false })}
                    </small>
                    <h3>🏆 {x.winner ? pt.won(x.winner) : pt.noResult}</h3>
                    {x.winner &&
                      (x.right.length ? (
                        <p>
                          {pt.right(x.right.length)} {x.right.slice(0, 40).join(", ")}
                          {x.right.length > 40 ? ` ${pt.more(x.right.length - 40)}` : ""}
                        </p>
                      ) : (
                        <p>{pt.nobody}</p>
                      ))}
                  </div>
                ))}
                {guessable.length > 0 && (
                  <ul className={k.matches}>
                    {guessable.map((m) => {
                      const c = counts[m.key] ?? {};
                      const a = c[m.teams[0]] ?? 0;
                      const z = c[m.teams[1]] ?? 0;
                      const all = a + z;
                      const pa = all ? Math.round((a / all) * 100) : 50;
                      return (
                        <li key={m.key}>
                          <b>{m.title}</b>
                          <span className={k.when}>{when(m)}</span>
                          {all > 0 && (
                            <>
                              <span className={k.bar} aria-hidden="true">
                                <span style={{ width: `${pa}%` }} />
                                <span style={{ width: `${100 - pa}%` }} />
                              </span>
                              <span className={k.split}>
                                <span>
                                  {m.teams[0]} {pa}%
                                </span>
                                <span>{pt.votes(all)}</span>
                                <span>
                                  {m.teams[1]} {100 - pa}%
                                </span>
                              </span>
                            </>
                          )}
                          {myGuess(m.key) && (
                            <span className={k.mine}>
                              {pt.yourGuess}: {myGuess(m.key)}
                            </span>
                          )}
                          {!m.open && <span className={k.closed}>{pt.closed}</span>}
                        </li>
                      );
                    })}
                  </ul>
                )}
                {table.length > 0 && (
                  <div style={{ marginTop: 24 }}>
                    <p className={k.tableTitle}>{pt.table}</p>
                    <ol className={k.table}>
                      {table.map((x, i) => (
                        <li key={i}>
                          <span>{x.name}</span>
                          <b>{pt.points(x.points)}</b>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
              {open.length > 0 && (
                <div className={k.side}>
                  {guessedHere.length > 0 && (
                    <div className={k.thanks} role="status">
                      <span className={k.thanksMark} aria-hidden="true">
                        🏏
                      </span>
                      <h3>{pt.thanks(mine.name)}</h3>
                      <ul>
                        {guessedHere.map((m) => (
                          <li key={m.key}>
                            <small>
                              {m.title} · {when(m)}
                            </small>
                            <b>
                              {pt.yourGuess}: {myGuess(m.key)}
                            </b>
                          </li>
                        ))}
                      </ul>
                      <p>{pt.thanksLine}</p>
                      {toGuess.length === 0 && <p className={k.thanksNext}>{pt.thanksNext}</p>}
                    </div>
                  )}
                  {toGuess.length > 0 && (
                    <CricketPickForm lang={lang} matches={toGuess.map((m) => ({ key: m.key, title: m.title, when: when(m), teams: m.teams }))} />
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* side by side on a wide or opened-out screen; one after the other on a phone */}
      <div className={p.sectionPair}>
        <section id="watch" className={pewe.section}>
          <div {...say}>
            <h2 className={pewe.sectionTitle}>{pt.watch}</h2>
            <p className={pewe.text}>{pt.watchLine}</p>
            <div className={k.watch}>
              <a href={HOTSTAR} target="_blank" rel="noopener noreferrer">
                {pt.hotstar}
              </a>
              <span>📺 {pt.tv}</span>
            </div>
            <h2 className={pewe.sectionTitle} style={{ marginTop: 72 }}>
              {pt.highlights}
            </h2>
            <p className={pewe.text}>{pt.highlightsLine}</p>
            <div className={k.video}>
              <iframe
                src={ICC_UPLOADS}
                title={pt.highlights}
                loading="lazy"
                allow="encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </section>

        <section id="today" className={`${pewe.section} ${pewe.sectionAlt}`}>
          <div>
            <p className={pewe.eyebrow}>Today · {holidayDate(today)}</p>
            <h2 className={pewe.sectionTitle} {...say}>
              {tx.h2.today}
            </h2>
            {fresh && todayList.length ? (
              <ul className={r.rows} style={{ maxWidth: 760, marginTop: 22 }}>
                {todayList.map((m, i) => (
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
              Checked each morning. Times are Indian time. {live ? "Ball by ball on" : "For live scores, open"}{" "}
              <a href={ESPN} target="_blank" rel="noopener noreferrer">
                ESPNcricinfo ↗
              </a>
              .
            </p>
          </div>
        </section>
      </div>

      {/* football: news only, no scores; national teams first, then the big clubs */}
      <section id="football" className={pewe.section}>
        <div>
          <p className={pewe.eyebrow} {...say}>
            ⚽ {fw.eyebrow}
          </p>
          <h2 className={pewe.sectionTitle} {...say}>
            {fw.title}
          </h2>
          <p className={pewe.text} {...say}>
            {fw.line}
          </p>
          {football.length ? (
            <ol className={k.fbList} lang="en" dir="ltr">
              {football.map((x) => (
                <li key={x.url}>
                  <a className={k.fbLink} href={x.url} target="_blank" rel="noopener noreferrer">
                    <b>{x.title}</b>
                    <small {...say}>{fw.ago(Math.max(0, Math.floor((nowMs - x.at) / 3600000)))} ↗</small>
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <p className={r.note} {...say}>
              {fw.none}
            </p>
          )}
          <p className={r.note} {...say}>
            {fw.every}
          </p>
        </div>
      </section>

      <section id="pewe" className={`${pewe.section} ${pewe.sectionAlt}`}>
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
          ) : upNow.length > 0 ? (
            <PeweOnlyLine lang={lang} n={upNow.length} />
          ) : (
            <p className={b.empty}>
              No tournament has been added. <Go href="/board/send">Add one</Go> on the notice board; a committee member puts it
              up.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
