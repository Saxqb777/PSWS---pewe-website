import { requireAccountant } from "@/lib/erp/auth";
import { knownNames } from "@/lib/erp/data";
import { todayIST } from "@/lib/erp/labels";
import { MoneyInForm, type MoneyInInitial } from "@/components/erp/money-forms";
import { getPaidNote } from "@/lib/erp/paid";
import { getCollect, getEntry } from "@/lib/erp/collect";
import { PAID_FUNDS } from "@/lib/paid";
import { toId } from "@/lib/erp/form-state";
import { PageHead } from "@/components/erp/ui";
import { saveMoneyIn } from "../../actions";
import { portalOn } from "@/lib/erp/flags";
import { publicAsks } from "@/lib/erp/portal";

export const metadata = { title: "Money received" };

export default async function NewMoneyIn({ searchParams }: { searchParams: Promise<{ paid?: string; collect?: string }> }) {
  await requireAccountant();
  const sp = await searchParams;
  const paidId = toId(sp.paid);
  const collectId = toId(sp.collect);
  const [names, asks, note, entry] = await Promise.all([
    knownNames("in"),
    portalOn() ? publicAsks("live") : Promise.resolve(null),
    paidId ? getPaidNote(paidId) : Promise.resolve(null),
    collectId ? getEntry(collectId) : Promise.resolve(null),
  ]);
  // made from a payment sent through a collection link: what the giver wrote, ready to check against the bank
  const fromLink = entry && entry.status === "paid" ? entry : null;
  const linkTitle = fromLink ? ((await getCollect(fromLink.collect_id))?.title ?? "Collection") : null;
  if (fromLink) {
    return (
      <>
        <PageHead
          title="Money received"
          sub={`Filled in from the collection link “${linkTitle}”. Check it against the bank before saving.`}
          back={{ href: `/erp/collect/${fromLink.collect_id}`, label: linkTitle! }}
        />
        <MoneyInForm
          action={saveMoneyIn.bind(null, null)}
          initial={{
            on_date: fromLink.paid_on ?? todayIST(),
            from_name: fromLink.name,
            from_phone: fromLink.phone,
            from_place: fromLink.place,
            amount_paise: fromLink.amount_paise,
            head: "other",
            head_other: linkTitle,
            method: fromLink.method ?? "upi",
            reference: fromLink.reference,
            note: `Collection link: ${linkTitle}`,
          }}
          hiddenFields={{ collect_entry: String(fromLink.id) }}
          names={names}
          submit="Save and make the receipt"
          asks={asks?.map((a) => ({ id: a.id, title: a.title }))}
        />
      </>
    );
  }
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
