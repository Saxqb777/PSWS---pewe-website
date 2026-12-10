import "server-only";

/**
 * Live cricket scores on our own Cricket page, from CricketData.org (CricAPI):
 * the matches being played right now, with each innings' runs, wickets and
 * overs. Needs a key in CRICKETDATA_API_KEY (free: 100 calls a day). The
 * feed gives 25 matches a call, and on a busy day (68 on 9 Dec 2026) the
 * international ones sit below the leagues, so up to three pages are read.
 * Each page is kept for CRICKET_REFRESH_SECONDS (45 minutes unless set):
 * 3 pages x 32 = 96 calls a day at most, inside the free 100 however many
 * people open the page. Without a key, or if the feed fails, there is simply
 * no live box.
 */

export interface LiveInnings {
  inning: string;
  /** the batting side, by its proper name (the feed can say "kuwait" or "Kuwait,Jersey") */
  team: string;
  /** 1 or 2: a Test's second innings */
  n: number;
  r: number;
  w: number;
  o: number;
}

export interface LiveMatch {
  id: string;
  name: string;
  kind: string;
  status: string;
  venue: string;
  scores: LiveInnings[];
  india: boolean;
  /** 0 India, 1 India A, 2 India Women, 3 the rest */
  rank: number;
}

export interface LiveCricket {
  matches: LiveMatch[];
  refreshMinutes: number;
  /** when the feed was read (ISO, from the answer's Date header; the answer is kept for the refresh time), null when not known */
  at: string | null;
}

const OVER = /\b(won|drawn|draw|tied|abandoned|no result|match ended)\b/i;

/**
 * Countries that play international cricket (the ICC's full and associate
 * members who play), so the box shows only international matches: no
 * leagues, no softball, no "A" sides or Lions.
 */
const COUNTRIES = new Set(
  [
    "India", "Pakistan", "Australia", "England", "South Africa", "New Zealand", "Sri Lanka", "Bangladesh", "Afghanistan",
    "West Indies", "Zimbabwe", "Ireland", "Scotland", "Netherlands", "Nepal", "Oman", "United Arab Emirates", "UAE",
    "United States of America", "USA", "Namibia", "Canada", "Kuwait", "Jersey", "Italy", "Uganda", "Bahrain", "Maldives",
    "Thailand", "Bhutan", "Hong Kong", "Kenya", "Papua New Guinea", "Qatar", "Saudi Arabia", "Singapore", "Malaysia",
    "Germany", "Denmark", "Tanzania", "Rwanda", "Nigeria", "Japan", "Vanuatu", "Fiji", "Samoa", "Cayman Islands",
    "Bermuda", "Argentina", "Austria", "Belgium", "France", "Spain", "Sweden", "Norway", "Finland", "Guernsey",
    "Isle of Man", "Cyprus", "Gibraltar", "Iran", "China", "Cambodia", "Indonesia", "Philippines", "Myanmar", "Mongolia",
  ].map((c) => c.toLowerCase()),
);
const country = (team: string) => COUNTRIES.has(team.toLowerCase().replace(/\s+women$/, "").trim());

/** Which side batted in each innings, by its proper name: the feed writes "kuwait Inning 1", or "Kuwait,Jersey Inning 1" for the side batting second. */
function sides(raw: Record<string, unknown>[], teams: string[]): LiveInnings[] {
  const proper = (x: string) => teams.find((t) => t.toLowerCase() === x.trim().toLowerCase()) ?? x.trim().replace(/\b\w/g, (c) => c.toUpperCase());
  const out: LiveInnings[] = [];
  for (const s of raw) {
    const inning = String(s.inning ?? "");
    if (!inning) continue;
    const m = inning.match(/^(.*?)\s+Inning\s+(\d)$/i);
    const names = (m ? m[1] : inning).split(",").map(proper).filter(Boolean);
    // two names: the one that has not just batted is batting now
    const prev = out[out.length - 1]?.team;
    const team = names.length > 1 ? (names.find((x) => x !== prev) ?? names[0]) : (names[0] ?? inning);
    out.push({ inning, team, n: m ? Number(m[2]) : 1, r: Number(s.r ?? 0), w: Number(s.w ?? 0), o: Number(s.o ?? 0) });
  }
  return out;
}

export const liveCricketOn = () => !!process.env.CRICKETDATA_API_KEY;

const refreshSeconds = () => Math.max(60, Number(process.env.CRICKET_REFRESH_SECONDS) || 2700);
/** the most pages read: 75 matches */
const MOST_PAGES = 3;

