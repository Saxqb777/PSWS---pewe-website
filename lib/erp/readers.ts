import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { db, logChange, num } from "./db";
import type { User } from "./auth";

/**
 * Members who see the Pewe account: one page, the money in, the money given
 * out, and what is left. Kept apart from the office's people (their own table,
 * their own sessions and cookie), so a member's sign-in can never open an
 * office page, whatever goes wrong elsewhere. A member asks once with their
 * Google account; one of the committee says yes or no.
 */

export const READER_COOKIE = "psws_reader";
const DAYS = 60;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export type ReaderStatus = "waiting" | "approved" | "declined" | "removed";

export interface Reader {
  id: number;
  name: string;
  email: string;
}

export interface ReaderRow extends Reader {
  phone: string;
  lives_in: string | null;
  google_name: string | null;
  status: ReaderStatus;
  created_at: string;
  decided_at: string | null;
  decided_by_name: string | null;
  last_seen_at: string | null;
}

/** Where a Google account stands, or null when it has never asked. */
export async function readerStatus(email: string): Promise<{ id: number; status: ReaderStatus } | null> {
  const rows = await db()`SELECT id, status FROM erp_reader WHERE email = ${email}`;
  return rows[0] ? { id: num(rows[0].id), status: rows[0].status as ReaderStatus } : null;
}

export async function startReaderSession(readerId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  await db()`DELETE FROM erp_reader_session WHERE expires_at < now() - interval '1 day'`;
  await db()`INSERT INTO erp_reader_session (token_hash, reader_id, expires_at) VALUES (${sha(token)}, ${readerId}, ${expires})`;
  await db()`UPDATE erp_reader SET last_seen_at = now() WHERE id = ${readerId}`;
  await keepReaderCookie(token, expires);
}

/**
 * The member's cookie is sent on the whole site (not only the office's pages),
 * so the board's notices open for them. It opens nothing in the office: the
 * office reads only its own cookie.
 */
async function keepReaderCookie(token: string, expires: Date) {
  (await cookies()).set(READER_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires,
  });
}

/**
 * A member signed in before the cookie went site-wide: the same sign-in is
 * kept for the whole site, until it would have ended anyway. Only from a
 * route (a page cannot set a cookie).
 */
export async function widenReaderCookie(): Promise<boolean> {
  const token = (await cookies()).get(READER_COOKIE)?.value;
  if (!token) return false;
  const rows = await db()`
    SELECT s.expires_at FROM erp_reader_session s JOIN erp_reader r ON r.id = s.reader_id
     WHERE s.token_hash = ${sha(token)} AND s.expires_at > now() AND r.status = 'approved'`;
  if (!rows[0]) return false;
  await keepReaderCookie(token, new Date(rows[0].expires_at as string));
  return true;
}

/** May this browser read Pewe's notices: a member the committee said yes to. Asked once a page; never fails it. */
export const peweMember = cache(async (): Promise<boolean> => {
  try {
    return !!(await currentReader());
  } catch {
    return false;
  }
});

/** The member signed in on this browser: only while the committee's yes still stands. */
export async function currentReader(): Promise<Reader | null> {
  const token = (await cookies()).get(READER_COOKIE)?.value;
  if (!token) return null;
  const rows = await db()`
    SELECT r.id, r.name, r.email FROM erp_reader_session s JOIN erp_reader r ON r.id = s.reader_id
     WHERE s.token_hash = ${sha(token)} AND s.expires_at > now() AND r.status = 'approved'`;
  const r = rows[0];
  return r ? { id: num(r.id), name: String(r.name), email: String(r.email) } : null;
}

export async function endReaderSession() {
  const jar = await cookies();
  // every sign-in this browser holds ends: the site-wide one, and one kept from before it went site-wide
  // (the browser sends both under the same name, so they are read from the header itself)
  const raw = (await headers()).get("cookie") ?? "";
  const tokens = new Set(
    raw
      .split(";")
      .map((c) => c.trim())
      .filter((c) => c.startsWith(`${READER_COOKIE}=`))
      .map((c) => decodeURIComponent(c.slice(READER_COOKIE.length + 1))),
  );
  const one = jar.get(READER_COOKIE)?.value;
  if (one) tokens.add(one);
  for (const token of tokens) if (token) await db()`DELETE FROM erp_reader_session WHERE token_hash = ${sha(token)}`;
  jar.delete({ name: READER_COOKIE, path: "/" });
}

/** A member asks to see the Pewe account. Asking again changes nothing: the first ask stands. */
export async function askToSee(a: {
  email: string;
  googleName: string;
  name: string;
  phone: string;
  livesIn: string | null;
}): Promise<ReaderStatus> {
  await db()`
    INSERT INTO erp_reader (email, google_name, name, phone, lives_in)
    VALUES (${a.email}, ${a.googleName || null}, ${a.name}, ${a.phone}, ${a.livesIn})
    ON CONFLICT (email) DO NOTHING`;
  return (await readerStatus(a.email))?.status ?? "waiting";
}

/** Everyone who has asked, waiting first, for the committee. */
export async function listReaders(): Promise<ReaderRow[]> {
  const rows = await db()`
    SELECT r.id, r.name, r.email, r.phone, r.lives_in, r.google_name, r.status, r.created_at, r.decided_at, r.last_seen_at,
           u.name AS decided_by_name
      FROM erp_reader r LEFT JOIN erp_user u ON u.id = r.decided_by
     ORDER BY CASE r.status WHEN 'waiting' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END, r.created_at DESC`;
  const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);
  return rows.map((r) => ({
    id: num(r.id),
    name: String(r.name),
    email: String(r.email),
    phone: String(r.phone),
    lives_in: (r.lives_in as string) ?? null,
    google_name: (r.google_name as string) ?? null,
    status: r.status as ReaderStatus,
    created_at: iso(r.created_at)!,
    decided_at: iso(r.decided_at),
    decided_by_name: (r.decided_by_name as string) ?? null,
    last_seen_at: iso(r.last_seen_at),
  }));
}

export async function waitingReaders(): Promise<number> {
  const rows = await db()`SELECT count(*)::int AS n FROM erp_reader WHERE status = 'waiting'`;
  return num(rows[0]?.n);
}

const SAY: Record<"approved" | "declined" | "removed", string> = {
  approved: "Can see the Pewe account",
  declined: "Asked to see the Pewe account: not given",
  removed: "Can no longer see the Pewe account",
};

/** The committee's yes or no; taking someone off ends their sign-ins at once. */
export async function decideReader(u: User, id: number, to: "approved" | "declined" | "removed"): Promise<boolean> {
  const from = to === "removed" ? ["approved"] : to === "approved" ? ["waiting", "declined", "removed"] : ["waiting"];
  const rows = await db()`
    UPDATE erp_reader SET status = ${to}, decided_at = now(), decided_by = ${u.id}
     WHERE id = ${id} AND status = ANY(${from}) RETURNING name`;
  if (!rows[0]) return false;
  if (to !== "approved") await db()`DELETE FROM erp_reader_session WHERE reader_id = ${id}`;
  await logChange(u.id, "access", "reader", id, `${String(rows[0].name)}: ${SAY[to]}`);
  return true;
}
