import "server-only";
import { z } from "zod";
import { db } from "./db";
import type { User } from "./auth";
import { logChange } from "./db";
import { FUELS, type FuelKey } from "@/lib/rates";
import { cleanNote, cleanSources, dueNow, searchTheWeb, todayIST } from "./web-check";
import { fuelSet, mergeFuel, officeFuel, type FoundFuel, type FuelSaved } from "./rates-merge";

export type { FuelSaved } from "./rates-merge";

/**
 * Rates for the Rates page. Money and metals come each day from a free,
 * open rates feed (mid-market, cached for six hours). Gold the way India
 * reads it is the world price times India's factor (import duty and the
 * market's premium), checked each month against Mumbai's published rate.
 * Fuel has no open feed that can be trusted (the oil companies' pages load
 * their prices with scripts or by SMS, and the free price sites disagree and
 * stamp today's date on old prices), so Claude (Anthropic's API, the key in
 * ANTHROPIC_API_KEY) searches the web: petrol and diesel for Ratnagiri and
 * Mumbai each morning (a short search), and all six prices with the gold
 * check on the 2nd of each month. The pages used are kept; the office can
 * correct any number, and its number stays until a check finds a newer one.
 */

const FEEDS = [
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/inr.json",
  "https://latest.currency-api.pages.dev/v1/currencies/inr.json",
];
const GRAMS_PER_OUNCE = 31.1034768;
/** India's import duty on gold and silver, used until the first monthly check sets the real factor */
const DEFAULT_FACTOR = 1.06;

export interface Market {
  /** the feed's date, YYYY-MM-DD */
  date: string;
  /** rupees for one unit of each currency, by its code */
  inr: Record<string, number>;
  /** gold, 24 carat, rupees per gram, the way India's market quotes it (before GST) */
  gold24: number | null;
  /** silver, rupees per kilo, the same way */
  silverKg: number | null;
  /** gold, 24 carat, in Dubai: dirhams per gram */
  dubaiGold24Aed: number | null;
  /** fine silver (999) in Dubai: dirhams per kilo, the world price with no import duty */
  dubaiSilverKgAed: number | null;
  factor: number;
  /** silver's own factor: its market premium differs from gold's */
  silverFactor: number;
}

async function setting(key: string): Promise<string | null> {
  const rows = await db()`SELECT value FROM erp_setting WHERE key = ${key}`;
  return (rows[0]?.value as string) ?? null;
}

async function setSetting(key: string, value: string, by: number | null) {
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${key}, ${value}, now(), ${by})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
}

/** Dubai's 24 carat rate against the world price: set each month, about 1 (no import duty in the UAE). */
export async function dubaiFactor(): Promise<number> {
  const f = Number(await setting("rates_dubai_gold_factor"));
  return f >= 0.97 && f <= 1.1 ? f : 1.01;
}

export async function goldFactor(): Promise<number> {
  const f = Number(await setting("rates_gold_factor"));
  return f >= 1 && f <= 1.25 ? f : DEFAULT_FACTOR;
}

/** Silver's factor, set each month from IBJA's silver rate; gold's until the first check sets it. */
export async function silverFactor(): Promise<number> {
  const f = Number(await setting("rates_silver_factor"));
  return f >= 1 && f <= 1.3 ? f : goldFactor();
}

/** World prices in rupees: one feed, the other if it is down. Null when neither answers. */
async function worldPrices(): Promise<{ date: string; perInr: Record<string, number> } | null> {
  for (const url of FEEDS) {
    try {
      const res = await fetch(url, { next: { revalidate: 6 * 3600 }, signal: AbortSignal.timeout(8000) });
      if (!res.ok) continue;
      const j = (await res.json()) as { date?: string; inr?: Record<string, number> };
      if (j.inr && j.date) return { date: j.date, perInr: j.inr };
    } catch {
      // try the next feed
    }
  }
  return null;
}

