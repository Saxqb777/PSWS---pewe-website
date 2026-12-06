import "server-only";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { keepPicture } from "./files";
import { tellAccountant } from "./push";
import { inr } from "./labels";
import { PAID_FUNDS, type PaidFund } from "@/lib/paid";

/**
 * A donor tells the office they have paid: name, mobile, what for, how much,
 * the UPI or bank reference, and the day. The PSWS Accountant finds it in the
 * bank, makes the receipt from it, or marks it not found. The website takes
 * no money; this only says who paid.
 */

export type PaidStatus = "waiting" | "found" | "not_found";

export interface PaidFields {
  name: string;
  phone: string;
  fund: PaidFund;
  amount_paise: number;
  reference: string;
  paid_on: string;
}

export interface PaidNote extends PaidFields {
  id: number;
  status: PaidStatus;
  money_in_id: number | null;
  checked_by_name: string | null;
  checked_at: string | null;
  check_note: string | null;
  created_at: string;
  shot: number | null;
}

const COLS = `
  n.id, n.name, n.phone, n.fund, n.amount_paise, n.reference, to_char(n.paid_on, 'YYYY-MM-DD') AS paid_on, n.status,
  n.money_in_id, u.name AS checked_by_name, n.checked_at, n.check_note, n.created_at,
  (SELECT f.id FROM erp_file f WHERE f.paid_id = n.id AND f.removed_at IS NULL ORDER BY f.id LIMIT 1) AS shot`;
const FROM = `FROM erp_paid_note n LEFT JOIN erp_user u ON u.id = n.checked_by`;

const toNote = (r: Record<string, unknown>): PaidNote => ({
  id: num(r.id),
  name: String(r.name),
  phone: String(r.phone),
  fund: r.fund as PaidFund,
  amount_paise: num(r.amount_paise),
  reference: String(r.reference),
  paid_on: String(r.paid_on),
  status: r.status as PaidStatus,
  money_in_id: r.money_in_id == null ? null : num(r.money_in_id),
  checked_by_name: (r.checked_by_name as string) ?? null,
  checked_at: r.checked_at ? new Date(r.checked_at as string).toISOString() : null,
  check_note: (r.check_note as string) ?? null,
  created_at: new Date(r.created_at as string).toISOString(),
  shot: r.shot == null ? null : num(r.shot),
});

/** The same reference sent before: the second is not saved again. */
export async function referenceSent(reference: string): Promise<boolean> {
  const rows = await db()`SELECT 1 FROM erp_paid_note WHERE upper(reference) = upper(${reference}) LIMIT 1`;
  return rows.length > 0;
}

/** Up to ten a day from one connection. */
export async function paidTooMuch(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const rows = await db()`
    SELECT count(*) AS n FROM erp_paid_note WHERE ip_hash = ${ip}
      AND created_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')`;
  return num(rows[0].n) >= 10;
}

export async function addPaidNote(f: PaidFields, ip: string | null, shot: FormDataEntryValue | null): Promise<number> {
  const rows = await db()`
    INSERT INTO erp_paid_note (name, phone, fund, amount_paise, reference, paid_on, ip_hash)
    VALUES (${f.name}, ${f.phone}, ${f.fund}, ${f.amount_paise}, ${f.reference}, ${f.paid_on}::date, ${ip})
    RETURNING id`;
  const id = num(rows[0].id);
  if (shot && typeof shot !== "string" && shot.size > 0) await keepPicture(shot, "paid", null, { paidId: id });
  tellAccountant({
    title: "A payment to find in the bank",
    body: `${inr(f.amount_paise)} for ${PAID_FUNDS[f.fund].en}, reference ${f.reference}.`,
    url: "/erp/payments",
    tag: `paid-${id}`,
  });
  return id;
}

export async function getPaidNote(id: number): Promise<PaidNote | null> {
  const rows = await db().query(`SELECT ${COLS} ${FROM} WHERE n.id = $1`, [id]);
  return rows[0] ? toNote(rows[0]) : null;
}

export async function paidNotes(waiting: boolean): Promise<PaidNote[]> {
  const rows = await db().query(
    `SELECT ${COLS} ${FROM} WHERE ${waiting ? "n.status = 'waiting'" : "n.status <> 'waiting'"}
      ORDER BY ${waiting ? "n.created_at" : "n.checked_at DESC"} LIMIT 200`,
  );
  return rows.map(toNote);
}

export async function paidWaitingCount(): Promise<number> {
  const rows = await db()`SELECT count(*) AS n FROM erp_paid_note WHERE status = 'waiting'`;
  return num(rows[0].n);
}

/** Found in the bank: the receipt made from it is linked. */
export async function markPaidFound(u: User, id: number, moneyInId: number): Promise<void> {
  await db()`
    UPDATE erp_paid_note SET status = 'found', money_in_id = ${moneyInId}, checked_by = ${u.id}, checked_at = now()
    WHERE id = ${id} AND status = 'waiting'`;
  await logChange(u.id, "decided", "paid_note", id, `Found in the bank; receipt made`);
}

export async function markPaidNotFound(u: User, id: number, note: string | null): Promise<void> {
  await db()`
    UPDATE erp_paid_note SET status = 'not_found', checked_by = ${u.id}, checked_at = now(), check_note = ${note}
    WHERE id = ${id} AND status = 'waiting'`;
  await logChange(u.id, "decided", "paid_note", id, `Not found in the bank${note ? `: ${note}` : ""}`);
}
