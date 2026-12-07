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

const Pair = z.object({ low: z.number().nullable(), high: z.number().nullable() });
const Found = z.object({
  items: z
    .array(z.object({ id: z.string().describe("the item's id exactly as listed"), konkan: Pair.describe("Ratnagiri or Chiplun retail, rupees"), mumbai: Pair.describe("Mumbai retail, rupees") }))
    .describe("one entry per item listed"),
  note: z.string().describe("one or two short sentences for the office: how fresh the prices are, and anything uncertain"),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe("every page a number came from: its title and full https:// address, taken from your search results or the pages you opened. Never leave this empty when a number is given"),
});

/** Where to look, for each kind: one short search each, so every item gets its turn. */
const HINTS: Record<MarketGroup, string> = {
  veg: "Retail vegetable price lists by city (for example vegetablemarketprice.com or news reports of retail rates) are best. APMC or Agmarknet rates (Ratnagiri, Chiplun, Vashi) are wholesale: if only those are found, add the usual retail margin of about 1.5 times and say so in the note.",
  fish: "Recent reports from Ratnagiri (Mirkarwada), Sassoon Dock, Crawford Market or other Mumbai fish markets, or news of fish prices in the Konkan. If one place's price is found and the other is not, give only the one found.",
  meat: "Chicken is the cleaned (dressed) shop price; broiler is the live bird, often quoted wholesale (add the usual shop margin and say so). Mutton is the shop price per kg. Eggs: NECC's Mumbai rate per dozen is fine for both places if nothing local is found.",
};

const ASK = (g: MarketGroup) => `Find this week's typical RETAIL prices (what a family pays at the market) in two places: Ratnagiri or Chiplun in Ratnagiri district, Maharashtra ("konkan"), and Mumbai ("mumbai").
Give a low and high in rupees for each item, per kg unless it says otherwise:
${MARKET_ITEMS.filter((x) => x.group === g)
  .map((x) => `- ${x.id}: ${x.en}${x.unit === "dozen" ? " (per dozen)" : ""}`)
  .join("\n")}
${HINTS[g]}
Prices from the last three weeks are fine; say how old they are in the note. Use null where nothing reasonable is found. Never invent a number. Today is ${todayIST()}. List the pages you used.`;

/** Look up this week's fish, chicken, mutton and egg rates on the web, side by side, and save what passes the ranges. */
export async function checkMarketRates(u: User | null): Promise<{ ok: true; rates: MarketRates } | { ok: false; why: string }> {
  // vegetables come each day from their own page (veg-prices.ts); the search is for fish and meat
  const groups: MarketGroup[] = ["fish", "meat"];
  const answers = await Promise.all(groups.map((g) => searchTheWeb(ASK(g), Found, 8)));
  const good = answers.flatMap((a) => (a.ok ? [a.found] : []));
  if (!good.length) return answers[0] as { ok: false; why: string };
  const items = good.flatMap((f) => f.items);
  const was = await marketRates();
  const rows: MarketRates["rows"] = { ...(was?.rows ?? {}) };
  let found = 0;
  for (const item of MARKET_ITEMS.filter((x) => groups.includes(x.group))) {
    const got = items.find((x) => x.id === item.id);
    if (!got) continue;
    const row: Partial<Record<MarketPlace, Band>> = { ...(rows[item.id] ?? {}) };
    for (const place of MARKET_PLACES) {
      const b = cleanBand(got[place].low, got[place].high, item.range);
      if (b) {
        row[place] = b;
        found++;
      }
    }
    rows[item.id] = row;
  }
  if (!found) return { ok: false, why: "No market rate was found this time." };
  const rates: MarketRates = {
    checked_on: todayIST(),
    by: "ai",
    rows,
    sources: cleanSources(good.flatMap((f) => f.sources)),
    note: good.map((f) => f.note).join(" ").slice(0, 900),
  };
  await setSetting(KEY, JSON.stringify(rates), u?.id ?? null);
  if (u) await logChange(u.id, "changed", "rates", null, "Checked the market rates");
  return { ok: true, rates };
}

/** Older than a week: check (at most every six hours). */
export async function ensureMarketFresh(): Promise<void> {
  const m = await marketRates();
  await whenOld("market_tried_at", m?.checked_on, 7, () => checkMarketRates(null));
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
  const rates: MarketRates = { checked_on: todayIST(), by: "office", rows: next, sources: was?.sources ?? [], note: was?.note };
  await setSetting(KEY, JSON.stringify(rates), u.id);
  await logChange(u.id, "changed", "rates", null, "Corrected the market rates");
}
