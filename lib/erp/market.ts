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
  meat: "Chicken is the cleaned (dressed) shop price per kg; broiler is the live bird, usually a wholesale or farm rate (say kind wholesale). Mutton is the shop price per kg. Eggs per dozen: NECC is a wholesale rate (kind wholesale); a shop price is kind shop.",
};

const ASK = (g: MarketGroup, place: MarketPlace) => `Find this week's prices in ${WHERE[place]} for:
${MARKET_ITEMS.filter((x) => x.group === g)
  .map((x) => `- ${x.id}: ${x.en}${x.unit === "dozen" ? " (per dozen)" : " (per kg)"}`)
  .join("\n")}
${HINTS[g]}
Give a low and a high in rupees for each item you find, whether it is a shop or a wholesale price, the date it was published, and the page it came from. Prices from the last three weeks are fine. Open the pages to read the numbers. Never invent a number or a page; leave out an item you cannot find. Today is ${todayIST()}.`;

/** Look up this week's fish, chicken, mutton and egg rates on the web, place by place, and save what passes the ranges and has a page behind it. */
export async function checkMarketRates(u: User | null): Promise<{ ok: true; rates: MarketRates } | { ok: false; why: string }> {
  // vegetables come each day from their own page (veg-prices.ts); the search is for fish and meat
  const jobs = (["fish", "meat"] as MarketGroup[]).flatMap((g) => MARKET_PLACES.map((place) => ({ g, place })));
  const answers = await Promise.all(jobs.map((j) => searchTheWeb(ASK(j.g, j.place), Found, 6)));
  const was = await marketRates();
  // a fresh check starts from nothing for fish and meat: an old guess never lingers beside a new price
  const rows: MarketRates["rows"] = {};
  const kinds: NonNullable<MarketRates["kinds"]> = {};
  const seen: NonNullable<MarketRates["seen"]> = {};
  for (const id of MARKET_ITEMS.filter((x) => x.group === "veg").map((x) => x.id)) if (was?.rows[id]) rows[id] = was.rows[id];
  const sources: { title: string; url: string }[] = [];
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
  const rates: MarketRates = {
    checked_on: todayIST(),
    by: "ai",
    v: 2,
    rows,
    kinds,
    seen,
    sources: cleanSources(sources),
    note: notes.join(" ").slice(0, 900),
  };
  await setSetting(KEY, JSON.stringify(rates), u?.id ?? null);
  if (u) await logChange(u.id, "changed", "rates", null, "Checked the market rates");
  return { ok: true, rates };
}

/** Older than a week: check (at most every six hours). */
export async function ensureMarketFresh(): Promise<void> {
  const m = await marketRates();
  // the older way of keeping them (no shop or wholesale, no pages) is checked again at once
  await whenOld("market_tried_at", m?.v === 2 ? m.checked_on : null, 7, () => checkMarketRates(null));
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
