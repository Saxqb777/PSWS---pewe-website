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

/**
 * Berthing delays at the Gulf's container ports, from the same Sea Lanes Watch
 * feed (its congestion part: ships waiting for a berth at each terminal, how long
 * they wait now and how long they usually wait; and ship calls against before the
 * crisis, from IMF PortWatch). One port a row, the longest waits first. A ship
 * that has waited more than 30 days is laid up, not queuing, so it is left out.
 * Null when the feed cannot be reached or has no congestion part.
 */
export type PortStatus = "clear" | "some" | "long";

export interface PortDelay {
  slug: string;
  name: string;
  country: string;
  waiting: number;
  /** hours a ship waits for a berth now, and usually; null when not known */
  waitHours: number | null;
  usualHours: number | null;
  status: PortStatus;
  /** ship calls a week as a share of before the crisis; null when the base is too small to compare */
  callsPct: number | null;
}

export interface PortDelays {
  at: string;
  callsOn: string | null;
  ports: PortDelay[];
}

interface Terminal {
  waiting?: number;
  waitHours?: number | null;
  usualHours?: number | null;
}
interface CongestionFeed {
  fetchedAt?: string;
  congestion?: { at?: string; ports?: Record<string, { code?: string; terminals?: Terminal[] }> };
  ports?: { ports?: { slug: string; pctCalls?: number | null; lowBase?: boolean; latestDate?: string }[] };
}

const PORT_NAMES: Record<string, [string, string]> = {
  "jebel-ali": ["Jebel Ali", "UAE"],
  khalifa: ["Khalifa Port, Abu Dhabi", "UAE"],
  khalid: ["Khalid Port, Sharjah", "UAE"],
  fujairah: ["Fujairah", "UAE"],
  "khor-fakkan": ["Khor Fakkan", "UAE"],
  hamad: ["Hamad Port", "Qatar"],
  sohar: ["Sohar", "Oman"],
  duqm: ["Duqm", "Oman"],
  salalah: ["Salalah", "Oman"],
  dammam: ["Dammam", "Saudi Arabia"],
  jubail: ["Jubail", "Saudi Arabia"],
  jeddah: ["Jeddah", "Saudi Arabia"],
  "king-abdullah": ["King Abdullah Port", "Saudi Arabia"],
  shuaiba: ["Shuaiba", "Kuwait"],
  shuwaikh: ["Shuwaikh", "Kuwait"],
  "khalifa-bin-salman": ["Khalifa Bin Salman Port", "Bahrain"],
};
const COUNTRY: Record<string, string> = { AE: "UAE", OM: "Oman", QA: "Qatar", SA: "Saudi Arabia", KW: "Kuwait", BH: "Bahrain", IR: "Iran", IQ: "Iraq" };
/** the port-calls list names some ports differently */
const CALLS_SLUG: Record<string, string> = { khalifa: "khalifa-port", hamad: "hamad-port", khalid: "sharjah" };
const LAID_UP = 30 * 24;

const ok = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;

export async function portDelays(): Promise<PortDelays | null> {
  const h = await get<CongestionFeed>("/api/hormuz");
  const c = h?.congestion?.ports;
  if (!c || typeof c !== "object") return null;
  const calls = new Map((h?.ports?.ports ?? []).map((p) => [p.slug, p]));
  const ports: PortDelay[] = [];
  for (const [slug, port] of Object.entries(c)) {
    const terms = (port.terminals ?? []).filter((t) => ok(t.waiting) && !(ok(t.waitHours) && t.waitHours > LAID_UP));
    if (!terms.length) continue;
    const queued = terms.filter((t) => (t.waiting as number) > 0 && ok(t.waitHours));
    const waiting = queued.reduce((n, t) => n + (t.waiting as number), 0);
    const waitHours = waiting ? queued.reduce((n, t) => n + (t.waiting as number) * (t.waitHours as number), 0) / waiting : null;
    const usualFrom = (queued.length ? queued : terms).map((t) => t.usualHours).filter((u): u is number => ok(u) && u > 0);
    const usualHours = usualFrom.length ? usualFrom.reduce((a, b) => a + b, 0) / usualFrom.length : null;
    const status: PortStatus = !waiting || waitHours == null ? "clear" : waitHours >= 72 ? "long" : "some";
    const [name, country] = PORT_NAMES[slug] ?? [slug.replace(/-/g, " ").replace(/\b\w/g, (x) => x.toUpperCase()), COUNTRY[(port.code ?? "").slice(0, 2)] ?? ""];
    const call = calls.get(CALLS_SLUG[slug] ?? slug);
    const callsPct = call && !call.lowBase && ok(call.pctCalls) ? Math.round(call.pctCalls) : null;
    ports.push({ slug, name, country, waiting, waitHours, usualHours, status, callsPct });
  }
  if (!ports.length) return null;
  const rank: Record<PortStatus, number> = { long: 0, some: 1, clear: 2 };
  ports.sort((a, b) => rank[a.status] - rank[b.status] || (b.waitHours ?? 0) - (a.waitHours ?? 0) || a.name.localeCompare(b.name));
  const callsOn = [...calls.values()].map((p) => p.latestDate).filter((d): d is string => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d)).sort().pop() ?? null;
  return { at: h?.congestion?.at ?? h?.fetchedAt ?? new Date().toISOString(), callsOn, ports };
}
