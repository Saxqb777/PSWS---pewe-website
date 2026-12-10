import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { ACCOUNTS_TEXT } from "@/lib/i18n/society";
import { PageTools } from "@/components/site/page-tools";
import { SOCIETY } from "@/lib/site";
import { STATEMENT } from "@/lib/record";
import { HEADS, PURPOSES, inr, labelOf, showDate } from "@/lib/erp/labels";
import { publicAccountsOn, publicFigures } from "@/lib/erp/public-figures";
import { Statement } from "@/components/pewe/statement";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata = { title: "Accounts" };
export const dynamic = "force-dynamic";

export default async function AccountsPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const t = ACCOUNTS_TEXT[lang];
  const live = publicAccountsOn() ? await publicFigures() : null;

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
              Totals only, never a name. What is shown here is verified against the bank. The year-by-year accounts
              are with the office and the Society&rsquo;s auditor, and members see them on request.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="#statement">
                {t.buttons!.statement} ↓
              </a>
              <a className={pewe.secondary} href="/give">
                {t.buttons!.give}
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
                <dt>Earlier years</dt>
                <dd>With the office and the auditor</dd>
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
              <h2 className={pewe.sectionTitle} {...say}>
                {t.h2.year}
              </h2>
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
              <h2 className={pewe.sectionTitle} {...say}>
                {t.h2.checking}
              </h2>
              <p className={pewe.text}>
                The Society moved its books into its own office system in November 2026. Every bank entry since 1 April
                2026 is being checked line by line by the PSWS Accountant and the Treasurer against the bank statements.
              </p>
              <p className={pewe.text}>
                When that is done, this page shows the year live from the office: received by fund, paid by purpose,
                households on monthly help, families helped. Members already see the accounts in their portal.
              </p>
              <a className={p.more} href="/members">
                The members&rsquo; portal <span className="fwd" aria-hidden="true">→</span>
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
            The Society&rsquo;s current-account statement for two months, added up by head and shown as shares of the
            whole. Point at a part of the bar to read what it was.
          </p>
          <Statement />
          <div className={pewe.accounts} style={{ alignItems: "start", marginTop: 48 }}>
            <dl className={pewe.stats}>
              <div>
                <dt>Monthly help</dt>
                <dd>{STATEMENT.stipendHouseholds} households</dd>
                <p>
                  A fixed sum a month each, paid by bank transfer to the household&rsquo;s own account on about the same
                  day every month.
                </p>
              </div>
              <div>
                <dt>School and college fees</dt>
                <dd>Paid to the institution</dd>
                <p>Never to the family in cash: the college or school is paid, against its own fee receipt.</p>
              </div>
            </dl>
            <dl className={pewe.stats}>
              <div>
                <dt>Medical</dt>
                <dd>Paid to the hospital</dd>
                <p>The bill is settled with the hospital or chemist directly.</p>
              </div>
              <div>
                <dt>Not counted</dt>
                <dd>{STATEMENT.returnedCheques} cheques</dd>
                <p>Returned unpaid by the payee&rsquo;s bank and left out of the shares.</p>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ audit */}
      <section className={pewe.section}>
        <div className={pewe.split}>
          <div>
            <p className={pewe.eyebrow}>Audit · Audit ki report</p>
            <h2 className={pewe.sectionTitle} {...say}>
              {t.h2.audit}
            </h2>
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
