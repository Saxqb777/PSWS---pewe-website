import "server-only";

/**
 * The Gulf and the Strait of Hormuz, from Sea Lanes Watch (its public feed:
 * ship crossings against the year before the crisis, ships waiting, the level
 * in each sea, and the latest reports). Kept for half an hour. Never throws:
 * null when the feed cannot be reached, and the page then shows the links.
 */

export const SEA_LANES = "https://sea-lanes-watch.vercel.app/";
export const HORMUZ_MONITOR = "https://hormuzstraitmonitor.com/";

export type Level = "low" | "guarded" | "elevated" | "high" | "critical" | string;

export interface Gulf {
  /** crossings a day this week, and before the crisis */
  perDay: number;
  baseline: number;
  /** this week's crossings as a share of normal, 0–100+ */
  pctNormal: number;
  waiting: number;
  last24h: number;
  updated: string;
  zones: { zone: string; level: Level; headline: string }[];
  news: { title: string; severity: string; at: string; by: string; url: string }[];
}

async function get<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(new URL(path, SEA_LANES), { next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000), headers: { "User-Agent": "Mozilla/5.0 (compatible; PeweSite/1.0)" } });
    return res.ok ? ((await res.json()) as T) : null;
  } catch {
    return null;
  }
}

interface HormuzFeed {
  fetchedAt?: string;
  status?: { avg7d?: number; baseline?: { daily?: number }; fleet?: { waitingGulf?: number; waitingOman?: number }; last24h?: { total?: number } };
}
interface SnapshotFeed {
  generatedAt?: string;
  zones?: { zone: string; level: string; headline?: string }[];
  events?: { title: string; severity: string; lastSeen: string; sources?: { publisher?: string; name?: string; url?: string }[] }[];
}

const RANK: Record<string, number> = { critical: 0, high: 1, elevated: 2, guarded: 3, low: 4 };

export async function gulfWatch(): Promise<Gulf | null> {
  const [h, s] = await Promise.all([get<HormuzFeed>("/api/hormuz"), get<SnapshotFeed>("/api/snapshot")]);
  const st = h?.status;
  if (!st?.avg7d || !st.baseline?.daily) return null;
  const news = (s?.events ?? [])
    .filter((e) => e.title && (e.severity === "critical" || e.severity === "high"))
    .sort((a, b) => (RANK[a.severity] ?? 9) - (RANK[b.severity] ?? 9) || b.lastSeen.localeCompare(a.lastSeen))
    .slice(0, 5)
    .map((e) => {
      const src = e.sources?.find((x) => x.url && /^https:\/\//.test(x.url));
      return { title: e.title.slice(0, 180), severity: e.severity, at: e.lastSeen, by: (src?.publisher || src?.name || "").slice(0, 60), url: src?.url ?? SEA_LANES };
    });
  return {
    perDay: st.avg7d,
    baseline: st.baseline.daily,
    pctNormal: Math.round((st.avg7d / st.baseline.daily) * 100),
    waiting: (st.fleet?.waitingGulf ?? 0) + (st.fleet?.waitingOman ?? 0),
    last24h: st.last24h?.total ?? 0,
    updated: h?.fetchedAt ?? s?.generatedAt ?? new Date().toISOString(),
    zones: (s?.zones ?? []).map((z) => ({ zone: z.zone, level: z.level, headline: (z.headline ?? "").slice(0, 160) })),
    news,
  };
}
