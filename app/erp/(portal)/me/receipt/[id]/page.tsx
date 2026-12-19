import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { currentUser, requireMember } from "@/lib/erp/auth";
import { myReceipt } from "@/lib/erp/portal";
import { toId, waLink } from "@/lib/erp/form-state";
import { ReceiptActions } from "@/components/erp/send-receipt";
import { Receipt, receiptFileName, receiptText } from "@/components/erp/receipt";
import styles from "@/components/erp/erp.module.css";
import p from "@/components/erp/portal.module.css";

/** Saved as a PDF, the file takes the page's title: the receipt number, not "My PSWS". */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const u = await currentUser();
  const id = toId((await params).id);
  // the office's people are members too; myReceipt finds only their own receipts
  const m = u && u.role !== "accountant" && id ? await myReceipt(u.id, id) : null;
  return { title: { absolute: m ? receiptFileName(m.receipt_no) : "PSWS Receipt" } };
}

/** A member's own receipt, as the office printed it: to keep, print, or send on. */
export default async function MyReceipt({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireMember();
  const id = toId((await params).id);
  const m = id ? await myReceipt(u.id, id) : null;
  if (!m) notFound();

  return (
    <>
      <Link href="/erp/me/passbook" className={`${p.back} ${styles.noPrint}`}>
        ← My passbook
      </Link>
      <h1 className={`${p.h1} ${styles.noPrint}`}>Receipt {m.receipt_no}</h1>
      <div className={`${p.docActions} ${styles.noPrint}`}>
        <ReceiptActions
          path={`/erp/me/receipt/${m.id}`}
          name={receiptFileName(m.receipt_no)}
          caption={`PSWS receipt ${m.receipt_no}`}
          textHref={waLink(null, receiptText(m))}
          printLabel="Print or save as PDF"
        />
      </div>
      <Receipt m={m} />
    </>
  );
}