/** Today's money and metal rates. Never throws: null when the feed cannot be reached. */
export async function market(): Promise<Market | null> {
  const [w, factor, silver, dubai] = await Promise.all([
    worldPrices(),
    goldFactor().catch(() => DEFAULT_FACTOR),
    silverFactor().catch(() => null),
    dubaiFactor().catch(() => 1.01),
  ]);
  if (!w) return null;
  const inr: Record<string, number> = {};
  for (const [code, perInr] of Object.entries(w.perInr)) if (perInr > 0) inr[code.toUpperCase()] = 1 / perInr;
  const goldOunce = inr.XAU ?? null;
  const silverOunce = inr.XAG ?? null;
  return {
    date: w.date,
    inr,
    gold24: goldOunce ? (goldOunce / GRAMS_PER_OUNCE) * factor : null,
    silverKg: silverOunce ? (silverOunce / GRAMS_PER_OUNCE) * 1000 * (silver ?? factor) : null,
    dubaiGold24Aed: goldOunce && inr.AED ? (goldOunce / GRAMS_PER_OUNCE / inr.AED) * dubai : null,
    dubaiSilverKgAed: silverOunce && inr.AED ? ((silverOunce / GRAMS_PER_OUNCE) * 1000 / inr.AED) * dubai : null,
    factor,
    silverFactor: silver ?? factor,
  };
}

export async function fuelPrices(): Promise<FuelSaved | null> {
  try {
    const raw = await setting("rates_fuel");
    return raw ? (JSON.parse(raw) as FuelSaved) : null;
  } catch {
    return null;
  }
}

const IST = 330 * 60000;
/** The last 6 am in India (ms): petrol and diesel prices change then, each day. */
export function last6amIST(now = Date.now()): number {
  const d = new Date(now + IST);
  const six = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 6) - IST;
  return six > now ? six - 86400000 : six;
}

/** The day of the last full check; before `monthly_on`, the last check's. */
const monthlyOn = (f: FuelSaved | null) => f?.monthly_on ?? f?.checked_on;

/**
 * All six prices missing or more than a month old: the full check. Otherwise
 * petrol and diesel not checked since this morning's 6 am change: the daily
 * check. Each at most every six hours, so a failed or missed check mends
 * itself the next time someone opens the Rates page (or the morning job
 * runs), but never floods. Never throws.
 */
export async function ensureRatesFresh(): Promise<void> {
  try {
    const fuel = await fuelPrices();
    const monthly = monthlyOn(fuel);
    // also once when Mumbai's prices are not there yet (they came later than Ratnagiri's)
    if (!fuel || !fuel.mumbai || !monthly || Date.parse(`${monthly}T00:00:00Z`) < Date.now() - 32 * 86400000) {
      if (await dueNow("rates_tried_at", null, 0)) await checkRatesWithAI(null);
      return;
    }
    if ((fuel.daily_at ?? 0) < last6amIST() && (await dueNow("fuel_daily_tried_at", null, 0))) await checkFuelDaily(null);
  } catch {
    // the next visit tries again after six hours
  }
}

/** "2026-12-14" → the price for our side is dated: kept as `as_of` when older than the check, for the pages that read it */
const asOf = (set: FuelSaved["set"], today: string) => {
  const on = set?.here?.petrol?.on;
  return on && on < today ? on : undefined;
};

/** Ratnagiri when the checks' prices hold our side; the office's place while its prices are there. */
const placeOf = (set: FuelSaved["set"], was: FuelSaved | null) => (FUELS.some((f) => set?.here?.[f.key]?.by === "office") ? (was?.place ?? "Ratnagiri") : "Ratnagiri");

/** New pages first, no page twice, a few. */
const joinSources = (fresh: { title: string; url: string }[], old: { title: string; url: string }[] = []) =>
  cleanSources([...fresh, ...old].filter((s, i, all) => all.findIndex((x) => x.url === s.url) === i)).slice(0, 6);

/* ------------------------------------------------------------ the daily check */

