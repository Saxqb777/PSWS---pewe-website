import Link from "next/link";
import { PageHead, Container, Section, Panel, SectionHead, Onward, Ledger, Th, Td, DefRow } from "@/components/ui/primitives";
import { SOCIETY } from "@/lib/site";
import { STATEMENT } from "@/lib/record";
import { ZAKAT_HEADS } from "@/components/pewe/content";
import { SLAB_ROWS, NOT_COVERED } from "@/lib/erp/zakat";
import { bankDetails, officeWhatsApp, upiId, whatsAppHref } from "@/lib/erp/bank";
import { rupees } from "@/lib/format";

export const metadata = { title: "Zakat & Give" };
export const dynamic = "force-dynamic";

const FUNDS = [
  {
    key: "zakat",
    title: "Zakat",
    hinglish: "Zakat",
    line: "Collected every year in Ramadan from Pewe's people at home and abroad, and given to families in the village who qualify: medical bills, school and college fees, monthly help, a livelihood, an emergency.",
  },
  {
    key: "donation",
    title: "Donation",
    hinglish: "Atiya, daan",
    line: "Help that Zakat's rules do not cover, and the Society's own running costs. Given at any time of year.",
  },
  {
    key: "development",
    title: "Village Work",
    hinglish: "Gaon ke kaam",
    line: "Water tanks and pipelines, roads, street lights, wells and boundary walls. The works the village needs and nobody else will do.",
  },
];

