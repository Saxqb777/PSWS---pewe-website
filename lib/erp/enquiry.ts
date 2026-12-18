import "server-only";
import { createHash } from "node:crypto";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { KINDS, inr, type Kind } from "./labels";
import type { Lang } from "@/lib/request-text";
import { tellAdmins } from "./push";

/**
 * Requests: help asked for a person, by that person or by someone writing
 * in for them. From the website with no login, or typed in by the office
 * when it arrives on WhatsApp or at the door. A request stands on its own:
 * rung back, decided, paid, done, all on the one row. The money, when
 * approved, goes to the college, the hospital or the household's own
 * account, never into anyone's hand, so the request carries who is to be
 * paid. Nothing here is public, and the name and number are shown only to
 * those who see families' names.
 */

export type EnquiryStatus = "waiting" | "approved" | "declined" | "paid" | "done";
export const ENQUIRY_STATUS: Record<EnquiryStatus, { en: string; hi: string }> = {
  waiting: { en: "Waiting", hi: "Intezaar" },
  approved: { en: "Approved", hi: "Manzoor" },
  declined: { en: "Not approved", hi: "Na-manzoor" },
  paid: { en: "Paid", hi: "Diya gaya" },
  done: { en: "Done", hi: "Ho gaya" },
};
export const OPEN_STATUSES: EnquiryStatus[] = ["waiting", "approved"];

export interface EnquiryFields {
  name: string;
  /** the person's own mobile; optional when someone else wrote in for them */
  phone: string | null;
  /** where they live: the country (null: not said), its state or emirate, and the village or town */
  country: string | null;
  state: string | null;
  place: string | null;
  by_name: string | null;
  by_phone: string | null;
  kind: Kind;
  details: string;
  /** the college, hospital or shop the money goes to, and its account as on the letter */
  pay_to: string | null;
  pay_bank: string | null;
  pay_account: string | null;
  pay_ifsc: string | null;
  asked_paise: number | null;
  /** the language the page was in, so the office answers in it */
  lang: Lang | null;
  /** an email to reply to, if given: the office only */
  email: string | null;
}

export interface Enquiry extends EnquiryFields {
  id: number;
  status: EnquiryStatus;
  source: "website" | "office";
  created_at: string;
  created_by_name: string | null;
  called_at: string | null;
  called_by_name: string | null;
  call_note: string | null;
  decided_at: string | null;
  decided_by_name: string | null;
  decision_note: string | null;
  approved_paise: number | null;
  closed_at: string | null;
  closed_by_name: string | null;
  close_note: string | null;
  /** when the person was told the decision, and by whom */
  told_at: string | null;
  told_by_name: string | null;
  /** the first look before the committee: ok, needs_more or not_genuine, with its note; null when not checked */
  check_verdict: string | null;
  check_note: string | null;
  /** held by the check: the committee was not told; the office sends it on or closes it */
  held_at: string | null;
  /** the payment that settled it */
  voucher: { id: number; voucher_no: string; amount_paise: number } | null;
  /** other requests from the same mobile */
  asked_before: number;
  /** papers sent with it */
  photos: number;
}

/** The address, hashed: enough to slow a flood down, never enough to say who. */
export const ipHash = (ip: string | null) => (ip ? createHash("sha256").update(ip).digest("hex").slice(0, 32) : null);

/** Where they live, as one line: "Kasba, Sangmeshwar, Ratnagiri, Maharashtra" or "Deira, Dubai, United Arab Emirates". India is not written. */
export const whereText = (e: { country: string | null; state: string | null; place: string | null }) =>
  [e.place, e.state, e.country && e.country !== "India" ? e.country : null].filter(Boolean).join(", ") || null;

/** The number the office rings: the person's own, or the writer's. */
export const ringNumber = (e: { phone: string | null; by_phone: string | null }) => e.phone ?? e.by_phone;

/** Requests the website takes in a day, from everyone together. Then Ask for help closes until tomorrow. */
export const DAILY_REQUESTS = 3;

const TODAY_IN_INDIA = "(date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')";

/**
 * Has the website taken today's three (India time)? Only requests that went
 * to the committee count, so someone sending rubbish the check held cannot
 * close the page for everyone.
 */
export async function closedToday(): Promise<boolean> {
  const rows = await db().query(
    `SELECT count(*) AS n FROM erp_enquiry WHERE source = 'website' AND held_at IS NULL AND created_at >= ${TODAY_IN_INDIA}`,
  );
  return num(rows[0].n) >= DAILY_REQUESTS;
}

/** Twelve today from one internet address: someone is flooding the page. */
export async function tooMany(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const rows = await db().query(
    `SELECT count(*) AS n FROM erp_enquiry WHERE source = 'website' AND ip_hash = $1 AND created_at >= ${TODAY_IN_INDIA}`,
    [ip],
  );
  return num(rows[0].n) >= 12;
}

