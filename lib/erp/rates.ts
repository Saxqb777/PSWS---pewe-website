import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { db } from "./db";
import type { User } from "./auth";
import { logChange } from "./db";
import { FUELS, FUEL_RANGE, type FuelKey, type FuelPrices } from "@/lib/rates";

/**
 * Rates for the Rates page. Money and metals come each day from a free,
 * open rates feed (mid-market, cached for six hours). Gold the way India
 * reads it is the world price times India's factor (import duty and the
 * market's premium), checked each month against Mumbai's published rate.
 * Fuel has no open feed: once a month Claude (Anthropic's API, the key in
 * ANTHROPIC_API_KEY) searches the web for Ratnagiri's prices and keeps the
 * pages it used; the office can correct any number.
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
  const [w, factor, dubai] = await Promise.all([worldPrices(), goldFactor().catch(() => DEFAULT_FACTOR), dubaiFactor().catch(() => 1.01)]);
  if (!w) return null;
  const inr: Record<string, number> = {};
  for (const [code, perInr] of Object.entries(w.perInr)) if (perInr > 0) inr[code.toUpperCase()] = 1 / perInr;
  const goldOunce = inr.XAU ?? null;
  const silverOunce = inr.XAG ?? null;
  return {
    date: w.date,
    inr,
    gold24: goldOunce ? (goldOunce / GRAMS_PER_OUNCE) * factor : null,
    silverKg: silverOunce ? (silverOunce / GRAMS_PER_OUNCE) * 1000 * factor : null,
    dubaiGold24Aed: goldOunce && inr.AED ? (goldOunce / GRAMS_PER_OUNCE / inr.AED) * dubai : null,
    dubaiSilverKgAed: silverOunce && inr.AED ? ((silverOunce / GRAMS_PER_OUNCE) * 1000 / inr.AED) * dubai : null,
    factor,
  };
}

export async function fuelPrices(): Promise<FuelPrices | null> {
  try {
    const raw = await setting("rates_fuel");
    return raw ? (JSON.parse(raw) as FuelPrices) : null;
  } catch {
    return null;
  }
}

/**
 * Fuel prices missing, or more than a month old: check now, at most once
 * every six hours, so a failed or missed check mends itself the next time
 * someone opens the Rates page (or the morning job runs). Never throws.
 */
export async function ensureRatesFresh(): Promise<void> {
  try {
    const fuel = await fuelPrices();
    // also once when Mumbai's prices are not there yet (they came later than Ratnagiri's)
    const old = !fuel || !fuel.mumbai || Date.parse(`${fuel.checked_on}T00:00:00Z`) < Date.now() - 32 * 86400000;
    if (!old) return;
    const tried = Number((await setting("rates_tried_at")) ?? 0);
    if (Date.now() - tried < 6 * 3600 * 1000) return;
    await setSetting("rates_tried_at", String(Date.now()), null);
    await checkRatesWithAI(null);
  } catch {
    // the next visit tries again after six hours
  }
}

/* ------------------------------------------------------------ the monthly check */

const Found = z.object({
  place: z.string().describe("only the city's name: Ratnagiri, or Mumbai if Ratnagiri's prices were not found. No notes here"),
  as_of: z.string().describe("the date of the newest fuel price found, YYYY-MM-DD"),
  petrol: z.number().nullable().describe("normal petrol, rupees per litre"),
  power_petrol: z.number().nullable().describe("premium petrol (XP95, Power, Speed), rupees per litre"),
  diesel: z.number().nullable().describe("diesel, rupees per litre"),
  cng: z.number().nullable().describe("CNG, rupees per kg"),
  lpg_domestic: z.number().nullable().describe("domestic LPG cylinder, 14.2 kg, non-subsidised, rupees"),
  lpg_commercial: z.number().nullable().describe("commercial LPG cylinder, 19 kg, rupees"),
  mumbai: z
    .object({
      petrol: z.number().nullable(),
      power_petrol: z.number().nullable(),
      diesel: z.number().nullable(),
      cng: z.number().nullable(),
      lpg_domestic: z.number().nullable(),
      lpg_commercial: z.number().nullable(),
    })
    .describe("the same six prices in Mumbai, in the same units; null for any not found"),
  gold_24k_10g_mumbai: z.number().nullable().describe("IBJA's latest 999 (24 carat) gold rate, rupees per 10 grams, before GST; if IBJA cannot be reached, a major Indian source's Mumbai 24 carat rate"),
  dubai_24k_gram_aed: z.number().nullable().describe("today's 24 carat gold rate in Dubai, dirhams (AED) per gram (Dubai Gold and Jewellery Group, or a major UAE source)"),
  note: z.string().describe("one or two short sentences for the office: how old the prices are, and any sources that disagree"),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe("the pages the numbers came from"),
});

