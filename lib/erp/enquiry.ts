import "server-only";
import { createHash } from "node:crypto";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { KINDS, type Kind } from "./labels";
import { tellAdmins } from "./push";

/**
 * Requests for help from the website: anyone in the village can write in,
 * with no login. The office rings them back, and either helps, or adds the
 * family and a proper request in the books. Nothing here is public, and the
 * name and number are shown only to those who see families' names.
 */

export interface EnquiryFields {
  name: string;
  phone: string;
  place: string | null;
  by_name: string | null;
  by_phone: string | null;
  kind: Kind;
  details: string;
  photo_id: number | null;
}

export interface Enquiry extends EnquiryFields {
  id: number;
  created_at: string;
  closed_at: string | null;
  closed_by_name: string | null;
  close_note: string | null;
}

/** The address, hashed: enough to slow a flood down, never enough to say who. */
export const ipHash = (ip: string | null) => (ip ? createHash("sha256").update(ip).digest("hex").slice(0, 32) : null);

/** Three from one number, or twelve from one address, in a day: the office has heard. */
export async function tooMany(phone: string, ip: string | null): Promise<boolean> {
  const rows = await db()`
    SELECT count(*) FILTER (WHERE phone = ${phone}) AS by_phone,
           count(*) FILTER (WHERE ${ip}::text IS NOT NULL AND ip_hash = ${ip}) AS by_ip
    FROM erp_enquiry WHERE created_at > now() - interval '1 day'`;
  return num(rows[0].by_phone) >= 3 || num(rows[0].by_ip) >= 12;
}

export async function addEnquiry(f: EnquiryFields, ip: string | null): Promise<number> {
  const rows = await db()`
    INSERT INTO erp_enquiry (name, phone, place, by_name, by_phone, kind, details, photo_id, ip_hash)
    VALUES (${f.name}, ${f.phone}, ${f.place}, ${f.by_name}, ${f.by_phone}, ${f.kind}, ${f.details}, ${f.photo_id}, ${ip})
    RETURNING id`;
  const id = num(rows[0].id);
  // the admins' phones: what kind, from where, never a name
  tellAdmins({
    title: "A request for help from the website",
    body: `${KINDS[f.kind].en}${f.place ? `, from ${f.place}` : ""}. Someone to ring back.`,
    url: "/erp/enquiries",
    tag: `enquiry-${id}`,
  });
  return id;
}

const asEnquiry = (r: Record<string, unknown>) =>
  ({ ...r, id: num(r.id), photo_id: r.photo_id == null ? null : num(r.photo_id) }) as Enquiry;

export async function listEnquiries(open: boolean): Promise<Enquiry[]> {
  const rows = await db()`
    SELECT e.id, e.name, e.phone, e.place, e.by_name, e.by_phone, e.kind, e.details, e.photo_id, e.created_at, e.closed_at,
           e.close_note, u.name AS closed_by_name
    FROM erp_enquiry e LEFT JOIN erp_user u ON u.id = e.closed_by
    WHERE (${open} AND e.closed_at IS NULL) OR (NOT ${open} AND e.closed_at IS NOT NULL)
    ORDER BY e.created_at DESC LIMIT 200`;
  return rows.map(asEnquiry);
}

export async function openEnquiries(): Promise<number> {
  const rows = await db()`SELECT count(*) AS n FROM erp_enquiry WHERE closed_at IS NULL`;
  return num(rows[0].n);
}

/** Rung back, helped or not: the request leaves the open list, with a line saying what was done. */
export async function closeEnquiry(u: User, id: number, note: string | null) {
  const rows = await db()`
    UPDATE erp_enquiry SET closed_at = now(), closed_by = ${u.id}, close_note = ${note}
    WHERE id = ${id} AND closed_at IS NULL RETURNING kind`;
  if (!rows[0]) return;
  await logChange(u.id, "decided", "enquiry", id, `Request from the website (${KINDS[String(rows[0].kind) as Kind].en}) closed${note ? `: ${note}` : ""}`);
}
