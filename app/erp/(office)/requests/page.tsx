import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { ENQUIRY_STATUS, OPEN_STATUSES, getEnquiry, heldCount, heldEnquiries, listEnquiries, requestNo, ringNumber, whereText, type Enquiry } from "@/lib/erp/enquiry";
import { GREETING, smsLink, waLink } from "@/components/site/contact-links";
import { LIVE_URL } from "@/lib/site";
import { toldMessage } from "@/lib/request-text";
import { enquiryPictures } from "@/lib/erp/files";
import { KINDS, canDo, handlesMoney, inr, labelOf, showDate, showPhone, showWhen } from "@/lib/erp/labels";
import { WHO_SEES, maskRequest, seesNames } from "@/lib/erp/privacy";
import { listRequests } from "@/lib/erp/data";
import { AmountInput, Chips, ErpForm, Field, Submit } from "@/components/erp/form";
import { Empty, PageHead, Section } from "@/components/erp/ui";
import { SendButton } from "@/components/erp/send-button";
import styles from "@/components/erp/erp.module.css";
import { decideRequest, rangBack, releaseRequest, requestDone, toldRequest } from "./actions";

export const metadata = { title: "Requests" };

/** Whole days since a time. */
const daysSince = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);

/** For the committee's WhatsApp group: what the help is for and where, never who. */
const groupText = (e: Enquiry) =>
  `${GREETING}\n\nA request for help has come to PSWS: *${KINDS[e.kind].en}*${whereText(e) ? `, from ${whereText(e)}` : ""} (${requestNo(e.id)}).\nThe Management can see it in the office: ${LIVE_URL}/erp/requests`;

const chip = (s: Enquiry["status"]) =>
  `${styles.status} ${s === "waiting" ? styles.stWait : s === "declined" ? styles.stNo : styles.stOk}`;