const ASK = `Find today's retail fuel prices for Ratnagiri, Maharashtra, India. If a price for Ratnagiri cannot be found, use Mumbai and say so in "place".
- Petrol (normal), premium petrol (XP95, Power or Speed) and diesel, in rupees per litre.
- CNG in rupees per kg.
- The domestic LPG cylinder (14.2 kg, non-subsidised) and the commercial LPG cylinder (19 kg), in rupees.
Also find the same six prices for Mumbai and give them in "mumbai".
Also find IBJA's latest 999 (24 carat) gold rate in rupees per 10 grams, before GST: fetch https://ibjarates.com/ and read the 999 gold rate. Only if IBJA cannot be reached, use a major Indian source's Mumbai 24 carat rate before GST and say which in the note.
Also find today's 24 carat gold rate in Dubai, in dirhams (AED) per gram (Dubai Gold and Jewellery Group, or a major UAE source).
Prefer the oil companies' own pages (Indian Oil, HPCL, BPCL) and IBJA; otherwise well-known Indian news or price sites. Use the newest prices you find.
Give each as a plain rupee number. Use null for anything you could not find. Never guess. Put only the city in "place", and anything the office should know in "note". List the pages you used.`;

const clean = (n: number | null, [lo, hi]: [number, number]) => (n != null && n >= lo && n <= hi ? Math.round(n * 100) / 100 : null);

/**
 * Ask Claude, with web search, for this month's fuel prices and Mumbai's gold rate.
 * Saves what passes the sanity ranges, keeps the sources, and sets the gold factor.
 * Returns what was saved, or the reason it could not.
 */
export async function checkRatesWithAI(u: User | null): Promise<{ ok: true; fuel: FuelPrices; factor: number | null } | { ok: false; why: string }> {
  if (!process.env.ANTHROPIC_API_KEY) return { ok: false, why: "The price check is not set up yet." };
  const client = new Anthropic({ timeout: 240_000, maxRetries: 1 });
  try {
    const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: ASK }];
    let res = null;
    for (let i = 0; i < 4; i++) {
      res = await client.beta.messages.parse({
        model: "claude-opus-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        tools: [
          { type: "web_search_20260318", name: "web_search", max_uses: 10 },
          { type: "web_fetch_20260318", name: "web_fetch", max_uses: 4 },
        ],
        output_config: { effort: "medium", format: zodOutputFormat(Found) },
        messages,
      });
      // a long search can pause; send it back so it carries on
      if (res.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: res.content });
    }
    if (!res || res.stop_reason === "refusal") return { ok: false, why: "The check found no answer this time. Try again later." };
    const f = res.parsed_output;
    if (!f) return { ok: false, why: "The check could not be read. Try again later." };

    const prices: Partial<Record<FuelKey, number>> = {};
    for (const { key } of FUELS) {
      const v = clean(f[key], FUEL_RANGE[key]);
      if (v != null) prices[key] = v;
    }
    if (!Object.keys(prices).length) return { ok: false, why: "No fuel price was found." };
    const mumbai: Partial<Record<FuelKey, number>> = {};
    for (const { key } of FUELS) {
      const v = clean(f.mumbai?.[key] ?? null, FUEL_RANGE[key]);
      if (v != null) mumbai[key] = v;
    }
    const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    // the city alone, however the answer was worded
    const place = (f.place || "").split(/[.,(;:]/)[0].trim().slice(0, 40) || "Ratnagiri";
    const fuel: FuelPrices = {
      prices,
      ...(Object.keys(mumbai).length ? { mumbai } : {}),
      place,
      checked_on: today,
      as_of: /^\d{4}-\d{2}-\d{2}$/.test(f.as_of) && f.as_of < today ? f.as_of : undefined,
      by: "ai",
      sources: f.sources.filter((s) => /^https?:\/\//.test(s.url)).slice(0, 6),
      note: f.note.slice(0, 600),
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
    // Dubai: its rate against the world price in dirhams
    const aed = w?.perInr.aed ? 1 / w.perInr.aed : null;
    if (f.dubai_24k_gram_aed && ounce && aed) {
      const ratio = f.dubai_24k_gram_aed / (ounce / GRAMS_PER_OUNCE / aed);
      if (ratio >= 0.97 && ratio <= 1.1) await setSetting("rates_dubai_gold_factor", String(Math.round(ratio * 10000) / 10000), u?.id ?? null);
    }
    if (u) await logChange(u.id, "changed", "rates", null, `Checked fuel prices (${fuel.place}, ${fuel.checked_on})`);
    return { ok: true, fuel, factor };
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error("rates check", e.status, e.message);
    else console.error("rates check", e);
    return { ok: false, why: "The check could not be done just now. Try again later, or type the prices in." };
  }
}

/** The office types or corrects the prices. */
export async function saveFuelByOffice(u: User, prices: Partial<Record<FuelKey, number>>, place: string): Promise<void> {
  const was = await fuelPrices();
  const fuel: FuelPrices = {
    prices,
    // the office types one place's prices; Mumbai's stay as the last check found them
    ...(was?.mumbai ? { mumbai: was.mumbai } : {}),
    place,
    checked_on: new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10),
    by: "office",
    sources: was?.sources ?? [],
  };
  await setSetting("rates_fuel", JSON.stringify(fuel), u.id);
  await logChange(u.id, "changed", "rates", null, `Typed in fuel prices for ${place}`);
}
