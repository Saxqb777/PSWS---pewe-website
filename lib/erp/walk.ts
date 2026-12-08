import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { db, num } from "./db";

/**
 * Walking groups, with no login. A phone that walks with a group gets a
 * walker: the name the group sees, and a secret kept only on that phone
 * (stored here as a hash). A group has a short code to join by, or a link
 * sent on WhatsApp. After each walk the phone shares its steps for the last
 * days; the group's board ranks them for a day, a week, a month or a year.
 * Nothing else about anyone is kept.
 */

export const MOST_STEPS = 80000;
const MOST_GROUPS = 10;
const MOST_MEMBERS = 200;
// no 0/O or 1/I/L: read out over the phone without mistakes
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

export const cleanName = (raw: unknown, most = 40): string | null => {
  const v = String(raw ?? "")
    .replace(/[\u0000-\u001f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, most);
  return v.length >= 2 ? v : null;
};

export const cleanCode = (raw: unknown): string | null => {
  const v = String(raw ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z0-9]{6}$/.test(v) ? v : null;
};

async function walkerOf(token: unknown): Promise<{ id: number; name: string } | null> {
  if (typeof token !== "string" || token.length < 20 || token.length > 100) return null;
  const rows = await db()`SELECT id, name FROM erp_walker WHERE token_hash = ${hash(token)}`;
  return rows[0] ? { id: num(rows[0].id), name: String(rows[0].name) } : null;
}

/** A new walker for this phone: the secret goes back to the phone, once. */
export async function newWalker(name: string, ip: string | null): Promise<{ token: string } | { error: "busy" }> {
  // a handful a day from one connection is plenty
  if (ip) {
    const r = await db()`SELECT count(*) AS n FROM erp_walker WHERE ip_hash = ${ip} AND created_at > now() - interval '1 day'`;
    if (num(r[0].n) >= 20) return { error: "busy" };
  }
  const token = randomBytes(24).toString("base64url");
  await db()`INSERT INTO erp_walker (name, token_hash, ip_hash) VALUES (${name}, ${hash(token)}, ${ip})`;
  return { token };
}

export async function renameWalker(token: unknown, name: string): Promise<boolean> {
  const w = await walkerOf(token);
  if (!w) return false;
  await db()`UPDATE erp_walker SET name = ${name} WHERE id = ${w.id}`;
  return true;
}

export interface MyGroup {
  code: string;
  name: string;
  members: number;
}

export async function myGroups(token: unknown): Promise<{ name: string; groups: MyGroup[] } | null> {
  const w = await walkerOf(token);
  if (!w) return null;
  const rows = await db()`
    SELECT g.code, g.name, (SELECT count(*) FROM erp_walk_member x WHERE x.group_id = g.id) AS members
    FROM erp_walk_group g JOIN erp_walk_member m ON m.group_id = g.id
    WHERE m.walker_id = ${w.id} ORDER BY m.joined_at`;
  return { name: w.name, groups: rows.map((r) => ({ code: String(r.code), name: String(r.name), members: num(r.members) })) };
}

export type GroupError = "nobody" | "nogroup" | "full" | "toomany";

export async function newGroup(token: unknown, name: string): Promise<{ code: string } | { error: GroupError }> {
  const w = await walkerOf(token);
  if (!w) return { error: "nobody" };
  const mine = await db()`SELECT count(*) AS n FROM erp_walk_member WHERE walker_id = ${w.id}`;
  if (num(mine[0].n) >= MOST_GROUPS) return { error: "toomany" };
  for (let i = 0; i < 5; i++) {
    const code = Array.from(randomBytes(6), (b) => LETTERS[b % LETTERS.length]).join("");
    const rows = await db()`INSERT INTO erp_walk_group (code, name, created_by) VALUES (${code}, ${name}, ${w.id}) ON CONFLICT (code) DO NOTHING RETURNING id`;
    if (rows[0]) {
      await db()`INSERT INTO erp_walk_member (group_id, walker_id) VALUES (${num(rows[0].id)}, ${w.id})`;
      return { code };
    }
  }
  return { error: "nogroup" };
}

export async function groupName(code: string): Promise<string | null> {
  const rows = await db()`SELECT name FROM erp_walk_group WHERE code = ${code}`;
  return rows[0] ? String(rows[0].name) : null;
}

export async function joinGroup(token: unknown, code: string): Promise<{ ok: true; name: string } | { error: GroupError }> {
  const w = await walkerOf(token);
  if (!w) return { error: "nobody" };
  const g = await db()`SELECT id, name, (SELECT count(*) FROM erp_walk_member x WHERE x.group_id = erp_walk_group.id) AS n FROM erp_walk_group WHERE code = ${code}`;
  if (!g[0]) return { error: "nogroup" };
  if (num(g[0].n) >= MOST_MEMBERS) return { error: "full" };
  const mine = await db()`SELECT count(*) AS n FROM erp_walk_member WHERE walker_id = ${w.id}`;
  if (num(mine[0].n) >= MOST_GROUPS) return { error: "toomany" };
  await db()`INSERT INTO erp_walk_member (group_id, walker_id) VALUES (${num(g[0].id)}, ${w.id}) ON CONFLICT DO NOTHING`;
  return { ok: true, name: String(g[0].name) };
}

export async function leaveGroup(token: unknown, code: string): Promise<void> {
  const w = await walkerOf(token);
  if (!w) return;
  await db()`DELETE FROM erp_walk_member WHERE walker_id = ${w.id} AND group_id = (SELECT id FROM erp_walk_group WHERE code = ${code})`;
  // a group nobody is left in goes
  await db()`DELETE FROM erp_walk_group g WHERE g.code = ${code} AND NOT EXISTS (SELECT 1 FROM erp_walk_member m WHERE m.group_id = g.id)`;
}

/** The phone's steps for its last days (up to fourteen), as it counted them. */
export async function shareDays(token: unknown, days: Record<string, number>): Promise<boolean> {
  const w = await walkerOf(token);
  if (!w) return false;
  const today = todayIST();
  const oldest = new Date(Date.parse(`${today}T00:00:00Z`) - 13 * 86400000).toISOString().slice(0, 10);
  const rows = Object.entries(days)
    .filter(([d, n]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= oldest && d <= today && Number.isFinite(n) && n >= 0)
    .map(([d, n]) => ({ d, n: Math.min(Math.round(n), MOST_STEPS) }));
  if (!rows.length) return true;
  // every day in one go
  await db()`
    INSERT INTO erp_walk_day (walker_id, day, steps)
    SELECT ${w.id}, t.d::date, t.n FROM unnest(${rows.map((r) => r.d)}::text[], ${rows.map((r) => r.n)}::int[]) AS t(d, n)
    ON CONFLICT (walker_id, day) DO UPDATE SET steps = EXCLUDED.steps, updated_at = now()`;
  return true;
}

export type Period = "day" | "week" | "month" | "year";

/** The first and last day of the day, week (Monday to Sunday), month or year that holds this date. */
export function periodOf(period: Period, anchor: string): { from: string; to: string } {
  const d = new Date(`${anchor}T00:00:00Z`);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  if (period === "day") return { from: anchor, to: anchor };
  if (period === "week") {
    const back = (d.getUTCDay() + 6) % 7;
    const mon = new Date(d.getTime() - back * 86400000);
    return { from: iso(mon), to: iso(new Date(mon.getTime() + 6 * 86400000)) };
  }
  if (period === "month") {
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth();
    return { from: iso(new Date(Date.UTC(y, m, 1))), to: iso(new Date(Date.UTC(y, m + 1, 0))) };
  }
  const y = d.getUTCFullYear();
  return { from: `${y}-01-01`, to: `${y}-12-31` };
}

export interface BoardRow {
  name: string;
  steps: number;
  days: number;
  me: boolean;
}

/** A group's board for a stretch of days: members by steps, most first. Only a member sees it. */
export async function groupBoard(token: unknown, code: string, period: Period, anchor: string): Promise<{ name: string; from: string; to: string; rows: BoardRow[] } | null> {
  const w = await walkerOf(token);
  if (!w) return null;
  const g = await db()`
    SELECT g.id, g.name FROM erp_walk_group g JOIN erp_walk_member m ON m.group_id = g.id
    WHERE g.code = ${code} AND m.walker_id = ${w.id}`;
  if (!g[0]) return null;
  const { from, to } = periodOf(period, anchor);
  const rows = await db()`
    SELECT k.id, k.name, coalesce(sum(d.steps), 0) AS steps, count(d.day) FILTER (WHERE d.steps > 0) AS days
    FROM erp_walk_member m JOIN erp_walker k ON k.id = m.walker_id
    LEFT JOIN erp_walk_day d ON d.walker_id = k.id AND d.day BETWEEN ${from}::date AND ${to}::date
    WHERE m.group_id = ${num(g[0].id)}
    GROUP BY k.id, k.name ORDER BY steps DESC, k.name`;
  return {
    name: String(g[0].name),
    from,
    to,
    rows: rows.map((r) => ({ name: String(r.name), steps: num(r.steps), days: num(r.days), me: num(r.id) === w.id })),
  };
}

/** The walker with the most steps this month across Pewe's groups, for the front page: a name and a number, nothing more. */
export async function walkerOfTheMonth(): Promise<{ name: string; steps: number } | null> {
  try {
    const { from, to } = periodOf("month", todayIST());
    const rows = await db()`
      SELECT k.name, sum(d.steps) AS steps FROM erp_walk_day d JOIN erp_walker k ON k.id = d.walker_id
      WHERE d.day BETWEEN ${from}::date AND ${to}::date
        AND EXISTS (SELECT 1 FROM erp_walk_member m WHERE m.walker_id = k.id)
      GROUP BY k.id, k.name ORDER BY steps DESC LIMIT 1`;
    const steps = num(rows[0]?.steps);
    // a real month's walking, not a first try
    return rows[0] && steps >= 20000 ? { name: String(rows[0].name), steps } : null;
  } catch {
    return null;
  }
}
