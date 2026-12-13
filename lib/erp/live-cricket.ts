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
 *
 * With a key in ELITESPORT_API_KEY, the live box comes from the Elite Sport
 * API instead: every live match in one call, kept for ELITESPORT_REFRESH_SECONDS
 * (10 minutes unless set), so the scores are minutes old, not most of an hour.
 * Its calls are few (a trial of 500 in all), so it is asked only while India
 * (or India A, or India Women) is playing by CricketData's list; set
 * ELITESPORT_ALWAYS=1 on a bigger plan to ask it for every match. If it fails
 * (or its calls run out), the box shows CricketData's.
 * The guesses on the Cricket page still read CricketData's list.
 */

export interface LiveInnings {
  inning: string;
  /** the batting side, by its proper name (the feed can say "kuwait" or "Kuwait,Jersey") */
  team: string;
  /** 1 or 2: a Test's second innings */
  n: number;
  r: number;
  w: number;
  /** null when the feed does not say (the Elite feed gives overs for a side's first innings only) */
  o: number | null;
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

export const liveCricketOn = () => !!(process.env.CRICKETDATA_API_KEY || process.env.ELITESPORT_API_KEY);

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

/** Is this match for the box (international: both sides countries, or India A), and where India comes in it. */
function forBox(teams: string[]): { india: boolean; rank: number } | null {
  const indiaA = teams.some((t) => /^India A$/i.test(t));
  if (teams.length !== 2 || !(teams.every(country) || indiaA)) return null;
  return {
    india: teams.some((t) => /^India( A)?( Women)?$/i.test(t)),
    rank: teams.some((t) => /^India$/i.test(t)) ? 0 : indiaA ? 1 : teams.some((t) => /^India Women$/i.test(t)) ? 2 : 3,
  };
}

/** The live box from CricketData. */
async function cricketDataLive(): Promise<LiveCricket | null> {
  const seconds = refreshSeconds();
  try {
    const read = await feed();
    if (!read) return null;
    const data = read.data;
    const matches: LiveMatch[] = [];
    for (const raw of data) {
      const m = raw as Record<string, unknown>;
      const teams = Array.isArray(m.teams) ? (m.teams as unknown[]).map(String) : [];
      const box = forBox(teams);
      if (!box) continue;
      const scores = Array.isArray(m.score) ? sides(m.score as Record<string, unknown>[], teams) : [];
      const status = String(m.status ?? "");
      const started = m.matchStarted === undefined ? scores.length > 0 : !!m.matchStarted;
      const ended = m.matchEnded === undefined ? OVER.test(status) : !!m.matchEnded;
      if (!started || ended) continue;
      const name = String(m.name ?? "");
      matches.push({ id: String(m.id ?? name), name, kind: String(m.matchType ?? "").toUpperCase(), status, venue: String(m.venue ?? ""), scores, ...box });
    }
    // India first, then India A, then India Women, then the other international matches as the feed gives them
    matches.sort((a, b) => a.rank - b.rank);
    return { matches, refreshMinutes: Math.round(seconds / 60), at: read.at };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------- the Elite Sport API

const eliteSeconds = () => Math.max(60, Number(process.env.ELITESPORT_REFRESH_SECONDS) || 600);

interface EliteScore {
  complete_score?: string;
  wickets?: string;
  overs?: string;
}
interface EliteMatch {
  id?: number | string;
  type?: string;
  title?: string;
  series_name?: string;
  teama_name?: string;
  teamb_name?: string;
  teama_score?: EliteScore | null;
  teamb_score?: EliteScore | null;
  status?: string;
  result?: string;
  runs_needed?: string;
  toss?: string;
  venue?: string;
}

/** Every live match, in one call. The key goes in a header and never leaves the server. */
async function eliteFeed(): Promise<{ data: EliteMatch[]; at: string | null } | null> {
  const key = process.env.ELITESPORT_API_KEY;
  if (!key) return null;
  const base = (process.env.ELITESPORT_URL || "https://trial.elitesportapi.com/api/v2").replace(/\/+$/, "");
  try {
    const res = await fetch(`${base}/getLiveMatches`, { headers: { "x-api-key": key }, next: { revalidate: eliteSeconds() } });
    if (!res.ok) return null;
    const j = (await res.json()) as { data?: unknown };
    // nothing live is status false with an empty list: that is an answer, not a failure
    if (!Array.isArray(j.data)) return null;
    const said = Date.parse(res.headers.get("date") ?? "");
    return { data: j.data as EliteMatch[], at: Number.isFinite(said) ? new Date(said).toISOString() : null };
  } catch {
    return null;
  }
}

/** One side's innings: "238-10 & 201-3" is two. The feed gives overs for the first innings only. */
function eliteInnings(team: string, s: EliteScore | null | undefined): LiveInnings[] {
  const parts = String(s?.complete_score ?? "")
    .split("&")
    .map((x) => x.trim())
    .filter(Boolean);
  const out: LiveInnings[] = [];
  parts.forEach((p, i) => {
    const m = p.match(/^(\d+)(?:-(\d+))?/);
    if (!m) return;
    const overs = i === 0 && s?.overs ? Number(s.overs) : NaN;
    const w = m[2] !== undefined ? Number(m[2]) : i === 0 ? Number(s?.wickets) || 0 : 0;
    out.push({ inning: `${team} Inning ${i + 1}`, team, n: i + 1, r: Number(m[1]), w, o: Number.isFinite(overs) ? overs : null });
  });
  return out;
}

/** Both sides' innings in playing order, the side batting now last. */
function eliteSides(a: string, b: string, m: EliteMatch): LiveInnings[] {
  const ia = eliteInnings(a, m.teama_score);
  const ib = eliteInnings(b, m.teamb_score);
  // batting now: the side that "needs" runs, else the only side with a score, else the side with more innings, else the second side
  const needs = String(m.runs_needed ?? "").match(/^(.+?)\s+needs?\b/i)?.[1]?.trim().toLowerCase();
  const nowA = needs === a.toLowerCase() ? true : needs === b.toLowerCase() ? false : !ib.length ? true : !ia.length ? false : ia.length > ib.length;
  const now = nowA ? a : b;
  const last = (x: LiveInnings) => (x.team === now ? 1 : 0);
  return [...ia, ...ib].sort((x, y) => x.n - y.n || last(x) - last(y));
}

/** "Sri Lanka Need 296 Runs In 43.4 Overs To Win" → "Sri Lanka need 296 runs in 43.4 overs to win" */
const tidy = (s: string) =>
  s.replace(/\b(Needs?|Runs?|In|Overs?|Balls?|To|Win|Leads?|Trails?|By|Wickets?|Won|The|Toss|And|Opt|Opted|Elected|Chose|Bat|Bowl|First)\b/g, (x) => x.toLowerCase());

/** The live box from the Elite Sport API; null when there is no key or the feed fails (then CricketData is asked). */
async function eliteLive(): Promise<LiveCricket | null> {
  const read = await eliteFeed();
  if (!read) return null;
  const matches: LiveMatch[] = [];
  for (const m of read.data) {
    const a = String(m.teama_name ?? "").trim();
    const b = String(m.teamb_name ?? "").trim();
    const box = forBox([a, b]);
    if (!box) continue;
    // a finished match can still say Live for a while: its result says it is over
    if (String(m.status ?? "Live") !== "Live" || String(m.result ?? "").trim()) continue;
    const scores = eliteSides(a, b, m);
    if (!scores.length) continue;
    const name = [`${a} vs ${b}`, m.title, m.series_name].map((x) => String(x ?? "").trim()).filter(Boolean).join(", ");
    matches.push({
      id: String(m.id ?? name),
      name,
      kind: String(m.type ?? "").toUpperCase(),
      status: tidy(String(m.runs_needed || m.toss || "").trim()),
      venue: String(m.venue ?? ""),
      scores,
      ...box,
    });
  }
  matches.sort((x, y) => x.rank - y.rank);
  return { matches, refreshMinutes: Math.round(eliteSeconds() / 60), at: read.at };
}

export async function liveCricket(): Promise<LiveCricket | null> {
  const free = await cricketDataLive();
  // the Elite feed's calls are counted: only while India is playing, unless told to always ask
  if (process.env.ELITESPORT_ALWAYS === "1" || free?.matches.some((m) => m.india)) {
    const elite = await eliteLive().catch(() => null);
    if (elite) return elite;
  }
  return free;
}
