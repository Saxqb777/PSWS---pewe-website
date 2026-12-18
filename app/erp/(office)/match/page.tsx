import { requireAccountant } from "@/lib/erp/auth";
import { paidNotes } from "@/lib/erp/paid";
import { entriesToCheck } from "@/lib/erp/collect";
import { pledgeAmount, pledgesToCheck } from "@/lib/erp/portal";
import { portalOn } from "@/lib/erp/flags";
import { PageHead } from "@/components/erp/ui";
import { inr } from "@/lib/erp/labels";
import { MatchList, type Waiting } from "@/components/erp/match-list";

export const metadata = { title: "Find in the bank" };

/**
 * Bank mein dhoondo: every "I have paid" on one list, whichever way it came
 * (the Donate page, a collection link, a member's portal), oldest first.
 * Type what the bank shows, the amount or the last digits of the UTR, and
 * the matching one comes up. Each opens the same receipt-making step as
 * before, so nothing about how a receipt is made has changed.
 */
export default async function MatchPage() {
  await requireAccountant();
  const [notes, entries, pledges] = await Promise.all([
    paidNotes(true),
    entriesToCheck(),
    portalOn() ? pledgesToCheck() : Promise.resolve([]),
  ]);
  const rows: Waiting[] = [
    ...notes.map(
      (n): Waiting => ({
        key: `d${n.id}`,
        from: "Donate page",
        name: n.name,
        paise: n.amount_paise,
        amount: inr(n.amount_paise),
        reference: n.reference,
        on: n.paid_on,
        open: `/erp/money/in/new?paid=${n.id}`,
        other: "/erp/payments",
      }),
    ),
    ...entries.map(
      (e): Waiting => ({
        key: `c${e.id}`,
        from: `Collection: ${e.title}`,
        name: e.name,
        paise: e.amount_paise,
        amount: inr(e.amount_paise),
        reference: e.reference,
        on: e.paid_on ?? e.created_at.slice(0, 10),
        open: `/erp/money/in/new?collect=${e.id}`,
        other: `/erp/collect/${e.collect_id}`,
      }),
    ),
    ...pledges.map(
      (x): Waiting => ({
        key: `p${x.id}`,
        from: "Member's portal",
        name: x.member_name,
        paise: x.amount_paise,
        amount: pledgeAmount(x),
        reference: x.reference,
        on: x.sent_on,
        open: "/erp/portal",
        other: null,
      }),
    ),
  ].sort((a, b) => a.on.localeCompare(b.on));

  return (
    <>
      <PageHead
        title="Find in the bank"
        sub="Bank mein dhoondo. People who say they have paid. Type what the bank statement or SMS shows, and the match comes up. Found it? Make the receipt in one tap."
        back={{ href: "/erp", label: "Ghar" }}
      />
      <MatchList rows={rows} />
    </>
  );
}
