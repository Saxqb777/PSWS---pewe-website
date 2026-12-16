import "server-only";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { cricket } from "./cricket";
import { feedMatches, type FeedMatch } from "./live-cricket";

/**
 * "Who will win?" on the Cricket page: before a big match starts (men's
 * internationals between the full ICC members, IPL, and always India's next
 * match), anyone guesses the winner with a name and a mobile: one guess a
 * number a match, changeable until the start. When the live feed says the
 * match is over, the winner is kept and everyone who guessed right is named;
 * each right guess is a point on the season's table. Mobile numbers are for
 * the office only.
 */

export interface PickMatch {
  key: string;
  date: string;
  title: string;
  teams: [string, string];
  kind: string;
  series: string;
  time: string;
  venue: string;
  open: boolean;
}

const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** The full members of the ICC: a men's international between two of them is a big match. */
const FULL = new Set(
  ["india", "pakistan", "australia", "england", "south africa", "new zealand", "sri lanka", "bangladesh", "afghanistan", "west indies", "zimbabwe", "ireland"],
);

/** "2:00 pm" on a day in India → the moment, in ms; 9 am if the time is not known. */
function startsAt(date: string, time: string): number {
  const m = time.trim().toLowerCase().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
  let h = 9;
  let min = 0;
  if (m) {
    min = Number(m[2] ?? 0);
    h = m[3] ? (Number(m[1]) % 12) + (m[3] === "pm" ? 12 : 0) : Number(m[1]);
  }
  const [y, mo, d] = date.split("-").map(Number);
  return Date.UTC(y, mo - 1, d, h, min) - 330 * 60000;
}

const split = (teams: string) => teams.split(/\s+(?:v|vs\.?)\s+/i).map((t) => t.trim());
const same = (a: string[], b: string[]) => a.length === 2 && b.length === 2 && a.every((x) => b.some((y) => y.toLowerCase() === x.toLowerCase()));
/** two days a day apart at most (the feed's day can be a day off ours for a match abroad) */
const near = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) <= 86400000;

/** Today's big matches and India's next one: open for guesses until each starts (or the feed shows it being played). */
export async function pickMatches(): Promise<PickMatch[]> {
  const day = await cricket().catch(() => null);
  if (!day) return [];
  const today = todayIST();
  const fed = await feedMatches().catch(() => [] as FeedMatch[]);
  const out: PickMatch[] = [];
  const add = (m: { teams: string; kind: string; series: string; time_ist: string; venue: string }, date: string) => {
    const teams = split(m.teams);
    if (teams.length !== 2 || !teams.every(Boolean)) return;
    const key = `${date}|${teams.join(" v ")}`;
    if (out.some((x) => x.key === key)) return;
    // being played now: the same two sides, live (not an earlier match between them that has finished)
    const playing = fed.some((f) => same(f.teams, teams) && f.started && !f.ended && (!f.date || near(f.date, date)));
    out.push({
      key,
      date,
      title: teams.join(" v "),
      teams: [teams[0], teams[1]],
      kind: m.kind,
      series: m.series,
      time: m.time_ist,
      venue: m.venue,
      open: !playing && Date.now() < startsAt(date, m.time_ist),
    });
  };
  if (day.date === today) {
    for (const m of day.today) {
      const teams = split(m.teams);
      const ipl = /\bIPL\b|Indian Premier League/i.test(`${m.kind} ${m.series}`);
      const bigInternational = !/women/i.test(m.kind) && teams.length === 2 && teams.every((t) => FULL.has(t.toLowerCase()));
      if (ipl || bigInternational) add(m, today);
    }
  }
  if (day.next_india && day.next_india.date >= today) add(day.next_india, day.next_india.date);
  return out;
}

/** The same match whichever way round the sides are written: its day and the two sides, sorted. */
export function matchId(key: string): string {
  const [date, title = ""] = key.split("|");
  return `${date}|${title
    .split(" v ")
    .map((t) => t.trim().toLowerCase())
    .sort()
    .join(" v ")}`;
}

const dayOf = (key: string) => key.split("|")[0];

export async function pickCounts(keys: string[]): Promise<Record<string, Record<string, number>>> {
  if (!keys.length) return {};
  const days = [...new Set(keys.map(dayOf))];
  const rows = await db()`
    SELECT match_key, team, count(*) AS n FROM erp_cricket_pick WHERE split_part(match_key, '|', 1) = ANY(${days}) GROUP BY match_key, team`;
  const out: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const key = keys.find((k) => matchId(k) === matchId(String(r.match_key)));
    if (!key) continue;
    const c = (out[key] ??= {});
    c[String(r.team)] = (c[String(r.team)] ?? 0) + num(r.n);
  }
  return out;
}

