import "server-only";
import { db } from "./db";
import { inTime } from "@/lib/in-time";

/**
 * Counts for the front page's "Join in" band: how far this Khatam round has
 * come, and how many messages the chat had today. Counts only, never a name
 * or a message, and read only: nothing here takes, frees or writes anything.
 */
export interface JoinCounts {
  /** juz read in the round being read now; null when it could not be read */
  khatamDone: number | null;
  /** messages in Pewe chat in the last day that everyone can see */
  chatToday: number | null;
}

async function khatamDone(): Promise<number | null> {
  try {
    const rows = (await db()`
      SELECT (SELECT count(*) FROM pewe_khatam_juz j WHERE j.round_id = r.id AND j.done_at IS NOT NULL)::int AS done
      FROM pewe_khatam_round r WHERE r.finished_at IS NULL ORDER BY r.id LIMIT 1`) as { done: number }[];
    return rows.length ? Number(rows[0].done) : 0;
  } catch {
    return null;
  }
}

async function chatToday(): Promise<number | null> {
  try {
    const rows = (await db()`
      SELECT count(*)::int AS n FROM pewe_chat
      WHERE removed_at IS NULL AND hidden = false AND at > now() - interval '1 day'`) as { n: number }[];
    return Number(rows[0]?.n ?? 0);
  } catch {
    return null;
  }
}

export async function joinCounts(): Promise<JoinCounts> {
  const [k, c] = await Promise.all([inTime(khatamDone(), 2500, null), inTime(chatToday(), 2500, null)]);
  return { khatamDone: k, chatToday: c };
}