/** Requests for help, each on its own: from the website or typed in. Ring back, decide, pay, done. */
export default async function RequestsPage({ searchParams }: { searchParams: Promise<{ show?: string; new?: string; q?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  // a link to one request (from the history): open the tab it is on, at its card
  if (sp.q) {
    const one = await getEnquiry(Number(sp.q) || 0);
    if (one) {
      const tab = one.held_at && one.status === "waiting" ? "?show=held" : OPEN_STATUSES.includes(one.status) ? "" : "?show=done";
      redirect(`/erp/requests${tab}#q${one.id}`);
    }
  }
  const closed = sp.show === "done";
  const held = sp.show === "held";
  const sees = seesNames(u);
  const editor = canDo(u.role, "editor");
  const money = handlesMoney(u);
  const [list, nHeld, familyAll] = await Promise.all([
    held ? heldEnquiries() : listEnquiries(!closed),
    heldCount(),
    // a request added on a family's page lives with the family; show it here too, so nothing waits unseen
    !closed && !held ? listRequests({ open: true }) : Promise.resolve([]),
  ]);
  const familyWaiting = familyAll.map((r) => maskRequest(r, sees));
  const pictures = sees ? Object.fromEntries(await Promise.all(list.map(async (e) => [e.id, await enquiryPictures(e.id)] as const))) : {};

  return (
    <>
      <PageHead
        title="Requests"
        sub="Help asked for a person, from the website or typed in here. Ring back, decide, and pay the college or the hospital straight."
      >
        {editor && (
          <Link href="/erp/requests/new" className={styles.btn}>
            + Add a request
          </Link>
        )}
      </PageHead>

      {sp.new && <p className={styles.formDone}>Saved as request {requestNo(Number(sp.new))}.</p>}

      {!sees && (
        <p className={`${styles.banner} ${styles.note}`}>
          The name and number on a request are seen only by {WHO_SEES}. Everyone else sees what the help is for.
        </p>
      )}

      <nav className={styles.tabs} aria-label="Show">
        <Link href="/erp/requests" aria-current={!closed && !held ? "page" : undefined}>
          Open
        </Link>
        <Link href="/erp/requests?show=held" aria-current={held ? "page" : undefined}>
          Held by the check{nHeld ? ` (${nHeld})` : ""}
        </Link>
        <Link href="/erp/requests?show=done" aria-current={closed ? "page" : undefined}>
          Paid and done
        </Link>
      </nav>

      {familyWaiting.length > 0 && (
        <>
          <Section title="Families waiting for a decision" link={{ href: "/erp/families", label: "Families" }} />
          <ul className={styles.list} style={{ marginBottom: 22 }}>
            {familyWaiting.map((r) => (
              <li key={r.id} className={styles.row}>
                <Link href={`/erp/families/${r.family_id}`} className={styles.rowLink}>
                  <span className={styles.rowMain}>
                    <span className={styles.rowTitle}>{r.family_name}</span>
                    <span className={styles.rowMeta}>
                      {labelOf(KINDS, r.kind, r.kind_other)} · asked {showDate(r.asked_on)}
                      {r.status === "approved" && <span className={`${styles.tag} ${styles.tagIn}`}>approved, to pay</span>}
                    </span>
                  </span>
                  <span className={styles.rowAmt}>
                    {r.approved_paise ? inr(r.approved_paise) : r.asked_paise ? inr(r.asked_paise) : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <Section title="Requests for help" />
        </>
      )}

      {list.length === 0 ? (
        <Empty>
          {closed
            ? "Nothing paid or closed yet."
            : held
              ? "Nothing held. Requests the check is unsure of, or thinks are not real, wait here; the Management's phones are not told."
              : "No request is open. New ones from the website appear here, and the admins' phones are told."}
        </Empty>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {list.map((e) => (
            <article key={e.id} className={styles.card} id={`q${e.id}`} style={{ minWidth: 0, overflowWrap: "anywhere" }}>
              <p style={{ margin: 0 }}>
                <b>{`${requestNo(e.id)} · ${KINDS[e.kind].en}`}</b>{" "}
                <span className={chip(e.status)} style={{ marginLeft: 6 }}>
                  {ENQUIRY_STATUS[e.status].en}
                </span>
                {whereText(e) && <span className={styles.tag} style={{ whiteSpace: "normal" }}>{whereText(e)}</span>}
                <span className={styles.tag} style={{ whiteSpace: "normal" }}>{showWhen(e.created_at)}</span>
                <span className={styles.tag} style={{ whiteSpace: "normal" }}>{e.source === "website" ? "from the website" : `typed in by ${e.created_by_name ?? "the office"}`}</span>
                {e.status === "waiting" && daysSince(e.created_at) >= 2 && (
                  <span className={styles.tag} style={{ whiteSpace: "normal", color: "#a4472b", borderColor: "#a4472b", fontWeight: 600 }}>
                    Waiting {daysSince(e.created_at)} days
                  </span>
                )}
              </p>
              {!held && e.status === "waiting" && (
                <div className={styles.actions} style={{ marginTop: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <SendButton text={groupText(e)} label="Share to the WhatsApp group" />
                  <span className={styles.muted} style={{ fontSize: 14 }}>what it is for and where, never the name</span>
                </div>
              )}
              <p style={{ margin: "6px 0 0" }}>
                {sees ? (
                  <>
                    For {e.name}
                    {e.phone && (
                      <>
                        {" "}
                        · <a href={`tel:+${e.phone}`}>{showPhone(e.phone)}</a>
                      </>
                    )}
                  </>
                ) : (
                  <span className={styles.muted}>For whom: with {WHO_SEES}.</span>
                )}
                {e.by_name ? (
                  <span className={styles.muted}>
                    {" "}
                    · written in by {sees ? e.by_name : "someone for them"}
                    {sees && e.by_phone && (
                      <>
                        , <a href={`tel:+${e.by_phone}`}>{showPhone(e.by_phone)}</a>
                        {!e.phone && " (ring this one)"}
                      </>
                    )}
                  </span>
                ) : (
                  <span className={styles.muted}> · asked for themselves</span>
                )}
                {sees && e.email && (
                  <span className={styles.muted}>
                    {" "}
                    · <a href={`mailto:${e.email}`}>{e.email}</a>
                  </span>
                )}
                {e.asked_before > 0 && <span className={styles.tag}>asked {e.asked_before} time{e.asked_before === 1 ? "" : "s"} before</span>}
              </p>
              <p style={{ margin: "10px 0 0", whiteSpace: "pre-line" }}>{e.details}</p>
              {e.check_note && (
                <p className={styles.muted} style={{ margin: "8px 0 0" }}>
                  <b>First look:</b> {e.check_verdict === "not_genuine" ? "does not look like a real request. " : e.check_verdict === "needs_more" ? "unclear what is needed. " : ""}
                  {e.check_note}
                </p>
              )}
              {held && editor && (
                <div className={styles.actions} style={{ marginTop: 12, gap: 10, flexWrap: "wrap" }}>
                  <ErpForm action={releaseRequest.bind(null, e.id)} className={styles.form}>
                    <Submit>Send to the committee</Submit>
                  </ErpForm>
                  <ErpForm action={requestDone.bind(null, e.id)} className={styles.form}>
                    <input type="hidden" name="note" value="Closed after the first look: not a real request." />
                    <Submit quiet>Close it</Submit>
                  </ErpForm>
                </div>
              )}
              {(e.pay_to || e.asked_paise) && (
                <p style={{ margin: "10px 0 0" }}>
                  {e.pay_to && (
                    <>
                      <b>To be paid:</b> {e.pay_to}
                      {e.pay_bank && <span className={styles.muted}>, {e.pay_bank}</span>}
                      {e.pay_account && <span className={styles.muted}>, a/c {e.pay_account}</span>}
                      {e.pay_ifsc && <span className={styles.muted}> IFSC {e.pay_ifsc}</span>}
                    </>
                  )}
                  {e.asked_paise && (
                    <span className={styles.tag}>asked {inr(e.asked_paise)}</span>
                  )}
                </p>
              )}
              {sees && (pictures[e.id]?.length ?? 0) > 0 && (
                <p style={{ margin: "10px 0 0", display: "flex", gap: 14, flexWrap: "wrap" }}>
                  {pictures[e.id].map((p, i) => (
                    <a key={p.id} className={styles.link} href={`/erp/file/${p.id}`} target="_blank" rel="noopener">
                      Paper {i + 1}{p.pdf ? " (PDF)" : ""} ↗
                    </a>
                  ))}
                </p>
              )}
              {e.called_at && (
                <p className={styles.muted} style={{ margin: "10px 0 0" }}>
                  Rung back {showWhen(e.called_at)}
                  {e.called_by_name ? ` by ${e.called_by_name}` : ""}
                  {e.call_note ? `: ${e.call_note}` : ""}
                </p>
              )}
              {e.decided_at && (
                <p className={styles.muted} style={{ margin: "6px 0 0" }}>
                  {e.status === "declined" ? "Not approved" : `Approved${e.approved_paise ? ` for ${inr(e.approved_paise)}` : ""}`} {showWhen(e.decided_at)}
                  {e.decided_by_name ? ` by ${e.decided_by_name}` : ""}
                  {e.decision_note ? `: ${e.decision_note}` : ""}
                </p>
              )}
              {sees && e.decided_at && (e.status === "declined" || e.status === "approved" || e.status === "paid") && ringNumber(e) && (
                <div style={{ margin: "8px 0 0" }}>
                  <b>Tell them</b>
                  <span className={styles.muted}> ({e.status === "declined" ? "it is a no, kindly" : "it is approved"}, in the language they wrote in):</span>{" "}
                  <span className={styles.actions} style={{ marginTop: 8, flexWrap: "wrap" }}>
                    <a className={styles.btnQuiet} href={waLink(ringNumber(e)!, toldMessage(e.lang ?? "en", e.status !== "declined", requestNo(e.id), e.kind))} target="_blank" rel="noopener">
                      WhatsApp
                    </a>
                    <a className={styles.btnQuiet} href={smsLink(ringNumber(e)!, toldMessage(e.lang ?? "en", e.status !== "declined", requestNo(e.id), e.kind))}>
                      SMS
                    </a>
                  </span>
                  {e.told_at ? (
                    <span className={styles.muted}>
                      {" "}· told {showWhen(e.told_at)}{e.told_by_name ? ` by ${e.told_by_name}` : ""}
                    </span>
                  ) : (
                    editor && (
                      <ErpForm action={toldRequest.bind(null, e.id)} className={styles.form}>
                        <div className={styles.actions}>
                          <Submit quiet>Mark as told</Submit>
                        </div>
                      </ErpForm>
                    )
                  )}
                </div>
              )}
              {e.voucher && (
                <p style={{ margin: "6px 0 0" }}>
                  Paid {inr(e.voucher.amount_paise)}, voucher{" "}
                  <Link className={styles.link} href={`/erp/money/out/${e.voucher.id}`}>
                    {e.voucher.voucher_no}
                  </Link>
                </p>
              )}
              {e.status === "done" && (
                <p className={styles.muted} style={{ margin: "6px 0 0" }}>
                  Done {e.closed_at ? showWhen(e.closed_at) : ""}
                  {e.closed_by_name ? ` by ${e.closed_by_name}` : ""}
                  {e.close_note ? `: ${e.close_note}` : ""}
                </p>
              )}

              {editor && e.status === "waiting" && !held && (
                <>
                  <ErpForm action={rangBack.bind(null, e.id)} className={styles.form} resetOnDone>
                    <Field label="Rang back: what was heard" hint="Optional" name="note" wide>
                      <input name="note" maxLength={300} autoComplete="off" />
                    </Field>
                    <div className={styles.actions}>
                      <Submit quiet>Rang back</Submit>
                    </div>
                  </ErpForm>
                  <ErpForm action={decideRequest.bind(null, e.id)} className={styles.form}>
                    <Chips
                      name="decision"
                      legend="The decision"
                      options={[
                        { value: "approve", en: "Approve", hi: "Manzoor" },
                        { value: "decline", en: "Not approved", hi: "Na-manzoor" },
                      ]}
                    />
                    <AmountInput name="approved" label="Amount approved" hint="What PSWS will pay" />
                    <Field label="Note" hint="Why, in a line" name="note" wide>
                      <input name="note" maxLength={300} autoComplete="off" />
                    </Field>
                    <div className={styles.actions}>
                      <Submit>Decide</Submit>
                    </div>
                  </ErpForm>
                </>
              )}
              {e.status === "approved" && (
                <div className={styles.actions} style={{ marginTop: 12 }}>
                  {money ? (
                    <Link href={`/erp/money/out/new?enquiry=${e.id}`} className={styles.btn}>
                      Pay {e.pay_to ? e.pay_to : "it"} →
                    </Link>
                  ) : (
                    <span className={styles.muted}>Waiting for the Accountant to pay.</span>
                  )}
                </div>
              )}
              {editor && !held && (e.status === "waiting" || e.status === "approved") && (
                <ErpForm action={requestDone.bind(null, e.id)} className={styles.form}>
                  <Field label="Done without a payment" hint="Helped another way, or nothing for PSWS to do" name="note" wide>
                    <input name="note" maxLength={300} autoComplete="off" />
                  </Field>
                  <div className={styles.actions}>
                    <Submit quiet>Done</Submit>
                  </div>
                </ErpForm>
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
