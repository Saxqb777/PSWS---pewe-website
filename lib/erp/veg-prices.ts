import "server-only";
import type { Band, MarketId, MarketPlace } from "@/lib/market";

/**
 * Today's vegetable prices from vegetablemarketprice.com, which publishes a
 * retail range for each vegetable, for each city, every day: Ratnagiri for our
 * side of the Konkan, and Mumbai. Read straight from its page (kept six hours),
 * so vegetables need no search. Never throws: null when the page is down or
 * changes shape, and the Rates page then shows what the weekly check found.
 */

export const VEG_SOURCE = "https://vegetablemarketprice.com/";
const PAGES: Record<MarketPlace, string> = {
  konkan: "https://vegetablemarketprice.com/market/ratnagiri/today",
  mumbai: "https://vegetablemarketprice.com/market/mumbai/today",
};
/** our items, by the names the page uses */
const NAMES: Partial<Record<MarketId, string>> = {
  onion: "Onion Big",
  potato: "Potato",
  tomato: "Tomato",
  brinjal: "Brinjal",
  bhindi: "Ladies Finger",
  cauliflower: "Cauliflower",
  chilli: "Green Chilli",
  garlic: "Garlic",
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface VegPrices {
  /** the page's date, YYYY-MM-DD (the older of the two cities') */
  date: string;
  rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band>>>>;
  /** the market (wholesale) price the page gives beside the shop range */
  market?: Partial<Record<MarketId, Partial<Record<MarketPlace, number>>>>;
}

/** a page that did not answer is left alone for twenty minutes, so no visitor waits on it */
const down = new Map<string, number>();

async function onePlace(url: string): Promise<{ date: string; prices: Partial<Record<MarketId, Band>>; market: Partial<Record<MarketId, number>> } | null> {
  if ((down.get(url) ?? 0) > Date.now()) return null;
  try {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; PeweSite/1.0)" }, next: { revalidate: 6 * 3600 }, signal: AbortSignal.timeout(4000) }).catch((e) => {
      down.set(url, Date.now() + 20 * 60_000);
      throw e;
    });
    if (!res.ok) return null;
    const html = await res.text();
    const text = html
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ")
      .replace(/<[^>]+>/g, "|")
      // the page's entities: numbers (₹ is &#8377;) and the few named ones
      .replace(/&#(\d{1,7});/g, (_, n) => (Number(n) <= 0x10ffff ? String.fromCodePoint(Number(n)) : " "))
      .replace(/&#x([0-9a-f]{1,6});/gi, (_, n) => (parseInt(n, 16) <= 0x10ffff ? String.fromCodePoint(parseInt(n, 16)) : " "))
      .replace(/&nbsp;/g, " ")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .replace(/(\|\s*)+/g, "|");
    const d = text.match(/Select Date:\|<\s*\|(\d{2})\/([A-Za-z]{3})\/(\d{4})\|/);
    const month = d ? MONTHS.indexOf(d[2]) + 1 : 0;
    if (!d || !month) return null;
    const prices: Partial<Record<MarketId, Band>> = {};
    const market: Partial<Record<MarketId, number>> = {};
    for (const [id, name] of Object.entries(NAMES) as [MarketId, string][]) {
      // "Onion Big |₹60 |₹66 - 78 |1kg": the shop price is the range
      const m = text.match(new RegExp(`\\|${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\|₹(\\d+) \\|₹(\\d+) - (\\d+) \\|1kg`));
      if (m) {
        const avg = Number(m[1]);
        const lo = Number(m[2]);
        const hi = Number(m[3]);
        if (lo > 0 && hi >= lo && hi < 2000) prices[id] = [lo, hi];
        if (avg > 0 && avg < 2000) market[id] = avg;
      }
    }
    return Object.keys(prices).length ? { date: `${d[3]}-${String(month).padStart(2, "0")}-${d[1]}`, prices, market } : null;
  } catch {
    return null;
  }
}

export async function vegPrices(): Promise<VegPrices | null> {
  const [konkan, mumbai] = await Promise.all([onePlace(PAGES.konkan), onePlace(PAGES.mumbai)]);
  if (!konkan && !mumbai) return null;
  const rows: VegPrices["rows"] = {};
  const market: NonNullable<VegPrices["market"]> = {};
  for (const id of Object.keys(NAMES) as MarketId[]) {
    const row: Partial<Record<MarketPlace, Band>> = {};
    if (konkan?.prices[id]) row.konkan = konkan.prices[id];
    if (mumbai?.prices[id]) row.mumbai = mumbai.prices[id];
    if (row.konkan || row.mumbai) rows[id] = row;
    const avg: Partial<Record<MarketPlace, number>> = {};
    if (konkan?.market[id]) avg.konkan = konkan.market[id];
    if (mumbai?.market[id]) avg.mumbai = mumbai.market[id];
    if (avg.konkan || avg.mumbai) market[id] = avg;
  }
  const dates = [konkan?.date, mumbai?.date].filter(Boolean) as string[];
  return { date: dates.sort()[0], rows, market };
}
