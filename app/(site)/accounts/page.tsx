import { SOCIETY } from "@/lib/site";
import { ELEVEN_YEARS, STATEMENT } from "@/lib/record";
import { rupees } from "@/lib/format";
import { lakh } from "@/components/pewe/places";
import { HEADS, PURPOSES, inr, labelOf, showDate } from "@/lib/erp/labels";
import { publicAccountsOn, publicFigures } from "@/lib/erp/public-figures";
import { Statement } from "@/components/pewe/statement";
import { YearsChart } from "@/components/pewe/years-chart";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata = { title: "Accounts" };
export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const live = publicAccountsOn() ? await publicFigures() : null;

  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div>
            <p className={pewe.eyebrow}>Accounts · Paisa kahan gaya, poora hisaab</p>
            <h1 className={p.title}>
              Where the money went, <em>to the rupee.</em>
            </h1>
            <p className={pewe.text}>
              Totals only, never a name. What is verified is shown as fact. What the office has given from memory is
              marked approximate until the audited statements settle it.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="#statement">
                From the bank statement ↓
              </a>
              <a className={pewe.secondary} href="/give">
                Zakat &amp; Donation
              </a>
            </div>
          </div>
          <div className={`${pewe.plate} ${p.books}`}>
            <p className={p.plateTitle}>State of the books</p>
            <dl className={pewe.facts}>
              <div>
                <dt>This year, 2026–27</dt>
                <dd>{live ? "Live from the office" : "Being verified"}</dd>
              </div>
              <div>
                <dt>Bank statement</dt>
                <dd>Aug–Sep 2026 added up</dd>
              </div>
              <div>
                <dt>Eleven years</dt>
                <dd>Approximate, pending audit</dd>
              </div>
              <div>
                <dt>Audited statements</dt>
                <dd>To be put up</dd>
              </div>
              <div>
                <dt>Names of families helped</dt>
                <dd>Never published</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ this year */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          {live ? (
            <>
              <p className={pewe.eyebrow}>Financial year {live.fy} · Is saal ka hisaab</p>
              <h2 className={pewe.sectionTitle}>This year, live from the office.</h2>
              <p className={pewe.text}>
                Every receipt and payment since {showDate(live.from)}, added up by fund and by purpose, as the
                Society&rsquo;s office system holds them today.
              </p>
              <div className={p.ledger}>
                <div className={p.ledgerSide}>
                  <p className={p.ledgerHead}>
                    <span>Receipts</span>
                    <span>by fund</span>
                  </p>
                  <ul className={p.ledgerRows}>
                    {live.received.map((r) => (
                      <li key={r.head}>
                        <span>{labelOf(HEADS, r.head, null)}</span>
                        <span>{inr(r.paise)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className={p.ledgerTotal}>
                    <span>Received</span>
                    <span>{inr(live.receivedTotal)}</span>
                  </p>
                </div>
                <div className={p.ledgerSide}>
                  <p className={p.ledgerHead}>
                    <span>Payments</span>
                    <span>by purpose</span>
                  </p>
                  <ul className={p.ledgerRows}>
                    {live.paid.map((r) => (
                      <li key={r.purpose}>
                        <span>{labelOf(PURPOSES, r.purpose, null)}</span>
                        <span>{inr(r.paise)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className={p.ledgerTotal}>
                    <span>Paid out</span>
                    <span>{inr(live.paidTotal)}</span>
                  </p>
                </div>
                <dl className={p.ledgerFoot}>
                  <div>
                    <dt>Receipts issued</dt>
                    <dd>{live.gifts}</dd>
                  </div>
                  <div>
                    <dt>Households on monthly help</dt>
                    <dd>{live.stipendFamilies}</dd>
                  </div>
                  <div>
                    <dt>Families helped this year</dt>
                    <dd>{live.familiesHelped}</dd>
                  </div>
                </dl>
              </div>
            </>
          ) : (
            <>
              <p className={pewe.eyebrow}>Financial year 2026–27 · Is saal ka hisaab jaanch mein hai</p>
              <h2 className={pewe.sectionTitle}>This year&rsquo;s accounts are being verified.</h2>
              <p className={pewe.text}>
                The Society moved its books into its own office system in November 2026. Every bank entry since 1 April
                2026 is being checked line by line by the PSWS Accountant and the Treasurer against the bank statements.
              </p>
              <p className={pewe.text}>
                When that is done, this page shows the year live from the office: received by fund, paid by purpose,
                households on monthly help, families helped. Members already see the accounts in their portal.
              </p>
              <a className={p.more} href="/members">
                The members&rsquo; portal →
              </a>
            </>
          )}
        </div>
      </section>

      {/* ------------------------------------------------ the bank statement */}
      <section id="statement" className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>From the bank statement · Bank statement se</p>
          <h2 className={pewe.sectionTitle}>
            What went out, {STATEMENT.from} to {STATEMENT.to}.
          </h2>
          <p className={pewe.text}>
            The Society&rsquo;s current-account statement for two months, added up by head. Real figures, from the bank.
            Point at a part of the bar to read what it was.
          </p>
          <Statement />
          <div className={pewe.accounts} style={{ alignItems: "start", marginTop: 48 }}>
            <dl className={pewe.stats}>
              <div>
                <dt>Monthly help</dt>
                <dd>{STATEMENT.stipendHouseholds} households</dd>
                <p>
                  Between {rupees(STATEMENT.stipendRange[0])} and {rupees(STATEMENT.stipendRange[1])} a month each, paid by
                  bank transfer to the household&rsquo;s own account on about the same day every month.
                </p>
              </div>
              <div>
                <dt>School and college fees</dt>
                <dd>{rupees(STATEMENT.heads[1].amount)}</dd>
                <p>{STATEMENT.heads[1].note}.</p>
              </div>
            </dl>
            <dl className={pewe.stats}>
              <div>
                <dt>A month of stipends</dt>
                <dd>≈ {lakh(STATEMENT.heads[0].amount / 2 + STATEMENT.heads[2].amount / 2)}</dd>
                <p>Stipends and the bulk transfers made with them, over the two months, halved.</p>
              </div>
              <div>
                <dt>Not counted</dt>
                <dd>{STATEMENT.returnedCheques} cheques</dd>
                <p>Returned unpaid by the payee&rsquo;s bank and left out of the total.</p>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ eleven years */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Since 2015 · Gyarah saal ka hisaab</p>
          <h2 className={pewe.sectionTitle}>Eleven years, year by year.</h2>
          <p className={pewe.text}>
            What the village put in each year since the Society was registered, as the office remembers it. Everything
            collected in a year was spent inside that year. Nothing is carried forward.
          </p>
          <div className={pewe.accounts}>
            <YearsChart />
            <dl className={pewe.stats}>
              <div>
                <dt>Collected, eleven years</dt>
                <dd>{rupees(ELEVEN_YEARS.collected)}</dd>
                <p>The sum of the years shown</p>
              </div>
              <div>
                <dt>Direct family support</dt>
                <dd>{rupees(ELEVEN_YEARS.familySupportTenYears)}</dd>
                <p>Housing, livelihood, medical and education, over ten years</p>
              </div>
              <div>
                <dt>Carried forward</dt>
                <dd>Nil</dd>
                <p>Each year&rsquo;s collection is spent that year</p>
              </div>
            </dl>
          </div>
          <p className={pewe.provisional}>
            All figures are the office&rsquo;s own, approximate, and pending audit. The office has also put the eleven-year
            total nearer ₹3 crore; that does not yet match the yearly figures, so this page shows only the years until the
            audited statements settle it.
          </p>
        </div>
      </section>

      {/* ------------------------------------------------ audit */}
      <section className={pewe.section}>
        <div className={pewe.split}>
          <div>
            <p className={pewe.eyebrow}>Audit · Audit ki report</p>
            <h2 className={pewe.sectionTitle}>Audited statements.</h2>
            <p className={pewe.text}>
              The Society is registered as a public trust ({SOCIETY.registrationNo}) and as a society (
              {SOCIETY.societyRegNo}). Its audited statements will be put up here as they are filed, for anyone to
              download. Until then, members may ask the office for a copy.
            </p>
          </div>
          <div className={`${pewe.plate} ${p.plateBody}`}>
            <p className={p.plateTitle}>Who checks the books</p>
            <dl className={pewe.facts} style={{ marginTop: 12 }}>
              <div>
                <dt>Every receipt</dt>
                <dd>The PSWS Accountant, against the bank</dd>
              </div>
              <div>
                <dt>Every change</dt>
                <dd>The committee&rsquo;s approvers, in writing</dd>
              </div>
              <div>
                <dt>Every year</dt>
                <dd>The Society&rsquo;s auditor</dd>
              </div>
              <div>
                <dt>Any time</dt>
                <dd>Every member, in the portal</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
