import { seesNames } from "@/lib/erp/privacy";
import Link from "next/link";
import { requireUser } from "@/lib/erp/auth";
import { history } from "@/lib/erp/data";
import { showWhen } from "@/lib/erp/labels";
import { Empty, PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Who changed what" };

const KINDS: [string, string][] = [
  ["", "Everything"],
  ["money_in", "Receipts"],
  ["money_out", "Payments"],
  ["stipend", "Monthly Stipend"],
  ["family", "Families"],
  ["request", "Families' requests"],
  ["enquiry", "Requests for help"],
  ["work", "Works"],
  ["member", "Members"],
  ["meeting", "Meetings"],
  ["person", "Access"],
  ["approval", "Approvals"],
  ["transfer", "Cash and bank"],
];

const at = (path: string) => (id: number | null) => (id ? `${path}${id}` : null);
// a line opens the thing it is about; stipend runs have no single id, so they open the stipend page
const HREF: Record<string, (id: number | null) => string | null> = {
  money_in: at("/erp/money/in/"),
  money_out: at("/erp/money/out/"),
  family: at("/erp/families/"),
  request: at("/erp/requests/family/"),
  enquiry: at("/erp/requests?q="),
  stipend: () => `/erp/stipends`,
  work: at("/erp/works/"),
  member: at("/erp/members/"),
  meeting: at("/erp/meetings/"),
  approval: at("/erp/approvals/"),
  transfer: at("/erp/money/transfer/"),
  post: () => `/erp/board?tab=done`,
  paid_note: () => `/erp/payments?show=done`,
};

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ of?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const of = KINDS.some(([k]) => k && k === sp.of) ? String(sp.of) : null;
  const lines = await history(400, of, seesNames(u));
  return (
    <>
      <PageHead title="Who changed what" sub="Every entry, change and cancellation, newest first." />
      <form className={`${styles.filters} ${styles.filtersOne}`} method="get">
        <label className={styles.field}>
          <span className={styles.srOnly}>Show</span>
          <select name="of" defaultValue={of ?? ""}>
            {KINDS.map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={styles.btnQuiet}>
          Show
        </button>
      </form>
      {lines.length ? (
        <ul className={styles.list}>
          {lines.map((l) => {
            const href = HREF[l.entity]?.(l.entity_id) || null;
            const body = (
              <span className={styles.rowMain}>
                <span className={styles.rowTitle} style={{ fontWeight: 500 }}>
                  {l.summary}
                </span>
                <span className={styles.rowMeta}>
                  {l.who ?? "Office"} {l.action} · {showWhen(l.at)}
                </span>
              </span>
            );
            return (
              <li key={l.id} className={styles.row}>
                {href ? (
                  <Link href={href} className={styles.rowLink}>
                    {body}
                  </Link>
                ) : (
                  <div className={styles.rowStatic}>{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>Nothing yet. Everything anyone adds or changes shows up here.</Empty>
      )}
      <div className={styles.actions} style={{ marginTop: 12 }}>
        <a className={styles.btnQuiet} href="/erp/export/history">
          Download the full history for Excel
        </a>
      </div>
    </>
  );
}