export default function GivePage() {
  const bank = bankDetails();
  const upi = upiId();
  const wa = officeWhatsApp();
  const waText = `Assalamu alaikum. I have sent a contribution to PSWS. Here is the screenshot. Name: ____  For: Zakat / Donation / Village Work`;

  return (
    <>
      <PageHead
        overline="Zakat & Give"
        title="Give to Pewe. Every rupee is receipted."
        hinglish="Zakat aur madad"
        lede="Three funds, one door. Whatever you give goes to the Society's own bank account, is receipted with a number, and is spent by an elected committee on the need in front of it."
      />

      {/* ---------------- THREE FUNDS ---------------- */}
      <Section>
        <div className="grid gap-px bg-rule md:grid-cols-3">
          {FUNDS.map((f) => (
            <div key={f.key} className="bg-paper p-6">
              <div className="label label-maroon">{f.title}</div>
              <div className="mt-1 text-[15px] italic text-brass">{f.hinglish}</div>
              <p className="mt-3 text-[15.5px] leading-[1.68] text-ink-2">{f.line}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------------- WHAT ZAKAT PAYS FOR ---------------- */}
      <section className="border-y-2 border-ink bg-paper-2">
        <Container className="py-14 sm:py-16">
          <SectionHead
            overline="Zakat"
            title="What Zakat pays for, and how it is decided."
            hinglish="Zakat kahan jaati hai"
            lede={`Right now ${STATEMENT.stipendHouseholds} households in the village receive monthly help of ${rupees(STATEMENT.stipendRange[0])} to ${rupees(STATEMENT.stipendRange[1])}, paid by bank transfer to their own account. Fees go to the school or college. Hospital bills go to the hospital.`}
          />
          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
            <div>
              <div className="label label-brass">Five heads</div>
              <ul className="mt-3 border-t border-rule">
                {ZAKAT_HEADS.map((h) => (
                  <li key={h.title} className="border-b border-rule py-3.5">
                    <div className="flex items-baseline gap-3">
                      <span className="text-[16px] font-semibold text-ink">{h.title}</span>
                      <span className="text-[14px] italic text-brass">{h.hinglish}</span>
                    </div>
                    <p className="mt-1 text-[15px] leading-[1.6] text-ink-2">{h.line}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-8">
                <div className="label label-brass">How a request is decided</div>
                <ol className="mt-3 space-y-2.5 text-[15.5px] leading-[1.65] text-ink-2">
                  <li>
                    <b className="text-ink">1.</b> The family speaks to any committee member or the office. For a hospital bill, the patient must be
                    admitted and the bill in hand.
                  </li>
                  <li>
                    <b className="text-ink">2.</b> The Zakat Committee decides on the need and the bill. The family&apos;s name stays private: the committee
                    sees a code, and only the Accountant and the Head of the Zakat Committee know who it is.
                  </li>
                  <li>
                    <b className="text-ink">3.</b> The money is paid to the hospital, the school, or the household&apos;s own bank account, and the payment
                    is shown in the accounts.
                  </li>
                </ol>
              </div>
            </div>
            <div>
              <div className="label label-brass">Hospital bills: the Zakat share</div>
              <p className="mt-2 text-[15px] leading-[1.6] text-ink-2">
                For a patient admitted to hospital, Zakat pays a share of the bill by a fixed slab, so every family is treated the same.
                It does not cover {NOT_COVERED}.
              </p>
              <div className="mt-4">
                <Ledger>
                  <thead>
                    <tr>
                      <Th>Hospital bill</Th>
                      <Th>Zakat pays</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {SLAB_ROWS.map(([bill, pays]) => (
                      <tr key={bill}>
                        <Td mono>{bill}</Td>
                        <Td>{pays}</Td>
                      </tr>
                    ))}
                  </tbody>
                </Ledger>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* ---------------- HOW TO GIVE ---------------- */}
      <div id="how" />
      <Section>
        <SectionHead
          overline="How to give"
          title="Pay PSWS, then send the screenshot."
          hinglish="Kaise dein"
          lede="PSWS takes money only from an Indian bank account or UPI, into its own current account. Nobody collects for PSWS into a personal account."
        />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <Panel tone="sunk">
              <div className="p-6">
                <div className="label label-brass">PSWS&apos;s account</div>
                {bank ? (
                  <dl className="mt-3">
                    <DefRow term="Account name">{bank.accountName}</DefRow>
                    <DefRow term="Bank">{bank.bank}</DefRow>
                    <DefRow term="Account number">
                      <span className="num">{bank.accountNo}</span>
                    </DefRow>
                    <DefRow term="IFSC">
                      <span className="num">{bank.ifsc}</span>
                    </DefRow>
                    {upi && (
                      <DefRow term="UPI">
                        <span className="num">{upi}</span>
                      </DefRow>
                    )}
                  </dl>
                ) : (
                  <p className="mt-3 text-[15.5px] leading-[1.65] text-ink-2">
                    Ask the office for the account details on WhatsApp or by phone at{" "}
                    <a href={SOCIETY.phoneHref} className="num hover:text-maroon">
                      {SOCIETY.phone}
                    </a>
                    .
                  </p>
                )}
                <p className="mt-4 border-l-2 border-maroon bg-maroon-tint px-4 py-3 text-[14.5px] leading-[1.6] text-ink-2">
                  <b className="text-ink">From an Indian bank account or UPI only.</b> PSWS cannot take money from a foreign bank account.
                </p>
              </div>
            </Panel>
            <ol className="mt-6 space-y-3 text-[15.5px] leading-[1.65] text-ink-2">
              <li>
                <b className="text-ink">1.</b> Pay PSWS by GPay, PhonePe, bank transfer, cheque or cash at the office.
              </li>
              <li>
                <b className="text-ink">2.</b> Send the payment screenshot to the office on WhatsApp, with your name and what it is for.
              </li>
              <li>
                <b className="text-ink">3.</b> The PSWS Accountant finds it in the bank and sends you the numbered receipt on WhatsApp.
              </li>
            </ol>
            <div className="mt-6 flex flex-wrap gap-4">
              {wa && <Onward href={whatsAppHref(wa, waText)} label="Send the screenshot on WhatsApp" tone="maroon" />}
              <Onward href="/erp/login" label="A member? Record it in your portal" note="the form fills itself from the screenshot" />
            </div>
          </div>
          <div className="space-y-6">
            <Panel>
              <div className="p-6">
                <div className="label label-brass">Living abroad?</div>
                <p className="mt-2 text-[15.5px] leading-[1.65] text-ink-2">
                  Give it to a PSWS member in India, family or a friend. They pay it in from their Indian account and record it in
                  your name, and the receipt is made out to you. The Society does not receive money from abroad.
                </p>
              </div>
            </Panel>
            <Panel>
              <div className="p-6">
                <div className="label label-brass">Receipts</div>
                <p className="mt-2 text-[15.5px] leading-[1.65] text-ink-2">
                  Every gift gets a numbered receipt on the Society&apos;s letterhead, sent on WhatsApp. Members also see every
                  receipt and a running passbook in their portal, and can ask for a statement for any period.
                </p>
              </div>
            </Panel>
            <Panel>
              <div className="p-6">
                <div className="label label-brass">Zakat in Ramadan</div>
                <p className="mt-2 text-[15.5px] leading-[1.65] text-ink-2">
                  The Zakat collection runs through Ramadan each year, and the members&apos; portal shows the collection as it
                  comes in: what is in the bank, what has been promised, and from where.
                </p>
                <Link href="/members" className="mt-3 inline-block text-[14px] font-semibold uppercase tracking-[0.1em] text-ink-2 hover:text-maroon">
                  The members&apos; portal →
                </Link>
              </div>
            </Panel>
          </div>
        </div>
      </Section>
    </>
  );
}
