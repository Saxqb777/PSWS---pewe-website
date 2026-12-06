import { requireAccountant } from "@/lib/erp/auth";
import { familyNames, getFamily, getRequest, getWork, workNames } from "@/lib/erp/data";
import { KINDS, inr, todayIST, labelOf } from "@/lib/erp/labels";
import { toId } from "@/lib/erp/form-state";
import { MoneyOutForm, type MoneyOutInitial } from "@/components/erp/money-forms";
import { fundBalances, getOpening } from "@/lib/erp/books";
import { PageHead } from "@/components/erp/ui";
import { saveMoneyOut } from "../../actions";
import { familyCode } from "@/lib/erp/privacy";
import { getEnquiry, requestNo } from "@/lib/erp/enquiry";

export const metadata = { title: "Money paid" };

type Search = { for?: string; family?: string; work?: string; request?: string; enquiry?: string };

/** Opened from Home, from a family (help given), from a work, or from an approved request. */
export default async function NewMoneyOut({ searchParams }: { searchParams: Promise<Search> }) {
  await requireAccountant();
  const sp = await searchParams;
  const [families, works, opening] = await Promise.all([familyNames(), workNames(), getOpening()]);
  const funds = opening ? await fundBalances() : null;
  const initial: MoneyOutInitial = { on_date: todayIST() };
  let request: { id: number; label: string } | null = null;
  let enquiry: { id: number; label: string } | null = null;
  let title = "Money paid";
  let back = { href: "/erp/money", label: "Money" };

  const req = toId(sp.request) ? await getRequest(toId(sp.request)!) : null;
  const fam = req ? await getFamily(req.family_id) : toId(sp.family) ? await getFamily(toId(sp.family)!) : null;
  const work = toId(sp.work) ? await getWork(toId(sp.work)!) : null;

  // a request that stands on its own: the college or hospital and its account come from the letter
  const q = toId(sp.enquiry) ? await getEnquiry(toId(sp.enquiry)!) : null;
  if (q && (q.status === "approved" || q.status === "waiting")) {
    const account = `${q.pay_bank ? `, ${q.pay_bank}` : ""}${q.pay_account ? `, a/c ${q.pay_account}${q.pay_ifsc ? ` IFSC ${q.pay_ifsc}` : ""}` : ""}`;
    Object.assign(initial, {
      paid_to: q.pay_to ?? "",
      purpose: q.kind,
      head: "zakat" as const,
      amount_paise: q.approved_paise ?? q.asked_paise ?? null,
      method: "bank" as const,
      note: `Request ${requestNo(q.id)}: ${labelOf(KINDS, q.kind)}${q.pay_to ? `, paid to ${q.pay_to} as per the letter${account}` : ""}`,
    });
    enquiry = {
      id: q.id,
      label: `${requestNo(q.id)}, ${labelOf(KINDS, q.kind)}${q.pay_to ? `, to ${q.pay_to}` : ""}${q.approved_paise ? `, approved ${inr(q.approved_paise)}` : ""}`,
    };
    title = `Paying request ${requestNo(q.id)}`;
    back = { href: "/erp/requests", label: "Requests" };
  } else if (req && fam && (req.status === "approved" || req.status === "waiting")) {
    // Zakat medical help goes straight to the hospital, as per its bill
    const hospital = req.kind === "medical" ? req.hospital : null;
    Object.assign(initial, {
      family_id: fam.id,
      purpose: req.kind,
      amount_paise: req.approved_paise ? Math.max(req.approved_paise - req.paid_paise, 0) || null : null,
      ...(hospital
        ? { paid_to: hospital, head: "zakat" as const, note: `Zakat medical help for ${familyCode(fam.id)}, paid to the hospital as per the bill` }
        : {}),
    });
    request = {
      id: req.id,
      label: `${labelOf(KINDS, req.kind, req.kind_other)}${hospital ? ` at ${hospital}` : ""}${req.approved_paise ? `, approved ${inr(req.approved_paise)}` : ""}${req.paid_paise ? `, ${inr(req.paid_paise)} paid so far` : ""}`,
    };
    title = `Help given to ${fam.name}`;
    back = { href: `/erp/families/${fam.id}`, label: fam.name };
  } else if (fam) {
    Object.assign(initial, { family_id: fam.id });
    title = `Help given to ${fam.name}`;
    back = { href: `/erp/families/${fam.id}`, label: fam.name };
  } else if (work) {
    Object.assign(initial, { work_id: work.id, purpose: "works" });
    title = `Payment for ${work.name}`;
    back = { href: `/erp/works/${work.id}`, label: work.name };
  } else if (sp.for === "family") {
    initial.forFamily = true;
    title = "Family helped";
  }

  return (
    <>
      <PageHead title={title} sub="A payment number is given when you save." back={back} />
      <MoneyOutForm
        action={saveMoneyOut.bind(null, null)}
        initial={initial}
        families={families}
        works={works}
        request={request}
        enquiry={enquiry}
        submit="Save the payment"
        funds={funds}
      />
    </>
  );
}
