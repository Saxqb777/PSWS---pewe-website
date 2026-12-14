import "server-only";
import { z } from "zod";
import type { User } from "./auth";
import { logChange } from "./db";
import { cleanNote, cleanSources, dueNow, searchTheWeb, setSetting, setting, todayIST } from "./web-check";
import { applyOffice, mergeMarket, type FoundPrice } from "./rates-merge";
import { MARKET_ITEMS, cleanBand, type Band, type CheckPlace, type MarketId, type MarketPlace, type MarketRates } from "@/lib/market";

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
        kind: z.enum(["shop", "wholesale"]).describe("shop: what a family pays at the market, a shop or an online shop; wholesale: APMC, mandi, NECC, farm or trade rate"),
        seen_on: z.string().describe("the date the price was published, YYYY-MM-DD"),
        source_url: z.string().describe("the full https:// address of the page the number came from"),
      }),
    )
    .describe("one entry per item found; leave out items with no price found"),
  note: z.string().describe("one short sentence for the office on how fresh the prices are"),
});

/**
 * The checks. Fish and meat each week (their date is `checked_on`); the other
 * groceries each week (`grocery_on`); Mumbai's cooking oil every three days
 * (`oil_on`), as shop prices change more often than a week and it is a short,
 * cheap search. Vegetables come each day from their own page (veg-prices.ts).
 */
export type MarketPart = "fish" | "meat" | "grocery" | "oil";
export const MARKET_PARTS: MarketPart[] = ["fish", "meat", "grocery", "oil"];
const EVERY_DAYS: Record<MarketPart, number> = { fish: 7, meat: 7, grocery: 7, oil: 3 };

/** One search: one place, a short list, so every item gets its turn and none runs out of searches. */
interface Job {
  part: MarketPart;
  place: MarketPlace;
  only: MarketId[];
  searches: number;
}

const FISH = MARKET_ITEMS.filter((x) => x.group === "fish").map((x) => x.id);
const OILS: MarketId[] = ["groundnut_oil", "sunflower_oil", "soybean_oil", "mustard_oil", "coconut_oil"];
const GROCERY_A: MarketId[] = ["milk", "tea", "coconut", "sugar", "jaggery"];
const GROCERY_B: MarketId[] = ["rice_kolam", "rice_basmati", "atta", "toor_dal", "chana_dal", "moong_dal", "besan", "poha"];

const JOBS: Record<MarketPart, Job[]> = {
  fish: [
    { part: "fish", place: "konkan", only: FISH, searches: 6 },
    { part: "fish", place: "mumbai", only: FISH, searches: 6 },
  ],
  meat: [
    // the Guhagar side is rarely on the web: the office types it each week, and this fills a gap
    { part: "meat", place: "konkan", only: ["chicken", "chicken_boneless", "broiler", "mutton", "eggs"], searches: 5 },
    // Mumbai in three short lists, so cleaned chicken and mutton each get searches of their own
    { part: "meat", place: "mumbai", only: ["chicken", "chicken_boneless"], searches: 5 },
    { part: "meat", place: "mumbai", only: ["mutton"], searches: 4 },
    { part: "meat", place: "mumbai", only: ["eggs", "broiler"], searches: 4 },
  ],
  grocery: [
    { part: "grocery", place: "konkan", only: GROCERY_A, searches: 5 },
    { part: "grocery", place: "konkan", only: GROCERY_B, searches: 6 },
    // our side's oil once a week; Mumbai's has its own check every three days
    { part: "grocery", place: "konkan", only: OILS, searches: 5 },
    { part: "grocery", place: "mumbai", only: GROCERY_A, searches: 5 },
    { part: "grocery", place: "mumbai", only: GROCERY_B, searches: 6 },
  ],
  oil: [
    { part: "oil", place: "mumbai", only: ["groundnut_oil", "sunflower_oil", "soybean_oil"], searches: 5 },
    { part: "oil", place: "mumbai", only: ["mustard_oil", "coconut_oil"], searches: 4 },
  ],
};

const WHERE: Record<MarketPlace, string> = {
  konkan: "Ratnagiri, Chiplun or Guhagar in Ratnagiri district, Maharashtra (Mirkarwada fish market, Ratnagiri and Chiplun bazaars, local news reports, Ratnagiri APMC)",
  mumbai: "Mumbai (Crawford Market, Sassoon Dock, Dadar, Vashi APMC, Mumbai news reports of retail rates, and online shops that deliver in Mumbai)",
};