const Daily = z.object({
  ratnagiri: z
    .object({
      petrol: z.number().nullable().describe("normal petrol, rupees per litre"),
      diesel: z.number().nullable().describe("diesel, rupees per litre"),
      date: z.string().describe("the date these prices are for, as the page gives it for the price itself, YYYY-MM-DD"),
    })
    .describe("Ratnagiri city only; null for a price not found"),
  mumbai: z
    .object({
      petrol: z.number().nullable(),
      diesel: z.number().nullable(),
      date: z.string().describe("the date these prices are for, YYYY-MM-DD"),
    })
    .describe("Mumbai only; null for a price not found"),
  note: z.string().describe("one short sentence for the office: how fresh the prices are, and any pages that disagree"),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe("the pages the numbers came from"),
});

const DAILY_ASK = () => `Find today's retail prices of normal petrol and diesel, in rupees per litre, in Ratnagiri (Ratnagiri district, Maharashtra) and in Mumbai. Today is ${todayIST()}; fuel prices in India change at 6 am.
Prefer the oil companies' own pages (Indian Oil, HPCL, BPCL); otherwise a well-known Indian price page or news site. Many price pages print today's date at the top whatever the price's age: give the date the page gives for the price itself, and say in the note when pages disagree.
Never use Mumbai's price for Ratnagiri or Ratnagiri's for Mumbai; use null for a price you could not find. Never guess. One search for each city is usually enough.`;

/**
 * Each morning: petrol and diesel in Ratnagiri and Mumbai, with a short,
 * low-effort search (at most four searches and two page reads), so a daily
 * check stays cheap. CNG, gas cylinders and gold keep the monthly check.
 */