/** The feed's matches as it sends them, kept for the refresh time: one call however many ask. */
/** One page of the feed (25 matches), and how many there are in all. */
async function feedPage(offset: number, revalidate: number): Promise<{ data: unknown[]; total: number; at: string | null } | null> {
  const key = process.env.CRICKETDATA_API_KEY;
  if (!key) return null;
  const base = process.env.CRICKETDATA_URL || "https://api.cricapi.com/v1/currentMatches";
  try {
    const res = await fetch(`${base}?apikey=${encodeURIComponent(key)}&offset=${offset}`, { next: { revalidate } });
    if (!res.ok) return null;
    const j = (await res.json()) as { status?: string; data?: unknown[]; info?: { totalRows?: number } };
    if (j.status !== "success" || !Array.isArray(j.data)) return null;
    // the Date header is kept with the answer, so it says when the feed was read, not when it was last asked
    const said = Date.parse(res.headers.get("date") ?? "");
    return { data: j.data, total: Number(j.info?.totalRows) || j.data.length, at: Number.isFinite(said) ? new Date(said).toISOString() : null };
  } catch {
    return null;
  }
}

/** The feed's matches: the first page, and the next ones while there are more (three at most). */
async function feed(): Promise<{ data: unknown[]; at: string | null } | null> {
  const first = await feedPage(0, refreshSeconds());
  if (!first) return null;
  const size = first.data.length || 25;
  const pages = Math.min(MOST_PAGES, Math.ceil(first.total / size));
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => feedPage(size * (i + 1), refreshSeconds())));
  // pages are kept from slightly different times, so a match can be on two: once is enough
  const ids = new Set<string>();
  const out: unknown[] = [];
  for (const m of [first, ...rest].flatMap((p) => p?.data ?? [])) {
    const id = String((m as { id?: unknown }).id ?? "");
    if (id && ids.has(id)) continue;
    ids.add(id);
    out.push(m);
  }
  return { data: out, at: first.at };
}

export interface FeedMatch {
  date: string;
  teams: string[];
  status: string;
  started: boolean;
  ended: boolean;
  /** read from the result ("India won by 5 wkts"); null while playing, or on a tie or no result */
  winner: string | null;
}

/** Every match in the feed (leagues too), started or finished: for the guesses on the Cricket page. */
export async function feedMatches(): Promise<FeedMatch[]> {
  const data = (await feed())?.data;
  if (!data) return [];
  const out: FeedMatch[] = [];
  for (const raw of data) {
    const m = raw as Record<string, unknown>;
    const teams = Array.isArray(m.teams) ? (m.teams as unknown[]).map(String) : [];
    if (teams.length !== 2) continue;
    const status = String(m.status ?? "");
    const hasScore = Array.isArray(m.score) && m.score.length > 0;
    const started = m.matchStarted === undefined ? hasScore : !!m.matchStarted;
    const ended = m.matchEnded === undefined ? OVER.test(status) : !!m.matchEnded;
    const won = ended ? status.match(/^(.+?)\s+won\b/i)?.[1]?.trim().toLowerCase() : undefined;
    out.push({ date: String(m.date ?? "").slice(0, 10), teams, status, started, ended, winner: won ? (teams.find((t) => t.toLowerCase() === won) ?? null) : null });
  }
  return out;
}

export async function liveCricket(): Promise<LiveCricket | null> {
  const seconds = refreshSeconds();
  try {
    const read = await feed();
    if (!read) return null;
    const data = read.data;
    const matches: LiveMatch[] = [];
    for (const raw of data) {
      const m = raw as Record<string, unknown>;
      const teams = Array.isArray(m.teams) ? (m.teams as unknown[]).map(String) : [];
      // international matches only (both sides countries), and India A's
      const indiaA = teams.some((t) => /^India A$/i.test(t));
      if (teams.length !== 2 || !(teams.every(country) || indiaA)) continue;
      const scores = Array.isArray(m.score) ? sides(m.score as Record<string, unknown>[], teams) : [];
      const status = String(m.status ?? "");
      const started = m.matchStarted === undefined ? scores.length > 0 : !!m.matchStarted;
      const ended = m.matchEnded === undefined ? OVER.test(status) : !!m.matchEnded;
      if (!started || ended) continue;
      const name = String(m.name ?? "");
      matches.push({
        id: String(m.id ?? name),
        name,
        kind: String(m.matchType ?? "").toUpperCase(),
        status,
        venue: String(m.venue ?? ""),
        scores,
        india: teams.some((t) => /^India( A)?( Women)?$/i.test(t)),
        rank: teams.some((t) => /^India$/i.test(t)) ? 0 : indiaA ? 1 : teams.some((t) => /^India Women$/i.test(t)) ? 2 : 3,
      });
    }
    // India first, then India A, then India Women, then the other international matches as the feed gives them
    matches.sort((a, b) => a.rank - b.rank);
    return { matches, refreshMinutes: Math.round(seconds / 60), at: read.at };
  } catch {
    return null;
  }
}
