import { requireAccountant } from "@/lib/erp/auth";
import { knownNames } from "@/lib/erp/data";
import { todayIST } from "@/lib/erp/labels";
import { MoneyInForm, type MoneyInInitial } from "@/components/erp/money-forms";
import { getPaidNote } from "@/lib/erp/paid";
import { PAID_FUNDS } from "@/lib/paid";
import { toId } from "@/lib/erp/form-state";
import { PageHead } from "@/components/erp/ui";
import { saveMoneyIn } from "../../actions";
import { portalOn } from "@/lib/erp/flags";
import { publicAsks } from "@/lib/erp/portal";

export const metadata = { title: "Money received" };

export default async function NewMoneyIn({ searchParams }: { searchParams: Promise<{ paid?: string }> }) {
  await requireAccountant();
  const paidId = toId((await searchParams).paid);
  const [names, asks, note] = await Promise.all([
    knownNames("in"),
    portalOn() ? publicAsks("live") : Promise.resolve(null),
    paidId ? getPaidNote(paidId) : Promise.resolve(null),
  ]);
  // made from an "I have paid" note on the Donate page: what the donor wrote, ready to check against the bank
  const fromNote = note && note.status === "waiting" ? note : null;
  const initial: MoneyInInitial = fromNote
    ? {
        on_date: fromNote.paid_on,
        from_name: fromNote.name,
        from_phone: fromNote.phone,
        amount_paise: fromNote.amount_paise,
        head: PAID_FUNDS[fromNote.fund].head,
        head_other: PAID_FUNDS[fromNote.fund].other,
        method: "upi",
        reference: fromNote.reference,
        note: "Told us on the Donate page",
      }
    : { on_date: todayIST() };
  return (
    <>
      <PageHead
        title="Money received"
        sub={fromNote ? "Filled in from the form on the Donate page. Check it against the bank before saving." : "A receipt number is given when you save."}
        back={fromNote ? { href: "/erp/payments", label: "Payments to find" } : { href: "/erp/money", label: "Money" }}
      />
      <MoneyInForm
        action={saveMoneyIn.bind(null, null)}
        initial={initial}
        hiddenFields={fromNote ? { paid_note: String(fromNote.id) } : undefined}
        names={names}
        submit="Save and make the receipt"
        asks={asks?.map((a) => ({ id: a.id, title: a.title }))}
      />
    </>
  );
}
