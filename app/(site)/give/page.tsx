import { SOCIETY } from "@/lib/site";
import { ContactLines } from "@/components/site/contact-links";
import { officeContacts } from "@/lib/erp/contacts";
import { UpiButtons } from "@/components/erp/upi-buttons";
import { IMPACT, STATEMENT } from "@/lib/record";
import { WORKS, ZAKAT_HEADS } from "@/components/pewe/content";
import { SLAB_ROWS, NOT_COVERED } from "@/lib/erp/zakat";
import { bankDetails, officeWhatsApp, upiId, upiLinks, whatsAppHref } from "@/lib/erp/bank";
import { Receipt } from "@/components/site/receipt";
import { Copy } from "@/components/site/copy";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata = { title: "Zakat & Donation" };
export const dynamic = "force-dynamic";

const FUNDS = [
  {
    key: "zakat",
    title: "Zakat",
    hinglish: "Zakat",
    line: "Collected every year in Ramadan from Pewe's people at home and abroad, and given to families in the village who qualify: medical bills, school and college fees, monthly help, a livelihood, an emergency.",
    figure: `${IMPACT.families} families`,
    label: `on monthly aid in ${IMPACT.year}, paid to their own bank account, and ${IMPACT.students} students' school and college fees`,
    href: "#zakat",
  },
  {
    key: "donation",
    title: "Donation",
    hinglish: "Atiya, daan",
    line: "Help that Zakat's rules do not cover, and the Society's own running costs. Given at any time of year, by anyone, for any amount.",
    figure: "Any time",
    label: "of the year, from anyone in India",
    href: "#how",
  },
  {
    key: "development",
    title: "Village Work",
    hinglish: "Gaon ke kaam",
    line: "Water tanks and pipelines, roads, street lights, wells and boundary walls. The works the village needs and nobody else will do.",
    figure: `${WORKS.length} works`,
    label: "since 2016, from the water scheme to the wells, paid for out of this fund",
    href: "/works",
  },
];

