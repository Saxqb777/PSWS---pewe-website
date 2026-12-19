import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { counted, entriesOf, getCollect, makesLinks, seesLinks, type Collect, type Entry } from "@/lib/erp/collect";
import { handlesMoney, inr, showDate } from "@/lib/erp/labels";
import { toId, waLink } from "@/lib/erp/form-state";
import { showIndian } from "@/lib/board";
import { GREETING, LIVE_URL } from "@/lib/site";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { DateInput } from "@/components/erp/date-input";
import { CopyLink } from "@/components/erp/copy-link";
import { PageHead } from "@/components/erp/ui";
import { markEntryAction, openCloseAction } from "../actions";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Collection" };
export const dynamic = "force-dynamic";

const METHOD = { upi: "UPI", bank: "Bank", cash: "Cash" } as const;

/** The message to share the link in the WhatsApp groups: in English, Hinglish and Urdu. */
function shareText(c: Collect, url: string): string {
  const facts = [c.each_paise ? `Each: ${inr(c.each_paise)}` : null, c.ends_on ? `Last date: ${showDate(c.ends_on)}` : null].filter(Boolean).join(" · ");
  return [
    `*${c.title}*`,
    "PSWS collection",
    ...(c.about ? [c.about] : []),
    ...(facts ? [facts] : []),
    "",
    "Paid? Or will pay later? Open the link and fill it.",
    "Diya? Ya baad mein denge? Link kholkar bhariye.",
    "دیا؟ یا بعد میں دیں گے؟ لنک کھول کر بھریں۔",
    url,
  ].join("\n");
}

/** A WhatsApp note to someone who committed: their own link, to add the payment. */
function reminder(c: Collect, e: Entry): string {
  return `${GREETING} ${e.name.split(" ")[0]}, you committed ${inr(e.amount_paise)} for ${c.title} (PSWS). When you pay, open your link and add the screenshot: ${LIVE_URL}/c/${c.code}/${e.token}\n\nAapne ${c.title} ke liye ${inr(e.amount_paise)} ka wada kiya tha. Dene ke baad apne link par screenshot daaliye. Shukriya.`;
}

/** What the giver is told when their payment cannot be found in the bank. */
function notFoundText(c: Collect, e: Entry): string {
  return `${GREETING} ${e.name.split(" ")[0]}, thank you for giving to ${c.title} (PSWS). We could not find your payment of ${inr(e.amount_paise)} in the PSWS bank account yet. Please send the payment screenshot here, or call the office.`;
}

function Person({ e }: { e: Entry }) {
  return (
    <>
      <b style={{ fontSize: 17 }}>{e.name}</b> · {inr(e.amount_paise)}
      <br />
      <a href={`tel:+${e.phone}`}>{showIndian(e.phone)}</a>
      {e.place ? ` · ${e.place}` : ""}
    </>
  );
}