/** The guesses a number has already made on these matches (whichever way round the sides were written): match key → side. */
export async function pickedBy(phone: string, keys: string[]): Promise<Record<string, string>> {
  if (!keys.length) return {};
  const days = [...new Set(keys.map(dayOf))];
  const rows = await db()`
    SELECT match_key, team FROM erp_cricket_pick WHERE phone = ${phone} AND split_part(match_key, '|', 1) = ANY(${days})`;
  const out: Record<string, string> = {};
  for (const k of keys) {
    const r = rows.find((x) => matchId(String(x.match_key)) === matchId(k));
    if (r) out[k] = String(r.team);
  }
  return out;
}

/** A guess, kept as sent: false when this number had already guessed this match. */
export async function savePick(p: { key: string; title: string; team: string; name: string; phone: string; ip: string | null }): Promise<boolean> {
  const rows = await db()`
    INSERT INTO erp_cricket_pick (match_key, match_name, team, name, phone, ip_hash)
    VALUES (${p.key}, ${p.title}, ${p.team}, ${p.name}, ${p.phone}, ${p.ip})
    ON CONFLICT (match_key, phone) DO NOTHING
    RETURNING match_key`;
  return rows.length > 0;
}

/**
 * What this phone has guessed, kept on the phone itself: the name it guessed
 * with and a side for each match (by matchId). A new match is not in it, so its
 * form always shows.
 */
export const GUESS_COOKIE = "pewe_guess";

export interface PhoneGuesses {
  name: string;
  picks: Record<string, string>;
}

export function readGuesses(raw: string | undefined): PhoneGuesses {
  try {
    const v = JSON.parse(raw ?? "") as { n?: unknown; g?: unknown };
    const picks: Record<string, string> = {};
    if (v.g && typeof v.g === "object")
      for (const [k, t] of Object.entries(v.g as Record<string, unknown>)) if (typeof t === "string" && /^\d{4}-\d{2}-\d{2}\|/.test(k)) picks[k] = t.slice(0, 60);
    return { name: typeof v.n === "string" ? v.n.slice(0, 40) : "", picks };
  } catch {
    return { name: "", picks: {} };
  }
}

/** The cookie's value: the newest twenty matches of the past month at most, so it stays small. */
export function writeGuesses(g: PhoneGuesses): string {
  const since = new Date(Date.now() + 330 * 60000 - 31 * 86400000).toISOString().slice(0, 10);
  const kept = Object.entries(g.picks)
    .filter(([k]) => dayOf(k) >= since)
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, 20);
  return JSON.stringify({ n: g.name, g: Object.fromEntries(kept) });
}

/** Forty guesses a day from one connection (many phones share one) is plenty. */
export async function pickedTooMuch(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const rows = await db()`
    SELECT count(*) AS n FROM erp_cricket_pick WHERE ip_hash = ${ip}
      AND created_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')`;
  return num(rows[0].n) >= 40;
}

/** Matches guessed on that have finished: the winner is kept for good (none on a tie, a draw or no result). */
export async function settlePicks(): Promise<void> {
  const waiting = await db()`
    SELECT DISTINCT p.match_key FROM erp_cricket_pick p
     WHERE split_part(p.match_key, '|', 1) <= ${todayIST()}
       AND NOT EXISTS (SELECT 1 FROM erp_setting s WHERE s.key = 'cricket_result:' || p.match_key)`;
  if (!waiting.length) return;
  const done = (await feedMatches()).filter((m) => m.ended);
  // every day a match between two sides was guessed on: an earlier match between them never settles a later one
  const all = await db()`SELECT DISTINCT match_key FROM erp_cricket_pick`;
  const guessedOn = (teams: string[]) =>
    new Set(all.map((x) => String(x.match_key).split("|")).filter(([, t]) => same(t.split(" v "), teams)).map(([d]) => d));
  for (const r of waiting) {
    const key = String(r.match_key);
    const [date, title] = key.split("|");
    const teams = title.split(" v ");
    const days = guessedOn(teams);
    // the same two sides, started that day (a Test finishes days later); a day off only when no other guessed match is on that day
    const match =
      done.find((m) => same(m.teams, teams) && m.date === date) ??
      done.find((m) => same(m.teams, teams) && !!m.date && m.date !== date && near(m.date, date) && !days.has(m.date)) ??
      done.find((m) => same(m.teams, teams) && !m.date);
    if (!match) continue;
    const value = JSON.stringify({ winner: match.winner, status: match.status });
    await db()`
      INSERT INTO erp_setting (key, value, updated_at) VALUES (${"cricket_result:" + key}, ${value}, now())
      ON CONFLICT (key) DO NOTHING`;
  }
}

