import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { portalOn } from "@/lib/erp/flags";
import { ASK_YES_NEEDED, asksForApprover, listPortalMembers, officeAsks, openMessages, pledgeAmount, pledgesToCheck, duplicateRefs } from "@/lib/erp/portal";
import { waLink } from "@/lib/erp/form-state";
import { GREETING } from "@/lib/site";
import { ASK_KINDS, HEADS, foreign, handlesMoney, howPaid, inr, labelOf, oneGiver, showDate, showPhone, showWhen, todayIST } from "@/lib/erp/labels";
import { AmountInput, ErpForm, Field, Submit } from "@/components/erp/form";
import { Empty, PageHead, Section } from "@/components/erp/ui";
import { DateInput } from "@/components/erp/date-input";
import styles from "@/components/erp/erp.module.css";
import { foundPayment, messageIsDone, paymentNotFound } from "./actions";

export const metadata = { title: "Members' portal" };

/** What the members' portal is waiting on the office for: approvals, payments to find in the bank, messages. */
export default async function OfficePortal({ searchParams }: { searchParams: Promise<{ found?: string; notfound?: string }> }) {
  const u = await requireUser("editor");
  if (!portalOn()) notFound();
  const sp = await searchParams;
  const money = handlesMoney(u);
  const [toApprove, toCheck, open, waiting, messages] = await Promise.all([
    asksForApprover(u.id),
    pledgesToCheck(),
    officeAsks(["live"]),
    officeAsks(["waiting"]),
    openMessages(),
  ]);
  // the same payment number told twice, or already on a receipt: the Accountant is warned before making another
  const dups = await duplicateRefs(toCheck.map((x) => x.reference));
  // the member's mobile, so the office can answer the message straight away
  const phoneOf = new Map(messages.length ? (await listPortalMembers()).map((m) => [m.id, m.phone] as const) : []);
  // waiting asks this person does not vote on: still shown, so they can open them
  const mine = new Set(toApprove.map((a) => a.id));
  const othersWaiting = waiting.filter((a) => !mine.has(a.id));

  return (
    <>
      <PageHead title="Members' portal" sub="Every member's own page: what they give, their asks, and what the office must check.">
        <Link href="/erp/portal/members" className={styles.btnQuiet}>
          Members and their numbers
        </Link>
        <Link href="/erp/live" className={styles.btnQuiet}>
          Live screen
        </Link>
      </PageHead>

      {sp.found && (
        <p className={styles.formDone}>
          Found. Receipt {sp.found} is made: it counts towards the ask and is in their passbook.
        </p>
      )}
      {sp.notfound && <p className={styles.formDone}>Saved. They see your note on their portal.</p>}

      {/* the count sits in its own element, so the language switch can still match the heading */}
      <h2 className={styles.h2}>
        <span>
          Asks waiting for your approval
          {toApprove.length ? <span className={styles.muted}> ({toApprove.length})</span> : null}
        </span>
      </h2>
      {toApprove.length ? (
        <ul className={styles.list}>
          {toApprove.map((a) => (
            <li key={a.id} className={styles.row}>
              <Link href={`/erp/portal/asks/${a.id}`} className={styles.rowLink}>
                <span className={styles.rowMain}>
                  <span className={styles.rowTitle}>{a.title}</span>
                  <span className={styles.rowMeta}>
                    {ASK_KINDS[a.kind].en} · from {a.asked_by_name} · {a.yes} of {ASK_YES_NEEDED} said yes
                  </span>
                </span>
                <span className={styles.rowAmt}>{a.target_paise ? inr(a.target_paise) : ""}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>Nothing waits for your approval.</Empty>
      )}

      <h2 className={styles.h2}>
        <span>
          Payments to find in the bank
          {toCheck.length ? <span className={styles.muted}> ({toCheck.length})</span> : null}
        </span>
      </h2>
      {toCheck.length ? (
        <div style={{ display: "grid", gap: 12 }}>
          {toCheck.map((x) => (
            <div key={x.id} className={styles.card}>
              <p style={{ margin: 0 }}>
                <b>{pledgeAmount(x)}</b> from{" "}
                {oneGiver(x) ? (
                  <>
                    <b>{oneGiver(x)}</b>
                    {x.country && x.country !== "India" ? ` (lives in ${x.country})` : ""}, paid in by <b>{x.member_name}</b> ({x.member_no})
                  </>
                ) : (
                  <>
                    <b>{x.member_name}</b> ({x.member_no})
                    {x.country && x.country !== "India" ? `, lives in ${x.country}` : ""}
                  </>
                )}{" "}
                · {howPaid(x.method, x.method_other, x.bank_name, true)}
                {x.reference ? ` ${x.reference}` : ""} · sent {showDate(x.sent_on)}
              </p>
              <p className={styles.note} style={{ margin: "4px 0 10px" }}>
                For {x.ask_title ?? labelOf(HEADS, x.head, x.head_other)} · told us {showWhen(x.created_at)}
                {x.collected && !oneGiver(x) && (
                  <>
                    <br />
                    <b>Collected from {x.people ? `${x.people} ${x.people === 1 ? "person" : "people"}` : "others"}</b>
                    {x.givers?.length ? `: ${x.givers.join(", ")}` : x.givers_note ? `: ${x.givers_note}` : ""}
                  </>
                )}
              </p>
              {dups.get(x.reference ?? "") && (
                <p className={styles.err} style={{ margin: "0 0 10px" }}>
                  Same payment number {x.reference}: {dups.get(x.reference ?? "")}. Check before making a receipt.
                </p>
              )}
              {x.proof_id && !money ? (
                <p className={styles.note} style={{ margin: "0 0 10px" }}>
                  Screenshot attached. The Accountant sees it.
                </p>
              ) : x.proof_id ? (
                <a href={`/erp/file/${x.proof_id}`} target="_blank" rel="noopener noreferrer" className={styles.proofBig}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a private picture, served behind the sign-in */}
                  <img src={`/erp/file/${x.proof_id}`} alt={`Payment screenshot from ${x.member_name}`} loading="lazy" />
                  <span>Their screenshot · tap to open it full size and zoom</span>
                </a>
              ) : (
                <p className={styles.note} style={{ margin: "0 0 10px" }}>
                  No screenshot was attached. Check the amount, the date and the reference against the bank.
                </p>
              )}
              {money ? (
                <>
                  <ErpForm action={foundPayment.bind(null, x.id)}>
                    <Field label="Day it reached the bank" hint="As the statement shows it" name="on_date">
                      <DateInput name="on_date" defaultValue={x.sent_on} max={todayIST()} />
                    </Field>
                    {x.amount_paise == null && (
                      <AmountInput
                        name="rupees"
                        label="Rupees that arrived"
                        hint={`For ${foreign(x.sent_amount, x.currency)}, as the bank shows it`}
                      />
                    )}
                    <div className={styles.actions}>
                      <Submit>Found it: make the receipt</Submit>
                    </div>
                  </ErpForm>
                  <details style={{ marginTop: 10 }}>
                    <summary className={styles.link} style={{ cursor: "pointer" }}>
                      Not in the bank?
                    </summary>
                    <ErpForm action={paymentNotFound.bind(null, x.id)}>
                      <Field label="What should they check?" hint="They see this" name="note" wide>
                        <input name="note" autoComplete="off" />
                      </Field>
                      <div className={styles.actions}>
                        <Submit quiet>Tell them it is not found</Submit>
                      </div>
                    </ErpForm>
                  </details>
                </>
              ) : (
                <p className={styles.note} style={{ margin: 0 }}>
                  Waiting for the PSWS Accountant to find it in the bank.
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <Empty>No payments to check.</Empty>
      )}

      <Section title="Open asks" />
      {open.length ? (
        <ul className={styles.list}>
          {open.map((a) => (
            <li key={a.id} className={styles.row}>
              <Link href={`/erp/portal/asks/${a.id}`} className={styles.rowLink}>
                <span className={styles.rowMain}>
                  <span className={styles.rowTitle}>{a.title}</span>
                  <span className={styles.rowMeta}>
                    {ASK_KINDS[a.kind].en}
                    {a.kind === "help" ? " · private" : ` · ${a.givers} gave`}
                    {a.closes_on ? ` · until ${showDate(a.closes_on)}` : ""}
                  </span>
                </span>
                <span className={styles.rowAmt}>
                  {a.kind === "help" ? "" : `${inr(a.raised_paise)}${a.target_paise ? ` / ${inr(a.target_paise)}` : ""}`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No ask is open.</Empty>
      )}

      {othersWaiting.length > 0 && (
        <>
          <Section title="Waiting for the approvers" />
          <ul className={styles.list}>
            {othersWaiting.map((a) => (
              <li key={a.id} className={styles.row}>
                <Link href={`/erp/portal/asks/${a.id}`} className={styles.rowLink}>
                  <span className={styles.rowMain}>
                    <span className={styles.rowTitle}>{a.title}</span>
                    <span className={styles.rowMeta}>
                      {ASK_KINDS[a.kind].en} · from {a.asked_by_name} · {a.yes} of {ASK_YES_NEEDED} said yes
                    </span>
                  </span>
                  <span className={styles.rowAmt}>{a.target_paise ? inr(a.target_paise) : ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2 className={styles.h2}>
        <span>
          Messages from members
          {messages.length ? <span className={styles.muted}> ({messages.length})</span> : null}
        </span>
      </h2>
      {messages.length ? (
        <ul className={styles.list}>
          {messages.map((m) => (
            <li key={m.id} className={styles.row}>
              <div className={styles.rowStatic}>
                <span className={styles.rowMain}>
                  <span className={styles.rowTitle}>
                    {m.member_name} ({m.member_no})
                  </span>
                  <span className={styles.rowMeta}>
                    {m.body} · {showWhen(m.at)}
                  </span>
                </span>
              </div>
              <div className={styles.actions} style={{ paddingBottom: 10 }}>
                {phoneOf.get(m.member_id) && (
                  <>
                    <a
                      href={waLink(phoneOf.get(m.member_id)!, `${GREETING} ${m.member_name},\n\nYou wrote to PSWS: "${m.body}"\n\n`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.btn}
                    >
                      Reply on WhatsApp
                    </a>
                    <a href={`tel:+${phoneOf.get(m.member_id)}`} className={styles.btnQuiet}>
                      Ring {showPhone(phoneOf.get(m.member_id))}
                    </a>
                  </>
                )}
                <form action={messageIsDone.bind(null, m.id)}>
                  <button type="submit" className={styles.btnQuiet}>
                    Done
                  </button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No messages.</Empty>
      )}
    </>
  );
}
