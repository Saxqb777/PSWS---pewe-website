import { PageHead, Section, Panel, SectionHead, Onward } from "@/components/ui/primitives";
import { SOCIETY } from "@/lib/site";
import { officeWhatsApp, whatsAppHref } from "@/lib/erp/bank";

export const metadata = { title: "Members" };
export const dynamic = "force-dynamic";

const CAN = [
  { head: "Give, and get the receipt at once", text: "Pay PSWS the usual way, add the payment screenshot, and the form fills itself. The Accountant confirms it against the bank and your numbered receipt is in your passbook." },
  { head: "Your passbook", text: "Every rupee you gave, and every receipt, in one place. A statement for any period, on the Society's letterhead, ready to download." },
  { head: "Appeals and the Ramadan collection", text: "Give to an appeal, or make a commitment to give later. See the collection as it comes in: what is in the bank, what is promised, from where." },
  { head: "Notices and meetings", text: "Every notice from the office, the minutes of meetings, and a reply button for whether you are coming." },
  { head: "Votes", text: "When the committee puts a question to the members, vote from your phone." },
  { head: "Your name, your choice", text: "Your gift shows to other members with your name, or without it: you tick the box." },
];

export default function MembersPage() {
  const wa = officeWhatsApp();
  return (
    <>
      <PageHead
        overline="Members"
        title="Every member has a portal."
        hinglish="Har member ka apna portal"
        lede="If you are from Pewe, or your family is, you can be a member of the Society. Members have their own page: their receipts, the appeals that are open, the notices, and the accounts."
      />
      <Section>
        <div className="grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-3">
          {CAN.map((c) => (
            <div key={c.head} className="bg-paper p-6">
              <div className="text-[16.5px] font-semibold text-ink">{c.head}</div>
              <p className="mt-2 text-[15px] leading-[1.65] text-ink-2">{c.text}</p>
            </div>
          ))}
        </div>
      </Section>
      <section className="border-y-2 border-ink bg-paper-2">
        <div className="mx-auto w-full max-w-[1320px] px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
          <SectionHead overline="Getting in" title="Your PSWS number, then your password." hinglish="Andar kaise aayen" lede="The office gives every member a PSWS number and a one-time link on WhatsApp. Open the link, set your own password, and you are in. After that, sign in with your mobile number." />
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <Panel>
              <div className="p-6">
                <div className="label label-brass">Already have your link or password</div>
                <div className="mt-4">
                  <Onward href="/erp/login" label="Sign in to the portal" tone="maroon" />
                </div>
              </div>
            </Panel>
            <Panel>
              <div className="p-6">
                <div className="label label-brass">Not yet a member, or no link yet</div>
                <p className="mt-2 text-[15.5px] leading-[1.65] text-ink-2">
                  Message the office with your name, your family&apos;s house in Pewe, and your mobile number. The office checks and sends your link.
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {wa ? (
                    <Onward href={whatsAppHref(wa, "Assalamu alaikum. I would like to join the PSWS members' portal. Name: ____  House in Pewe: ____  Mobile: ____")} label="Message the office on WhatsApp" />
                  ) : (
                    <a href={SOCIETY.phoneHref} className="num text-[15px] text-ink hover:text-maroon">
                      {SOCIETY.phone}
                    </a>
                  )}
                </div>
              </div>
            </Panel>
          </div>
          <p className="mt-8 max-w-2xl text-[14.5px] leading-[1.65] text-ink-3">
            Your mobile number and what you give are seen by the office and, if you choose, by other members. They are never shown on
            this public website, and the Society never shares them.
          </p>
        </div>
      </section>
    </>
  );
}