/** A new request. From the website (no one signed in), or typed in by someone in the office. */
export async function addEnquiry(
  f: EnquiryFields,
  ip: string | null,
  by: { source: "website" } | { source: "office"; user: User } = { source: "website" },
  check: { verdict: string; note: string; hold: boolean } | null = null,
): Promise<number> {
  const createdBy = by.source === "office" ? by.user.id : null;
  const rows = await db()`
    INSERT INTO erp_enquiry (name, phone, country, state, place, by_name, by_phone, kind, details, pay_to, pay_bank, pay_account, pay_ifsc,
                             asked_paise, lang, email, ip_hash, source, created_by, check_verdict, check_note, held_at)
    VALUES (${f.name}, ${f.phone}, ${f.country}, ${f.state}, ${f.place}, ${f.by_name}, ${f.by_phone}, ${f.kind}, ${f.details}, ${f.pay_to},
            ${f.pay_bank}, ${f.pay_account}, ${f.pay_ifsc}, ${f.asked_paise}, ${f.lang}, ${f.email}, ${ip}, ${by.source}, ${createdBy},
            ${check?.verdict ?? null}, ${check?.note ?? null}, ${check?.hold ? new Date().toISOString() : null}::timestamptz)
    RETURNING id`;
  const id = num(rows[0].id);
  if (by.source === "office") {
    await logChange(by.user.id, "added", "enquiry", id, `Request ${requestNo(id)}: ${KINDS[f.kind].en}${f.pay_to ? `, to be paid to ${f.pay_to}` : ""}`);
  } else if (!check?.hold) {
    // the admins' phones: what kind, from where, never a name; a request the check held waits for the office instead
    tellAdmins({
      title: "A request for help from the website",
      body: `${KINDS[f.kind].en}${whereText(f) ? `, from ${whereText(f)}` : ""}. Someone to ring back.`,
      url: "/erp/requests",
      tag: `enquiry-${id}`,
    });
  }
  return id;
}

/** How a request is named in the office and on a voucher: never the person. */
export const requestNo = (id: number) => `Q-${String(id).padStart(4, "0")}`;

const SELECT = `
  SELECT e.id, e.name, e.phone, e.country, e.state, e.place, e.by_name, e.by_phone, e.kind, e.details, e.pay_to, e.pay_bank, e.pay_account, e.pay_ifsc,
         e.asked_paise, e.approved_paise, e.status, e.source, e.created_at, e.called_at, e.call_note, e.decided_at,
         e.decision_note, e.closed_at, e.close_note, e.lang, e.email, e.told_at, e.check_verdict, e.check_note, e.held_at,
         cu.name AS created_by_name, ku.name AS called_by_name, du.name AS decided_by_name, xu.name AS closed_by_name,
         tu.name AS told_by_name,
         (SELECT count(*) FROM erp_enquiry o WHERE o.id <> e.id AND coalesce(o.phone, o.by_phone) = coalesce(e.phone, e.by_phone)) AS asked_before,
         (SELECT count(*) FROM erp_file f WHERE f.enquiry_id = e.id AND f.removed_at IS NULL) AS photos,
         (SELECT json_build_object('id', m.id, 'voucher_no', m.voucher_no, 'amount_paise', m.amount_paise)
            FROM erp_money_out m WHERE m.enquiry_id = e.id AND m.cancelled_at IS NULL ORDER BY m.id DESC LIMIT 1) AS voucher
  FROM erp_enquiry e
  LEFT JOIN erp_user cu ON cu.id = e.created_by
  LEFT JOIN erp_user ku ON ku.id = e.called_by
  LEFT JOIN erp_user du ON du.id = e.decided_by
  LEFT JOIN erp_user xu ON xu.id = e.closed_by
  LEFT JOIN erp_user tu ON tu.id = e.told_by`;

const asEnquiry = (r: Record<string, unknown>) =>
  ({
    ...r,
    id: num(r.id),
    asked_paise: r.asked_paise == null ? null : num(r.asked_paise),
    approved_paise: r.approved_paise == null ? null : num(r.approved_paise),
    asked_before: num(r.asked_before),
    photos: num(r.photos),
    voucher: r.voucher
      ? { ...(r.voucher as { id: number; voucher_no: string; amount_paise: number }), id: num((r.voucher as { id: unknown }).id), amount_paise: num((r.voucher as { amount_paise: unknown }).amount_paise) }
      : null,
  }) as Enquiry;

/** Open: waiting for a call or a decision, or approved and not yet paid (not the ones the check held). Closed: paid, done, or not approved. */
export async function listEnquiries(open: boolean): Promise<Enquiry[]> {
  const rows = await db().query(
    `${SELECT} WHERE (e.status = ANY($1::text[])) = $2 AND ($2 = false OR e.held_at IS NULL)
     ORDER BY (e.status = 'waiting') DESC, e.created_at DESC LIMIT 300`,
    [OPEN_STATUSES, open],
  );
  return rows.map(asEnquiry);
}

