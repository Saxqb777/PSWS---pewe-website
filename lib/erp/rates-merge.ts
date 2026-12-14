import { FUELS, FUEL_RANGE, type FuelKey, type FuelPrices } from "@/lib/rates";
import { MARKET_ITEMS, daysFrom, whoOf, type Band, type CheckPlace, type MarketId, type MarketPlace, type MarketRates, type PriceWho } from "@/lib/market";

/**
 * How a new price joins the saved ones, for market rates and fuel. No server
 * code here, so the rules can be tried on their own. Two rules hold
 * everywhere: a price the office typed is never replaced by an automatic one
 * that is not newer than it, and every price keeps who set it and the day it
 * is for, so the Rates page can say so.
 */

const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** a date a check gave, kept only when it is a real day and not after today */
export const dayOrToday = (d: string | null | undefined, today: string) => (d && ISO.test(d) && !Number.isNaN(Date.parse(d)) && d <= today ? d : today);

/* ------------------------------------------------------------ market rates */

/** An automatic price older than this (from the day it was published) is not saved, and one not found again goes. */
export const KEEP_DAYS = 21;

/** One price a check found, already inside the item's range. */
export interface FoundPrice {
  id: MarketId;
  place: MarketPlace;
  band: Band;
  kind: "shop" | "wholesale";
  /** the day it was published, YYYY-MM-DD */
  on: string;
}

type Parts = Pick<MarketRates, "rows" | "kinds" | "seen" | "who">;

/** The saved rates as maps to change, every price with its `who` filled in; vegetables (they come from their own page each day) left out. */
function startFrom(was: MarketRates | null): Required<Parts> {
  const out: Required<Parts> = { rows: {}, kinds: {}, seen: {}, who: {} };
  if (!was) return out;
  for (const item of MARKET_ITEMS) {
    if (item.group === "veg") continue;
    for (const place of ["konkan", "mumbai"] as const) {
      const band = was.rows[item.id]?.[place];
      const who = whoOf(was, item.id, place);
      if (!band || !who) continue;
      (out.rows[item.id] ??= {})[place] = band;
      (out.who[item.id] ??= {})[place] = who;
      const kind = was.kinds?.[item.id]?.[place];
      if (kind) (out.kinds[item.id] ??= {})[place] = kind;
      const seen = was.seen?.[item.id]?.[place];
      if (seen) (out.seen[item.id] ??= {})[place] = seen;
    }
  }
  return out;
}

function put(p: Required<Parts>, id: MarketId, place: MarketPlace, band: Band, kind: "shop" | "wholesale", who: PriceWho) {
  (p.rows[id] ??= {})[place] = band;
  (p.kinds[id] ??= {})[place] = kind;
  (p.seen[id] ??= {})[place] = who.on;
  (p.who[id] ??= {})[place] = who;
}

function drop(p: Required<Parts>, id: MarketId, place: MarketPlace) {
  for (const k of ["rows", "kinds", "seen", "who"] as const) {
    const row = p[k][id] as Record<string, unknown> | undefined;
    if (!row) continue;
    delete row[place];
    if (!Object.keys(row).length) delete p[k][id];
  }
}

/**
 * A check's prices into the saved ones. Only the item and place pairs the
 * check looked for (and got an answer for) can change:
 * - a price found replaces the saved one, unless the office typed that one on
 *   the same day or later;
 * - a price not found this time stays when the office typed it, or when it was
 *   published within KEEP_DAYS; an older automatic one goes.
 * Everything else stays as it was.
 */
export function mergeMarket(was: MarketRates | null, looked: [MarketId, MarketPlace][], found: FoundPrice[], today: string): Required<Parts> {
  const p = startFrom(was);
  for (const [id, place] of looked) {
    // the newest the check gave for this pair
    const f = found
      .filter((x) => x.id === id && x.place === place)
      .map((x) => ({ ...x, on: dayOrToday(x.on, today) }))
      .filter((x) => daysFrom(x.on, today) <= KEEP_DAYS)
      .sort((a, b) => b.on.localeCompare(a.on))[0];
    const cur = p.who[id]?.[place];
    if (f) {
      if (cur?.by === "office" && cur.on >= f.on) continue;
      put(p, id, place, f.band, f.kind, { by: "ai", on: f.on });
    } else if (cur && cur.by !== "office" && daysFrom(cur.on, today) > KEEP_DAYS) {
      drop(p, id, place);
    }
  }
  return p;
}

/**
 * The office's prices into the saved ones. A box left as it was keeps its
 * price and who set it, unless `confirm` (the weekly form: the office asked
 * again, so even the same price is dated today). An empty box (null) takes the
 * price away. `at` says where each side's prices were asked.
 */
