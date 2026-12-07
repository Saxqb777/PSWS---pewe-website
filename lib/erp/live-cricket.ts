import "server-only";

/**
 * Live cricket scores on our own Cricket page, from CricketData.org (CricAPI):
 * the matches being played right now, with each innings' runs, wickets and
 * overs. Needs a key in CRICKETDATA_API_KEY (free: 100 calls a day). The
 * answer is kept for CRICKET_REFRESH_SECONDS (15 minutes unless set), so
 * however many people open the page, the free allowance is never used up;
 * a paid plan can set it lower. Without a key, or if the feed fails, there
 * is simply no live box.
 */

export interface LiveInnings {
  inning: string;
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
}

export interface LiveCricket {
  matches: LiveMatch[];
  refreshMinutes: number;
}

const OVER = /\b(won|drawn|draw|tied|abandoned|no result|match ended)\b/i;

export const liveCricketOn = () => !!process.env.CRICKETDATA_API_KEY;

export async function liveCricket(): Promise<LiveCricket | null> {
  const key = process.env.CRICKETDATA_API_KEY;
  if (!key) return null;
  const seconds = Math.max(60, Number(process.env.CRICKET_REFRESH_SECONDS) || 900);
  const base = process.env.CRICKETDATA_URL || "https://api.cricapi.com/v1/currentMatches";
  try {
    const res = await fetch(`${base}?apikey=${encodeURIComponent(key)}&offset=0`, { next: { revalidate: seconds } });
    if (!res.ok) return null;
    const j = (await res.json()) as { status?: string; data?: unknown[] };
    if (j.status !== "success" || !Array.isArray(j.data)) return null;
    const matches: LiveMatch[] = [];
    for (const raw of j.data) {
      const m = raw as Record<string, unknown>;
      const scores = Array.isArray(m.score)
        ? (m.score as Record<string, unknown>[])
            .map((s) => ({ inning: String(s.inning ?? ""), r: Number(s.r ?? 0), w: Number(s.w ?? 0), o: Number(s.o ?? 0) }))
            .filter((s) => s.inning)
        : [];
      const status = String(m.status ?? "");
      const started = m.matchStarted === undefined ? scores.length > 0 : !!m.matchStarted;
      const ended = m.matchEnded === undefined ? OVER.test(status) : !!m.matchEnded;
      if (!started || ended) continue;
      const name = String(m.name ?? "");
      const teams = Array.isArray(m.teams) ? (m.teams as unknown[]).map(String) : [];
      matches.push({
        id: String(m.id ?? name),
        name,
        kind: String(m.matchType ?? "").toUpperCase(),
        status,
        venue: String(m.venue ?? ""),
        scores,
        india: teams.some((t) => /^India( Women)?$/i.test(t)) || /\bIndia\b/.test(name),
      });
    }
    // India's first, then the rest as the feed gives them
    matches.sort((a, b) => Number(b.india) - Number(a.india));
    return { matches, refreshMinutes: Math.round(seconds / 60) };
  } catch {
    return null;
  }
}
