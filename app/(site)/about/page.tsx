import Link from "next/link";
import { PageHead, Container, Section, Panel, Stat, DefRow, JaliRule, SectionHead, Onward } from "@/components/ui/primitives";
import { Seal } from "@/components/seal";
import { SOCIETY } from "@/lib/site";
import { COMMITTEES, COMMITTEE_WORK, ELECTION, MEETING_DATE, MEMBERS_WITHOUT_OFFICE, OFFICE_BEARERS, ROLL } from "@/lib/committee";
import { STATEMENT } from "@/lib/record";

export const metadata = { title: "The Society" };

const HOW_IT_RUNS = [
  {
    head: "Every rupee has a receipt",
    text: "Money reaches PSWS by UPI, bank transfer, cheque or cash, and the PSWS Accountant records each gift with a numbered receipt against the fund it is for: Zakat, Donation or Village Work. The receipt goes to the giver on WhatsApp.",
  },
  {
    head: "Nothing is changed quietly",
    text: "A receipt or a payment, once made, is never edited or deleted by one person. A change needs the written approval of every approver on the committee, and the record of what changed stays.",
  },
  {
    head: "Help is decided by the committee",
    text: "A family's request for medical, school or monthly help is decided by the Zakat Committee on what is needed and the bill in front of it. The family's name stays private: the committee sees a code, and only the Accountant and the Head of the Zakat Committee see who it is.",
  },
  {
    head: "Money goes where the need is",
    text: "Hospital bills are paid to the hospital. School and college fees are paid to the school or college. Monthly help goes by bank transfer to the household's own account.",
  },
  {
    head: "The books are open to members",
    text: "Every member has a portal with their own receipts and passbook, the appeals that are open, the notices, and the accounts as they stand.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHead
        overline="The Society"
        title="A village society, run with its books open."
        hinglish="Society ke baare mein"
        lede={`Pewe Social Welfare Society is the registered public trust of Pewe, Taluka Guhagar, District Ratnagiri. Since ${SOCIETY.foundedYear} it has collected Zakat and donations from Pewe's people at home and abroad, helped families in need, and carried the village's own works: water, roads, lights and wells.`}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
          <div className="max-w-2xl space-y-5 text-[17px] leading-[1.78] text-ink-2">
            <p>
              Pewe sits inland of Guhagar, on the Konkan coast. Like most villages here, a good share of its working people are
              not in it: they are in Mumbai, in the Gulf, or further, and they have been sending money home for a generation.
            </p>
            <p>
              The Society gives that money one door and one book. What comes in is receipted. What goes out is decided by an
              elected committee and paid, wherever possible, straight to the hospital, the school or the household. The record
              is kept in the Society&apos;s own office system, and every member can see it.
            </p>
            <p>
              On {ELECTION.date} the village elected a committee of {ROLL.total}, with a turnout of {ELECTION.turnout}. On{" "}
              {MEETING_DATE} that committee appointed its office bearers for two years.
            </p>
          </div>

          <div>
            <Panel tone="sunk">
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <Seal size={64} />
                  <div>
                    <div className="display text-[18px] leading-tight">{SOCIETY.name}</div>
                    <div className="marathi mt-1 text-[14.5px] text-ink-2">{SOCIETY.nameMarathi}</div>
                    <div dir="rtl" lang="ur" className="mt-1 text-[15.5px] text-ink-2">
                      {SOCIETY.nameUrdu}
                    </div>
                  </div>
                </div>
                <dl className="mt-6">
                  <DefRow term="Public Trust Reg.">{SOCIETY.registrationNo}</DefRow>
                  <DefRow term="Society Reg.">{SOCIETY.societyRegNo}</DefRow>
                  <DefRow term="Established">{SOCIETY.foundedYear}</DefRow>
                  <DefRow term="Registered office">
                    {SOCIETY.address.line1}, {SOCIETY.address.line2},
                    <br />
                    {SOCIETY.address.line3}, {SOCIETY.address.state} {SOCIETY.address.pin}
                  </DefRow>
                  <DefRow term="Office">
                    <a href={SOCIETY.phoneHref} className="num hover:text-maroon">
                      {SOCIETY.phone}
                    </a>
                  </DefRow>
                </dl>
              </div>
            </Panel>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              <Stat label="Registered members" value={ELECTION.registered} sub={`${ELECTION.voted} voted in the election of ${ELECTION.date}`} />
              <Stat label="Households on monthly help" value={String(STATEMENT.stipendHouseholds)} sub="Paid by bank transfer to their own account, every month" tone="maroon" />
            </div>
          </div>
        </div>
      </Section>

      {/* ---------------- COMMITTEE ---------------- */}
      <section className="border-y-2 border-ink bg-paper-2">
        <Container className="py-14 sm:py-16">
          <SectionHead
            overline="The committee"
            title="Who carries which responsibility."
            hinglish="Kaun kya sambhalta hai"
            lede={`Elected by the village on ${ELECTION.date}. The office bearers were appointed unanimously on ${MEETING_DATE}, for two years, with a review of the work after the first.`}
          />

          <div className="mt-10 grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-3">
            {OFFICE_BEARERS.map((o) => (
              <div key={o.post} className="bg-paper p-6">
                <div className="label label-maroon">{o.post}</div>
                <div className="display mt-3 text-[18px] leading-tight">{o.name}</div>
              </div>
            ))}
          </div>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr]">
            <div>
              <div className="label label-brass">The three committees</div>
              <ul className="mt-3 border-t border-rule">
                {COMMITTEES.map((c) => (
                  <li key={c.head} className="border-b border-rule py-3.5">
                    <div className="text-[16px] font-semibold text-ink">{c.head}</div>
                    <div className="text-[14.5px] text-ink-3">Led by {c.lead}</div>
                    <p className="mt-1 text-[15px] leading-[1.6] text-ink-2">
                      {c.head === "Zakat Committee"
                        ? COMMITTEE_WORK.zakat
                        : c.head === "Development Committee"
                          ? COMMITTEE_WORK.development
                          : "Advises the committee on the matters it brings to it."}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <div className="label label-brass">Members of the committee</div>
              <ul className="mt-3 grid grid-cols-1 gap-x-6 border-t border-rule sm:grid-cols-2">
                {MEMBERS_WITHOUT_OFFICE.map((n) => (
                  <li key={n} className="border-b border-rule py-2.5 text-[15.5px] text-ink">
                    {n}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[14.5px] leading-[1.6] text-ink-3">
                Every elected member takes part in the work of whichever committee needs them.
              </p>
            </div>
          </div>

          <div className="mt-10">
            <Onward href="/minutes" label="Read the minutes" note={`Management Committee, ${MEETING_DATE}`} />
          </div>
        </Container>
      </section>

      {/* ---------------- HOW IT RUNS ---------------- */}
      <Section>
        <SectionHead
          overline="How the Society runs"
          title="Five rules the office keeps."
          hinglish="Daftar ke paanch usool"
          lede="The Society's own office system keeps the record. These are the rules it is built on."
        />
        <ol className="mt-10 max-w-3xl">
          {HOW_IT_RUNS.map((r, i) => (
            <li key={r.head} className="grid grid-cols-[auto_1fr] gap-6 border-t border-rule py-5 sm:gap-10">
              <div className="num text-[20px] leading-none text-maroon">{String(i + 1).padStart(2, "0")}</div>
              <div>
                <div className="text-[16.5px] font-semibold text-ink">{r.head}</div>
                <p className="mt-1.5 text-[16px] leading-[1.7] text-ink-2">{r.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-2 rule-strong" />
        <div className="mt-8 flex flex-wrap gap-4">
          <Onward href="/give" label="Zakat & Give" tone="maroon" />
          <Onward href="/members" label="The members' portal" />
          <Link href="/accounts" className="inline-flex items-center text-[14px] font-semibold uppercase tracking-[0.1em] text-ink-2 hover:text-maroon">
            The accounts →
          </Link>
        </div>
        <div className="mt-10">
          <JaliRule className="max-w-xs" />
        </div>
      </Section>
    </>
  );
}
