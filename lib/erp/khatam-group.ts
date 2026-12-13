import "server-only";
import { randomBytes } from "node:crypto";
import { db } from "./db";
import { hashIp } from "./chat";
import type { JuzState, KhatamResult, KhatamState } from "./khatam";
import { GROUP_CODE as CODE, GROUP_OPEN } from "@/lib/khatam-groups";

/**
 * Khatam groups: a family, friends or a mohalla make a khatam of their own
 * and share its link; only those with the link see it. It works as the
 * village Khatam does (a phone takes a juz, reads it and marks it done; the
 * thirtieth finishes the round and the next begins), with only counts kept,
 * never a name. A group reads at its own pace: a juz is held for a week, and
 * a phone may hold several.
 */

export interface KhatamGroup {
  id: number;
  code: string;
  name: string;
  round: number;
  finished: number;
}

const HOLD_DAYS = 7;
/** one connection takes at most forty juz across groups in a day (a family on one wifi) */
const DAY_TAKES = 40;
/** and makes at most five groups in a day */
const DAY_GROUPS = 5;

/** A group's name: plain words, 2 to 60 letters, no links. */
export function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const name = raw.replace(/[\u0000-\u001f\u007f​-‏‪-‮⁦-⁩]/g, "").replace(/\s+/g, " ").trim();
  if ([...name].length < 2 || [...name].length > 60) return null;
  if (/https?:|www\.|\.com\b|<|>/i.test(name)) return null;
  return name;
}

function newCode(): string {
  const abc = "abcdefghijkmnpqrstuvwxyz23456789";
  return Array.from(randomBytes(8), (b) => abc[b % abc.length]).join("");
}

export async function groupByCode(code: string): Promise<KhatamGroup | null> {
  if (!CODE.test(code)) return null;
  const rows = (await db()`SELECT id, code, name, round, finished FROM pewe_khatam_group WHERE code = ${code}`) as KhatamGroup[];
  return rows[0] ?? null;
}

/** A new group, made by this phone. */
export async function makeGroup(device: string, ip: string, name: string): Promise<{ ok: true; code: string } | { ok: false; why: "slow" }> {
  const ipHash = hashIp(ip);
  const [{ n }] = (await db()`SELECT count(*)::int AS n FROM pewe_khatam_group WHERE ip_hash = ${ipHash} AND created_at > now() - interval '1 day'`) as { n: number }[];
  if (n >= DAY_GROUPS) return { ok: false, why: "slow" };
  for (let i = 0; i < 4; i++) {
    const code = newCode();
    const got = (await db()`INSERT INTO pewe_khatam_group (code, name, device, ip_hash) VALUES (${code}, ${name}, ${device}, ${ipHash})
      ON CONFLICT (code) DO NOTHING RETURNING code`) as { code: string }[];
    if (got.length) return { ok: true, code: got[0].code };
  }
  return { ok: false, why: "slow" };
}

/** The groups this phone made or reads in, newest first. */
export async function myGroups(device: string): Promise<{ code: string; name: string; round: number; done: number; finished: number }[]> {
  return (await db()`
    SELECT g.code, g.name, g.round, g.finished,
      (SELECT count(*) FROM pewe_khatam_group_juz j WHERE j.group_id = g.id AND j.round = g.round AND j.done_at IS NOT NULL)::int AS done
    FROM pewe_khatam_group g
    WHERE g.device = ${device} OR EXISTS (SELECT 1 FROM pewe_khatam_group_juz j WHERE j.group_id = g.id AND j.device = ${device})
    ORDER BY g.id DESC
    LIMIT 12`) as { code: string; name: string; round: number; done: number; finished: number }[];
}

async function letGoOld(g: KhatamGroup): Promise<void> {
  await db()`DELETE FROM pewe_khatam_group_juz
    WHERE group_id = ${g.id} AND round = ${g.round} AND done_at IS NULL AND taken_at < now() - make_interval(days => ${HOLD_DAYS}::int)`;
}