/** What to look for, item by item: the shop, the pack and the unit. Internal: never shown to visitors. */
const ITEM_HINT: Partial<Record<MarketId, string>> = {
  chicken:
    "Cleaned (dressed) chicken, with or without skin, at a meat shop or an online meat shop that delivers in the city (Licious, FreshToHome, BigBasket, Swiggy Instamart, Zepto), or a news report of the city's chicken rate. 'Curry cut' counts. A 500 g pack's price times 2 is the price per kg. Not the live bird's rate.",
  chicken_boneless: "Boneless chicken (breast or thigh) at a meat shop or an online meat shop that delivers in the city. A 500 g pack's price times 2, a 450 g pack's divided by 0.45.",
  broiler: "The live broiler bird's rate per kg, from a daily broiler or poultry rate page or the trade: this is a farm or wholesale rate (kind wholesale).",
  mutton:
    "Mutton: goat meat, curry cut with bone, at a meat shop or an online meat shop that delivers in the city (Licious, FreshToHome, BigBasket), or a news report of the city's mutton rate per kg (Mumbai's papers report it when it changes). A 500 g pack's price times 2.",
  eggs: "White hen's eggs for 12. A shop or online pack is kind shop: a tray of 30 divided by 30 times 12, a pack of 6 times 2. The NECC rate is wholesale and is quoted for 100 eggs: divide by 100 and multiply by 12.",
  groundnut_oil: "Groundnut (peanut) oil, a common brand such as Fortune or Dhara.",
  sunflower_oil: "Refined sunflower oil, a common brand such as Fortune Sunlite, Gemini or Freedom.",
  soybean_oil: "Refined soybean oil, a common brand such as Fortune or Nutrela.",
  mustard_oil: "Mustard oil (kachi ghani), a common brand such as Fortune, Engine or Dhara.",
  coconut_oil: "Pure coconut oil, a common brand such as Parachute, KLF Coconad or KPL Shudhi.",
};

const GROUP_HINT: Partial<Record<string, string>> = {
  fish: "Recent fish prices per kg. Prefer prices a family pays (retail). A dock or auction rate is wholesale: say so in kind.",
  grocery: "Shop prices a family pays, for a common brand's pack: milk per litre (packet milk such as Gokul or Amul), coconut per piece, everything else per kg.",
};

/** For groceries and oil, where a shop price can be read. */
const SHOP_WHERE: Record<MarketPlace, string> = {
  mumbai:
    "Online grocery shops that deliver in Mumbai (JioMart, BigBasket, Blinkit, Zepto, Swiggy Instamart, Amazon Fresh) show the price of each pack; brands such as Aashirvaad atta, Tata or Madhur sugar, Tata or Brooke Bond tea. News reports of Mumbai's retail prices are good too.",
  konkan:
    "Shop prices in Ratnagiri, Chiplun or Guhagar: local news on grocery, oil and milk prices, Ratnagiri APMC, or online shops that deliver to Ratnagiri (JioMart, BigBasket). Never use Mumbai's or another city's price for this side.",
};

const OIL_RULE =
  "Cooking oil is the shop's selling price today for a common brand's pack, per litre: a 1 litre pouch or bottle as it is, a 5 litre can divided by 5, a 15 litre tin divided by 15; oil sold by weight (a 910 g or 870 g pouch) counts as 1 litre. Give the cheapest and the dearest common brand as low and high. Only shop prices: never a trade or wholesale site (Hyperpure, Udaan, IndiaMART, APMC), and never a price for 15 kg or a bulk tin without dividing it.";

const UNIT: Record<string, string> = { kg: "per kg", dozen: "per dozen (12)", litre: "per litre", piece: "per piece" };

function ask(j: Job): string {
  const items = j.only.map((id) => MARKET_ITEMS.find((x) => x.id === id)!).filter(Boolean);
  const group = items[0]?.group;
  const oil = items.some((x) => OILS.includes(x.id));
  return `Find this week's prices in ${WHERE[j.place]} for:
${items.map((x) => `- ${x.id}: ${x.en} (${UNIT[x.unit]}).${ITEM_HINT[x.id] ? ` ${ITEM_HINT[x.id]}` : ""}`).join("\n")}
${GROUP_HINT[group] ?? ""}${group === "grocery" ? ` ${SHOP_WHERE[j.place]}` : ""}${oil ? ` ${OIL_RULE}` : ""}
Search for each item on its own first, then search again for any not found yet. Give a low and a high in rupees for each item you find (the same number twice when there is one price), whether it is a shop or a wholesale price, the date it was published, and the page it came from. Prices from the last three weeks are fine. Open a page when a search result does not show the number. Never invent a number or a page; leave out an item you cannot find. Today is ${todayIST()}.`;
}

/**
 * Look up some parts of the market rates on the web (each part's lists for
 * each place, all at once), and save what passes the ranges and has a page
 * behind it. Only what was looked up can change (lib/erp/rates-merge.ts): a
 * price the office typed stays unless the web's is newer, and a price not
 * found again stays for three weeks from when it was published.
 */