export function applyOffice(
  was: MarketRates | null,
  rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band | null>>>>,
  { on, at, confirm = false }: { on: string; at: Record<MarketPlace, CheckPlace>; confirm?: boolean },
): { parts: Required<Parts>; changed: number } {
  const p = startFrom(was);
  let changed = 0;
  for (const [id, places] of Object.entries(rows) as [MarketId, Partial<Record<MarketPlace, Band | null>>][]) {
    for (const [place, band] of Object.entries(places) as [MarketPlace, Band | null | undefined][]) {
      if (band === undefined) continue;
      const cur = p.rows[id]?.[place];
      if (band === null) {
        if (cur) {
          drop(p, id, place);
          changed++;
        }
        continue;
      }
      if (!confirm && cur && cur[0] === band[0] && cur[1] === band[1]) continue;
      put(p, id, place, band, "shop", { by: "office", on, at: at[place] });
      changed++;
    }
  }
  return { parts: p, changed };
}

/* ------------------------------------------------------------ fuel */

export type FuelSide = "here" | "mumbai";
export interface FuelSet {
  by: "ai" | "office";
  /** the day the price is for, YYYY-MM-DD */
  on: string;
}

/** Fuel as saved: what the front page reads, and who set each price and when. */
export interface FuelSaved extends FuelPrices {
  /** who set each price, for our side and Mumbai; prices saved before it have none */
  set?: Partial<Record<FuelSide, Partial<Record<FuelKey, FuelSet>>>>;
  /** when petrol and diesel were last checked (every day), ms */
  daily_at?: number;
  /** the day of the last full check (all six prices, both places, and gold), each month */
  monthly_on?: string;
  /** the daily check's line for the office */
  daily_note?: string;
}

/** Who set a saved fuel price; prices from before `set` read as the last save's. */
export function fuelSet(f: FuelSaved, side: FuelSide, key: FuelKey): FuelSet | null {
  const v = side === "here" ? f.prices[key] : f.mumbai?.[key];
  if (v == null) return null;
  const s = f.set?.[side]?.[key];
  if (s && (s.by === "ai" || s.by === "office") && ISO.test(s.on)) return s;
  // before `set`: the office typed only our side; Mumbai always came from the check
  return { by: side === "here" ? f.by : "ai", on: f.as_of ?? f.checked_on };
}

const cleanFuel = (key: FuelKey, n: number | null | undefined) => {
  const [lo, hi] = FUEL_RANGE[key];
  return n != null && Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n * 100) / 100 : null;
};

/** One fuel price a check found: its side, its key, the rupees and the day it is for. */
export interface FoundFuel {
  side: FuelSide;
  key: FuelKey;
  price: number | null;
  on: string | null | undefined;
}

/**
 * A check's fuel prices into the saved ones. A price found replaces the saved
 * one when it is for the same day or later; one the office typed is replaced
 * only by a price for a later day. A price not found keeps what was saved.
 * Returns the new prices, how many were taken, and how many were usable.
 */
export function mergeFuel(
  was: FuelSaved | null,
  found: FoundFuel[],
  today: string,
): { prices: FuelPrices["prices"]; mumbai: NonNullable<FuelPrices["mumbai"]>; set: NonNullable<FuelSaved["set"]>; taken: number; valid: number } {
  const prices: FuelPrices["prices"] = { ...(was?.prices ?? {}) };
  const mumbai: NonNullable<FuelPrices["mumbai"]> = { ...(was?.mumbai ?? {}) };
  const set: NonNullable<FuelSaved["set"]> = { here: {}, mumbai: {} };
  // every saved price with who set it
  if (was)
    for (const side of ["here", "mumbai"] as const)
      for (const { key } of FUELS) {
        const s = fuelSet(was, side, key);
        if (s) set[side]![key] = s;
      }
  let taken = 0;
  let valid = 0;
  for (const f of found) {
    const v = cleanFuel(f.key, f.price);
    if (v == null) continue;
    valid++;
    const on = dayOrToday(f.on, today);
    const cur = set[f.side]![f.key];
    if (cur && (cur.by === "office" ? on <= cur.on : on < cur.on)) continue;
    (f.side === "here" ? prices : mumbai)[f.key] = v;
    set[f.side]![f.key] = { by: "ai", on };
    taken++;
  }
  return { prices, mumbai, set, taken, valid };
}

/**
 * The office's typed prices for our side. A price as it was keeps who set it;
 * a changed one is the office's, dated today; a box left empty takes the price
 * away (as the form has always done). Mumbai's stay as the checks found them.
 */
export function officeFuel(was: FuelSaved | null, typed: Partial<Record<FuelKey, number>>, today: string): { prices: FuelPrices["prices"]; set: NonNullable<FuelSaved["set"]> } {
  const set: NonNullable<FuelSaved["set"]> = { here: {}, mumbai: {} };
  if (was)
    for (const { key } of FUELS) {
      const m = fuelSet(was, "mumbai", key);
      if (m) set.mumbai![key] = m;
    }
  const prices: FuelPrices["prices"] = {};
  for (const { key } of FUELS) {
    const v = typed[key];
    if (v == null) continue;
    prices[key] = v;
    const before = was ? fuelSet(was, "here", key) : null;
    set.here![key] = was?.prices[key] === v && before ? before : { by: "office", on: today };
  }
  return { prices, set };
}