/** Where the group's round stands, in the village Khatam's shape (its "this month" is left at 0; total is the rounds it has finished). */
export async function groupState(g: KhatamGroup, device: string): Promise<KhatamState> {
  await letGoOld(g);
  const rows = (await db()`SELECT juz, device, done_at FROM pewe_khatam_group_juz WHERE group_id = ${g.id} AND round = ${g.round}`) as { juz: number; device: string; done_at: string | null }[];
  const juz: JuzState[] = Array.from({ length: 30 }, () => "free");
  const mine: KhatamState["mine"] = [];
  for (const r of rows) {
    juz[r.juz - 1] = r.done_at ? "done" : "reading";
    if (r.device === device) mine.push({ juz: r.juz, done: !!r.done_at });
  }
  mine.sort((a, b) => a.juz - b.juz);
  return {
    round: g.round,
    juz,
    done: juz.filter((x) => x === "done").length,
    reading: juz.filter((x) => x === "reading").length,
    mine,
    thisMonth: 0,
    total: g.finished,
  };
}

/** This phone takes a juz of the group: the one asked for, or the first free one. */
export async function takeGroupJuz(g: KhatamGroup, device: string, ip: string, ask?: number): Promise<KhatamResult> {
  await letGoOld(g);
  const ipHash = hashIp(ip);
  const [load] = (await db()`
    SELECT
      (SELECT count(*) FROM pewe_khatam_group_juz WHERE group_id = ${g.id} AND round = ${g.round} AND device = ${device} AND done_at IS NULL)::int AS open,
      (SELECT count(*) FROM pewe_khatam_group_juz WHERE ip_hash = ${ipHash} AND taken_at > now() - interval '1 day')::int AS today`) as { open: number; today: number }[];
  if (load.open >= GROUP_OPEN) return { ok: false, why: "busy" };
  if (load.today >= DAY_TAKES) return { ok: false, why: "slow" };
  if (ask !== undefined) {
    const got = (await db()`INSERT INTO pewe_khatam_group_juz (group_id, round, juz, device, ip_hash) VALUES (${g.id}, ${g.round}, ${ask}, ${device}, ${ipHash})
      ON CONFLICT DO NOTHING RETURNING juz`) as { juz: number }[];
    return got.length ? { ok: true, juz: ask } : { ok: false, why: "taken" };
  }
  for (let i = 0; i < 4; i++) {
    const free = (await db()`SELECT n AS juz FROM generate_series(1, 30) n
      WHERE n NOT IN (SELECT juz FROM pewe_khatam_group_juz WHERE group_id = ${g.id} AND round = ${g.round}) ORDER BY n LIMIT 1`) as { juz: number }[];
    if (!free.length) return { ok: false, why: "full" };
    const got = (await db()`INSERT INTO pewe_khatam_group_juz (group_id, round, juz, device, ip_hash) VALUES (${g.id}, ${g.round}, ${free[0].juz}, ${device}, ${ipHash})
      ON CONFLICT DO NOTHING RETURNING juz`) as { juz: number }[];
    if (got.length) return { ok: true, juz: got[0].juz };
  }
  return { ok: false, why: "full" };
}

/** This phone has read its juz. The thirtieth finishes the group's round and starts the next. */
export async function doneGroupJuz(g: KhatamGroup, device: string, juz: number): Promise<KhatamResult> {
  const got = (await db()`UPDATE pewe_khatam_group_juz SET done_at = now()
    WHERE group_id = ${g.id} AND round = ${g.round} AND juz = ${juz} AND device = ${device} AND done_at IS NULL RETURNING juz`) as { juz: number }[];
  if (!got.length) return { ok: false, why: "not-yours" };
  const [{ n }] = (await db()`SELECT count(*)::int AS n FROM pewe_khatam_group_juz WHERE group_id = ${g.id} AND round = ${g.round} AND done_at IS NOT NULL`) as { n: number }[];
  if (n >= 30) {
    // only the phone that moves the round on counts the finish, so two at once never count it twice
    await db()`UPDATE pewe_khatam_group SET round = round + 1, finished = finished + 1 WHERE id = ${g.id} AND round = ${g.round}`;
    return { ok: true, juz, finished: true };
  }
  return { ok: true, juz };
}

/** This phone gives its juz back for someone else in the group to read. */
export async function giveBackGroupJuz(g: KhatamGroup, device: string, juz: number): Promise<KhatamResult> {
  const got = (await db()`DELETE FROM pewe_khatam_group_juz
    WHERE group_id = ${g.id} AND round = ${g.round} AND juz = ${juz} AND device = ${device} AND done_at IS NULL RETURNING juz`) as { juz: number }[];
  return got.length ? { ok: true, juz } : { ok: false, why: "not-yours" };
}
