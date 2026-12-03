import { SOCIETY } from "@/lib/site";
import { SALAM } from "@/components/site/contact-links";
import { officeWhatsApp, whatsAppHref } from "@/lib/erp/bank";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";

export const metadata = { title: "Members" };
export const dynamic = "force-dynamic";

const CAN = [
  {
    head: "Give, and get the receipt at once.",
    text: "Pay PSWS the usual way, add the payment screenshot, and the form fills itself. The Accountant confirms it against the bank and your numbered receipt lands in your passbook.",
  },
  {
    head: "Your passbook.",
    text: "Every rupee you gave and every receipt, in one place. A statement for any period, on the Society's letterhead, ready to download.",
  },
  {
    head: "Appeals and the Ramadan collection.",
    text: "Give to an appeal, or make a commitment to give later. See the collection as it comes in: what is in the bank, what is promised, from where.",
  },
  {
    head: "Notices and meetings.",
    text: "Every notice from the office, the minutes of meetings, and a reply button for whether you are coming.",
  },
  {
    head: "Votes.",
    text: "When the committee puts a question to the members, vote from your phone.",
  },
  {
    head: "Your name, your choice.",
    text: "Your gift shows to other members with your name, or without it: you tick the box. Nothing is shown on this public website.",
  },
];

const EXAMPLE = [
  { date: "15 Apr 2026", what: "Village Work", how: "UPI", amount: "₹2,000" },
  { date: "2 Mar 2026", what: "Zakat · Ramadan", how: "Bank transfer", amount: "₹10,000" },
  { date: "18 Nov 2025", what: "Donation", how: "Cash at the office", amount: "₹500" },
];

export default function MembersPage() {
  const wa = officeWhatsApp();
  return (
    <>
      <section className={`${pewe.section} ${p.head}`}>
        <div className={p.headGrid}>
          <div>
            <p className={pewe.eyebrow}>Members · Har member ka apna portal</p>
            <h1 className={p.title}>
              Every member has <em>a page of their own.</em>
            </h1>
            <p className={pewe.text}>
              If you are from Pewe, or your family is, you can be a member of the Society. Members have their own page:
              their receipts and passbook, the appeals that are open, the notices, the votes, and the accounts as they
              stand.
            </p>
            <div className={p.headActions}>
              <a className={pewe.primary} href="/erp/login">
                Sign in
              </a>
              <a className={pewe.secondary} href="#join">
                Not a member yet
              </a>
            </div>
          </div>
          <div className={p.passbook} aria-label="An example passbook">
            <div className={p.passbookHead}>
              <b>Passbook</b>
              <span>Member P-____</span>
            </div>
            <span className={p.stamp}>Example</span>
            <table className={p.passbookTable}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>For</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {EXAMPLE.map((r) => (
                  <tr key={r.date}>
                    <td>{r.date}</td>
                    <td>
                      {r.what}
                      <span className={p.passbookHow}>{r.how} · receipt sent</span>
                    </td>
                    <td>{r.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className={p.passbookFoot}>
              <span>Statement for any period, on the letterhead</span>
              <b>₹12,500</b>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ what you can do */}
      <section className={`${pewe.section} ${pewe.sectionAlt}`}>
        <div>
          <p className={pewe.eyebrow}>In the portal · Portal mein kya hai</p>
          <h2 className={pewe.sectionTitle}>Six things a member can do from their phone.</h2>
          <ul className={p.can}>
            {CAN.map((c) => (
              <li key={c.head}>
                <h3 className={p.canHead}>{c.head}</h3>
                <p className={p.canText}>{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ------------------------------------------------ getting in */}
      <section id="join" className={pewe.section}>
        <div>
          <p className={pewe.eyebrow}>Getting in · Andar kaise aayen</p>
          <h2 className={pewe.sectionTitle}>Your PSWS number, then your password.</h2>
          <p className={pewe.text}>
            The office gives every member a PSWS number and a one-time link on WhatsApp. Open the link, set your own
            password, and you are in. After that, sign in with your mobile number.
          </p>
          <div className={p.twoPlates}>
            <div className={pewe.plate}>
              <p className={p.plateTitle}>Already have your link or password</p>
              <p className={p.plateText}>Sign in with your mobile number. If you have forgotten the password, the office sends a new link.</p>
              <div className={p.plateActions}>
                <a className={pewe.primary} href="/erp/login">
                  Sign in to the portal
                </a>
              </div>
            </div>
            <div className={pewe.plate}>
              <p className={p.plateTitle}>Not yet a member, or no link yet</p>
              <p className={p.plateText}>
                Message the office with your name, your family&rsquo;s house in Pewe, and your mobile number. The office
                checks and sends your link.
              </p>
              <div className={p.plateActions}>
                {wa ? (
                  <a
                    className={pewe.secondary}
                    href={whatsAppHref(
                      wa,
                      `${SALAM}\n\nI would like to join the PSWS members' portal. Name: ____  House in Pewe: ____  Mobile: ____`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Message the office on WhatsApp
                  </a>
                ) : (
                  <a className={pewe.secondary} href={SOCIETY.phoneHref}>
                    Call the office · {SOCIETY.phone}
                  </a>
                )}
              </div>
            </div>
          </div>
          <p className={p.small}>
            Your mobile number and what you give are seen by the office and, if you choose, by other members. They are
            never shown on this public website, and the Society never shares them.
          </p>
        </div>
      </section>
    </>
  );
}
