import { Go } from "@/components/site/go";
import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { MEET_COOKIE, type MeetLang } from "@/lib/meet";
import { myPollReply, poll, pollBoard, type Poll } from "@/lib/meet-poll";
import { MEET_WORDS } from "@/lib/i18n/meet";
import { POLL_WORDS } from "@/lib/i18n/meet-poll";
import { Confetti, ShareMeet, StayLive } from "@/components/meet/live";
import { PollForm, type DayView } from "@/components/meet/poll";
import m from "@/components/meet/meet.module.css";
import q from "@/components/meet/poll.module.css";
import { sendDays } from "./actions";

const baloo = Baloo_2({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-baloo", display: "swap" });
const mukta = Mukta({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-mukta", display: "swap" });

const SLUG = "pses-chiplun";
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
const langOf = (v: unknown): MeetLang => (v === "en" ? "en" : "hn");
const daysOf = (p: Poll, lang: MeetLang): DayView[] => p.days.map((d) => ({ date: d.date, dd: d.dd, mon: d.mon, day: d.day[lang] }));

// Run for the society: nothing of this site's own name, picture or address carries over, and search engines stay out.
export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const p = poll(SLUG);
  if (!p) return { robots: { index: false, follow: false } };
  const lang = langOf((await searchParams).l);
  const title = `${p.short} ${p.title[lang]} · 28, 29 ${lang === "en" ? "or" : "ya"} 30 Dec`;
  const about = `${POLL_WORDS[lang].ask} ${p.town}. ${POLL_WORDS[lang].placeLater}.`;
  return {
    title: { absolute: title },
    description: about,
    applicationName: null,
    manifest: null,
    keywords: null,
    alternates: null,
    openGraph: { type: "website", title, description: about, siteName: p.society },
    twitter: { card: "summary_large_image", title, description: about },
    robots: { index: false, follow: false },
  };
}

export const viewport: Viewport = { themeColor: "#15352b" };

export default async function ChiplunPoll({ searchParams }: Props) {
  await connection();
  const p = poll(SLUG);
  if (!p) notFound();
  const sp = await searchParams;
  const lang = langOf(sp.l);
  const w = MEET_WORDS[lang];
  const t = POLL_WORDS[lang];
  const days = daysOf(p, lang);
  const token = (await cookies()).get(MEET_COOKIE)?.value;
  const [b, mine] = await Promise.all([pollBoard(p), myPollReply(p, token)]);
  const done = sp.done === "1" && !!mine;
  const err = typeof sp.err === "string" && sp.err in t.errors ? (sp.err as keyof typeof t.errors) : null;
  const closed = Date.now() > Date.parse(p.closes);
  const path = `/meet/chiplun${lang === "en" ? "?l=en" : ""}`;
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.mapQuery)}`;
  const title = `${p.short} ${p.title[lang]}`;
  const top = Math.max(1, ...Object.values(b.count));
  const tie = b.ahead.length > 1;
  const latest = [...b.replies].sort((a, c) => c.at.localeCompare(a.at))[0] ?? null;
  const dd = (date: string) => days.find((d) => d.date === date)?.dd ?? date;

  return (
    <main className={`${m.page} ${baloo.variable} ${mukta.variable}`} dir="ltr" lang={lang === "en" ? "en-IN" : "hi-Latn"}>
      <StayLive />
      <Confetti fire={done} />
      <div className={m.wrap}>
        <header className={m.top}>
          <p className={m.society}>{p.society}</p>
          <nav className={m.langs} aria-label="Language">
            <Go href="/meet/chiplun" aria-current={lang === "hn" ? "true" : undefined}>
              Hinglish
            </Go>
            <Go href="/meet/chiplun?l=en" aria-current={lang === "en" ? "true" : undefined}>
              English
            </Go>
          </nav>
        </header>

        {/* the pass, with three dates on it instead of one */}
        <section className={m.pass} aria-label={title}>
          <div className={m.passMain}>
            <p className={m.kicker}>
              {p.short} · {t.kicker}
            </p>
            <h1 className={`${m.title} ${m.display}`}>{p.title[lang]}</h1>
            <p className={q.ask}>{t.ask}</p>
            <p className={q.lead}>{t.lead}</p>
            <div className={q.dates}>
              {days.map((d) => {
                const ahead = b.ahead.includes(d.date);
                return (
                  <div key={d.date} className={q.dateTile} data-ahead={ahead ? "1" : undefined}>
                    {ahead && <span className={q.tag}>{tie ? t.tied : t.ahead}</span>}
                    <span className={q.tdd}>{d.dd}</span>
                    <span className={q.tmon}>{d.mon}</span>
                    <span className={q.tday}>{d.day}</span>
                  </div>
                );
              })}
            </div>
            <div className={m.venue}>
              <span>
                <b>📍 {p.town}</b>
                <span>{t.placeLater}</span>
              </span>
              <a className={m.mapBtn} href={mapUrl} target="_blank" rel="noopener noreferrer">
                {t.map}
              </a>
            </div>
          </div>
          <div className={m.perf} aria-hidden="true" />
          <div className={m.stub}>
            <div style={{ minWidth: 0 }}>
              <p className={m.stubLabel}>{t.stubLabel}</p>
              {mine ? (
                <>
                  <p className={`${m.holder} ${m.display}`}>{mine.name}</p>
                  <p className={m.holderMeta}>{w.mohallas[mine.mohalla]}</p>
                </>
              ) : (
                <p className={m.holderEmpty}>{t.stubEmpty}</p>
              )}
            </div>
            {mine && (
              <div className={`${q.stubDates} ${done ? q.stubNew : ""}`} aria-label={mine.dates.map(dd).join(", ")}>
                {mine.dates.map((d) => (
                  <span key={d}>{dd(d)}</span>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* the answer, right on the page */}
        <section className={m.section} id="answer">
          <h2 className={`${m.h2} ${m.display}`}>
            {t.askTitle}
            <small>{t.askLine}</small>
          </h2>
          {done && <p className={`${m.msg} ${m.msgOk}`} style={{ marginBottom: 14 }}>{t.saved}</p>}
          {err && <p className={`${m.msg} ${m.msgBad}`} style={{ marginBottom: 14 }}>{t.errors[err]}</p>}
          {closed ? (
            <p className={`${m.msg} ${m.msgBad}`}>{t.closed}</p>
          ) : (
            <PollForm
              lang={lang}
              days={days}
              action={sendDays}
              mine={mine ? { name: mine.name, mohalla: mine.mohalla, dates: mine.dates, phone: mine.phone } : null}
            />
          )}
        </section>

        {/* which day is ahead */}
        <section className={m.section} aria-live="polite">
          <h2 className={`${m.h2} ${m.display}`}>
            {t.raceTitle}
            <small>{t.raceLine}</small>
          </h2>
          <div className={q.podium} role="img" aria-label={days.map((d) => `${d.dd} ${d.mon}: ${t.people(b.count[d.date])}`).join(", ")}>
            {days.map((d) => {
              const ahead = b.ahead.includes(d.date);
              return (
                <div key={d.date} className={q.col} data-ahead={ahead ? "1" : undefined}>
                  {ahead && <span className={q.crown}>{tie ? t.tied : t.ahead}</span>}
                  <span className={q.colNum}>{b.count[d.date]}</span>
                  <span className={q.colWho}>{t.unit(b.count[d.date])}</span>
                  <span className={q.colBar} style={{ ["--h" as string]: b.count[d.date] / top }} />
                  <span className={q.colBase}>
                    <b>
                      {d.dd} {d.mon.charAt(0) + d.mon.slice(1).toLowerCase()}
                    </b>
                    <span>{d.day}</span>
                  </span>
                </div>
              );
            })}
          </div>
          <p className={q.total}>
            <span>{t.answered(b.replies.length)}</span>
          </p>
          {latest && (
            <p className={m.latest}>
              <span className={m.dot} aria-hidden="true" />
              {t.latest}: <b style={{ color: "var(--chalk)" }}>{latest.name}</b> · {latest.dates.map(dd).join(", ")} Dec
            </p>
          )}
        </section>

        {/* who can come when */}
        <section className={m.section}>
          <h2 className={`${m.h2} ${m.display}`}>
            {t.whoTitle}
            <small>{t.whoLine}</small>
          </h2>
          {b.replies.length === 0 ? (
            <p className={m.note}>{t.nobody}</p>
          ) : (
            days.map((d) => {
              const list = b.replies.filter((r) => r.dates.includes(d.date));
              if (!list.length) return null;
              return (
                <div key={d.date} className={m.group}>
                  <h3 className={m.groupTitle}>
                    <i style={{ background: b.ahead.includes(d.date) ? "var(--gold)" : "var(--chalk-3)" }} aria-hidden="true" />
                    {d.dd} Dec · {d.day} · {list.length}
                  </h3>
                  <ul className={m.names}>
                    {list.map((r) => (
                      <li key={r.id} className={`${m.name} ${r.id === mine?.id ? m.me : ""}`}>
                        {r.name}
                        {r.id === mine?.id && <small>({t.you})</small>}
                        <small>{w.mohallas[r.mohalla]}</small>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })
          )}
        </section>

        {/* send it on */}
        <section className={m.section}>
          <h2 className={`${m.h2} ${m.display}`}>{t.shareTitle}</h2>
          <div className={m.actions}>
            <ShareMeet lang={lang} path={path} title={title} when="" text={t.shareText(title)} />
          </div>
        </section>

        <p className={m.foot}>{w.foot}</p>
      </div>
    </main>
  );
}
