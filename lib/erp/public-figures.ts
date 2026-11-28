import "server-only";
import { db, num } from "./db";
import { fyOf, todayIST, type Head } from "./labels";

/**
 * What the public Accounts page shows from the Office: totals only, never a
 * name. Switched on with PSWS_PUBLIC_ACCOUNTS=1 once the Accountant and the
 * Treasurer have verified the year's entries; until then the page says so.
 */

export const publicAccountsOn = () => process.env.PSWS_PUBLIC_ACCOUNTS === "1";

export interface PublicFigures {
  fy: string;
  from: string;
  received: { head: Head; paise: number }[];
  paid: { purpose: string; paise: number }[];
  receivedTotal: number;
  paidTotal: number;
  /** households on a monthly stipend right now */
  stipendFamilies: number;
  /** families who received help this year */
  familiesHelped: number;
  gifts: number;
}

export async function publicFigures(): Promise<PublicFigures> {
  const fy = fyOf(todayIST());
  const from = `${fy.slice(0, 4)}-04-01`;
  const [rec, paid, fam, helped, gifts] = await Promise.all([
    db()`SELECT head, coalesce(sum(amount_paise), 0) AS p FROM erp_money_in WHERE fy = ${fy} AND cancelled_at IS NULL GROUP BY head`,
    db()`SELECT purpose, coalesce(sum(amount_paise), 0) AS p FROM erp_money_out WHERE fy = ${fy} AND cancelled_at IS NULL GROUP BY purpose ORDER BY 2 DESC`,
    db()`SELECT count(*)::int AS n FROM erp_family WHERE active AND stipend_active`,
    db()`SELECT count(DISTINCT family_id)::int AS n FROM erp_money_out WHERE fy = ${fy} AND cancelled_at IS NULL AND family_id IS NOT NULL`,
    db()`SELECT count(*)::int AS n FROM erp_money_in WHERE fy = ${fy} AND cancelled_at IS NULL`,
  ]);
  const received = rec.map((r) => ({ head: r.head as Head, paise: num(r.p) }));
  const paidRows = paid.map((r) => ({ purpose: String(r.purpose), paise: num(r.p) }));
  return {
    fy,
    from,
    received,
    paid: paidRows,
    receivedTotal: received.reduce((s, r) => s + r.paise, 0),
    paidTotal: paidRows.reduce((s, r) => s + r.paise, 0),
    stipendFamilies: num(fam[0].n),
    familiesHelped: num(helped[0].n),
    gifts: num(gifts[0].n),
  };
}

export interface PublicWork {
  id: number;
  name: string;
  place: string | null;
  status: string;
  budget_paise: number | null;
  spent_paise: number;
  started_on: string | null;
}

/** Works the office has started, with what has been paid on each. A work still only planned stays off the public page. */
export async function runningWorks(): Promise<PublicWork[]> {
  const rows = await db()`
    SELECT w.id, w.name, w.place, w.status, w.budget_paise, to_char(w.started_on, 'YYYY-MM-DD') AS started_on,
           (SELECT coalesce(sum(amount_paise), 0) FROM erp_money_out m WHERE m.work_id = w.id AND m.cancelled_at IS NULL) AS spent
    FROM erp_work w WHERE w.removed_at IS NULL AND w.status <> 'planned' ORDER BY w.started_on DESC NULLS LAST, w.id DESC LIMIT 20`;
  return rows.map((r) => ({
    id: num(r.id),
    name: String(r.name),
    place: (r.place as string) ?? null,
    status: String(r.status),
    budget_paise: r.budget_paise == null ? null : num(r.budget_paise),
    spent_paise: num(r.spent),
    started_on: (r.started_on as string) ?? null,
  }));
}
