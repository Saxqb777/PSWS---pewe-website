import { requireUser } from "@/lib/erp/auth";
import Link from "next/link";
import { ackRules, getLetter, keepsRules, officePeople, savedPayees } from "@/lib/erp/ack";
import { todayIST } from "@/lib/erp/labels";
import { toId } from "@/lib/erp/form-state";
import { LetterForm } from "@/components/erp/letter-form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { makeLetterAction } from "../actions";

export const metadata = { title: "Make a letter" };
export const dynamic = "force-dynamic";

/** The bank PSWS's account is with, as Papa's letters address it. */
const BANK_TO = "The Bank Manager\nBank of India\nChiplun Branch\nChiplun, Dist-Ratnagiri";

export default async function NewLetterPage({ searchParams }: { searchParams: Promise<{ kind?: string; again?: string }> }) {
  const u = await requireUser("editor");
  const sp = await searchParams;
  const againId = toId(sp.again);
  const [saved, again, rules, people] = await Promise.all([
    savedPayees(),
    againId ? getLetter(againId) : Promise.resolve(null),
    ackRules(),
    officePeople(),
  ]);
  // with no approvers (other than this person) or no signatories, a letter cannot be sent: say so before any typing
  const ready = rules.approvers.some((id) => id !== u.id) && rules.signers.length > 0;
  const keepers = rules.keepers.map((id) => people.find((p) => p.id === id)?.name).filter(Boolean);
  const kind = again ? again.kind : sp.kind === "letter" ? "letter" : "neft";
  const copy = again
    ? {
        subject: again.kind === "neft" ? again.subject.replace(/^Fund Transfer through NEFT( · )?/, "") : again.subject,
        body: again.body,
        payees: again.payees,
        to_lines: again.to_lines,
      }
    : null;
  return (
    <>
      <PageHead
        title={kind === "neft" ? "Make a NEFT letter" : "Make a letter"}
        sub={
          kind === "neft"
            ? "Add who gets the money: type the IFSC and the bank fills itself. The total and the amount in words are worked out. Then it goes to the approvers, and after them to the signatories."
            : "Write the letter. It goes to the approvers, then to the signatories, and prints on the letterhead with the e-stamp."
        }
        back={{ href: "/erp/ack", label: "Acknowledgement" }}
      />
      {ready ? (
        <LetterForm kind={kind} action={makeLetterAction} saved={saved} today={todayIST()} toLines={kind === "neft" ? BANK_TO : "To,\n"} copy={copy} />
      ) : (
        <p className={styles.formError} style={{ marginTop: 16 }}>
          Letters cannot be sent yet: {keepers.length ? keepers.join(" and ") : "the website owner"} must first choose who approves and signs.{" "}
          {keepsRules(u, rules) ? <Link href="/erp/ack/rules">Choose them now</Link> : <Link href="/erp/ack">Back to Acknowledgement</Link>}
        </p>
      )}
    </>
  );
}
