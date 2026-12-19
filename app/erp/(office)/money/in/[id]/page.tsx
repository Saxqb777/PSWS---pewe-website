import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentUser, requireUser } from "@/lib/erp/auth";
import { getMoneyIn } from "@/lib/erp/data";
import { handlesMoney, showDate, showPhone, showWhen } from "@/lib/erp/labels";
import { toId, waLink } from "@/lib/erp/form-state";
import { AskBox } from "@/components/erp/cancel-box";
import { ReceiptActions } from "@/components/erp/send-receipt";
import { Receipt, receiptFileName, receiptText } from "@/components/erp/receipt";
import { PageHead, Pending } from "@/components/erp/ui";
import { DoneCard } from "@/components/erp/done";
import { inr } from "@/lib/erp/labels";
import { openApproval } from "@/lib/erp/books";
import styles from "@/components/erp/erp.module.css";
import { askDelete } from "../../actions";

/** Saved as a PDF, the file takes the page's title: the receipt number. */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const u = await currentUser();
  const id = toId((await params).id);
  const m = u && u.role !== "member" && id ? await getMoneyIn(id) : null;
  return { title: { absolute: m ? receiptFileName(m.receipt_no) : "PSWS Receipt" } };
}

export default async function MoneyInPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string; saved?: string }>;
}) {
  const u = await requireUser();
  const id = toId((await params).id);
  const m = id ? await getMoneyIn(id) : null;
  if (!m) notFound();
  const sp = await searchParams;
  const pending = m.cancelled_at ? null : await openApproval(`money_in:${m.id}`);
  const text = receiptText(m);
  const editor = handlesMoney(u);

  return (
    <>
      <PageHead title={`Receipt ${m.receipt_no}`} sub={m.cancelled_at ? "Deleted" : showDate(m.on_date)} back={{ href: "/erp/money", label: "Money" }}>
        {!m.cancelled_at && (
          // just saved: the green card below has the buttons that send it
          <ReceiptActions
            path={`/erp/money/in/${m.id}`}
            name={receiptFileName(m.receipt_no)}
            caption={`PSWS receipt ${m.receipt_no}`}
            main={!sp.new}
            textHref={sp.new ? null : waLink(m.from_phone, text)}
            change={editor && !pending ? `/erp/money/in/${m.id}/edit` : null}
          />
        )}
      </PageHead>

      {sp.new && !m.cancelled_at && (
        <DoneCard
          title="Raseed ban gayi"
          line={
            <>
              <b>{inr(m.amount_paise)}</b> from {m.from_name} · saved as <b>{m.receipt_no}</b>
              {m.from_phone ? `. Send it to ${showPhone(m.from_phone)} on WhatsApp, or print it below.` : ". Print it below, or send it on WhatsApp."}
            </>
          }
          wa={waLink(m.from_phone, text)}
          pdf={{ path: `/erp/money/in/${m.id}`, name: receiptFileName(m.receipt_no), caption: `PSWS receipt ${m.receipt_no}` }}
          again={{ href: "/erp/money/in/new", label: "Ek aur raseed" }}
        />
      )}
      {sp.saved && <p className={`${styles.formDone} ${styles.noPrint}`}>Change saved.</p>}
      {pending && <Pending a={pending} />}

      <Receipt m={m} />

      {m.cancelled_at ? (
        <p className={`${styles.banner} ${styles.bannerWarn}`} style={{ marginTop: 20 }}>
          Deleted on {showWhen(m.cancelled_at)}. {m.cancel_reason}
        </p>
      ) : (
        editor &&
        !pending && (
          <AskBox
            action={askDelete.bind(null, "in", m.id)}
            title="Delete this receipt"
            explain="Deleting needs the approval of all the approvers. Once they agree, the receipt is crossed out and leaves every total; it stays on record."
            button="Ask to delete"
          />
        )
      )}
    </>
  );
}
