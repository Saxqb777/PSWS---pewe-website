import "server-only";
import { db } from "./db";
import { hashIp } from "./chat";

/**
 * The Community Khatam: Pewe reads the whole Quran together. A round is the
 * 30 juz. A phone takes a juz, reads it and marks it done; when all 30 are
 * done the round is finished and the next one begins. Only counts are kept
 * and shown, never a name. A juz not marked done in three days is let go, so
 * a forgotten one never holds the round back.
 */

export type JuzState = "free" | "reading" | "done";

export interface KhatamState {
  /** which khatam this is, counting from the first */
  round: number;
  juz: JuzState[];
  done: number;
  reading: number;
  /** this phone's juz in this round */
  mine: { juz: number; done: boolean }[];
  /** rounds finished this month (India time) and ever */
  thisMonth: number;
  total: number;
}

export type KhatamResult = ({ ok: true; juz?: number; finished?: boolean } | { ok: false; why: "busy" | "taken" | "full" | "slow" | "not-yours" }) & { round?: number };

const HOLD_DAYS = 3;
/** a phone reads at most two juz at a time */
const MAX_OPEN = 2;
/** and one connection takes at most eight in a day */
const DAY_TAKES = 8;

/** The round being read now: the oldest unfinished one, or a new one. */
async function roundNow(): Promise<number> {
  const open = (await db()`SELECT id FROM pewe_khatam_round WHERE finished_at IS NULL ORDER BY id LIMIT 1`) as { id: number }[];
  if (open.length) return open[0].id;
  const made = (await db()`INSERT INTO pewe_khatam_round DEFAULT VALUES RETURNING id`) as { id: number }[];
  return made[0].id;
}

/** A juz held three days without being done is free again. */
async function letGoOld(round: number): Promise<void> {
  await db()`DELETE FROM pewe_khatam_juz
    WHERE round_id = ${round} AND done_at IS NULL AND taken_at < now() - make_interval(days => ${HOLD_DAYS}::int)`;
}

export async function khatamState(device: string, known?: number): Promise<KhatamState> {
  // after a take, a done or a give-back the round is already known and tidied
  const round = known ?? (await roundNow());
  if (known === undefined) await letGoOld(round);
  const rows = (await db()`SELECT juz, device, done_at FROM pewe_khatam_juz WHERE round_id = ${round}`) as { juz: number; device: string; done_at: string | null }[];
  const juz: JuzState[] = Array.from({ length: 30 }, () => "free");
  const mine: KhatamState["mine"] = [];
  for (const r of rows) {
    juz[r.juz - 1] = r.done_at ? "done" : "reading";
    if (r.device === device) mine.push({ juz: r.juz, done: !!r.done_at });
  }
  mine.sort((a, b) => a.juz - b.juz);
  const counts = (await db()`
    SELECT
      (SELECT count(*) FROM pewe_khatam_round WHERE id <= ${round})::int AS round_no,
      (SELECT count(*) FROM pewe_khatam_round WHERE finished_at IS NOT NULL)::int AS total,
      (SELECT count(*) FROM pewe_khatam_round
        WHERE finished_at IS NOT NULL
          AND date_trunc('month', finished_at AT TIME ZONE 'Asia/Kolkata') = date_trunc('month', now() AT TIME ZONE 'Asia/Kolkata'))::int AS month`) as { round_no: number; total: number; month: number }[];
  const c = counts[0];
  return {
    round: c.round_no,
    juz,
    done: juz.filter((x) => x === "done").length,
    reading: juz.filter((x) => x === "reading").length,
    mine,
    thisMonth: c.month,
    total: c.total,
  };
}

/** This phone takes a juz to read: the one asked for, or the first free one. */
export async function takeJuz(device: string, ip: string, ask?: number): Promise<KhatamResult> {
  const round = await roundNow();
  await letGoOld(round);
  const ipHash = hashIp(ip);
  const [load] = (await db()`
    SELECT
      (SELECT count(*) FROM pewe_khatam_juz WHERE device = ${device} AND done_at IS NULL)::int AS open,
      (SELECT count(*) FROM pewe_khatam_juz WHERE ip_hash = ${ipHash} AND taken_at > now() - interval '1 day')::int AS today`) as { open: number; today: number }[];
  if (load.open >= MAX_OPEN) return { ok: false, why: "busy", round };
  if (load.today >= DAY_TAKES) return { ok: false, why: "slow", round };
  if (ask !== undefined) {
    const got = (await db()`INSERT INTO pewe_khatam_juz (round_id, juz, device, ip_hash) VALUES (${round}, ${ask}, ${device}, ${ipHash})
      ON CONFLICT DO NOTHING RETURNING juz`) as { juz: number }[];
    return got.length ? { ok: true, juz: ask, round } : { ok: false, why: "taken", round };
  }
  // two phones may reach for the same free juz at once: try the next one
  for (let i = 0; i < 4; i++) {
    const free = (await db()`SELECT g AS juz FROM generate_series(1, 30) g
      WHERE g NOT IN (SELECT juz FROM pewe_khatam_juz WHERE round_id = ${round}) ORDER BY g LIMIT 1`) as { juz: number }[];
    if (!free.length) return { ok: false, why: "full", round };
    const got = (await db()`INSERT INTO pewe_khatam_juz (round_id, juz, device, ip_hash) VALUES (${round}, ${free[0].juz}, ${device}, ${ipHash})
      ON CONFLICT DO NOTHING RETURNING juz`) as { juz: number }[];
    if (got.length) return { ok: true, juz: got[0].juz, round };
  }
  return { ok: false, why: "full", round };
}

/** This phone has read its juz. The thirtieth finishes the round and starts the next. */
export async function doneJuz(device: string, juz: number): Promise<KhatamResult> {
  const round = await roundNow();
  const got = (await db()`UPDATE pewe_khatam_juz SET done_at = now()
    WHERE round_id = ${round} AND juz = ${juz} AND device = ${device} AND done_at IS NULL RETURNING juz`) as { juz: number }[];
  if (!got.length) return { ok: false, why: "not-yours", round };
  const [{ n }] = (await db()`SELECT count(*)::int AS n FROM pewe_khatam_juz WHERE round_id = ${round} AND done_at IS NOT NULL`) as { n: number }[];
  if (n >= 30) {
    const closed = (await db()`UPDATE pewe_khatam_round SET finished_at = now() WHERE id = ${round} AND finished_at IS NULL RETURNING id`) as { id: number }[];
    if (closed.length) await db()`INSERT INTO pewe_khatam_round DEFAULT VALUES`;
    // the next round is the one to show now
    return { ok: true, juz, finished: true };
  }
  return { ok: true, juz, round };
}

/** This phone gives its juz back for someone else to read. */
export async function giveBackJuz(device: string, juz: number): Promise<KhatamResult> {
  const round = await roundNow();
  const got = (await db()`DELETE FROM pewe_khatam_juz
    WHERE round_id = ${round} AND juz = ${juz} AND device = ${device} AND done_at IS NULL RETURNING juz`) as { juz: number }[];
  return got.length ? { ok: true, juz, round } : { ok: false, why: "not-yours", round };
}