export default function GivePage() {
  const bank = bankDetails();
  const upi = upiId();
  const wa = officeWhatsApp();
  const contacts = officeContacts();
  const waText = `Assalamu alaikum. I have sent a contribution to PSWS. Here is the screenshot. Name: ____  For: Zakat / Donation / Village Work`;

  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div>
            <p className={pewe.eyebrow}>Zakat &amp; Donation · Zakat aur madad</p>
            <h1 className={p.title}>
              Give to Pewe. <em>Every rupee is receipted.</em>
            </h1>
            <p className={pewe.text}>
              Three funds, one door. Whatever you give goes into the Society&rsquo;s own bank account, gets a numbered
              receipt in your name, and is spent by an elected committee on the need in front of it.
            </p>
            <p className={pewe.text}>
              Read the accounts first. We would rather you gave having seen where the money went.{" "}
              <a className={pewe.inlineLink} href="/accounts">
                Where the money went →
              </a>
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="#how">
                Bank details &amp; UPI ↓
              </a>
              <a className={pewe.secondary} href="/request">
                Need help? Ask PSWS
              </a>
              <a className={pewe.secondary} href="/erp/login">
                A member? Sign in
              </a>
            </div>
          </div>
          <Receipt />
        </div>
      </section>

      {/* ------------------------------------------------ three funds */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>Three funds · Teen khaate</p>
          <h2 className={pewe.sectionTitle}>Say what it is for, and it goes only there.</h2>
          <ul className={pewe.threeHeads}>
            {FUNDS.map((f) => (
              <li key={f.key}>
                <a className={pewe.threeHead} href={f.href}>
                  <p className={pewe.threeHeadHinglish}>{f.hinglish}</p>
                  <h3 className={pewe.threeHeadTitle}>{f.title}</h3>
                  <p className={pewe.threeHeadLine}>{f.line}</p>
                  <p className={pewe.threeHeadFigure}>{f.figure}</p>
                  <p className={pewe.threeHeadLabel}>{f.label}</p>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ zakat */}
      <section id="zakat" className={pewe.section}>
        <div className={pewe.split} style={{ alignItems: "start" }}>
          <div>
            <p className={pewe.eyebrow}>Zakat · Zakat kahan jaati hai</p>
            <h2 className={pewe.sectionTitle}>Help for any household that needs it.</h2>
            <p className={pewe.text}>
              Zakat is given out under five heads, and goes straight to the family or to whoever they owe. Right now{" "}
              {STATEMENT.stipendHouseholds} households receive a monthly stipend, paid by bank transfer to their own
              account. Fees go to the school or college. Hospital bills go to the hospital.
            </p>
            <p className={pewe.text}>
              Every rupee is receipted and audited. The names of the families helped, and their circumstances, are never
              made public.
            </p>
            <h3 className={p.sectionTitleSm} style={{ marginTop: 40 }}>
              How a request is decided
            </h3>
            <ol className={p.steps}>
              <li>
                <span>
                  <b>The family speaks to any committee member or the office.</b> For a hospital bill, the patient must be
                  admitted and the bill in hand.
                </span>
              </li>
              <li>
                <span>
                  <b>The Zakat Committee decides</b> on the need and the bill. The committee sees a code, not a name: only
                  the Accountant and the Head of the Zakat Committee know who the family is.
                </span>
              </li>
              <li>
                <span>
                  <b>The money is paid</b> to the hospital, the school, or the household&rsquo;s own bank account, and the
                  payment is shown in the accounts.
                </span>
              </li>
            </ol>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 28 }}>
              <a className={pewe.primary} href="/request">
                Ask for help
              </a>
              {contacts[0]?.wa && (
                <a className={pewe.secondary} href={whatsAppHref(contacts[0].wa, "Assalamu alaikum. I want to ask PSWS for help.")} target="_blank" rel="noopener noreferrer">
                  WhatsApp the office
                </a>
              )}
            </div>
          </div>
          <div>
            <ul className={pewe.heads} style={{ marginTop: 0 }}>
              {ZAKAT_HEADS.map((z) => (
                <li key={z.title}>
                  <h3 className={pewe.headTitle}>
                    {z.title} <span>{z.hinglish}</span>
                  </h3>
                  <p className={pewe.headLine}>{z.line}</p>
                </li>
              ))}
            </ul>
            <div className={`${pewe.plate} ${p.plateBody}`}>
              <p className={p.plateTitle}>Hospital bills · the Zakat share</p>
              <p className={p.plateText}>
                For a patient admitted to hospital, Zakat pays a share of the bill by a fixed slab, so every family is
                treated the same. It does not cover {NOT_COVERED}.
              </p>
              <table className={p.table}>
                <thead>
                  <tr>
                    <th>Hospital bill</th>
                    <th>Zakat pays</th>
                  </tr>
                </thead>
                <tbody>
                  {SLAB_ROWS.map(([bill, pays]) => (
                    <tr key={bill}>
                      <td>{bill}</td>
                      <td>{pays}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ how to give */}
      <section id="how" className={`${pewe.section} ${pewe.sectionInk}`}>
        <div className={pewe.split} style={{ alignItems: "start" }}>
          <div>
            <p className={pewe.eyebrow}>How to give · Kaise dein</p>
            <h2 className={pewe.sectionTitle}>Pay PSWS, then send the screenshot.</h2>
            <p className={pewe.text}>
              PSWS takes money only from an Indian bank account or UPI, into its own current account. Nobody collects for
              PSWS into a personal account.
            </p>
            <ol className={`${p.steps} ${p.stepsOnInk}`}>
              <li>
                <span>
                  <b>Pay PSWS</b> by GPay, PhonePe, bank transfer, cheque, or cash at the office.
                </span>
              </li>
              <li>
                <span>
                  <b>Send the payment screenshot</b> to the office on WhatsApp, with your name and what it is for.
                </span>
              </li>
              <li>
                <span>
                  <b>The PSWS Accountant finds it in the bank</b> and sends you the numbered receipt on WhatsApp.
                </span>
              </li>
            </ol>
            <div className={p.inkActions}>
              {wa && (
                <a className={pewe.primaryOnInk} href={whatsAppHref(wa, waText)} target="_blank" rel="noopener noreferrer">
                  Send the screenshot on WhatsApp
                </a>
              )}
              <a className={pewe.inkLink} href="/erp/login" style={{ marginTop: wa ? 28 : 0 }}>
                A member? Record it in your portal: the form fills itself from the screenshot →
              </a>
            </div>
          </div>
          <div>
            <div className={p.bankPlate}>
              <p className={p.bankTitle}>PSWS&rsquo;s own account</p>
              {bank ? (
                <dl className={p.bankRows}>
                  <div>
                    <dt>Account name</dt>
                    <dd>{bank.accountName}</dd>
                    <span />
                  </div>
                  <div>
                    <dt>Bank</dt>
                    <dd>{bank.bank}</dd>
                    <span />
                  </div>
                  <div>
                    <dt>Current A/C</dt>
                    <dd>
                      <span className={p.bankNo}>{bank.accountNo}</span>
                    </dd>
                    <Copy text={bank.accountNo} what="account number" />
                  </div>
                  <div>
                    <dt>IFSC</dt>
                    <dd>
                      <span className={p.bankNo}>{bank.ifsc}</span>
                    </dd>
                    <Copy text={bank.ifsc} what="IFSC" />
                  </div>
                  {upi && (
                    <div>
                      <dt>UPI</dt>
                      <dd>
                        <span className={p.bankNo}>{upi}</span>
                      </dd>
                      <Copy text={upi} what="UPI ID" />
                    </div>
                  )}
                </dl>
              ) : (
                <p className={p.bankAsk}>
                  Ask the office for the account details: <ContactLines contacts={contacts} text="Assalamu alaikum. Please send me PSWS's bank details." />.
                </p>
              )}
              {upi && (
                <div style={{ margin: "18px 0 6px" }}>
                  <UpiButtons upi={upi} links={upiLinks(upi)} btnClass={pewe.primary} quietClass={pewe.secondary} copyClass={p.copy} />
                </div>
              )}
              <p className={p.bankRule}>
                <b>From an Indian bank account or UPI only.</b> PSWS cannot take money from a foreign bank account.
              </p>
            </div>
            <div className={pewe.fcra}>
              <p className={pewe.fcraHead}>Living abroad?</p>
              <p>
                Give it to a PSWS member in India, family or a friend. They pay it in from their Indian account and record
                it in your name, and the receipt is made out to you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ receipts, ramadan */}
      <section className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>After you give · Dene ke baad</p>
          <h2 className={pewe.sectionTitle}>The receipt, the passbook, the collection.</h2>
          <ul className={pewe.heads} style={{ maxWidth: "46em" }}>
            <li>
              <h3 className={pewe.headTitle}>
                Receipts <span>Raseed</span>
              </h3>
              <p className={pewe.headLine}>
                Every gift gets a numbered receipt on the Society&rsquo;s letterhead, sent on WhatsApp. Members also see every
                receipt and a running passbook in their portal, and can ask for a statement for any period.
              </p>
            </li>
            <li>
              <h3 className={pewe.headTitle}>
                Zakat in Ramadan <span>Ramzan ki Zakat</span>
              </h3>
              <p className={pewe.headLine}>
                The Zakat collection runs through Ramadan each year, and the members&rsquo; portal shows it as it comes in:
                what is in the bank, what has been promised, and from where.
              </p>
            </li>
            <li>
              <h3 className={pewe.headTitle}>
                Your name <span>Aapka naam</span>
              </h3>
              <p className={pewe.headLine}>
                A member&rsquo;s gift shows to other members with their name or without it: they tick the box. Nothing a
                person gives is ever shown on this public website.
              </p>
            </li>
          </ul>
          <a className={p.more} href="/members">
            The members&rsquo; portal →
          </a>
        </div>
      </section>
    </>
  );
}
