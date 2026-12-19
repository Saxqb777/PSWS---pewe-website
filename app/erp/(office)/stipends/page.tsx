import Link from "next/link";
import { requireUser } from "@/lib/erp/auth";
import { stipendLines, type StipendLine } from "@/lib/erp/data";
import { fyMonths, fyOf, inr, showMonth, thisMonthIST, todayIST, handlesMoney } from "@/lib/erp/labels";
import { StipendRun } from "@/components/erp/stipend-run";
import { fundBalances, getOpening } from "@/lib/erp/books";
import { Empty, PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { runStipends } from "../families/actions";
import { maskStipendLine, seesNames } from "@/lib/erp/privacy";
import { MonthSelect } from "./month-select";

export const metadata = { title: "Monthly Stipend" };

export default async function StipendsPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const now = thisMonthIST();
  const fy = fyOf(todayIST());
  // this year's months up to now, and last year's for anything left behind
  const prevFy = `${Number(fy.slice(0, 4)) - 1}-${fy.slice(2, 4)}`;
  const months = [...fyMonths(prevFy), ...fyMonths(fy)].filter((m) => m <= now).reverse();
  const month = months.includes(String(sp.month)) ? String(sp.month) : now;
  const sees = seesNames(u);
  const [found, opening] = await Promise.all([stipendLines(month), getOpening()]);
  // families on a stipend show by their code to anyone who may not see names
  const lines = found.map((l) => maskStipendLine(l, sees));
  const funds = opening ? await fundBalances() : null;
  const paid = lines.filter((l) => l.paid_voucher);
  const due = lines.filter((l) => !l.paid_voucher);
  const editor = handlesMoney(u);

  return (
    <>
      <PageHead title="Monthly Stipend" sub="Pay every family on a monthly stipend in one go." />

      <form className={`${styles.filters} ${styles.filtersOne}`} method="get">
        <label className={styles.field}>
          <span className={styles.srOnly}>Month</span>
          <MonthSelect months={months} month={month} labels={Object.fromEntries(months.map((m) => [m, showMonth(m)]))} />
        </label>
        <button type="submit" className={styles.btnQuiet}>
          Show
        </button>
      </form>

      {lines.length > 0 && (
        <table className={styles.sum} style={{ marginBottom: 18 }}>
          <tbody>
            <tr>
              <td>Paid for {showMonth(month)}</td>
              <td>
                {paid.length} of {lines.length}
              </td>
              <td>{inr(paid.reduce((s, l) => s + (l.paid_paise ?? 0), 0))}</td>
            </tr>
            <tr>
              <td>Still to pay</td>
              <td>{due.length}</td>
              <td>{inr(due.reduce((s, l) => s + l.stipend_paise, 0))}</td>
            </tr>
          </tbody>
        </table>
      )}

      {lines.length === 0 ? (
        <Empty
          action={
            <Link href="/erp/families" className={styles.btnQuiet}>
              Go to Families
            </Link>
          }
        >
          No family gets a monthly stipend yet. Open a family, choose Change details, and tick “Gets a monthly stipend”.
        </Empty>
      ) : editor ? (
        <>
          {/* families already paid: each opens the family, where its payments are listed to print or send */}
          {paid.length > 0 && <StipendRows lines={paid} />}
          {due.length > 0 && (
            <StipendRun key={month} action={runStipends.bind(null, month)} month={month} lines={due} funds={funds} />
          )}
        </>
      ) : (
        <StipendRows lines={lines} />
      )}
    </>
  );
}

/** One row per family, each opening the family. */
function StipendRows({ lines }: { lines: StipendLine[] }) {
  return (
    <ul className={styles.list} style={{ marginBottom: 18 }}>
      {lines.map((l) => (
        <li key={l.family_id} className={styles.row}>
          <Link href={`/erp/families/${l.family_id}`} className={styles.rowLink}>
            <span className={styles.rowMain}>
              <span className={styles.rowTitle}>
                {l.name}
                {l.paid_voucher && <span className={`${styles.tag} ${styles.tagIn}`}>Paid</span>}
              </span>
              <span className={styles.rowMeta}>{[l.place, l.paid_voucher].filter(Boolean).join(" · ")}</span>
            </span>
            <span className={styles.rowAmt}>{inr(l.paid_paise ?? l.stipend_paise)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
