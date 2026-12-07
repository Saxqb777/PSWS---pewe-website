import "server-only";
import { z } from "zod";
import type { User } from "./auth";
import { logChange } from "./db";
import { cleanSources, searchTheWeb, setSetting, setting, todayIST, whenOld } from "./web-check";
import { MARKET_ITEMS, MARKET_PLACES, cleanBand, type Band, type MarketId, type MarketPlace, type MarketRates } from "@/lib/market";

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
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe("the pages the numbers came from"),
});

const ASK = () => `Find this week's typical RETAIL prices (what a family pays at the market, not wholesale) in two places: Ratnagiri or Chiplun in Ratnagiri district, Maharashtra ("konkan"), and Mumbai ("mumbai").
Give a low and high in rupees for each item, per kg unless it says otherwise:
${MARKET_ITEMS.map((x) => `- ${x.id}: ${x.en}${x.unit === "dozen" ? " (per dozen)" : ""}`).join("\n")}
For vegetables, APMC or Agmarknet rates are wholesale: add the usual retail margin, or prefer retail price reports. For fish, prefer recent Ratnagiri, Mirkarwada, Sassoon Dock or Mumbai fish market reports. For eggs, NECC's Mumbai rate per dozen is fine for both places if nothing local is found. Chicken is the cleaned (dressed) price; broiler is the live bird.
Use null where nothing reasonable is found. Never guess. Today is ${todayIST()}. List the pages you used.`;

/** Look up this week's market rates on the web and save what passes the ranges. */
export async function checkMarketRates(u: User | null): Promise<{ ok: true; rates: MarketRates } | { ok: false; why: string }> {
  const r = await searchTheWeb(ASK(), Found, 12);
  if (!r.ok) return r;
  const was = await marketRates();
  const rows: MarketRates["rows"] = { ...(was?.rows ?? {}) };
  let found = 0;
  for (const item of MARKET_ITEMS) {
    const got = r.found.items.find((x) => x.id === item.id);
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
  const rates: MarketRates = { checked_on: todayIST(), by: "ai", rows, sources: cleanSources(r.found.sources), note: r.found.note.slice(0, 600) };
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
