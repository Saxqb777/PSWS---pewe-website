import "server-only";
import { z } from "zod";
import type { User } from "./auth";
import { logChange } from "./db";
import { cleanSources, searchTheWeb, setSetting, setting, todayIST, whenOld } from "./web-check";
import { MARKET_ITEMS, MARKET_PLACES, cleanBand, type Band, type MarketGroup, type MarketId, type MarketPlace, type MarketRates } from "@/lib/market";

const KEY = "market_rates";

export async function marketRates(): Promise<MarketRates | null> {
  try {
    const raw = await setting(KEY);
    return raw ? (JSON.parse(raw) as MarketRates) : null;
  } catch {
    return null;
  }
}

const Found = z.object({
  items: z
    .array(
      z.object({
        id: z.string().describe("the item's id exactly as listed"),
        low: z.number().nullable().describe("rupees"),
        high: z.number().nullable().describe("rupees"),
        kind: z.enum(["shop", "wholesale"]).describe("shop: what a family pays at the market or shop; wholesale: APMC, mandi, NECC or trade rate"),
        seen_on: z.string().describe("the date the price was published, YYYY-MM-DD"),
        source_url: z.string().describe("the full https:// address of the page the number came from"),
      }),
    )
    .describe("one entry per item found; leave out items with no price found"),
  note: z.string().describe("one short sentence for the office on how fresh the prices are"),
});

/** Where to look: one focused search per kind and place, so every item gets its turn and none runs out of searches. */
const WHERE: Record<MarketPlace, string> = {
  konkan: "Ratnagiri, Chiplun or Guhagar in Ratnagiri district, Maharashtra (Mirkarwada fish market, Ratnagiri and Chiplun bazaars, local news reports, Ratnagiri APMC)",
  mumbai: "Mumbai (Crawford Market, Sassoon Dock, Dadar, Vashi APMC, Mumbai news reports of retail rates)",
};
const HINTS: Record<MarketGroup, string> = {
  veg: "",
  fish: "Recent fish prices per kg. Prefer prices a family pays (retail). A dock or auction rate is wholesale: say so in kind.",
  meat: "Chicken is the cleaned (dressed) shop price per kg; boneless chicken is the shop price per kg of boneless meat; broiler is the live bird, usually a wholesale or farm rate (say kind wholesale). Mutton is the shop price per kg. Eggs per dozen: NECC is a wholesale rate (kind wholesale); a shop price is kind shop.",
  grocery: "Shop prices a family pays, for a common brand's pack: oils per litre (a 1-litre pouch or bottle; a 15-litre tin divided by 15 is fine), milk per litre (packet milk such as Gokul or Amul), coconut per piece, everything else per kg.",
};
/** For groceries, where a shop price can be read. */
const GROCERY_WHERE: Record<MarketPlace, string> = {
  mumbai:
    "Online grocery shops that deliver in Mumbai (JioMart, BigBasket, DMart Ready, Blinkit, Zepto) show the price of each pack; brands such as Fortune or Gemini oil, Aashirvaad atta, Tata or Madhur sugar, Tata or Brooke Bond tea. The Government of India's daily retail price list (Department of Consumer Affairs, Price Monitoring Cell) and news reports of Mumbai's retail prices are good too.",
  konkan:
    "Shop prices in Ratnagiri, Chiplun or Guhagar: local news on grocery, oil and milk prices, Ratnagiri APMC, or online shops that deliver to Ratnagiri (JioMart, DMart Ratnagiri). Never use Mumbai's or another city's price for this side.",
};
/** Groceries are looked up in two shorter lists, so each item gets a fair share of the searches. */
const GROCERY_PARTS: string[][] = [
  ["groundnut_oil", "sunflower_oil", "soybean_oil", "mustard_oil", "coconut_oil", "milk", "tea", "coconut"],
  ["rice_kolam", "rice_basmati", "atta", "toor_dal", "chana_dal", "moong_dal", "sugar", "jaggery", "besan", "poha"],
];
const UNIT: Record<string, string> = { kg: "per kg", dozen: "per dozen", litre: "per litre", piece: "per piece" };

const ASK = (g: MarketGroup, place: MarketPlace, only?: string[]) => `Find this week's prices in ${WHERE[place]} for:
${MARKET_ITEMS.filter((x) => x.group === g && (!only || only.includes(x.id)))
  .map((x) => `- ${x.id}: ${x.en} (${UNIT[x.unit]})`)
  .join("\n")}
${HINTS[g]}${g === "grocery" ? ` ${GROCERY_WHERE[place]}` : ""}
Give a low and a high in rupees for each item you find, whether it is a shop or a wholesale price, the date it was published, and the page it came from. Prices from the last three weeks are fine. Open the pages to read the numbers. Never invent a number or a page; leave out an item you cannot find. Today is ${todayIST()}.`;

