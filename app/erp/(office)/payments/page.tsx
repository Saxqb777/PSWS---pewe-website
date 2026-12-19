import Link from "next/link";
import { requireAccountant } from "@/lib/erp/auth";
import { paidNotes, type PaidNote } from "@/lib/erp/paid";
import { PAID_FUNDS } from "@/lib/paid";
import { boardDate } from "@/lib/board";
import { inr, showPhone, showWhen } from "@/lib/erp/labels";
import { GREETING, smsLink, waLink } from "@/components/site/contact-links";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { Empty, PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { notFoundAction } from "./actions";

export const metadata = { title: "Payments to find" };

const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);

/** What the donor is told when their payment cannot be found. */
const notFoundText = (n: PaidNote) =>
  `${GREETING}\n\nThank you for your gift to PSWS. We could not find your payment of ${inr(n.amount_paise)} (reference ${n.reference}) in the PSWS bank account yet. Please send the payment screenshot here, or call the office.`;

/** "I have paid" from the Donate page: the Accountant finds each in the bank and makes the receipt, or marks it not found. */
export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ show?: string; marked?: string }> }) {
  await requireAccountant();
  const sp = await searchParams;
  const done = sp.show === "done";
  const notes = await paidNotes(!done);
  return (
    <>
      <PageHead
        title="Payments to find"
        sub="Donors who filled in the form on the Donate page. Find each in the bank statement, then make the receipt from it. If it is not there, mark it not found and tell them."
      />
      <nav className={styles.tabs} aria-label="Show">
        <Link href="/erp/payments" aria-current={!done ? "page" : undefined}>
          To find{!done && notes.length ? ` (${notes.length})` : ""}
        </Link>
        <Link href="/erp/payments?show=done" aria-current={done ? "page" : undefined}>
          Checked
        </Link>
      </nav>
      {sp.marked && <p className={styles.formDone}>Marked not found. Now tell them, on WhatsApp or SMS, below.</p>}
      {notes.length === 0 ? (
        <Empty>{done ? "Nothing checked yet." : "Nothing to find. New ones from the Donate page appear here, and your phone is told."}</Empty>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {notes.map((n) => (
            <article key={n.id} className={styles.card} style={{ minWidth: 0, overflowWrap: "anywhere" }}>
              <p style={{ margin: 0 }}>
                <b style={{ fontSize: 19 }}>{inr(n.amount_paise)}</b> · {PAID_FUNDS[n.fund].en}
                <span className={styles.muted}> · paid {boardDate(n.paid_on)} · sent {showWhen(n.created_at)}</span>
                {n.status === "waiting" && daysSince(n.created_at) >= 2 && (
                  <span style={{ marginLeft: 8, color: "#a4472b", fontWeight: 600 }}>Waiting {daysSince(n.created_at)} days</span>
                )}
              </p>
              <p style={{ margin: "6px 0 0" }}>
                Reference <b style={{ fontFamily: "var(--mono, monospace)" }}>{n.reference}</b>
              </p>
              <p style={{ margin: "6px 0 0" }}>
                {n.name} · <a href={`tel:+${n.phone}`}>{showPhone(n.phone)}</a> ·{" "}
                <a href={waLink(n.phone, `${GREETING}\n\n`)} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
                {n.shot && (
                  <>
                    {" · "}
                    <a href={`/erp/file/${n.shot}`} target="_blank" rel="noopener noreferrer">
                      Open the screenshot
                    </a>
                  </>
                )}
              </p>
              {n.status === "waiting" ? (
                <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                  <Link href={`/erp/money/in/new?paid=${n.id}`} className={styles.btn} style={{ justifySelf: "start" }}>
                    Found it: make the receipt
                  </Link>
                  <ErpForm action={notFoundAction.bind(null, n.id)} className={styles.form}>
                    <Field label="Not in the bank?" hint="Optional note" name="note" wide>
                      <input name="note" maxLength={300} autoComplete="off" />
                    </Field>
                    <Submit quiet>Mark not found</Submit>
                  </ErpForm>
                </div>
              ) : (
                <p className={styles.muted} style={{ margin: "10px 0 0" }}>
                  <b>{n.status === "found" ? "Found" : "Not found"}</b>
                  {n.checked_by_name && ` by ${n.checked_by_name}`}
                  {n.checked_at && `, ${showWhen(n.checked_at)}`}
                  {n.check_note && ` · ${n.check_note}`}
                  {n.money_in_id && (
                    <>
                      {" · "}
                      <Link href={`/erp/money/in/${n.money_in_id}`}>the receipt</Link>
                    </>
                  )}
                  {n.status === "not_found" && (
                    <>
                      {" · Tell them: "}
                      <a href={waLink(n.phone, notFoundText(n))} target="_blank" rel="noopener noreferrer">
                        WhatsApp
                      </a>
                      {" · "}
                      <a href={smsLink(n.phone, notFoundText(n))}>SMS</a>
                    </>
                  )}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
