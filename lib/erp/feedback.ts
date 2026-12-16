import "server-only";
import { db, logChange, num } from "./db";
import type { User } from "./auth";

/**
 * Feedback on the website, from the thumbs-up in the top bar: a like, or a
 * written note. A note is a ticket for the website owner alone, in the
 * control room, open until they mark it done.
 */

export async function saveLike(p: { page: string | null; lang: string; ip: string | null }): Promise<void> {
  await db()`INSERT INTO erp_feedback (kind, page, lang, ip_hash) VALUES ('like', ${p.page}, ${p.lang}, ${p.ip})`;
}

export async function saveNote(p: { note: string; name: string | null; phone: string | null; page: string | null; lang: string; ip: string | null }): Promise<void> {
  await db()`
    INSERT INTO erp_feedback (kind, note, name, phone, page, lang, ip_hash)
    VALUES ('note', ${p.note}, ${p.name}, ${p.phone}, ${p.page}, ${p.lang}, ${p.ip})`;
}

/** From one connection in a day: a few likes, and ten notes, are plenty (many phones can share one). */
export async function sentTooMuch(kind: "like" | "note", ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const rows = await db()`
    SELECT count(*) AS n FROM erp_feedback WHERE kind = ${kind} AND ip_hash = ${ip}
      AND created_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')`;
  return num(rows[0].n) >= (kind === "like" ? 5 : 10);
}

export interface Ticket {
  id: number;
  note: string;
  name: string | null;
  phone: string | null;
  page: string | null;
  lang: string | null;
  status: "open" | "done";
  created_at: string;
  done_at: string | null;
}

export async function likeCounts(): Promise<{ all: number; week: number; month: number }> {
  const rows = await db()`
    SELECT count(*) AS all,
           count(*) FILTER (WHERE created_at > now() - interval '7 days') AS week,
           count(*) FILTER (WHERE created_at > now() - interval '30 days') AS month
      FROM erp_feedback WHERE kind = 'like'`;
  return { all: num(rows[0].all), week: num(rows[0].week), month: num(rows[0].month) };
}

export async function openTickets(): Promise<number> {
  const rows = await db()`SELECT count(*) AS n FROM erp_feedback WHERE kind = 'note' AND status = 'open'`;
  return num(rows[0].n);
}

export async function listTickets(show: "open" | "done" | "all"): Promise<Ticket[]> {
  const rows = await db()`
    SELECT id, note, name, phone, page, lang, status, created_at, done_at FROM erp_feedback
     WHERE kind = 'note' AND (${show} = 'all' OR status = ${show})
     ORDER BY created_at DESC LIMIT 500`;
  return rows.map((r) => ({
    id: num(r.id),
    note: String(r.note ?? ""),
    name: r.name ? String(r.name) : null,
    phone: r.phone ? String(r.phone) : null,
    page: r.page ? String(r.page) : null,
    lang: r.lang ? String(r.lang) : null,
    status: r.status === "done" ? "done" : "open",
    created_at: String(r.created_at),
    done_at: r.done_at ? String(r.done_at) : null,
  }));
}

export async function setTicket(u: User, id: number, status: "open" | "done"): Promise<void> {
  const rows = await db()`
    UPDATE erp_feedback SET status = ${status},
           done_at = ${status === "done" ? new Date().toISOString() : null}, done_by = ${status === "done" ? u.id : null}
     WHERE id = ${id} AND kind = 'note' RETURNING id`;
  if (rows.length) await logChange(u.id, "changed", "erp_feedback", id, status === "done" ? `Ticket #${id} done` : `Ticket #${id} open again`);
}
