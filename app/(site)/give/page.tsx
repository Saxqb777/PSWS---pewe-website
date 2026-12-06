import { SALAM } from "@/components/site/contact-links";
import { WhatsAppChooser } from "@/components/site/whatsapp-chooser";
import { officeContacts } from "@/lib/erp/contacts";
import { GiveBox, type GiveFund } from "@/components/site/give-box";
import { IMPACT, STATEMENT } from "@/lib/record";
import { WORKS, ZAKAT_HEADS } from "@/components/pewe/content";
import { ZakatSlab } from "@/components/site/zakat-slab";
import { bankDetails, officeWhatsApp, upiId, upiLinks } from "@/lib/erp/bank";
import { Receipt } from "@/components/site/receipt";
import g from "@/components/site/give.module.css";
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
    href: "/give?for=donation#how",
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

export default async function GivePage({ searchParams }: { searchParams: Promise<{ for?: string }> }) {
  const want = (await searchParams).for;
  const initial: GiveFund = want === "donation" || want === "development" ? want : "zakat";
  const bank = bankDetails();
  const upi = upiId();
  const contacts = officeContacts();
  // the UPI apps open with the fund in the payment note, so the Accountant sees what it was for
  const links = upi
    ? { zakat: upiLinks(upi, "PSWS Zakat"), donation: upiLinks(upi, "PSWS Donation"), development: upiLinks(upi, "PSWS Village Work") }
    : null;

  return (
    <>
      {/* ------------------------------------------------ give: the three steps, first */}
      <section id="how" className={`${pewe.section} ${p.head}`} style={{ paddingTop: 40 }}>
        <div style={{ minWidth: 0 }}>
          <p className={pewe.eyebrow}>Zakat &amp; Donation · Zakat aur madad</p>
          <h1 className={p.title}>
            Give to Pewe. <em>Three steps.</em>
          </h1>
          <p className={pewe.text} style={{ maxWidth: "40em" }}>
            Straight into PSWS&rsquo;s own bank account. Every rupee gets a numbered receipt in your name.
          </p>
          <GiveBox
            initial={initial}
            bank={bank ? { accountName: bank.accountName, bank: bank.bank, accountNo: bank.accountNo, ifsc: bank.ifsc } : null}
            upi={upi}
            links={links}
            wa={officeWhatsApp()}
            contacts={contacts}
          />
          <p className={g.rule}>
            <b>From an Indian bank account or UPI only.</b> PSWS cannot take money from a foreign bank account. Living
            abroad? Give it to family, a friend or a PSWS member in India: they pay it in, and the receipt is made out to
            you.
          </p>
          <nav className={g.links} aria-label="More about giving">
            <a href="#funds">Where it goes</a>
            <a href="#zakat">Zakat, and the hospital table</a>
            <a href="#after">The receipt</a>
            <a href="/accounts">The accounts</a>
            <a href="/erp/login">A member? Sign in</a>
          </nav>
        </div>
      </section>

      {/* ------------------------------------------------ three funds */}
      <section id="funds" className={`${pewe.section} ${pewe.sectionAlt}`}>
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
                  <b>The Zakat Committee decides</b> on the need and the bill, after genuine verification. All help is subject to its approval. The committee sees a code, not a name: only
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
              <WhatsAppChooser contacts={contacts} text={`${SALAM}\n\nI want to ask PSWS for help.`} className={pewe.secondary} itemClass={pewe.secondary} />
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
            <ZakatSlab />
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ receipts, ramadan */}
      <section id="after" className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div className={pewe.split} style={{ alignItems: "start" }}>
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
          <a className={p.more} href="/accounts">
            Where the money went →
          </a>
        </div>
        <Receipt />
        </div>
      </section>
    </>
  );
}
