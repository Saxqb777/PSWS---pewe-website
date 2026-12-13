import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MEET_COOKIE, MOHALLAS, board, meeting, myReply, type Answer, type Board, type Meeting, type Reply } from "@/lib/meet";
import { MEET_WORDS, type MeetLang } from "@/lib/i18n/meet";
import { AnswerForm, Confetti, Countdown, ShareMeet, StayLive } from "@/components/meet/live";
import m from "@/components/meet/meet.module.css";
import { answer } from "./actions";

/** Rounded and friendly for the big words and numbers, plain and clear for the rest. */
const baloo = Baloo_2({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-baloo", display: "swap" });
const mukta = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-mukta", display: "swap" });

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

const langOf = (v: unknown): MeetLang => (v === "en" ? "en" : "hn");

/** The date as the pass shows it: 30 · DEC 2026. */
const parts = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 330 * 60000);
  return { dd: String(d.getUTCDate()), mon: `${["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"][d.getUTCMonth()]} ${d.getUTCFullYear()}` };
};

const whenLine = (x: Meeting, lang: MeetLang) => {
  const p = parts(x.start);
  const mon = p.mon.charAt(0) + p.mon.slice(1, 3).toLowerCase();
  return `${x.day[lang]}, ${p.dd} ${mon} · ${x.india[lang]} (India time) · ${x.venue}`;
};

// Run for another society: nothing of this site's own name, picture or address carries over, and search engines stay out.
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const x = meeting(slug);
  if (!x) return { robots: { index: false, follow: false } };
  const lang = langOf((await searchParams).l);
  const title = `${x.short} ${x.title[lang]} · ${parts(x.start).dd} Dec`;
  const about = whenLine(x, lang);
  return {
    title: { absolute: title },
    description: about,
    applicationName: null,
    manifest: null,
    keywords: null,
    alternates: null,
    openGraph: { type: "website", title, description: about, siteName: x.society },
    twitter: { card: "summary_large_image", title, description: about },
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#15352b" };

const COLOR: Record<Answer, string> = { in: "var(--gold)", online: "var(--sky)", maybe: "var(--lilac)", no: "var(--rose)" };

/** The hall: one seat per member, filling with everyone who is coming in person. */
function Hall({ x, b, lang }: { x: Meeting; b: Board; lang: MeetLang }) {
  const w = MEET_WORDS[lang];
  const total = Math.max(x.members, Math.ceil(b.inPerson / 15) * 15);
  const filled = Math.min(b.inPerson, total);
  return (
    <div className={m.hall}>
      <p className={m.stage}>{w.stage}</p>
      <div className={m.seats} role="img" aria-label={w.seats(filled, total)}>
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={m.seat} data-on={i < filled ? "1" : undefined} style={i < filled ? { ["--i" as string]: i } : undefined} />
        ))}
      </div>
      <p className={m.hallLine}>
        <span>{w.seats(filled, total)}</span>
        <span>{Math.round((filled / total) * 100)}%</span>
      </p>
    </div>
  );
}

function Names({ list, lang, mine }: { list: Reply[]; lang: MeetLang; mine: number | null }) {
  const w = MEET_WORDS[lang];
  return (
    <ul className={m.names}>
      {list.map((r) => (
        <li key={r.id} className={`${m.name} ${r.id === mine ? m.me : ""}`}>
          {r.name}
          {r.id === mine && <small>({w.you})</small>}
          <small>{w.mohallas[r.mohalla]}</small>
          {r.people > 1 && <em>+{r.people - 1}</em>}
        </li>
      ))}
    </ul>
  );
}