export default async function CollectOne({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ new?: string }> }) {
  const u = await requireUser();
  if (!(await seesLinks(u))) redirect("/erp?denied=1");
  const id = toId((await params).id);
  const c = id ? await getCollect(id) : null;
  if (!c) notFound();
  const [all, maker] = await Promise.all([entriesOf(c.id), makesLinks(u)]);
  const money = handlesMoney(u);
  const url = `${LIVE_URL}/c/${c.code}`;
  const paid = all.filter((e) => e.status === "paid");
  const promised = all.filter((e) => e.status === "promised");
  const found = all.filter((e) => e.status === "found");
  const other = all.filter((e) => e.status === "not_found" || e.status === "dropped");
  const got = counted(c.totals);
  const isNew = (await searchParams).new === "1";

  return (
    <>
      <PageHead title={c.title} sub={c.status === "open" ? "Open: people can pay or commit." : "Closed to new people. Commitments can still be paid."} back={{ href: "/erp/collect", label: "Collection links" }} />

      <div className={styles.card} style={{ display: "grid", gap: 10, marginTop: 16, borderWidth: 2 }}>
        {isNew && <p className={styles.formDone} style={{ margin: 0 }}>The link is ready. Share it in the WhatsApp groups.</p>}
        <span className={styles.muted}>The link</span>
        <b style={{ fontFamily: "var(--mono)", fontSize: 18, overflowWrap: "anywhere" }}>{url}</b>
        <div className={styles.actions}>
          <a className={styles.btn} href={waLink(null, shareText(c, url))} target="_blank" rel="noopener noreferrer">
            Share on WhatsApp
          </a>
          <CopyLink text={url} className={styles.btnQuiet} />
          <a className={styles.btnQuiet} href={url} target="_blank" rel="noopener noreferrer">
            Open it as people see it
          </a>
        </div>
      </div>

      <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", marginTop: 16 }}>
        <div className={styles.card}>
          <span className={styles.muted}>Received (found in bank)</span>
          <br />
          <b style={{ fontSize: 21 }}>{inr(c.totals.found)}</b>
        </div>
        <div className={styles.card}>
          <span className={styles.muted}>Paid, being checked</span>
          <br />
          <b style={{ fontSize: 21 }}>{inr(c.totals.paid)}</b>
        </div>
        <div className={styles.card}>
          <span className={styles.muted}>Committed, not paid</span>
          <br />
          <b style={{ fontSize: 21 }}>{inr(c.totals.promised)}</b>
        </div>
        <div className={styles.card}>
          <span className={styles.muted}>{c.target_paise ? `Of target ${inr(c.target_paise)}` : "Total"}</span>
          <br />
          <b style={{ fontSize: 21 }}>
            {inr(got)}
            {c.target_paise ? ` · ${Math.round((got / c.target_paise) * 100)}%` : ""}
          </b>
        </div>
      </div>

      <section style={{ marginTop: 24 }}>
        <h2 className={styles.h2}>Paid: to find in the bank ({paid.length})</h2>
        {paid.length ? (
          <ul style={{ padding: 0, display: "grid", gap: 10 }}>
            {paid.map((e) => (
              <li key={e.id} className={styles.card} style={{ listStyle: "none", display: "grid", gap: 8 }}>
                <span>
                  <Person e={e} />
                  <br />
                  {e.method ? METHOD[e.method] : ""}
                  {e.reference ? ` · ref ${e.reference}` : ""}
                  {e.paid_on ? ` · paid ${showDate(e.paid_on)}` : ""}
                </span>
                {e.shot && (
                  <a href={`/erp/file/${e.shot}`} target="_blank" rel="noopener noreferrer">
                    See the screenshot
                  </a>
                )}
                {money ? (
                  <div className={styles.actions}>
                    <Link href={`/erp/money/in/new?collect=${e.id}`} className={styles.btn}>
                      Found in the bank: make the receipt
                    </Link>
                    <ErpForm action={markEntryAction.bind(null, e.id)} confirm="Mark this payment not found in the bank?">
                      <input type="hidden" name="to" value="not_found" />
                      <Submit quiet>Not found</Submit>
                    </ErpForm>
                  </div>
                ) : (
                  <span className={styles.muted}>Waiting for the Accountant to find it in the bank.</span>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>Nothing waiting.</p>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h2 className={styles.h2}>Committed, not paid yet ({promised.length})</h2>
        {promised.length ? (
          <ul style={{ padding: 0, display: "grid", gap: 10 }}>
            {promised.map((e) => (
              <li key={e.id} className={styles.card} style={{ listStyle: "none", display: "grid", gap: 8 }}>
                <span>
                  <Person e={e} />
                  <br />
                  <span className={styles.muted}>
                    committed {showDate(e.created_at.slice(0, 10))}
                    {e.pay_by ? ` · will pay by ${showDate(e.pay_by)}` : ""}
                  </span>
                </span>
                <div className={styles.actions}>
                  <a className={styles.btn} href={waLink(e.phone, reminder(c, e))} target="_blank" rel="noopener noreferrer">
                    Remind on WhatsApp
                  </a>
                  <ErpForm action={markEntryAction.bind(null, e.id)} confirm="Mark this commitment as not coming?">
                    <input type="hidden" name="to" value="dropped" />
                    <Submit quiet>Not coming</Submit>
                  </ErpForm>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>No open commitments.</p>
        )}
      </section>

      <section style={{ marginTop: 24 }}>
        <h2 className={styles.h2}>Received ({found.length})</h2>
        {found.length ? (
          <div style={{ overflowX: "auto" }}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Amount</th>
                  <th>Paid</th>
                  <th>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {found.map((e) => (
                  <tr key={e.id}>
                    <td>{e.name}</td>
                    <td>{inr(e.amount_paise)}</td>
                    <td>{e.paid_on ? showDate(e.paid_on) : ""}</td>
                    <td>{e.money_in_id ? <Link href={`/erp/money/in/${e.money_in_id}`}>Open</Link> : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.muted}>None yet.</p>
        )}
      </section>

      {other.length > 0 && (
        <section style={{ marginTop: 24 }}>
          <h2 className={styles.h2}>Not found or not coming ({other.length})</h2>
          <ul style={{ paddingInlineStart: 18 }}>
            {other.map((e) => (
              <li key={e.id} style={{ marginBottom: 10 }}>
                {e.name} · {inr(e.amount_paise)} · {e.status === "dropped" ? "not coming" : "not found in the bank"}
                {e.check_note ? ` (${e.check_note})` : ""}
                <br />
                <a href={`tel:+${e.phone}`}>{showIndian(e.phone)}</a>
                {e.status === "not_found" && (
                  <>
                    {" · "}
                    <a href={waLink(e.phone, notFoundText(c, e))} target="_blank" rel="noopener noreferrer">
                      Tell them on WhatsApp
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {maker && (
        <section style={{ marginTop: 28 }}>
          <h2 className={styles.h2}>{c.status === "open" ? "Close the link" : "Open it again"}</h2>
          <ErpForm action={openCloseAction.bind(null, c.id)}>
            {c.status === "open" ? (
              <>
                <input type="hidden" name="to" value="close" />
                <p style={{ margin: 0 }}>New people stop giving. Those who committed can still pay through their own link.</p>
                <Submit quiet>Close it now</Submit>
              </>
            ) : (
              <>
                <input type="hidden" name="to" value="open" />
                <Field label="New last date" hint="optional" name="ends_on">
                  <DateInput name="ends_on" />
                </Field>
                <Submit>Open it again</Submit>
              </>
            )}
          </ErpForm>
        </section>
      )}
    </>
  );
}