export async function checkMarketRates(u: User | null, parts: MarketPart[] = MARKET_PARTS): Promise<{ ok: true; rates: MarketRates } | { ok: false; why: string }> {
  const jobs = parts.flatMap((p) => JOBS[p]);
  const answers = await Promise.all(jobs.map((j) => searchTheWeb(ask(j), Found, j.searches)));
  const today = todayIST();
  const looked: [MarketId, MarketPlace][] = [];
  const found: FoundPrice[] = [];
  const sources: { title: string; url: string }[] = [];
  const notes: string[] = [];
  answers.forEach((a, i) => {
    // a search that failed changes nothing it was looking for
    if (!a.ok) return;
    const j = jobs[i];
    for (const id of j.only) looked.push([id, j.place]);
    if (a.found.note) notes.push(a.found.note);
    for (const got of a.found.items) {
      const item = MARKET_ITEMS.find((x) => x.id === got.id && (j.only as string[]).includes(x.id));
      if (!item || !/^https:\/\/\S+$/.test(got.source_url)) continue;
      // cooking oil is shown as a shop price: a trade rate is not kept
      if (OILS.includes(item.id) && got.kind === "wholesale") continue;
      const band = cleanBand(got.low, got.high, item.range);
      if (!band) continue;
      found.push({ id: item.id, place: j.place, band, kind: got.kind, on: got.seen_on });
      try {
        sources.push({ title: new URL(got.source_url).hostname.replace(/^www\./, ""), url: got.source_url });
      } catch {
        // a page address that does not read is left out of the list
      }
    }
  });
  if (!found.length) return { ok: false, why: "No market rate was found this time." };
  // read what is saved only now: an office save or another check during the searches is kept
  const was = await marketRates();
  const merged = mergeMarket(was, looked, found, today);
  const done = (p: MarketPart) => parts.includes(p) && answers.some((a, i) => a.ok && jobs[i].part === p);
  const rates: MarketRates = {
    checked_on: done("fish") || done("meat") || !was?.checked_on ? today : was.checked_on,
    grocery_on: done("grocery") ? today : was?.grocery_on,
    oil_on: done("oil") ? today : was?.oil_on,
    by: "ai",
    v: 3,
    ...merged,
    sources: cleanSources([...sources, ...(was?.sources ?? [])].filter((s, i, all) => all.findIndex((x) => x.url === s.url) === i)),
    note: cleanNote(notes.join(" ") || was?.note || ""),
  };
  await setSetting(KEY, JSON.stringify(rates), u?.id ?? null);
  if (u) await logChange(u.id, "changed", "rates", null, "Checked the market rates");
  return { ok: true, rates };
}

/**
 * The parts that are due (fish and meat a week old, groceries a week old,
 * Mumbai's oil three days old), each at most every six hours, checked
 * together in one run so they never write over each other. Never throws.
 */
export async function ensureMarketFresh(): Promise<void> {
  try {
    const m = await marketRates();
    // rates saved before `who` (v3) get their fish and meat checked again at once, for Mumbai's chicken and mutton
    const fresh = (m?.v ?? 0) >= 3;
    const due: MarketPart[] = [];
    if (await dueNow("market_tried_at", fresh ? m?.checked_on : null, EVERY_DAYS.meat)) due.push("fish", "meat");
    if (await dueNow("grocery_tried_at", m?.grocery_on ?? null, EVERY_DAYS.grocery)) due.push("grocery");
    if (await dueNow("oil_tried_at", m?.oil_on ?? null, EVERY_DAYS.oil)) due.push("oil");
    if (due.length) await checkMarketRates(null, due);
  } catch {
    // the next visit tries again after six hours
  }
}

/**
 * The office types or corrects some rates; the rest stay as they were. A box
 * left as it was keeps who set it; with `confirm` (the weekly meat form) each
 * price typed is dated the day it was asked, even when it did not change.
 */
export async function saveMarketByOffice(
  u: User,
  rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band | null>>>>,
  { on = todayIST(), at = "guhagar", confirm = false }: { on?: string; at?: CheckPlace; confirm?: boolean } = {},
): Promise<number> {
  const was = await marketRates();
  const { parts, changed } = applyOffice(was, rows, { on, at: { konkan: at, mumbai: "mumbai" }, confirm });
  if (!changed) return 0;
  const rates: MarketRates = {
    ...(was ?? { sources: [] }),
    checked_on: was?.checked_on ?? todayIST(),
    by: "office",
    v: 3,
    ...parts,
    sources: was?.sources ?? [],
    note: was?.note,
  };
  await setSetting(KEY, JSON.stringify(rates), u.id);
  await logChange(u.id, "changed", "rates", null, confirm ? `Typed this week's meat prices (${at}, ${on})` : "Corrected the market rates");
  return changed;
}
