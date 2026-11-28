import { PageHead, Container, Section, Panel, Stat, SectionHead, DefRow, Provisional, Onward, Ledger, Th, Td } from "@/components/ui/primitives";
import { SOCIETY } from "@/lib/site";
import { ELEVEN_YEARS, STATEMENT, YEARLY_COLLECTION } from "@/lib/record";
import { rupees, rupeesShort } from "@/lib/format";
import { HEADS, PURPOSES, inr, labelOf, showDate } from "@/lib/erp/labels";
import { publicAccountsOn, publicFigures } from "@/lib/erp/public-figures";

export const metadata = { title: "Accounts" };
export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const live = publicAccountsOn() ? await publicFigures() : null;
  const maxYear = Math.max(...YEARLY_COLLECTION.map((y) => y.amount));

  return (
    <>
      <PageHead
        overline="Accounts"
        title="Where the money goes."
        hinglish="Paisa kahan gaya, poora hisaab"
        lede="Totals only, never a name. What is verified is shown as fact; what the office has given from memory is marked approximate until the audited statements settle it."
      />

      {/* ---------------- THIS YEAR, FROM THE OFFICE ---------------- */}
      <Section>
        {live ? (
          <>
            <SectionHead
              overline={`Financial year ${live.fy}`}
              title="This year, live from the office."
              hinglish="Is saal ka hisaab"
              lede={`Every receipt and payment since ${showDate(live.from)}, added up by fund and by purpose, as the Society's office system holds them today.`}
            />
            <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Received" value={inr(live.receivedTotal)} sub={`${live.gifts} receipts since ${showDate(live.from)}`} tone="pine" />
              <Stat label="Paid out" value={inr(live.paidTotal)} sub="Help, fees, hospital bills and works" tone="maroon" />
              <Stat label="Households on monthly help" value={String(live.stipendFamilies)} sub="Paid to their own bank account" />
              <Stat label="Families helped this year" value={String(live.familiesHelped)} sub="Medical, education, livelihood, emergency, monthly" tone="brass" />
            </div>
            <div className="mt-10 grid gap-10 lg:grid-cols-2">
              <div>
                <div className="label label-brass">Received, by fund</div>
                <Ledger className="mt-3">
                  <thead>
                    <tr>
                      <Th>Fund</Th>
                      <Th align="right">Amount</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {live.received.map((r) => (
                      <tr key={r.head}>
                        <Td>{labelOf(HEADS, r.head, null)}</Td>
                        <Td align="right" mono>
                          {inr(r.paise)}
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Ledger>
              </div>
              <div>
                <div className="label label-brass">Paid out, by purpose</div>
                <Ledger className="mt-3">
                  <thead>
                    <tr>
                      <Th>What for</Th>
                      <Th align="right">Amount</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {live.paid.map((r) => (
                      <tr key={r.purpose}>
                        <Td>{labelOf(PURPOSES, r.purpose, null)}</Td>
                        <Td align="right" mono>
                          {inr(r.paise)}
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </Ledger>
              </div>
            </div>
          </>
        ) : (
          <>
            <SectionHead
              overline="Financial year 2026–27"
              title="This year's accounts are being verified."
              hinglish="Is saal ka hisaab jaanch mein hai"
              lede="The Society moved its books into its own office system in November 2026. Every bank entry since 1 April 2026 is being checked line by line by the PSWS Accountant and the Treasurer against the bank statements. When that is done, this page shows the year's totals live from the office: received by fund, paid by purpose, families helped."
            />
            <div className="mt-8">
              <Onward href="/members" label="Members see the accounts in their portal" />
            </div>
          </>
        )}
      </Section>

      {/* ---------------- LATEST STATEMENT, REAL ---------------- */}
      <section className="border-y-2 border-ink bg-paper-2">
        <Container className="py-14 sm:py-16">
          <SectionHead
            overline="From the bank statement"
            title={`What went out, ${STATEMENT.from} to ${STATEMENT.to}.`}
            hinglish="Bank statement se"
            lede="The Society's current-account statement for two months, added up by head. Real figures, from the bank. No names or account numbers are kept here."
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <div>
              <Stat label="Paid out in the two months" value={rupees(STATEMENT.paidOut)} sub={`${STATEMENT.returnedCheques} cheques that came back are not counted`} tone="maroon" />
              <dl className="mt-8">
                {STATEMENT.heads.map((h) => (
                  <DefRow key={h.key} term={h.label}>
                    <span className="num">{rupees(h.amount)}</span>
                    <span className="block text-[13.5px] text-ink-3">{h.note}</span>
                  </DefRow>
                ))}
              </dl>
            </div>
            <div>
              <Panel>
                <div className="p-6">
                  <div className="label label-brass">Monthly help</div>
                  <div className="num mt-2 text-[27px] leading-none text-ink">{STATEMENT.stipendHouseholds} households</div>
                  <p className="mt-3 text-[15px] leading-[1.65] text-ink-2">
                    Between {rupees(STATEMENT.stipendRange[0])} and {rupees(STATEMENT.stipendRange[1])} a month each, paid by bank
                    transfer to the household&apos;s own account on about the same day every month. About{" "}
                    {rupeesShort(STATEMENT.heads[0].amount / 2 + STATEMENT.heads[2].amount / 2)} a month in all.
                  </p>
                </div>
              </Panel>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- ELEVEN YEARS, PROVISIONAL ---------------- */}
      <Section>
        <SectionHead
          overline="Since 2015"
          title="Eleven years, year by year."
          hinglish="Gyarah saal ka hisaab"
          lede="What the village put in each year since the Society was registered, as the office remembers it. Approximate until the audited statements are in."
        />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
          <figure>
            <figcaption className="label label-brass">Collected each year · rupees</figcaption>
            <div className="mt-6 flex h-64 items-end gap-1.5 border-b-2 border-ink">
              {YEARLY_COLLECTION.map((y) => (
                <div key={y.year} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className="num text-[11px] text-ink-2">{rupeesShort(y.amount)}</span>
                  <div className="w-full" style={{ height: `${(y.amount / maxYear) * 86}%`, backgroundColor: "var(--color-mark-1)" }} title={`${y.year}: ${rupees(y.amount)}`} />
                </div>
              ))}
            </div>
            <div className="flex gap-1.5">
              {YEARLY_COLLECTION.map((y) => (
                <div key={y.year} className="num flex-1 pt-2 text-center text-[10.5px] leading-tight text-ink-3">
                  {y.year.slice(0, 4)}
                </div>
              ))}
            </div>
            <Provisional>Approximate, from the office · pending audit</Provisional>
          </figure>
          <div>
            <Stat label="Collected, eleven years" value={rupees(ELEVEN_YEARS.collected)} sub="Sum of the years shown" tone="maroon" provisional />
            <div className="mt-6">
              <Stat label="Direct family support" value={rupees(ELEVEN_YEARS.familySupportTenYears)} sub="Housing, livelihood, medical and education over ten years" tone="brass" provisional />
            </div>
            <p className="mt-7 border-l-2 border-brass bg-paper-2 px-4 py-3.5 text-[14.5px] leading-[1.65] text-ink-2">
              The office has separately put the eleven-year total nearer {rupeesShort(ELEVEN_YEARS.officeStatedTotal)}. That does not yet
              reconcile with the year-by-year figures shown here. Both stay on record until the old statements settle it; this page
              never shows a total it cannot source.
            </p>
          </div>
        </div>
      </Section>

      {/* ---------------- AUDIT ---------------- */}
      <section className="border-t-2 border-ink bg-paper-2">
        <Container className="py-14 sm:py-16">
          <SectionHead
            overline="Audit"
            title="Audited statements."
            lede={`The Society is registered as a public trust (${SOCIETY.registrationNo}) and as a society (${SOCIETY.societyRegNo}). Its audited statements will be put up here as they are filed, for anyone to download. Until then, members may ask the office for a copy.`}
          />
        </Container>
      </section>
    </>
  );
}