export default async function MeetingPage({ params, searchParams }: Props) {
  await connection();
  const { slug } = await params;
  const x = meeting(slug);
  if (!x) notFound();
  const sp = await searchParams;
  const lang = langOf(sp.l);
  const w = MEET_WORDS[lang];
  const token = (await cookies()).get(MEET_COOKIE)?.value;
  const [b, mine] = await Promise.all([board(slug), myReply(slug, token)]);
  const done = sp.done === "1" && !!mine;
  const err = typeof sp.err === "string" && sp.err in w.errors ? (sp.err as keyof typeof w.errors) : null;
  const now = Date.now();
  const closed = now > Date.parse(x.end);
  const p = parts(x.start);
  const path = `/meet/${slug}${lang === "en" ? "?l=en" : ""}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(x.mapQuery)}`;
  const gcal =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(`${x.short} ${x.title.en}`)}` +
    `&dates=${x.start.replace(/[-:]/g, "").replace(".000", "")}/${x.end.replace(/[-:]/g, "").replace(".000", "")}` +
    `&location=${encodeURIComponent(x.venue)}` +
    `&details=${encodeURIComponent(`${x.society}\n${x.agenda.map((a, i) => `${i + 1}. ${a.title.en}`).join("\n")}`)}`;
  const latest = [...b.replies].sort((a, c) => c.at.localeCompare(a.at))[0] ?? null;
  const heads = Math.max(1, ...MOHALLAS.map((k) => b.byMohalla[k]));
  const title = `${x.short} ${x.title[lang]}`;

  return (
    <main className={`${m.page} ${baloo.variable} ${mukta.variable}`} dir="ltr" lang={lang === "en" ? "en-IN" : "hi-Latn"}>
      <StayLive />
      <Confetti fire={done && (mine?.answer === "in" || mine?.answer === "online")} />
      <div className={m.wrap}>
        <header className={m.top}>
          <p className={m.society}>{x.society}</p>
          <nav className={m.langs} aria-label="Language">
            <a href={`/meet/${slug}`} aria-current={lang === "hn" ? "true" : undefined}>
              Hinglish
            </a>
            <a href={`/meet/${slug}?l=en`} aria-current={lang === "en" ? "true" : undefined}>
              English
            </a>
          </nav>
        </header>

        {/* the pass */}
        <section className={m.pass} id="pass" aria-label={w.passLabel}>
          <div className={m.passMain}>
            <p className={m.kicker}>{x.short} · {w.passLabel}</p>
            <h1 className={`${m.title} ${m.display}`}>{x.title[lang]}</h1>
            <div className={m.when}>
              <div className={`${m.date} ${m.display}`}>
                <span className={m.dd}>{p.dd}</span>
                <span className={m.mon}>{p.mon}</span>
                <span className={m.dow}>{x.day[lang]}</span>
              </div>
              <div className={m.times}>
                <span className={`${m.india} ${m.display}`}>
                  <small>{w.india}</small>
                  {x.india[lang]}
                </span>
                <span className={m.gulf}>{x.gulf[lang]}</span>
              </div>
            </div>
            <div className={m.venue}>
              <span>
                <b>{x.venue}</b>
                <span>{w.mapLine}</span>
              </span>
              <a className={m.mapBtn} href={mapUrl} target="_blank" rel="noopener noreferrer">
                📍 {w.map}
              </a>
            </div>
            <Countdown lang={lang} start={x.start} end={x.end} now={now} />
          </div>
          <div className={m.perf} aria-hidden="true" />
          <div className={m.stub}>
            <div style={{ minWidth: 0 }}>
              <p className={m.stubLabel}>{w.passLabel}</p>
              {mine ? (
                <>
                  <p className={`${m.holder} ${m.display}`}>{mine.name}</p>
                  <p className={m.holderMeta}>
                    {w.mohallas[mine.mohalla]}
                    {mine.answer === "in" || mine.answer === "online" ? ` · ${w.people(mine.people)}` : ""}
                  </p>
                </>
              ) : (
                <p className={m.holderEmpty}>{w.passEmpty}</p>
              )}
            </div>
            {mine && (
              <span className={`${m.stamp} ${done ? m.stampNew : ""}`} data-a={mine.answer}>
                {w.stamp[mine.answer]}
              </span>
            )}
          </div>
        </section>

        {/* the answer, right on the page */}
        <section className={m.section} id="answer">
          <h2 className={`${m.h2} ${m.display}`}>
            {w.askTitle}
            <small>{w.askLine}</small>
          </h2>
          {done && <p className={`${m.msg} ${m.msgOk}`} style={{ marginBottom: 14 }}>{w.saved}</p>}
          {err && <p className={`${m.msg} ${m.msgBad}`} style={{ marginBottom: 14 }}>{w.errors[err]}</p>}
          {closed ? (
            <p className={`${m.msg} ${m.msgBad}`}>{w.errors.closed}</p>
          ) : (
            <AnswerForm
              lang={lang}
              action={answer.bind(null, slug)}
              mine={mine ? { answer: mine.answer, name: mine.name, mohalla: mine.mohalla, people: mine.people, phone: mine.phone } : null}
            />
          )}
        </section>

        {/* online */}
        <section className={m.section}>
          <div className={m.online}>
            <h2 className={`${m.h2} ${m.display}`} style={{ margin: 0 }}>
              💻 {w.onlineTitle}
            </h2>
            <p className={m.note}>{w.onlineLine}</p>
            {b.online ? (
              <a className={m.onlineBtn} href={b.online} target="_blank" rel="noopener noreferrer">
                {w.onlineJoin} →
              </a>
            ) : (
              <p className={m.note} style={{ color: "var(--chalk)" }}>
                ⏳ {w.onlineWait}
              </p>
            )}
          </div>
        </section>

        {/* who is coming: counts, the hall, each mohalla, and every name */}
        <section className={m.section} aria-live="polite">
          <h2 className={`${m.h2} ${m.display}`}>
            {w.whoTitle}
            <small>{w.whoLine}</small>
          </h2>
          <div className={m.tiles}>
            {(["in", "online", "maybe", "no"] as Answer[]).map((a) => (
              <div key={a} className={m.tile} data-a={a}>
                <b>{a === "in" ? b.inPerson : a === "online" ? b.joining : a === "maybe" ? b.maybe : b.no}</b>
                <span>{w.tiles[a]}</span>
              </div>
            ))}
          </div>
          <Hall x={x} b={b} lang={lang} />
          <div className={m.bars}>
            <p className={m.note} style={{ fontWeight: 700, color: "var(--chalk)" }}>
              {w.byMohalla}
            </p>
            {MOHALLAS.map((k) => (
              <div key={k} className={m.bar}>
                <span>{w.mohallas[k]}</span>
                <span className={m.track}>
                  <span className={m.fill} style={{ width: `${(b.byMohalla[k] / heads) * 100}%` }} />
                </span>
                <b>{b.byMohalla[k]}</b>
              </div>
            ))}
          </div>
          {latest && (
            <p className={m.latest}>
              <span className={m.dot} aria-hidden="true" />
              {w.latest}: <b style={{ color: "var(--chalk)" }}>{latest.name}</b> · {w.groups[latest.answer]}
            </p>
          )}
          {b.replies.length === 0 ? (
            <p className={m.note} style={{ marginTop: 14 }}>
              {w.nobody}
            </p>
          ) : (
            (["in", "online", "maybe", "no"] as Answer[]).map((a) => {
              const list = b.replies.filter((r) => r.answer === a);
              if (!list.length) return null;
              return (
                <div key={a} className={m.group}>
                  <h3 className={m.groupTitle}>
                    <i style={{ background: COLOR[a] }} aria-hidden="true" />
                    {w.groups[a]} · {list.length}
                  </h3>
                  <Names list={list} lang={lang} mine={mine?.id ?? null} />
                </div>
              );
            })
          )}
        </section>

        {/* the agenda */}
        <section className={m.section}>
          <h2 className={`${m.h2} ${m.display}`}>
            {w.agenda}
            <small>{w.agendaLine}</small>
          </h2>
          <p className={m.note} style={{ marginBottom: 12 }}>
            {x.intro[lang]}
          </p>
          <ol className={m.agenda}>
            {x.agenda.map((a, i) => (
              <li key={i} className={m.point}>
                <div>
                  <h3>{a.title[lang]}</h3>
                  <p>{a.ask[lang]}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={m.section}>
          <div className={m.appeal}>
            <h2 className={`${m.h2} ${m.display}`}>{w.appeal}</h2>
            <p>{x.appeal[lang]}</p>
            <p className={m.signed}>— {x.signed}</p>
          </div>
        </section>

        {/* keep it, send it on */}
        <section className={m.section}>
          <h2 className={`${m.h2} ${m.display}`}>{w.calendar}</h2>
          <div className={m.actions}>
            <a className={m.btn} href={gcal} target="_blank" rel="noopener noreferrer">
              📅 {w.calGoogle}
            </a>
            <a className={m.btn} href={`/meet/${slug}/ics`}>
              🗓️ {w.calFile}
            </a>
            <ShareMeet lang={lang} path={path} title={title} when={whenLine(x, lang)} />
          </div>
        </section>

        <p className={m.foot}>{w.foot}</p>
      </div>
    </main>
  );
}
