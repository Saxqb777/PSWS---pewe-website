import { requireUser } from "@/lib/erp/auth";
import { getLetter, savedPayees } from "@/lib/erp/ack";
import { todayIST } from "@/lib/erp/labels";
import { toId } from "@/lib/erp/form-state";
import { LetterForm } from "@/components/erp/letter-form";
import { PageHead } from "@/components/erp/ui";
import { makeLetterAction } from "../actions";

export const metadata = { title: "Make a letter" };
export const dynamic = "force-dynamic";

/** The bank PSWS's account is with, as Papa's letters address it. */
const BANK_TO = "The Bank Manager\nBank of India\nChiplun Branch\nChiplun, Dist-Ratnagiri";

export default async function NewLetterPage({ searchParams }: { searchParams: Promise<{ kind?: string; again?: string }> }) {
  await requireUser("editor");
  const sp = await searchParams;
  const againId = toId(sp.again);
  const [saved, again] = await Promise.all([savedPayees(), againId ? getLetter(againId) : Promise.resolve(null)]);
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
      <LetterForm kind={kind} action={makeLetterAction} saved={saved} today={todayIST()} toLines={kind === "neft" ? BANK_TO : "To,\n"} copy={copy} />
    </>
  );
}