export async function checkFuelDaily(u: User | null): Promise<{ ok: true; fuel: FuelSaved; taken: number } | { ok: false; why: string }> {
  const r = await searchTheWeb(DAILY_ASK(), Daily, 4, { fetches: 2, effort: "low" });
  if (!r.ok) return r;
  const f = r.found;
  const today = todayIST();
  const found: FoundFuel[] = [
    { side: "here", key: "petrol", price: f.ratnagiri.petrol, on: f.ratnagiri.date },
    { side: "here", key: "diesel", price: f.ratnagiri.diesel, on: f.ratnagiri.date },
    { side: "mumbai", key: "petrol", price: f.mumbai.petrol, on: f.mumbai.date },
    { side: "mumbai", key: "diesel", price: f.mumbai.diesel, on: f.mumbai.date },
  ];
  // read what is saved only now: an office save during the search is kept
  const was = await fuelPrices();
  const { prices, mumbai, set, taken, valid } = mergeFuel(was, found, today);
  // nothing usable: the morning's check is tried again after six hours
  if (!valid) return { ok: false, why: "No petrol or diesel price was found this time." };
  const fuel: FuelSaved = {
    ...(was ?? { place: "Ratnagiri", sources: [] }),
    prices,
    ...(Object.keys(mumbai).length ? { mumbai } : {}),
    set,
    place: placeOf(set, was),
    checked_on: today,
    as_of: asOf(set, today),
    by: "ai",
    daily_at: Date.now(),
    monthly_on: monthlyOn(was),
    sources: joinSources(f.sources.filter((s) => /^https?:\/\//.test(s.url)), was?.sources),
    daily_note: cleanNote(f.note, 400),
  };
  await setSetting("rates_fuel", JSON.stringify(fuel), u?.id ?? null);
  if (u) await logChange(u.id, "changed", "rates", null, `Checked petrol and diesel (${today})`);
  return { ok: true, fuel, taken };
}

/* ------------------------------------------------------------ the monthly check */

const PRICES = {
  petrol: z.number().nullable().describe("normal petrol, rupees per litre"),
  power_petrol: z.number().nullable().describe("premium petrol (XP95, Power, Speed), rupees per litre"),
  diesel: z.number().nullable().describe("diesel, rupees per litre"),
  cng: z.number().nullable().describe("CNG, rupees per kg"),
  lpg_domestic: z.number().nullable().describe("domestic LPG cylinder, 14.2 kg, non-subsidised, rupees"),
  lpg_commercial: z.number().nullable().describe("commercial LPG cylinder, 19 kg, rupees"),
};
const DATES = z
  .object({
    petrol: z.string().nullable(),
    power_petrol: z.string().nullable(),
    diesel: z.string().nullable(),
    cng: z.string().nullable(),
    lpg_domestic: z.string().nullable(),
    lpg_commercial: z.string().nullable(),
  })
  .describe("the date each price is for, as its page gives it for the price itself, YYYY-MM-DD; null when not found");

const Found = z.object({
  ratnagiri: z.object(PRICES).describe("Ratnagiri city only; null for any not found. Never another city's price"),
  ratnagiri_dates: DATES,
  mumbai: z.object(PRICES).describe("the same six prices in Mumbai, in the same units; null for any not found"),
  mumbai_dates: DATES,
  gold_24k_10g_mumbai: z.number().nullable().describe("IBJA's latest 999 (24 carat) gold rate, rupees per 10 grams, before GST; if IBJA cannot be reached, a major Indian source's Mumbai 24 carat rate"),
  silver_999_kg: z.number().nullable().describe("IBJA's latest 999 silver rate, rupees per kilo, before GST; null if IBJA cannot be reached"),
  dubai_24k_gram_aed: z.number().nullable().describe("today's 24 carat gold rate in Dubai, dirhams (AED) per gram (Dubai Gold and Jewellery Group, or a major UAE source)"),
  note: z.string().describe("one or two short sentences for the office: how old the prices are, and any sources that disagree"),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe("the pages the numbers came from"),
});

const ASK = () => `Find today's retail fuel prices for Ratnagiri, Maharashtra, India, and for Mumbai. Today is ${todayIST()}.
- Petrol (normal), premium petrol (XP95, Power or Speed) and diesel, in rupees per litre.
- CNG in rupees per kg.
- The domestic LPG cylinder (14.2 kg, non-subsidised) and the commercial LPG cylinder (19 kg), in rupees.
Give Ratnagiri's in "ratnagiri" and Mumbai's in "mumbai"; never use one city's price for the other, use null instead. For each price, give the date its page gives for the price itself (many pages print today's date at the top whatever the price's age).
Also find IBJA's latest 999 (24 carat) gold rate in rupees per 10 grams, before GST: fetch https://ibjarates.com/ and read the 999 gold rate. Only if IBJA cannot be reached, use a major Indian source's Mumbai 24 carat rate before GST and say which in the note.
From the same IBJA page, also read the 999 silver rate in rupees per kilo, before GST. Use null if IBJA cannot be reached; never another source's silver.
Also find today's 24 carat gold rate in Dubai, in dirhams (AED) per gram (Dubai Gold and Jewellery Group, or a major UAE source).
Prefer the oil companies' own pages (Indian Oil, HPCL, BPCL) and IBJA; otherwise well-known Indian news or price sites. Use the newest prices you find.
Give each as a plain rupee number. Use null for anything you could not find. Never guess. Put anything the office should know in "note". List the pages you used.`;

/**
 * Once a month (the 2nd, after gas prices change on the 1st): all six fuel
 * prices for Ratnagiri and Mumbai, and Mumbai's gold rate. Saves what passes
 * the sanity ranges (an office price stays unless the check's is for a later
 * day), keeps the sources, and sets the gold factor. Returns what was saved,
 * or the reason it could not.
 */
export async function checkRatesWithAI(u: User | null): Promise<{ ok: true; fuel: FuelSaved; factor: number | null } | { ok: false; why: string }> {
  const r = await searchTheWeb(ASK(), Found, 10);
  if (!r.ok) return r;
  const f = r.found;
  const today = todayIST();
  const found: FoundFuel[] = FUELS.flatMap(({ key }) => [
    { side: "here" as const, key, price: f.ratnagiri[key], on: f.ratnagiri_dates?.[key] },
    { side: "mumbai" as const, key, price: f.mumbai[key], on: f.mumbai_dates?.[key] },
  ]);
  const was = await fuelPrices();
  const { prices, mumbai, set, taken, valid } = mergeFuel(was, found, today);
  if (!valid || !Object.keys(prices).length) return { ok: false, why: "No fuel price was found." };
  const fuel: FuelSaved = {
    ...(was ?? { place: "Ratnagiri", sources: [] }),
    prices,
    ...(Object.keys(mumbai).length ? { mumbai } : {}),
    set,
    place: placeOf(set, was),
    checked_on: today,
    as_of: asOf(set, today),
    by: "ai",
    // petrol and diesel came with it: no daily check needed today
    daily_at: Date.now(),
    monthly_on: today,
    sources: joinSources(f.sources.filter((s) => /^https?:\/\//.test(s.url))),
    note: cleanNote(f.note, 600),
    daily_note: undefined,
  };
  await setSetting("rates_fuel", JSON.stringify(fuel), u?.id ?? null);

  // gold: Mumbai's rate against the world price today gives India's factor for the month
  let factor: number | null = null;
  const w = await worldPrices();
  const ounce = w?.perInr.xau ? 1 / w.perInr.xau : null;
  if (f.gold_24k_10g_mumbai && ounce) {
    const ratio = f.gold_24k_10g_mumbai / ((ounce / GRAMS_PER_OUNCE) * 10);
    if (ratio >= 1 && ratio <= 1.25) {
      factor = Math.round(ratio * 10000) / 10000;
      await setSetting("rates_gold_factor", String(factor), u?.id ?? null);
    }
  }
  // silver: IBJA's rate against the world price today gives silver's own factor
  const silverOunce = w?.perInr.xag ? 1 / w.perInr.xag : null;
  if (f.silver_999_kg && silverOunce) {
    const ratio = f.silver_999_kg / ((silverOunce / GRAMS_PER_OUNCE) * 1000);
    if (ratio >= 1 && ratio <= 1.3) await setSetting("rates_silver_factor", String(Math.round(ratio * 10000) / 10000), u?.id ?? null);
  }
  // Dubai: its rate against the world price in dirhams
  const aed = w?.perInr.aed ? 1 / w.perInr.aed : null;
  if (f.dubai_24k_gram_aed && ounce && aed) {
    const ratio = f.dubai_24k_gram_aed / (ounce / GRAMS_PER_OUNCE / aed);
    if (ratio >= 0.97 && ratio <= 1.1) await setSetting("rates_dubai_gold_factor", String(Math.round(ratio * 10000) / 10000), u?.id ?? null);
  }
  if (u) await logChange(u.id, "changed", "rates", null, `Checked fuel prices (${fuel.place}, ${fuel.checked_on}; ${taken} taken)`);
  return { ok: true, fuel, factor };
}

/**
 * The office types or corrects our side's prices. A changed price is the
 * office's and stays until a check finds one for a later day; Mumbai's stay
 * as the checks found them; the checks' own dates carry on.
 */
export async function saveFuelByOffice(u: User, typed: Partial<Record<FuelKey, number>>, place: string): Promise<void> {
  const was = await fuelPrices();
  const today = todayIST();
  const { prices, set } = officeFuel(was, typed, today);
  const fuel: FuelSaved = {
    prices,
    ...(was?.mumbai ? { mumbai: was.mumbai } : {}),
    set,
    place,
    checked_on: today,
    as_of: asOf(set, today),
    by: "office",
    sources: was?.sources ?? [],
    note: was?.note,
    daily_note: was?.daily_note,
    daily_at: was?.daily_at,
    monthly_on: monthlyOn(was),
  };
  await setSetting("rates_fuel", JSON.stringify(fuel), u.id);
  await logChange(u.id, "changed", "rates", null, `Typed in fuel prices for ${place}`);
}

/** Who set a fuel price and when, for the office page. */
export { fuelSet };
