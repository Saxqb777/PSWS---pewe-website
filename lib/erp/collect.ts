import "server-only";
import { randomBytes } from "node:crypto";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { OWNER_PHONE, handlesMoney, inr, todayIST } from "./labels";
import { keepPicture } from "./files";
import { setSetting, setting } from "./web-check";
import { tellAccountant, tellUser } from "./push";

/**
 * Collection links: a collection for one thing (a carpet, a repair, a
 * function), made in the office and shared on WhatsApp. Whoever opens the
 * link says "I have paid" with the screenshot, or "I will pay" and comes back
 * with their own link to add the screenshot once they pay. A link stops taking
 * new names on its last day, or once the target is reached; a commitment made
 * before that can still be paid. The PSWS Accountant finds each payment in
 * the bank and makes the receipt. The website takes no money.
 */

/* ================================================================== who may make links */

const MAKERS_KEY = "collect_makers";

export async function collectMakers(): Promise<number[]> {
  try {
    const raw = await setting(MAKERS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.map(Number).filter((n) => Number.isSafeInteger(n) && n > 0) : [];
  } catch {
    return [];
  }
}

export async function setCollectMakers(u: User, ids: number[]) {
  await setSetting(MAKERS_KEY, JSON.stringify(ids), u.id);
  await logChange(u.id, "access", "collect_makers", null, `Changed who can make collection links (${ids.length})`);
}

/** May make collection links: those given it, and the website owner. */
export async function makesLinks(u: User): Promise<boolean> {
  return u.phone === OWNER_PHONE || (await collectMakers()).includes(u.id);
}

/** Sees the collection links: their makers, and whoever handles the money. */
export async function seesLinks(u: User): Promise<boolean> {
  return handlesMoney(u) || (await makesLinks(u));
}

/* ================================================================== a collection */

export type CollectStatus = "open" | "closed";
export type ClosedWhy = "date" | "full" | "office";

export interface Totals {
  /** found in the bank by the Accountant */
  found: number;
  /** paid, with a screenshot, waiting for the Accountant */
  paid: number;
  /** committed, not paid yet */
  promised: number;
  people_paid: number;
  people_promised: number;
}

export interface Collect {
  id: number;
  code: string;
  title: string;
  about: string | null;
  each_paise: number | null;
  target_paise: number | null;
  ends_on: string | null;
  close_when_full: boolean;
  status: CollectStatus;
  closed_why: ClosedWhy | null;
  made_by: number | null;
  made_by_name: string | null;
  made_at: string;
  totals: Totals;
}

const COLS = `c.id, c.code, c.title, c.about, c.each_paise, c.target_paise, to_char(c.ends_on, 'YYYY-MM-DD') AS ends_on, c.close_when_full,
  c.status, c.closed_why, c.made_by, u.name AS made_by_name, c.made_at,
  coalesce((SELECT sum(amount_paise) FROM erp_collect_entry e WHERE e.collect_id = c.id AND e.status = 'found'), 0) AS found,
  coalesce((SELECT sum(amount_paise) FROM erp_collect_entry e WHERE e.collect_id = c.id AND e.status = 'paid'), 0) AS paid,
  coalesce((SELECT sum(amount_paise) FROM erp_collect_entry e WHERE e.collect_id = c.id AND e.status = 'promised'), 0) AS promised,
  (SELECT count(*) FROM erp_collect_entry e WHERE e.collect_id = c.id AND e.status IN ('found', 'paid')) AS people_paid,
  (SELECT count(*) FROM erp_collect_entry e WHERE e.collect_id = c.id AND e.status = 'promised') AS people_promised`;
const FROM = `FROM erp_collect c LEFT JOIN erp_user u ON u.id = c.made_by`;

const toCollect = (r: Record<string, unknown>): Collect => ({
  id: num(r.id),
  code: String(r.code),
  title: String(r.title),
  about: (r.about as string) ?? null,
  each_paise: r.each_paise == null ? null : num(r.each_paise),
  target_paise: r.target_paise == null ? null : num(r.target_paise),
  ends_on: (r.ends_on as string) ?? null,
  close_when_full: !!r.close_when_full,
  status: r.status as CollectStatus,
  closed_why: (r.closed_why as ClosedWhy) ?? null,
  made_by: r.made_by == null ? null : num(r.made_by),
  made_by_name: (r.made_by_name as string) ?? null,
  made_at: new Date(r.made_at as string).toISOString(),
  totals: {
    found: num(r.found),
    paid: num(r.paid),
    promised: num(r.promised),
    people_paid: num(r.people_paid),
    people_promised: num(r.people_promised),
  },
});

/** Everything counted towards the target: found, paid and waiting, and promised. */
export const counted = (t: Totals) => t.found + t.paid + t.promised;

/**
 * Close it when its day has passed, or when the target is reached: checked
 * whenever it is read, so nothing has to run at night.
 */
async function closeIfDue(c: Collect): Promise<Collect> {
  if (c.status !== "open") return c;
  const why: ClosedWhy | null =
    c.ends_on && c.ends_on < todayIST() ? "date" : c.close_when_full && c.target_paise && counted(c.totals) >= c.target_paise ? "full" : null;
  if (!why) return c;
  await db()`UPDATE erp_collect SET status = 'closed', closed_why = ${why}, closed_at = now() WHERE id = ${c.id} AND status = 'open'`;
  if (why === "full" && c.made_by)
    tellUser(c.made_by, { title: "Collection target reached", body: `${c.title}: the link has closed by itself.`, url: `/erp/collect/${c.id}`, tag: `collect-${c.id}` });
  return { ...c, status: "closed", closed_why: why };
}

// no 0/O or 1/I/L: a link read out over the phone still works
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";
const code = (n: number) => Array.from(randomBytes(n), (b) => LETTERS[b % LETTERS.length]).join("");

export interface NewCollect {
  title: string;
  about: string | null;
  each_paise: number | null;
  target_paise: number | null;
  ends_on: string | null;
  close_when_full: boolean;
}

export async function makeCollect(u: User, f: NewCollect): Promise<Collect> {
  const rows = await db()`
    INSERT INTO erp_collect (code, title, about, each_paise, target_paise, ends_on, close_when_full, made_by)
    VALUES (${code(6)}, ${f.title}, ${f.about}, ${f.each_paise}, ${f.target_paise}, ${f.ends_on}::date, ${f.close_when_full}, ${u.id})
    RETURNING id`;
  const id = num(rows[0].id);
  await logChange(u.id, "added", "collect", id, `Made a collection link: ${f.title}${f.target_paise ? `, target ${inr(f.target_paise)}` : ""}`);
  return (await getCollect(id))!;
}

export async function getCollect(id: number): Promise<Collect | null> {
  const rows = await db().query(`SELECT ${COLS} ${FROM} WHERE c.id = $1`, [id]);
  return rows[0] ? closeIfDue(toCollect(rows[0])) : null;
}

export async function collectByCode(c: string): Promise<Collect | null> {
  if (!/^[a-z0-9]{6}$/.test(c)) return null;
  const rows = await db().query(`SELECT ${COLS} ${FROM} WHERE c.code = $1`, [c]);
  return rows[0] ? closeIfDue(toCollect(rows[0])) : null;
}

export async function collects(): Promise<Collect[]> {
  const rows = await db().query(`SELECT ${COLS} ${FROM} ORDER BY (c.status = 'open') DESC, c.made_at DESC LIMIT 100`);
  return Promise.all(rows.map((r) => closeIfDue(toCollect(r))));
}

/** Close it now, or open it again with a new last day. */
export async function setCollectOpen(u: User, id: number, open: boolean, endsOn: string | null): Promise<void> {
  if (open)
    await db()`UPDATE erp_collect SET status = 'open', closed_why = NULL, closed_at = NULL, ends_on = ${endsOn}::date WHERE id = ${id}`;
  else await db()`UPDATE erp_collect SET status = 'closed', closed_why = 'office', closed_at = now() WHERE id = ${id} AND status = 'open'`;
  await logChange(u.id, "changed", "collect", id, open ? `Opened a collection link again${endsOn ? ` until ${endsOn}` : ""}` : "Closed a collection link");
}

/** Payments from collection links waiting for the Accountant. */
export async function collectWaitingCount(): Promise<number> {
  try {
    const rows = await db()`SELECT count(*) AS n FROM erp_collect_entry WHERE status = 'paid'`;
    return num(rows[0].n);
  } catch {
    return 0;
  }
}

/* ================================================================== the people who give */

export type EntryStatus = "promised" | "paid" | "found" | "not_found" | "dropped";

export interface Entry {
  id: number;
  collect_id: number;
  token: string;
  name: string;
  phone: string;
  place: string | null;
  amount_paise: number;
  status: EntryStatus;
  pay_by: string | null;
  method: "upi" | "bank" | "cash" | null;
  reference: string | null;
  paid_on: string | null;
  created_at: string;
  paid_at: string | null;
  money_in_id: number | null;
  checked_by_name: string | null;
  check_note: string | null;
  shot: number | null;
}

const ECOLS = `e.id, e.collect_id, e.token, e.name, e.phone, e.place, e.amount_paise, e.status, to_char(e.pay_by, 'YYYY-MM-DD') AS pay_by,
  e.method, e.reference, to_char(e.paid_on, 'YYYY-MM-DD') AS paid_on, e.created_at, e.paid_at, e.money_in_id, u.name AS checked_by_name, e.check_note,
  (SELECT f.id FROM erp_file f WHERE f.collect_entry_id = e.id AND f.removed_at IS NULL ORDER BY f.id DESC LIMIT 1) AS shot`;
const EFROM = `FROM erp_collect_entry e LEFT JOIN erp_user u ON u.id = e.checked_by`;

const toEntry = (r: Record<string, unknown>): Entry => ({
  id: num(r.id),
  collect_id: num(r.collect_id),
  token: String(r.token),
  name: String(r.name),
  phone: String(r.phone),
  place: (r.place as string) ?? null,
  amount_paise: num(r.amount_paise),
  status: r.status as EntryStatus,
  pay_by: (r.pay_by as string) ?? null,
  method: (r.method as Entry["method"]) ?? null,
  reference: (r.reference as string) ?? null,
  paid_on: (r.paid_on as string) ?? null,
  created_at: new Date(r.created_at as string).toISOString(),
  paid_at: r.paid_at ? new Date(r.paid_at as string).toISOString() : null,
  money_in_id: r.money_in_id == null ? null : num(r.money_in_id),
  checked_by_name: (r.checked_by_name as string) ?? null,
  check_note: (r.check_note as string) ?? null,
  shot: r.shot == null ? null : num(r.shot),
});

/** Up to ten a day from one connection, across all links. */
export async function gaveTooMuch(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const rows = await db()`SELECT count(*) AS n FROM erp_collect_entry WHERE ip_hash = ${ip} AND created_at > now() - interval '1 day'`;
  return num(rows[0].n) >= 10;
}

export interface Giving {
  name: string;
  phone: string;
  place: string | null;
  amount_paise: number;
  /** paid now (with the screenshot), or a commitment to pay */
  paid: boolean;
  pay_by: string | null;
  method: Entry["method"];
  reference: string | null;
  paid_on: string | null;
}

/** Someone gives or commits through the link. Their own link back is the token. */
export async function addEntry(c: Collect, f: Giving, ip: string | null, shot: FormDataEntryValue | null): Promise<Entry> {
  const token = code(12);
  const rows = await db()`
    INSERT INTO erp_collect_entry (collect_id, token, name, phone, place, amount_paise, status, pay_by, method, reference, paid_on, ip_hash, paid_at)
    VALUES (${c.id}, ${token}, ${f.name}, ${f.phone}, ${f.place}, ${f.amount_paise}, ${f.paid ? "paid" : "promised"}, ${f.pay_by}::date,
            ${f.method}, ${f.reference}, ${f.paid_on}::date, ${ip}, ${f.paid ? new Date() : null})
    RETURNING id`;
  const id = num(rows[0].id);
  if (f.paid && shot) await keepPicture(shot, "collect", null, { collectEntryId: id });
  if (f.paid) {
    tellAccountant({ title: "A collection payment to find", body: `${inr(f.amount_paise)} for ${c.title}, from ${f.name}.`, url: `/erp/collect/${c.id}`, tag: `collect-${c.id}` });
    if (c.made_by) tellUser(c.made_by, { title: `${c.title}: paid`, body: `${f.name}, ${inr(f.amount_paise)}`, url: `/erp/collect/${c.id}`, tag: `collect-${c.id}` });
  }
  // the target may be reached now: the link closes itself
  await getCollect(c.id);
  return (await entryById(id))!;
}

async function entryById(id: number): Promise<Entry | null> {
  const rows = await db().query(`SELECT ${ECOLS} ${EFROM} WHERE e.id = $1`, [id]);
  return rows[0] ? toEntry(rows[0]) : null;
}

/** A giver's own entry, by their link. */
export async function entryByToken(collectId: number, token: string): Promise<Entry | null> {
  if (!/^[a-z0-9]{12}$/.test(token)) return null;
  const rows = await db().query(`SELECT ${ECOLS} ${EFROM} WHERE e.token = $1 AND e.collect_id = $2`, [token, collectId]);
  return rows[0] ? toEntry(rows[0]) : null;
}

/** A commitment kept: the screenshot comes, and the Accountant looks for it. */
export async function payPromise(c: Collect, e: Entry, f: { method: Entry["method"]; reference: string | null; paid_on: string; amount_paise: number }, shot: FormDataEntryValue | null) {
  const rows = await db()`
    UPDATE erp_collect_entry SET status = 'paid', method = ${f.method}, reference = ${f.reference}, paid_on = ${f.paid_on}::date,
           amount_paise = ${f.amount_paise}, paid_at = now()
    WHERE id = ${e.id} AND status IN ('promised', 'not_found') RETURNING id`;
  if (!rows[0]) return false;
  if (shot) await keepPicture(shot, "collect", null, { collectEntryId: e.id });
  tellAccountant({ title: "A collection payment to find", body: `${inr(f.amount_paise)} for ${c.title}, from ${e.name}.`, url: `/erp/collect/${c.id}`, tag: `collect-${c.id}` });
  if (c.made_by) tellUser(c.made_by, { title: `${c.title}: paid`, body: `${e.name} kept their commitment: ${inr(f.amount_paise)}`, url: `/erp/collect/${c.id}`, tag: `collect-${c.id}` });
  return true;
}

export async function entriesOf(collectId: number): Promise<Entry[]> {
  const rows = await db().query(`SELECT ${ECOLS} ${EFROM} WHERE e.collect_id = $1 ORDER BY e.created_at DESC LIMIT 1000`, [collectId]);
  return rows.map(toEntry);
}

/** Every payment from a collection link waiting to be found in the bank, with its link's title, oldest first. */
export async function entriesToCheck(): Promise<(Entry & { title: string })[]> {
  try {
    const rows = await db().query(
      `SELECT ${ECOLS}, c.title ${EFROM} JOIN erp_collect c ON c.id = e.collect_id WHERE e.status = 'paid' ORDER BY e.paid_at NULLS LAST, e.id LIMIT 500`,
    );
    return rows.map((r) => ({ ...toEntry(r), title: String(r.title) }));
  } catch {
    return [];
  }
}

export async function getEntry(id: number): Promise<Entry | null> {
  return entryById(id);
}

/** Found in the bank: the receipt made from it is linked. */
export async function markEntryFound(u: User, id: number, moneyInId: number) {
  await db()`
    UPDATE erp_collect_entry SET status = 'found', money_in_id = ${moneyInId}, checked_by = ${u.id}, checked_at = now()
    WHERE id = ${id} AND status = 'paid'`;
  await logChange(u.id, "decided", "collect_entry", id, "Collection payment found in the bank; receipt made");
}

/** Not found in the bank, or a commitment that will not come: noted, so the office can ring them. */
export async function markEntry(u: User, id: number, to: "not_found" | "dropped", note: string | null) {
  await db()`
    UPDATE erp_collect_entry SET status = ${to}, checked_by = ${u.id}, checked_at = now(), check_note = ${note}
    WHERE id = ${id} AND status = ${to === "not_found" ? "paid" : "promised"}`;
  await logChange(u.id, "decided", "collect_entry", id, to === "not_found" ? `Collection payment not found in the bank${note ? `: ${note}` : ""}` : `Commitment dropped${note ? `: ${note}` : ""}`);
}
