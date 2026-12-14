import "server-only";

/**
 * Shares and crypto for the Rates page: prices only, never advice.
 * Sensex and Nifty, and the US's Nasdaq, Dow and S&P 500: the last price
 * from a free public chart feed (it can be fifteen minutes or more behind);
 * each is left out when it does not answer.
 * Crypto in rupees: CoinGecko's free price feed, kept ten minutes.
 * Nothing here throws: an empty answer hides the part.
 */

export interface IndexQuote {
  id: "sensex" | "nifty" | "nasdaq" | "dow" | "sp500";
  /** India's market or the US's */
  market: "in" | "us";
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

const INDICES: { id: IndexQuote["id"]; market: IndexQuote["market"]; name: string; symbol: string; range: [number, number] }[] = [
  { id: "sensex", market: "in", name: "Sensex", symbol: "%5EBSESN", range: [20000, 250000] },
  { id: "nifty", market: "in", name: "Nifty 50", symbol: "%5ENSEI", range: [6000, 80000] },
  { id: "nasdaq", market: "us", name: "Nasdaq Composite", symbol: "%5EIXIC", range: [5000, 80000] },
  { id: "dow", market: "us", name: "Dow Jones", symbol: "%5EDJI", range: [10000, 150000] },
  { id: "sp500", market: "us", name: "S&P 500", symbol: "%5EGSPC", range: [1500, 20000] },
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
    return { id: x.id, market: x.market, name: x.name, price, change: change != null && Math.abs(change) < 20 ? change : null, at: time * 1000 };
  } catch {
    return null;
  }
}

/** The indices, India's then the US's, as many as answered. */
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

/**
 * For the shipping desk on Gulf & Shipping: what moves a ship's costs, from the same free chart
 * feed. Oil (it sets the fuel price for ships), a dry bulk freight fund that
 * follows the Baltic freight market, and the shares of Indian shipping and
 * port companies, the big world and Asian container lines, and the Gulf's
 * shipping and port companies. MSC and CMA CGM are family-owned, so have none.
 * Prices only, never advice.
 */
export interface ShipQuote {
  id: string;
  group: "oil" | "freight" | "in" | "world" | "asia" | "gulf";
  name: string;
  price: number;
  currency: "USD" | "INR" | "DKK" | "EUR" | "HKD" | "TWD" | "KRW" | "JPY" | "SAR" | "AED";
  change: number | null;
  at: number;
}

const SHIP_SYMBOLS: { id: string; group: ShipQuote["group"]; name: string; symbol: string; currency: ShipQuote["currency"]; range: [number, number] }[] = [
  { id: "brent", group: "oil", name: "Brent crude", symbol: "BZ%3DF", currency: "USD", range: [20, 250] },
  { id: "wti", group: "oil", name: "US crude (WTI)", symbol: "CL%3DF", currency: "USD", range: [15, 250] },
  { id: "bdry", group: "freight", name: "Dry bulk freight fund (BDRY)", symbol: "BDRY", currency: "USD", range: [1, 200] },
  { id: "sci", group: "in", name: "Shipping Corporation of India", symbol: "SCI.NS", currency: "INR", range: [20, 3000] },
  { id: "geship", group: "in", name: "Great Eastern Shipping", symbol: "GESHIP.NS", currency: "INR", range: [100, 10000] },
  { id: "adaniports", group: "in", name: "Adani Ports", symbol: "ADANIPORTS.NS", currency: "INR", range: [100, 10000] },
  { id: "cochin", group: "in", name: "Cochin Shipyard", symbol: "COCHINSHIP.NS", currency: "INR", range: [50, 10000] },
  { id: "mazdock", group: "in", name: "Mazagon Dock", symbol: "MAZDOCK.NS", currency: "INR", range: [50, 20000] },
  { id: "maersk", group: "world", name: "Maersk", symbol: "MAERSK-B.CO", currency: "DKK", range: [1000, 100000] },
  { id: "hlag", group: "world", name: "Hapag-Lloyd", symbol: "HLAG.DE", currency: "EUR", range: [10, 2000] },
  { id: "zim", group: "world", name: "ZIM", symbol: "ZIM", currency: "USD", range: [1, 500] },
  { id: "matson", group: "world", name: "Matson", symbol: "MATX", currency: "USD", range: [20, 500] },
  { id: "cosco", group: "asia", name: "COSCO Shipping", symbol: "1919.HK", currency: "HKD", range: [2, 100] },
  { id: "evergreen", group: "asia", name: "Evergreen", symbol: "2603.TW", currency: "TWD", range: [50, 1000] },
  { id: "yangming", group: "asia", name: "Yang Ming", symbol: "2609.TW", currency: "TWD", range: [20, 500] },
  { id: "wanhai", group: "asia", name: "Wan Hai", symbol: "2615.TW", currency: "TWD", range: [20, 500] },
  { id: "hmm", group: "asia", name: "HMM", symbol: "011200.KS", currency: "KRW", range: [5000, 100000] },
  { id: "nyk", group: "asia", name: "NYK Line", symbol: "9101.T", currency: "JPY", range: [500, 20000] },
  { id: "mol", group: "asia", name: "MOL", symbol: "9104.T", currency: "JPY", range: [500, 20000] },
  { id: "kline", group: "asia", name: "K Line", symbol: "9107.T", currency: "JPY", range: [500, 10000] },
  { id: "bahri", group: "gulf", name: "Bahri", symbol: "4030.SR", currency: "SAR", range: [5, 200] },
  { id: "adports", group: "gulf", name: "AD Ports", symbol: "ADPORTS.AE", currency: "AED", range: [1, 50] },
  { id: "adnocls", group: "gulf", name: "ADNOC Logistics & Services", symbol: "ADNOCLS.AE", currency: "AED", range: [1, 50] },
  { id: "gulfnav", group: "gulf", name: "Gulf Navigation", symbol: "GULFNAV.AE", currency: "AED", range: [0.1, 50] },
];

async function oneShip(x: (typeof SHIP_SYMBOLS)[number]): Promise<ShipQuote | null> {
  try {
    const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${x.symbol}?interval=1d&range=1d`, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const j = (await res.json()) as { chart?: { result?: { meta?: Record<string, unknown> }[] } };
    const meta = j.chart?.result?.[0]?.meta;
    const price = num(meta?.regularMarketPrice);
    const prev = num(meta?.chartPreviousClose) ?? num(meta?.previousClose);
    const time = num(meta?.regularMarketTime);
    // a price in the wrong money (the feed changed) is left out rather than shown wrong
    if (price == null || price < x.range[0] || price > x.range[1] || time == null || meta?.currency !== x.currency) return null;
    const change = prev ? ((price - prev) / prev) * 100 : null;
    return { id: x.id, group: x.group, name: x.name, price, currency: x.currency, change: change != null && Math.abs(change) < 30 ? change : null, at: time * 1000 };
  } catch {
    return null;
  }
}

/** Oil, freight and shipping shares, as many as answered, in the list's order. */
export async function shipQuotes(): Promise<ShipQuote[]> {
  const got = await Promise.all(SHIP_SYMBOLS.map(oneShip));
  return got.filter((x): x is ShipQuote => !!x);
}

/** Brent crude alone, for the Rates page: the shipping desk's own quote (same feed, range and money check, same 15-minute cache). */
export async function brentQuote(): Promise<ShipQuote | null> {
  const x = SHIP_SYMBOLS.find((s) => s.id === "brent");
  return x ? oneShip(x) : null;
}