/** The ones the check held: the committee was not told. Newest first. */
export async function heldEnquiries(): Promise<Enquiry[]> {
  const rows = await db().query(`${SELECT} WHERE e.held_at IS NOT NULL AND e.status = 'waiting' ORDER BY e.created_at DESC LIMIT 300`);
  return rows.map(asEnquiry);
}

/** The office sends a held request on to the committee: it joins the open ones and the phones are told. */
export async function releaseEnquiry(u: User, id: number) {
  const rows = await db()`UPDATE erp_enquiry SET held_at = NULL WHERE id = ${id} AND held_at IS NOT NULL RETURNING kind, place, state, country`;
  if (!rows[0]) return;
  const r = rows[0] as { kind: Kind; place: string | null; state: string | null; country: string | null };
  await logChange(u.id, "changed", "enquiry", id, `Request ${requestNo(id)} sent on to the Management after the check held it`);
  tellAdmins({
    title: "A request for help from the website",
    body: `${KINDS[r.kind].en}${whereText(r) ? `, from ${whereText(r)}` : ""}. Someone to ring back.`,
    url: "/erp/requests",
    tag: `enquiry-${id}`,
  }, u.id);
}

export async function getEnquiry(id: number): Promise<Enquiry | null> {
  const rows = await db().query(`${SELECT} WHERE e.id = $1`, [id]);
  return rows[0] ? asEnquiry(rows[0]) : null;
}

export async function openEnquiries(): Promise<number> {
  const rows = await db()`SELECT count(*) AS n FROM erp_enquiry WHERE status = ANY(${OPEN_STATUSES}::text[]) AND held_at IS NULL`;
  return num(rows[0].n);
}

export async function heldCount(): Promise<number> {
  const rows = await db()`SELECT count(*) AS n FROM erp_enquiry WHERE held_at IS NOT NULL AND status = 'waiting'`;
  return num(rows[0].n);
}

/** Rung back: what was heard. */
export async function noteCall(u: User, id: number, note: string | null) {
  await db()`UPDATE erp_enquiry SET called_at = now(), called_by = ${u.id}, call_note = ${note} WHERE id = ${id}`;
  await logChange(u.id, "changed", "enquiry", id, `Request ${requestNo(id)} rung back${note ? `: ${note}` : ""}`);
}

/** The decision: approved with the amount to pay, or not approved, with a line why. */
export async function decideEnquiry(
  u: User,
  id: number,
  d: { approve: boolean; approved_paise: number | null; note: string | null },
): Promise<string | null> {
  const rows = await db()`
    UPDATE erp_enquiry SET status = ${d.approve ? "approved" : "declined"}, approved_paise = ${d.approve ? d.approved_paise : null},
      decided_at = now(), decided_by = ${u.id}, decision_note = ${d.note},
      closed_at = ${d.approve ? null : "now()"}::timestamptz, closed_by = ${d.approve ? null : u.id}
    WHERE id = ${id} AND status IN ('waiting', 'approved') RETURNING kind`;
  if (!rows[0]) return "This request has already been decided and paid, or closed.";
  await logChange(u.id, "decided", "enquiry", id,
    `Request ${requestNo(id)} (${KINDS[String(rows[0].kind) as Kind].en}) ${d.approve ? `approved${d.approved_paise ? ` for ${inr(d.approved_paise)}` : ""}` : "not approved"}${d.note ? `: ${d.note}` : ""}`);
  return null;
}

/** The person has been told the decision, on WhatsApp, by SMS or by phone. */
export async function markTold(u: User, id: number) {
  const rows = await db()`UPDATE erp_enquiry SET told_at = now(), told_by = ${u.id} WHERE id = ${id} AND decided_at IS NOT NULL RETURNING status`;
  if (rows[0]) await logChange(u.id, "changed", "enquiry", id, `Request ${requestNo(id)}: the person was told it is ${rows[0].status === "declined" ? "a no" : "approved"}`);
}

/** The payment is saved: the request is paid, and closes. */
export async function settleEnquiry(userId: number, id: number) {
  await db()`UPDATE erp_enquiry SET status = 'paid', closed_at = now(), closed_by = ${userId}
             WHERE id = ${id} AND status IN ('waiting', 'approved')`;
}

/** Done without a payment: helped another way, or nothing for PSWS to do. */
export async function closeEnquiry(u: User, id: number, note: string | null) {
  const rows = await db()`
    UPDATE erp_enquiry SET status = 'done', closed_at = now(), closed_by = ${u.id}, close_note = ${note}
    WHERE id = ${id} AND status = ANY(${OPEN_STATUSES}::text[]) RETURNING kind`;
  if (!rows[0]) return;
  await logChange(u.id, "decided", "enquiry", id, `Request ${requestNo(id)} (${KINDS[String(rows[0].kind) as Kind].en}) done${note ? `: ${note}` : ""}`);
}