export interface PickResult {
  key: string;
  title: string;
  date: string;
  winner: string | null;
  status: string;
  right: string[];
  total: number;
}

/** Matches settled in the past two days: who won, and who guessed right. */
export async function recentResults(): Promise<PickResult[]> {
  const rows = await db()`
    SELECT key, value FROM erp_setting WHERE key LIKE 'cricket_result:%' AND updated_at > now() - interval '2 days'
     ORDER BY updated_at DESC LIMIT 6`;
  const out: PickResult[] = [];
  for (const row of rows) {
    const key = String(row.key).slice("cricket_result:".length);
    const r = JSON.parse(String(row.value)) as { winner: string | null; status: string };
    const [date, title] = key.split("|");
    const picks = await db()`SELECT name, team FROM erp_cricket_pick WHERE match_key = ${key} ORDER BY created_at`;
    const right = r.winner ? picks.filter((p) => String(p.team).toLowerCase() === r.winner!.toLowerCase()).map((p) => String(p.name)) : [];
    out.push({ key, title, date, winner: r.winner, status: r.status, right, total: picks.length });
  }
  return out;
}

/** The season's table: a point for each right guess, by mobile number (shown by name). */
export async function pickTable(): Promise<{ name: string; points: number }[]> {
  // only the results are read as JSON (the other settings are plain text)
  const rows = await db()`
    WITH r AS MATERIALIZED (
      SELECT substr(key, 16) AS match_key, value::json->>'winner' AS winner FROM erp_setting WHERE key LIKE 'cricket_result:%'
    )
    SELECT (array_agg(p.name ORDER BY p.created_at DESC))[1] AS name, count(*) AS points, min(p.created_at) AS since
      FROM erp_cricket_pick p JOIN r ON r.match_key = p.match_key
     WHERE lower(p.team) = lower(r.winner)
     GROUP BY p.phone ORDER BY points DESC, since LIMIT 10`;
  return rows.map((r) => ({ name: String(r.name), points: num(r.points) }));
}

/** For the office: every guess, match by match, with the numbers, and the winner once known. */
export async function picksForOffice(): Promise<{ key: string; title: string; winner: string | null; settled: boolean; picks: { name: string; phone: string; team: string }[] }[]> {
  const rows = await db()`
    SELECT p.match_key, p.match_name, p.name, p.phone, p.team, s.value AS result
      FROM erp_cricket_pick p LEFT JOIN erp_setting s ON s.key = 'cricket_result:' || p.match_key
     ORDER BY p.match_key DESC, p.created_at LIMIT 3000`;
  const out = new Map<string, { key: string; title: string; winner: string | null; settled: boolean; picks: { name: string; phone: string; team: string }[] }>();
  for (const r of rows) {
    const key = String(r.match_key);
    if (!out.has(key)) {
      const res = r.result ? (JSON.parse(String(r.result)) as { winner: string | null }) : null;
      out.set(key, { key, title: String(r.match_name), winner: res?.winner ?? null, settled: !!res, picks: [] });
    }
    out.get(key)!.picks.push({ name: String(r.name), phone: String(r.phone), team: String(r.team) });
  }
  return [...out.values()];
}

/** The prize, only when a sponsor gives one: set in the office, shown on the Cricket page. */
export interface CricketPrize {
  prize: string;
  sponsor: string;
}

export async function cricketPrize(): Promise<CricketPrize | null> {
  try {
    const rows = await db()`SELECT value FROM erp_setting WHERE key = 'cricket_prize'`;
    return rows[0]?.value ? (JSON.parse(String(rows[0].value)) as CricketPrize) : null;
  } catch {
    return null;
  }
}

export async function saveCricketPrize(u: User, p: CricketPrize | null): Promise<void> {
  const value = p ? JSON.stringify(p) : null;
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES ('cricket_prize', ${value}, now(), ${u.id})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  await logChange(u.id, "changed", "cricket_prize", null, p ? `Cricket prize: "${p.prize}", sponsored by ${p.sponsor}` : "Took the cricket prize down");
}
