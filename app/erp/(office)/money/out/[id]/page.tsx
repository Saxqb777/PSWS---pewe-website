import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser, siteOrigin } from "@/lib/erp/auth";
import { getMoneyOut, getRequest } from "@/lib/erp/data";
import { HEADS, KINDS, PURPOSES, howPaid, inr, rupeesInWords, showDate, showMonth, showWhen, labelOf, handlesMoney } from "@/lib/erp/labels";
import { toId, waLink } from "@/lib/erp/form-state";
import { AskBox } from "@/components/erp/cancel-box";
import { ReceiptActions } from "@/components/erp/send-receipt";
import { SocietyHead } from "@/components/erp/receipt";
import { Facts, PageHead, Pending } from "@/components/erp/ui";
import { DoneCard } from "@/components/erp/done";
import { openApproval } from "@/lib/erp/books";
import styles from "@/components/erp/erp.module.css";
import { askDelete } from "../../actions";
import { WHO_SEES, maskMoneyOut, seesNames } from "@/lib/erp/privacy";

export const metadata = { title: "Payment" };

export default async function MoneyOutPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string; saved?: string }>;
}) {
  const u = await requireUser();
  const id = toId((await params).id);
  const found = id ? await getMoneyOut(id) : null;
  if (!found) notFound();
  // help given: anyone who may not see names sees the family's code, and not the note, which may name them
  const m = maskMoneyOut(found, seesNames(u));
  const sp = await searchParams;
  const pending = m.cancelled_at ? null : await openApproval(`money_out:${m.id}`);
  const req = m.request_id ? await getRequest(m.request_id) : null;
  const editor = handlesMoney(u);
  // the voucher as a WhatsApp message: names masked the same way as on the page
  const text = [
    `PSWS payment ${m.voucher_no} · ${showDate(m.on_date)}`,
    "",
    `Paid ${inr(m.amount_paise)} (${rupeesInWords(m.amount_paise)} rupees) to ${m.paid_to}`,
    `For: ${labelOf(PURPOSES, m.purpose, m.purpose_other)}${m.stipend_month ? `, ${showMonth(m.stipend_month)}` : ""}`,
    `From: ${labelOf(HEADS, m.head, m.head_other)}`,
    `Paid by: ${howPaid(m.method, m.method_other, m.bank_name)}${m.reference ? ` (ref. ${m.reference})` : ""}`,
    "",
    `${await siteOrigin()}/erp/money/out/${m.id}`,
  ].join("\n");

  // the voucher as a PDF takes its number for a name
  const voucherFile = `PSWS Voucher ${m.voucher_no.replace(/\//g, "-")}`;

  return (
    <>
      <PageHead title={`Payment ${m.voucher_no}`} sub={m.cancelled_at ? "Deleted" : showDate(m.on_date)} back={{ href: "/erp/money", label: "Money" }}>
        {!m.cancelled_at && (
          // just saved: the green card below has the buttons that send it
          <ReceiptActions
            path={`/erp/money/out/${m.id}`}
            name={voucherFile}
            caption={`PSWS payment ${m.voucher_no}`}
            label="Send voucher"
            main={!sp.new}
            textHref={sp.new ? null : waLink(null, text)}
            change={editor && !pending ? `/erp/money/out/${m.id}/edit` : null}
          />
        )}
      </PageHead>

      {sp.new && !m.cancelled_at && (
        <DoneCard
          title="Payment saved"
          line={
            <>
              <b>{inr(m.amount_paise)}</b> to {m.paid_to} · voucher <b>{m.voucher_no}</b>
            </>
          }
          wa={waLink(null, text)}
          waLabel="Send on WhatsApp"
          pdf={{ path: `/erp/money/out/${m.id}`, name: voucherFile, caption: `PSWS payment ${m.voucher_no}`, label: "Send voucher" }}
          again={{ href: "/erp/money/out/new", label: "Ek aur payment" }}
        />
      )}
      {sp.saved && <p className={`${styles.formDone} ${styles.noPrint}`}>Change saved.</p>}
      {pending && <Pending a={pending} />}
      {m.cancelled_at && (
        <p className={`${styles.banner} ${styles.bannerWarn}`}>
          Deleted on {showWhen(m.cancelled_at)}. {m.cancel_reason}
        </p>
      )}

      <div className={styles.card} style={{ position: "relative" }}>
        {/* on paper it is an office voucher, under the Society's heading */}
        <div className={styles.printOnly} style={{ marginBottom: 14 }}>
          <SocietyHead qrId={`voucher-qr-${m.id}`} />
          <p className={styles.receiptLine}>
            <span>
              Payment voucher <b>{m.voucher_no}</b>
            </span>
            <span>
              Date <b>{showDate(m.on_date)}</b>
            </span>
          </p>
        </div>
        <p className={`${styles.bigAmount} ${m.cancelled_at ? styles.muted : styles.out}`}>{inr(m.amount_paise)}</p>
        <p className={styles.words}>{rupeesInWords(m.amount_paise)} rupees</p>
        <Facts
          items={[
            ["Paid to", m.paid_to],
            ["Date", showDate(m.on_date)],
            ["For", labelOf(PURPOSES, m.purpose, m.purpose_other) + (m.stipend_month ? `, ${showMonth(m.stipend_month)}` : "")],
            [
              "Family",
              m.family_id && (
                <Link className={styles.link} href={`/erp/families/${m.family_id}`}>
                  {m.family_name}
                </Link>
              ),
            ],
            ["Request", req && `${labelOf(KINDS, req.kind, req.kind_other)}, asked on ${showDate(req.asked_on)}`],
            [
              "Work",
              m.work_id && (
                <Link className={styles.link} href={`/erp/works/${m.work_id}`}>
                  {m.work_name}
                </Link>
              ),
            ],
            ["From which money", labelOf(HEADS, m.head, m.head_other)],
            ["Paid by", howPaid(m.method, m.method_other, m.bank_name)],
            ["Number", m.reference],
            ["Note", m.noteHidden ? <span className={styles.muted}>Private: only {WHO_SEES} see it</span> : m.note],
            ["Entered by", `${m.created_by_name ?? "the office"}, ${showWhen(m.created_at)}`],
          ]}
        />
      </div>

      {!m.cancelled_at && editor && !pending && (
        <AskBox
          action={askDelete.bind(null, "out", m.id)}
          title="Delete this payment"
          explain="Deleting needs the approval of all the approvers. Once they agree, the payment is crossed out and leaves every total; it stays on record."
          button="Ask to delete"
        />
      )}
    </>
  );
}
