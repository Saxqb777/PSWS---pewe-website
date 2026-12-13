import "server-only";

/**
 * Shares and crypto for the Rates page: prices only, never advice.
 * Sensex and Nifty: the last price from a free public chart feed (it can be
 * fifteen minutes or more behind); left out when it does not answer.
 * Crypto in rupees: CoinGecko's free price feed, kept ten minutes.
 * Nothing here throws: an empty answer hides the part.
 */

export interface IndexQuote {
  id: "sensex" | "nifty";
  name: string;
  price: number;
  /** the change from the last close, in per cent */
  change: number | null;
  /** when the price was set (ms) */
  at: number;
}

export interface CoinQuote {
  id: string;
  name: string;
  symbol: string;
  inr: number;
  /** the change over 24 hours, in per cent */
  change: number | null;
}

const INDICES: { id: IndexQuote["id"]; name: string; symbol: string; range: [number, number] }[] = [
  { id: "sensex", name: "Sensex", symbol: "%5EBSESN", range: [20000, 250000] },
  { id: "nifty", name: "Nifty 50", symbol: "%5ENSEI", range: [6000, 80000] },
];

export const COINS: { id: string; name: string; symbol: string }[] = [
  { id: "bitcoin", name: "Bitcoin", symbol: "BTC" },
  { id: "ethereum", name: "Ethereum", symbol: "ETH" },
  { id: "tether", name: "Tether", symbol: "USDT" },
  { id: "binancecoin", name: "BNB", symbol: "BNB" },
  { id: "solana", name: "Solana", symbol: "SOL" },
  { id: "ripple", name: "XRP", symbol: "XRP" },
];

const num = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) ? x : null);

async function oneIndex(x: (typeof INDICES)[number]): Promise<IndexQuote | null> {
  try {
    const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${x.symbol}?interval=1d&range=1d`, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { chart?: { result?: { meta?: Record<string, unknown> }[] } };
    const meta = j.chart?.result?.[0]?.meta;
    const price = num(meta?.regularMarketPrice);
    // over one day, the chart's previous close is yesterday's close
    const prev = num(meta?.chartPreviousClose) ?? num(meta?.previousClose);
    const time = num(meta?.regularMarketTime);
    if (price == null || price < x.range[0] || price > x.range[1] || time == null) return null;
    const change = prev ? ((price - prev) / prev) * 100 : null;
    return { id: x.id, name: x.name, price, change: change != null && Math.abs(change) < 20 ? change : null, at: time * 1000 };
  } catch {
    return null;
  }
}

/** Sensex and Nifty, as many as answered. */
export async function indexQuotes(): Promise<IndexQuote[]> {
  const got = await Promise.all(INDICES.map(oneIndex));
  return got.filter((x): x is IndexQuote => !!x);
}

/** The coins in rupees, and when CoinGecko last set them; null when it does not answer. */
export async function coinQuotes(): Promise<{ coins: CoinQuote[]; at: number } | null> {
  try {
    const ids = COINS.map((c) => c.id).join(",");
    const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=inr&include_24hr_change=true&include_last_updated_at=true`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as Record<string, { inr?: number; inr_24h_change?: number; last_updated_at?: number }>;
    let at = 0;
    const coins: CoinQuote[] = [];
    for (const c of COINS) {
      const q = j[c.id];
      const inr = num(q?.inr);
      if (inr == null || inr <= 0) continue;
      const change = num(q?.inr_24h_change);
      coins.push({ ...c, inr, change: change != null && Math.abs(change) < 90 ? change : null });
      at = Math.max(at, (num(q?.last_updated_at) ?? 0) * 1000);
    }
    return coins.length ? { coins, at: at || Date.now() } : null;
  } catch {
    return null;
  }
}
