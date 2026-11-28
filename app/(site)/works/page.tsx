import { PageHead, Container, Section, Badge, Provisional, SectionHead, Onward, Progress, Panel } from "@/components/ui/primitives";
import { COMPLETED_WORKS } from "@/lib/record";
import { rupees } from "@/lib/format";
import { inr, showDate } from "@/lib/erp/labels";
import { runningWorks } from "@/lib/erp/public-figures";

export const metadata = { title: "Village Works" };
export const dynamic = "force-dynamic";

export default async function WorksPage() {
  const running = await runningWorks();
  return (
    <>
      <PageHead
        overline="Village works"
        title="Water, roads, lights and wells: what the village has built."
        hinglish="Gaon ke kaam"
        lede="The Society carries the works the village needs and nobody else will do. They are paid for out of the Village Work fund, and every payment is receipted and shown in the accounts."
      />

      {/* ---------------- THE RECORD ---------------- */}
      <section className="border-b-2 border-ink bg-paper-2">
        <Container className="py-14 sm:py-16">
          <SectionHead
            overline="Since 2015"
            title="Works finished or still running."
            hinglish="Ab tak kya bana"
            lede="The record as the office has given it. Costs are the office's own approximations until the audited statements are in, and the page says so beside each one."
          />

          <div className="mt-10 grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-3">
            {COMPLETED_WORKS.map((w) => (
              <article key={w.id} className="flex flex-col bg-paper p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="display text-[20px] leading-tight">{w.title}</h3>
                  {w.ongoing && <Badge tone="in_progress">Ongoing</Badge>}
                </div>
                <p className="mt-1 text-[15px] italic text-brass">{w.hinglish}</p>
                <p className="mt-3 flex-1 text-[15px] leading-[1.68] text-ink-2">{w.detail}</p>
                <div className="mt-6 border-t border-rule pt-3">
                  {w.approxCost ? (
                    <>
                      <div className="num text-[20px] leading-none text-maroon">{rupees(w.approxCost)}</div>
                      <Provisional />
                    </>
                  ) : (
                    <div className="text-[14.5px] text-ink-3">Cost carried across several years</div>
                  )}
                  <div className="label mt-2">{w.period}</div>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      {/* ---------------- RUNNING NOW, FROM THE OFFICE ---------------- */}
      <Section>
        <SectionHead
          overline="Running now"
          title="Works in the office's books."
          hinglish="Abhi ke kaam"
          lede="Each work the office has opened, with its budget and what has been paid on it so far. Live from the Society's office system."
        />
        {running.length ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {running.map((w) => {
              const pctDone = w.budget_paise ? Math.min(100, Math.round((w.spent_paise / w.budget_paise) * 100)) : 0;
              return (
                <Panel key={w.id} tone="sunk">
                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-3">
                      <Badge tone={w.status === "done" ? "completed" : "in_progress"}>{w.status === "done" ? "Finished" : "Running"}</Badge>
                      {w.started_on && <span className="num text-[12.5px] text-ink-3">Started {showDate(w.started_on)}</span>}
                    </div>
                    <h3 className="display mt-3 text-[22px] leading-tight">{w.name}</h3>
                    {w.place && <p className="mt-1 text-[14.5px] text-ink-3">{w.place}</p>}
                    <div className="mt-5 flex items-baseline gap-4">
                      <div>
                        <div className="label">Paid so far</div>
                        <div className="num mt-1 text-[22px] leading-none text-ink">{inr(w.spent_paise)}</div>
                      </div>
                      {w.budget_paise ? (
                        <div>
                          <div className="label">Budget</div>
                          <div className="num mt-1 text-[16px] leading-none text-ink-2">{inr(w.budget_paise)}</div>
                        </div>
                      ) : null}
                    </div>
                    {w.budget_paise ? (
                      <div className="mt-4">
                        <Progress value={pctDone} tone="pine" showLabel={false} />
                        <div className="num mt-1.5 text-[12px] text-ink-3">{pctDone}% of the budget paid</div>
                      </div>
                    ) : null}
                  </div>
                </Panel>
              );
            })}
          </div>
        ) : (
          <p className="mt-8 max-w-2xl text-[16px] leading-[1.7] text-ink-2">
            No work is open in the office&apos;s books right now. The water scheme, the roads and the Community Building above
            are carried from year to year; new works appear here the day the office opens them.
          </p>
        )}
        <div className="mt-10 flex flex-wrap gap-4">
          <Onward href="/give" label="Give to Village Work" tone="maroon" />
          <Onward href="/accounts" label="The accounts" />
        </div>
      </Section>
    </>
  );
}
