import { COSTED_WORKS, WORKS } from "@/components/pewe/content";
import { lakh } from "@/components/pewe/places";
import { inr, showDate } from "@/lib/erp/labels";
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

const costedTotal = COSTED_WORKS.reduce((s, w) => s + (w.approxCost ?? 0), 0);

export default async function WorksPage() {
  const running = await runningWorks();
  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div>
            <p className={pewe.eyebrow}>Our work · Gaon ke kaam, ab tak kya bana</p>
            <h1 className={p.title}>
              Water, roads, lights and wells: <em>what eleven years has built.</em>
            </h1>
            <p className={pewe.text}>
              The Society carries the works the village needs and nobody else will do. They are paid for out of the
              Village Work fund, every payment is receipted, and the costed ones come to about {lakh(costedTotal)} since
              2016, approximate until the audited statements are in.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="/give?for=development#how">
                Give to Village Work
              </a>
              <a className={pewe.secondary} href="/#work">
                See them on the 3D map
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>Where the money has gone · approx., pending audit</p>
            <div className={pewe.spend} style={{ marginTop: 14 }}>
              {COSTED_WORKS.map((w) => (
                <div key={w.id} className={pewe.spendRow} style={{ gridTemplateColumns: "1fr auto", gap: "6px 16px" }}>
                  <p className={pewe.spendName} style={{ fontSize: 19 }}>
                    {w.title.split(" — ")[0]}
                  </p>
                  <p className={pewe.spendValue} style={{ fontSize: 19 }}>
                    ≈ {lakh(w.approxCost!)}
                  </p>
                  <div className={pewe.spendTrack} style={{ gridColumn: "1 / -1" }}>
                    <div className={pewe.spendFill} style={{ width: `${(w.approxCost! / COSTED_WORKS[0].approxCost!) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ the timeline */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Since 2015 · Saal dar saal</p>
          <h2 className={pewe.sectionTitle}>Seven works, eleven years.</h2>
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
              <p className={p.tlAxisCost}>Cost</p>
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
                    {w.approxCost ? `≈ ${lakh(w.approxCost)}` : "—"}
                    <span>{w.approxCost ? "approx." : "across the years"}</span>
                  </p>
                </div>
              );
            })}
          </div>
          <p className={p.tlNote}>From the office&rsquo;s record. Costs are approximate until the audited statements are in.</p>
        </div>
      </section>

      {/* ------------------------------------------------ the works */}
      <section className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>The record · Kaam ki poori list</p>
          <h2 className={pewe.sectionTitle}>Each work, in full.</h2>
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
                {w.approxCost ? (
                  <p className={p.workCost}>
                    ≈ {lakh(w.approxCost)}
                    <span>approx. · pending audit</span>
                  </p>
                ) : (
                  <p className={p.workCost} style={{ color: "var(--ink-3)", fontSize: 17 }}>
                    Cost carried across several years
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ running now, from the office */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Running now · Abhi ke kaam</p>
          <h2 className={pewe.sectionTitle}>Works in the office&rsquo;s books.</h2>
          <p className={pewe.text}>
            Each work the office has opened, with its budget and what has been paid on it so far, live from the
            Society&rsquo;s office system.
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
                    <dl className={p.liveFigures}>
                      <div>
                        <dt>Paid so far</dt>
                        <dd>{inr(w.spent_paise)}</dd>
                      </div>
                      {w.budget_paise ? (
                        <div>
                          <dt>Budget</dt>
                          <dd>{inr(w.budget_paise)}</dd>
                        </div>
                      ) : null}
                    </dl>
                    {pct !== null && (
                      <div className={p.liveTrack} role="img" aria-label={`${pct}% of the budget paid`}>
                        <div className={p.liveFill} style={{ width: `${pct}%` }} />
                      </div>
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
