import "server-only";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { tellCommittee } from "./push";
import type { Platform } from "@/lib/social";

/** A page or an update on the Social media page. */
export interface Social {
  id: number;
  kind: "page" | "update";
  platform: Platform;
  title: string;
  url: string;
  wadi: string | null;
  whose: "mine" | "other" | null;
  name: string | null;
  phone: string | null;
  status: "waiting" | "live" | "removed";
  created_at: string;
}

const row = (r: Record<string, unknown>): Social => ({
  id: num(r.id),
  kind: r.kind as Social["kind"],
  platform: r.platform as Platform,
  title: String(r.title),
  url: String(r.url),
  wadi: (r.wadi as string) ?? null,
  whose: (r.whose as Social["whose"]) ?? null,
  name: (r.name as string) ?? null,
  phone: (r.phone as string) ?? null,
  status: r.status as Social["status"],
  created_at: new Date(String(r.created_at)).toISOString(),
});

/** What the website shows: the updates, newest first, and the pages that are up. */
export async function liveSocial(): Promise<{ updates: Social[]; pages: Social[] }> {
  try {
    const rows = await db()`SELECT * FROM erp_social WHERE status = 'live' ORDER BY decided_at DESC NULLS LAST, id DESC LIMIT 300`;
    const all = rows.map(row);
    return { updates: all.filter((x) => x.kind === "update"), pages: all.filter((x) => x.kind === "page") };
  } catch {
    return { updates: [], pages: [] };
  }
}

/** Someone on the website suggests a page: it waits for the office, and the committee hears of it. */
export async function suggestPage(p: { platform: Platform; title: string; url: string; wadi: string | null; whose: "mine" | "other"; name: string; phone: string; ip: string | null }): Promise<void> {
  await db()`
    INSERT INTO erp_social (kind, platform, title, url, wadi, whose, name, phone, ip_hash)
    VALUES ('page', ${p.platform}, ${p.title}, ${p.url}, ${p.wadi}, ${p.whose}, ${p.name}, ${p.phone}, ${p.ip})`;
  tellCommittee({ title: "A page for Social media", body: `${p.title}: waiting for the office to check it.`, url: "/erp/social", tag: "social" });
}

/** Ten a day from one connection is plenty. */
export async function suggestedTooMuch(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const rows = await db()`SELECT count(*) AS n FROM erp_social WHERE ip_hash = ${ip} AND created_at > now() - interval '1 day'`;
  return num(rows[0].n) >= 10;
}

/** The office's list: waiting first, then what is up. */
export async function socialForOffice(): Promise<Social[]> {
  const rows = await db()`
    SELECT * FROM erp_social WHERE status <> 'removed'
     ORDER BY (status = 'waiting') DESC, decided_at DESC NULLS LAST, id DESC LIMIT 500`;
  return rows.map(row);
}

/** The office adds a video or a post: up at once. */
export async function addUpdate(u: User, p: { platform: Platform; title: string; url: string }): Promise<void> {
  await db()`
    INSERT INTO erp_social (kind, platform, title, url, status, decided_at, decided_by)
    VALUES ('update', ${p.platform}, ${p.title}, ${p.url}, 'live', now(), ${u.id})`;
  await logChange(u.id, "added", "social", null, `Social media update: ${p.title}`);
}

/** Put a waiting page up, or take anything down. */
export async function decideSocial(u: User, id: number, to: "live" | "removed"): Promise<string | null> {
  const rows = await db()`
    UPDATE erp_social SET status = ${to}, decided_at = now(), decided_by = ${u.id}
     WHERE id = ${id} AND status <> 'removed' RETURNING title`;
  if (!rows.length) return null;
  await logChange(u.id, "changed", "social", id, `${to === "live" ? "Put up" : "Took down"} on Social media: ${rows[0].title}`);
  return String(rows[0].title);
}

/** Pages waiting for the office: the number beside Social media in the office menu. */
export async function socialWaitingCount(): Promise<number> {
  try {
    const rows = await db()`SELECT count(*) AS n FROM erp_social WHERE status = 'waiting'`;
    return num(rows[0].n);
  } catch {
    return 0;
  }
}
