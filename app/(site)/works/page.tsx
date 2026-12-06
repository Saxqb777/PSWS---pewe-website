import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { WORKS_TEXT } from "@/lib/i18n/society";
import { PageTools } from "@/components/site/page-tools";
import { WORKS } from "@/components/pewe/content";
import { showDate } from "@/lib/erp/labels";
import { runningWorks } from "@/lib/erp/public-figures";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata = { title: "Our work" };
export const dynamic = "force-dynamic";

/** The years the timeline shows: from the Society's registration to this year. */
const FIRST = 2015;
const LAST = 2026;
const YEARS = Array.from({ length: LAST - FIRST + 1 }, (_, i) => FIRST + i);

/** "2018 – 2024" or "2016 – present" as a span of years on the timeline. */
function span(period: string, ongoing?: boolean) {
  const years = period.match(/\d{4}/g) ?? [];
  const from = Number(years[0] ?? FIRST);
  const to = ongoing || years.length < 2 ? LAST : Number(years[1]);
  return { from: from - FIRST, len: to - from + 1 };
}

export default async function WorksPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const t = WORKS_TEXT[lang];
  const running = await runningWorks();
  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <PageTools lang={lang} guide={t.guide} />
        <div className={p.headGrid}>
          <div>
            <p className={pewe.eyebrow} {...say}>
              {t.eyebrow}
            </p>
            <h1 className={p.title} {...say}>
              {t.title} <em>{t.titleEm}</em>
            </h1>
            <p className={pewe.text}>
              The Society carries the works the village needs and nobody else will do. They are paid for out of the
              Village Work fund, kept apart from Zakat, and every payment is receipted and goes through the
              Society&rsquo;s books.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="/give?for=development#how">
                {t.buttons!.give}
              </a>
              <a className={pewe.secondary} href="/village">
                {t.buttons!.village}
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>How a work gets done</p>
            <dl className={pewe.facts} style={{ marginTop: 12 }}>
              <div>
                <dt>Decided by</dt>
                <dd>The elected committee, in a recorded meeting</dd>
              </div>
              <div>
                <dt>Paid from</dt>
                <dd>The Village Work fund, never from Zakat</dd>
              </div>
              <div>
                <dt>Every payment</dt>
                <dd>Receipted, and entered in the office&rsquo;s books</dd>
              </div>
              <div>
                <dt>Every year</dt>
                <dd>Checked by the Society&rsquo;s auditor</dd>
              </div>
              <div>
                <dt>Running works</dt>
                <dd>Listed below, live from the office</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ the timeline */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.since}
          </h2>
          <p className={pewe.text}>
            When each work began and how long it has run. A bar that fades at the right edge is still running: the water
            scheme, the building, the lights, the walls and the wells are carried from year to year.
          </p>
          <div className={p.timeline}>
            <div className={p.tlAxis}>
              <p className={p.tlAxisLabel}>Work</p>
              <ol className={p.tlYears} aria-label="Years">
                {YEARS.map((y) => (
                  <li key={y}>{y}</li>
                ))}
              </ol>
              <p className={p.tlAxisCost}>Status</p>
            </div>
            {WORKS.map((w, i) => {
              const s = span(w.period, w.ongoing);
              return (
                <div key={w.id} className={p.tlRow}>
                  <p className={p.tlName}>
                    {w.title.split(" — ")[0]}
                    <span>{w.period}</span>
                  </p>
                  <div className={p.tlTrack} role="img" aria-label={`${w.title}: ${w.period}`}>
                    <div
                      className={`${p.tlBar} ${w.ongoing ? p.tlBarOn : ""}`}
                      style={{ "--from": s.from, "--span": s.len, "--i": i } as React.CSSProperties}
                    />
                  </div>
                  <p className={p.tlCost}>
                    {w.ongoing ? "Running" : "Done"}
                    <span>{w.ongoing ? "every year" : (w.period.match(/\d{4}/g) ?? []).slice(-1)[0] ?? ""}</span>
                  </p>
                </div>
              );
            })}
          </div>
          <p className={p.tlNote}>From the office&rsquo;s record, 2015 to date.</p>
        </div>
      </section>

      {/* ------------------------------------------------ the works */}
      <section className={pewe.section}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.all}
          </h2>
          <ul className={pewe.works}>
            {WORKS.map((w) => (
              <li key={w.id} className={pewe.work}>
                <p className={pewe.workPeriod}>
                  {w.period}
                  {w.ongoing && <span className={pewe.workOngoing}>Ongoing</span>}
                </p>
                <h3 className={pewe.workTitle}>{w.title.split(" — ")[0]}</h3>
                <p className={pewe.workHinglish}>{w.hinglish}</p>
                <p className={pewe.workLine}>{w.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ running now, from the office */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <h2 className={pewe.sectionTitle} {...say}>
            {t.h2.now}
          </h2>
          <p className={pewe.text}>
            Each work the office has opened, and where it stands, live from the Society&rsquo;s office system. Members
            see the budget and the payments on it in their portal.
          </p>
          {running.length ? (
            <ul className={p.live}>
              {running.map((w) => {
                const pct = w.budget_paise ? Math.min(100, Math.round((w.spent_paise / w.budget_paise) * 100)) : null;
                return (
                  <li key={w.id} className={p.liveWork}>
                    <p className={p.liveMeta}>
                      <span>{w.status === "done" ? "Finished" : "Running"}</span>
                      {w.started_on && <span>Started {showDate(w.started_on)}</span>}
                    </p>
                    <h3 className={p.liveName}>{w.name}</h3>
                    {w.place && <p className={p.livePlace}>{w.place}</p>}
                    {pct !== null && (
                      <>
                        <dl className={p.liveFigures}>
                          <div>
                            <dt>Of the budget paid</dt>
                            <dd>{pct}%</dd>
                          </div>
                        </dl>
                        <div className={p.liveTrack} role="img" aria-label={`${pct}% of the budget paid`}>
                          <div className={p.liveFill} style={{ width: `${pct}%` }} />
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={pewe.text}>
              No work is open in the office&rsquo;s books right now. The water scheme, the roads and the Community
              Building above are carried from year to year; a new work appears here the day the office opens it.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
