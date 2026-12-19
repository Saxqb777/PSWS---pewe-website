import Link from "next/link";
import { requireUser } from "@/lib/erp/auth";
import { ackRules, hasSignature, keepsRules, letters, officePeople, type Letter } from "@/lib/erp/ack";
import { inr, showDate } from "@/lib/erp/labels";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Acknowledgement" };
export const dynamic = "force-dynamic";

const STATUS: Record<Letter["status"], string> = {
  waiting: "Waiting for approval",
  approved: "Approved · waiting for signatures",
  signed: "Signed and stamped",
  declined: "Not approved",
  withdrawn: "Taken back",
};

/** What is left on a letter for this person: approve it, sign it, or nothing. */
function myTurn(l: Letter, me: number): "approve" | "sign" | null {
  if (l.status === "waiting" && l.approvers.includes(me) && !l.marks.some((m) => m.step === "approve" && m.user_id === me)) return "approve";
  if (l.status === "approved" && l.signers.some((s) => s.user_id === me) && !l.marks.some((m) => m.step === "sign" && m.user_id === me)) return "sign";
  return null;
}

/**
 * Acknowledgement: letters the committee approves, e-signs and stamps. A NEFT
 * letter to the bank first; any other letter the same way.
 */
export default async function AckPage() {
  const u = await requireUser();
  const [all, rules, people, signed] = await Promise.all([letters(), ackRules(), officePeople(), hasSignature(u.id)]);
  const list = all;
  const mine = list.filter((l) => myTurn(l, u.id));
  const nameOf = (id: number | null) => people.find((p) => p.id === id)?.name ?? "Not chosen";
  const isSigner = Object.values(rules.signers).includes(u.id);
  const ready = rules.approvers.length > 0 && rules.signers.length > 0;

  return (
    <>
      <PageHead
        title="Acknowledgement"
        sub="Letters the Management approves, e-signs and stamps. Make a NEFT letter for the bank (or any letter), the approvers approve it, the signatories sign it with their own signature, and it gets the society's e-stamp, ready to print or save as a PDF."
      >
        <Link href="/erp/ack/new" className={styles.btn}>
          Make a NEFT letter
        </Link>
        <Link href="/erp/ack/new?kind=letter" className={styles.btnQuiet}>
          Make another letter
        </Link>
      </PageHead>

      {!ready && (
        <p className={styles.formError} style={{ marginTop: 16 }}>
          Letters cannot be sent yet: {rules.keepers.length ? rules.keepers.map((id) => nameOf(id)).join(" and ") : "the website owner"} must first choose who approves and signs.{" "}
          {keepsRules(u, rules) && <Link href="/erp/ack/rules">Choose them now</Link>}
        </p>
      )}

      {isSigner && !signed && (
        <p className={styles.formError} style={{ marginTop: 16 }}>
          You sign letters for PSWS. <Link href="/erp/ack/signature">Draw or upload your signature once</Link> so it can go on them.
        </p>
      )}

      <section style={{ marginTop: 22 }}>
        <h2 className={styles.h2}>Waiting for you ({mine.length})</h2>
        {mine.length ? (
          <ul style={{ padding: 0, display: "grid", gap: 10 }}>
            {mine.map((l) => (
              <li key={l.id} className={styles.card} style={{ listStyle: "none" }}>
                <b>{l.no}</b> · {l.subject}
                {l.total_paise ? ` · ${inr(l.total_paise)}` : ""}
                <br />
                <span className={styles.muted}>
                  Made by {l.made_by_name ?? "the office"} on {showDate(l.made_at.slice(0, 10))}
                </span>
                <br />
                <Link href={`/erp/letter/${l.id}`} className={styles.btn} style={{ marginTop: 10, display: "inline-flex" }}>
                  {myTurn(l, u.id) === "approve" ? "Read and approve" : "Read and sign"}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>Nothing waiting for you.</p>
        )}
      </section>

      <section style={{ marginTop: 26 }}>
        <h2 className={styles.h2}>All letters</h2>
        {list.length ? (
          <ul className={styles.list}>
            {list.map((l) => (
              <li key={l.id} className={styles.row}>
                {/* the whole row opens the letter */}
                <Link href={`/erp/letter/${l.id}`} className={styles.rowLink}>
                  <span className={styles.rowMain}>
                    <span className={styles.rowTitle}>
                      {l.no} · {l.subject}
                    </span>
                    <span className={styles.rowMeta}>
                      {showDate(l.letter_date)} · {STATUS[l.status]}
                    </span>
                  </span>
                  {l.total_paise ? <span className={styles.rowAmt}>{inr(l.total_paise)}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.muted}>No letters yet. Make the first one above.</p>
        )}
      </section>

      <section style={{ marginTop: 26 }}>
        <h2 className={styles.h2}>
          Who approves and signs
          {keepsRules(u, rules) && (
            <Link href="/erp/ack/rules" className={styles.link}>
              Change
            </Link>
          )}
        </h2>
        {ready ? (
          <div className={styles.card} style={{ display: "grid", gap: 6 }}>
            <span>
              <b>Approve:</b> {rules.approvers.map((id) => nameOf(id)).join(", ")} · {rules.need_yes} must say yes
            </span>
            <span>
              <b>Sign:</b> {rules.signers.map((id) => nameOf(id)).join(", ")}
            </span>
            <span>
              <b>{rules.need_signs}</b> signature{rules.need_signs === 1 ? "" : "s"} make a letter complete. Then the e-stamp goes on.
            </span>
          </div>
        ) : (
          <p className={styles.formError}>
            Not set yet. {rules.keepers.length ? `${rules.keepers.map((id) => nameOf(id)).join(" and ")} can set it.` : "The website owner chooses who sets it."}
          </p>
        )}
        <p style={{ marginTop: 12 }}>
          <Link href="/erp/ack/signature">My signature</Link>
        </p>
      </section>
    </>
  );
}
