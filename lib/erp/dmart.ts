import "server-only";
import { setSetting, setting, todayIST, whenOld } from "./web-check";
import { MARKET_ITEMS, type MarketId } from "@/lib/market";
import { DMART_PICKS, packQty, type DmartItem, type DmartPrices } from "@/lib/dmart";

const KEY = "dmart_prices";

export async function dmartPrices(): Promise<DmartPrices | null> {
  try {
    const raw = await setting(KEY);
    return raw ? (JSON.parse(raw) as DmartPrices) : null;
  } catch {
    return null;
  }
}

/** Each product on a DMart grocery page as the page carries it: name, buyable, MRP and DMart's price. */
const PRODUCT = /"name":"([^"]{3,120})","skuUniqueID":"\d+","articleNumber":"\d+","buyable":"(true|false)","availabilityType":"\w*","priceMRP":"([\d.]+)","priceSALE":"([\d.]+)"/g;

async function readPage(url: string): Promise<{ name: string; mrp: number; price: number }[]> {
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`status ${res.status}`);
  const html = (await res.text()).replace(/\\"/g, '"');
  const out: { name: string; mrp: number; price: number }[] = [];
  const seen = new Set<string>();
  for (const m of html.matchAll(PRODUCT)) {
    const name = m[1].replace(/\s+/g, " ").trim();
    if (m[2] !== "true" || seen.has(name)) continue;
    seen.add(name);
    out.push({ name, mrp: Number(m[3]), price: Number(m[4]) });
  }
  return out;
}

/**
 * Read DMart's own grocery pages, all together, and keep for each item
 * the pack most families buy, if its price for a kg or a litre is a sane one.
 */
export async function checkDmart(): Promise<{ ok: true; prices: DmartPrices } | { ok: false; why: string }> {
  const items: Partial<Record<MarketId, DmartItem>> = {};
  const why: string[] = [];
  // the pages are read together, so the whole read takes a few seconds
  const pages = await Promise.all(DMART_PICKS.map((pick) => readPage(pick.page).catch((e: unknown) => (why.push(`${pick.id}: ${e instanceof Error ? e.message : "failed"}`), null))));
  DMART_PICKS.forEach((pick, i) => {
    const products = pages[i];
    if (!products) return;
    if (!products.length) why.push(`${pick.id}: no products on the page`);
    {
      const item = MARKET_ITEMS.find((x) => x.id === pick.id);
      if (!item) return;
      let got: { name: string; mrp: number; price: number } | undefined;
      for (const re of pick.want) {
        got = products.find((p) => re.test(p.name));
        if (got) break;
      }
      if (!got) return;
      const qty = packQty(got.name);
      const price = Math.round(got.price);
      if (!qty || !(price > 0)) return;
      const per = price / qty;
      if (per < item.range[0] * 0.7 || per > item.range[1] * 1.3) return;
      const mrp = got.mrp >= price && got.mrp <= price * 3 ? Math.round(got.mrp) : null;
      items[pick.id] = { product: got.name.slice(0, 90), price, mrp, url: pick.page };
    }
  });
  // the office can see in the logs why a read came back short
  if (why.length) console.warn("supermarket prices:", why.slice(0, 8).join("; "));
  if (!Object.keys(items).length) return { ok: false, why: "No supermarket price could be read this time." };
  // the read before stays the yardstick for ▲ and ▼; a second read on the same day keeps the one before that
  const was = await dmartPrices();
  const today = todayIST();
  let prev: DmartPrices["prev"] = was?.prev;
  if (was && was.checked_on !== today) {
    prev = {};
    for (const [id, x] of Object.entries(was.items) as [MarketId, DmartItem][]) prev[id] = x.price;
  }
  const prices: DmartPrices = { checked_on: today, items, ...(prev ? { prev } : {}) };
  await setSetting(KEY, JSON.stringify(prices), null);
  return { ok: true, prices };
}

/** DMart prices three days old: read them again (at most every six hours). */
export async function ensureDmartFresh(): Promise<void> {
  const d = await dmartPrices();
  await whenOld("dmart_tried_at", d?.checked_on ?? null, 3, () => checkDmart());
}
