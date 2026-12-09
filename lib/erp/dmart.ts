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
  const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!res.ok) return [];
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
 * Read DMart's own grocery pages, one after the other, and keep for each item
 * the pack most families buy, if its price for a kg or a litre is a sane one.
 */
export async function checkDmart(): Promise<{ ok: true; prices: DmartPrices } | { ok: false; why: string }> {
  const items: Partial<Record<MarketId, DmartItem>> = {};
  for (const pick of DMART_PICKS) {
    try {
      const products = await readPage(pick.page);
      const item = MARKET_ITEMS.find((x) => x.id === pick.id);
      if (!item) continue;
      let got: { name: string; mrp: number; price: number } | undefined;
      for (const re of pick.want) {
        got = products.find((p) => re.test(p.name));
        if (got) break;
      }
      if (!got) continue;
      const qty = packQty(got.name);
      const price = Math.round(got.price);
      if (!qty || !(price > 0)) continue;
      const per = price / qty;
      if (per < item.range[0] * 0.7 || per > item.range[1] * 1.3) continue;
      const mrp = got.mrp >= price && got.mrp <= price * 3 ? Math.round(got.mrp) : null;
      items[pick.id] = { product: got.name.slice(0, 90), price, mrp, url: pick.page };
    } catch {
      // that page another time
    }
  }
  if (!Object.keys(items).length) return { ok: false, why: "No DMart price could be read this time." };
  const prices: DmartPrices = { checked_on: todayIST(), items };
  await setSetting(KEY, JSON.stringify(prices), null);
  return { ok: true, prices };
}

/** DMart prices three days old: read them again (at most every six hours). */
export async function ensureDmartFresh(): Promise<void> {
  const d = await dmartPrices();
  await whenOld("dmart_tried_at", d?.checked_on ?? null, 3, () => checkDmart());
}