/** The groups the web search looks after; vegetables come each day from their own page (veg-prices.ts). */
const SEARCHED: MarketGroup[] = ["fish", "meat", "grocery"];

/**
 * Look up the rates of some groups on the web (all of them each week),
 * place by place, and save what passes the ranges and has a page behind
 * it. The groups not looked up keep what they had.
 */
export async function checkMarketRates(u: User | null, groups: MarketGroup[] = SEARCHED): Promise<{ ok: true; rates: MarketRates } | { ok: false; why: string }> {
  type Job = { g: MarketGroup; place: MarketPlace; only?: string[] };
  const jobs: Job[] = groups
    .filter((g) => g !== "veg")
    .flatMap((g) => MARKET_PLACES.flatMap((place): Job[] => (g === "grocery" ? GROCERY_PARTS.map((only) => ({ g, place, only })) : [{ g, place }])));
  const answers = await Promise.all(jobs.map((j) => searchTheWeb(ASK(j.g, j.place, j.only), Found, 6)));
  const was = await marketRates();
  // the groups looked up start from nothing: an old guess never lingers beside a new price
  const rows: MarketRates["rows"] = {};
  const kinds: NonNullable<MarketRates["kinds"]> = {};
  const seen: NonNullable<MarketRates["seen"]> = {};
  for (const x of MARKET_ITEMS.filter((i) => !groups.includes(i.group))) {
    if (was?.rows[x.id]) rows[x.id] = was.rows[x.id];
    if (was?.kinds?.[x.id]) kinds[x.id] = was.kinds[x.id];
    if (was?.seen?.[x.id]) seen[x.id] = was.seen[x.id];
  }
  const sources: { title: string; url: string }[] = [...(groups.length < SEARCHED.length ? (was?.sources ?? []) : [])];
  const notes: string[] = [];
  let found = 0;
  answers.forEach((a, i) => {
    if (!a.ok) return;
    const { g, place } = jobs[i];
    notes.push(a.found.note);
    for (const got of a.found.items) {
      const item = MARKET_ITEMS.find((x) => x.id === got.id && x.group === g);
      if (!item || !/^https:\/\/\S+$/.test(got.source_url)) continue;
      const band = cleanBand(got.low, got.high, item.range);
      if (!band) continue;
      (rows[item.id] ??= {})[place] = band;
      (kinds[item.id] ??= {})[place] = got.kind;
      if (/^\d{4}-\d{2}-\d{2}$/.test(got.seen_on)) (seen[item.id] ??= {})[place] = got.seen_on;
      sources.push({ title: new URL(got.source_url).hostname.replace(/^www\./, ""), url: got.source_url });
      found++;
    }
  });
  if (!found) return { ok: false, why: "No market rate was found this time." };
  const weekly = groups.includes("fish") || groups.includes("meat");
  const rates: MarketRates = {
    checked_on: weekly || !was?.checked_on ? todayIST() : was.checked_on,
    grocery_on: groups.includes("grocery") ? todayIST() : was?.grocery_on,
    by: "ai",
    v: 2,
    rows,
    kinds,
    seen,
    sources: cleanSources(sources),
    note: (notes.join(" ") || was?.note || "").slice(0, 900),
  };
  await setSetting(KEY, JSON.stringify(rates), u?.id ?? null);
  if (u) await logChange(u.id, "changed", "rates", null, "Checked the market rates");
  return { ok: true, rates };
}

/** Fish, meat and groceries older than a week: check (each at most every six hours); groceries get their first fill on their own. */
export async function ensureMarketFresh(): Promise<void> {
  const m = await marketRates();
  // the older way of keeping them (no shop or wholesale, no pages) is checked again at once
  await whenOld("market_tried_at", m?.v === 2 ? m.checked_on : null, 7, () => checkMarketRates(null));
  // one after the other, so the two never write over each other
  const now = await marketRates();
  await whenOld("grocery_tried_at", now?.grocery_on ?? null, 7, () => checkMarketRates(null, ["grocery"]));
}

/** The office corrects some rates; the rest stay as they were. */
export async function saveMarketByOffice(u: User, rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band | null>>>>): Promise<void> {
  const was = await marketRates();
  const next: MarketRates["rows"] = { ...(was?.rows ?? {}) };
  for (const [id, places] of Object.entries(rows) as [MarketId, Partial<Record<MarketPlace, Band | null>>][]) {
    const row = { ...(next[id] ?? {}) };
    for (const [place, band] of Object.entries(places) as [MarketPlace, Band | null][]) {
      if (band) row[place] = band;
      else delete row[place];
    }
    next[id] = row;
  }
  const rates: MarketRates = { ...(was ?? { sources: [] }), checked_on: was?.checked_on ?? todayIST(), by: "office", rows: next, sources: was?.sources ?? [], note: was?.note };
  await setSetting(KEY, JSON.stringify(rates), u.id);
  await logChange(u.id, "changed", "rates", null, "Corrected the market rates");
}
