/**
 * Market rates on the Rates page: a general retail rate for vegetables,
 * fish, chicken, mutton and eggs, and for groceries and cooking oil, in
 * Mumbai and on our side of the Konkan (Ratnagiri, Chiplun). Vegetables
 * come daily from their own page; fish, meat and groceries are checked on
 * the web each week, and Mumbai's cooking oil every three days; the office
 * types the Guhagar side's chicken, mutton and eggs each week, and can
 * correct any. Each item has a sane range: a number outside it is not saved.
 */

export type MarketGroup = "veg" | "fish" | "meat" | "grocery";
export type MarketPlace = "mumbai" | "konkan";
export const MARKET_PLACES: MarketPlace[] = ["konkan", "mumbai"];

export const MARKET_ITEMS = [
  { id: "onion", group: "veg", unit: "kg", en: "Onion", range: [8, 200] },
  { id: "potato", group: "veg", unit: "kg", en: "Potato", range: [8, 150] },
  { id: "tomato", group: "veg", unit: "kg", en: "Tomato", range: [5, 250] },
  { id: "brinjal", group: "veg", unit: "kg", en: "Brinjal", range: [10, 250] },
  { id: "bhindi", group: "veg", unit: "kg", en: "Lady finger (bhindi)", range: [10, 300] },
  { id: "cauliflower", group: "veg", unit: "kg", en: "Cauliflower", range: [10, 250] },
  { id: "chilli", group: "veg", unit: "kg", en: "Green chilli", range: [10, 400] },
  { id: "garlic", group: "veg", unit: "kg", en: "Garlic", range: [30, 900] },
  { id: "pomfret", group: "fish", unit: "kg", en: "Pomfret (paplet)", range: [200, 3500] },
  { id: "surmai", group: "fish", unit: "kg", en: "Surmai (kingfish)", range: [200, 3000] },
  { id: "bangda", group: "fish", unit: "kg", en: "Bangda (mackerel)", range: [60, 900] },
  { id: "prawns", group: "fish", unit: "kg", en: "Prawns (kolambi)", range: [150, 2500] },
  { id: "bombil", group: "fish", unit: "kg", en: "Bombil (Bombay duck)", range: [60, 900] },
  { id: "rawas", group: "fish", unit: "kg", en: "Rawas (Indian salmon)", range: [250, 2000] },
  { id: "halwa", group: "fish", unit: "kg", en: "Halwa (black pomfret)", range: [250, 2500] },
  { id: "chicken", group: "meat", unit: "kg", en: "Chicken (cleaned)", range: [100, 700] },
  { id: "chicken_boneless", group: "meat", unit: "kg", en: "Chicken, boneless", range: [180, 900] },
  { id: "broiler", group: "meat", unit: "kg", en: "Broiler, live bird", range: [60, 350] },
  { id: "mutton", group: "meat", unit: "kg", en: "Mutton", range: [400, 1800] },
  { id: "eggs", group: "meat", unit: "dozen", en: "Eggs", range: [40, 250] },
  { id: "groundnut_oil", group: "grocery", unit: "litre", en: "Groundnut oil", range: [100, 400] },
  { id: "sunflower_oil", group: "grocery", unit: "litre", en: "Sunflower oil", range: [80, 350] },
  { id: "soybean_oil", group: "grocery", unit: "litre", en: "Soybean oil", range: [70, 300] },
  { id: "mustard_oil", group: "grocery", unit: "litre", en: "Mustard oil", range: [90, 350] },
  { id: "coconut_oil", group: "grocery", unit: "litre", en: "Coconut oil", range: [150, 700] },
  { id: "rice_kolam", group: "grocery", unit: "kg", en: "Rice, kolam", range: [30, 150] },
  { id: "rice_basmati", group: "grocery", unit: "kg", en: "Rice, basmati", range: [50, 300] },
  { id: "atta", group: "grocery", unit: "kg", en: "Wheat atta", range: [25, 100] },
  { id: "toor_dal", group: "grocery", unit: "kg", en: "Toor dal", range: [70, 300] },
  { id: "chana_dal", group: "grocery", unit: "kg", en: "Chana dal", range: [50, 200] },
  { id: "moong_dal", group: "grocery", unit: "kg", en: "Moong dal", range: [70, 250] },
  { id: "sugar", group: "grocery", unit: "kg", en: "Sugar", range: [30, 80] },
  { id: "jaggery", group: "grocery", unit: "kg", en: "Jaggery (gur)", range: [40, 150] },
  { id: "milk", group: "grocery", unit: "litre", en: "Milk", range: [40, 120] },
  { id: "tea", group: "grocery", unit: "kg", en: "Tea powder", range: [200, 1200] },
  { id: "besan", group: "grocery", unit: "kg", en: "Besan", range: [50, 200] },
  { id: "poha", group: "grocery", unit: "kg", en: "Poha", range: [30, 150] },
  { id: "coconut", group: "grocery", unit: "piece", en: "Coconut", range: [15, 100] },
] as const satisfies readonly { id: string; group: MarketGroup; unit: "kg" | "dozen" | "litre" | "piece"; en: string; range: readonly [number, number] }[];

export type MarketId = (typeof MARKET_ITEMS)[number]["id"];

/** low and high, rupees */
export type Band = [number, number];

/** Where the office checked a price it typed in: a short list, so the Rates page can say it in every language. */
export const CHECK_PLACES = ["guhagar", "pewe", "chiplun", "ratnagiri", "mumbai"] as const;
export type CheckPlace = (typeof CHECK_PLACES)[number];
export const CHECK_PLACE_EN: Record<CheckPlace, string> = {
  guhagar: "Guhagar market",
  pewe: "Pewe",
  chiplun: "Chiplun market",
  ratnagiri: "Ratnagiri market",
  mumbai: "Mumbai",
};
export const isCheckPlace = (x: unknown): x is CheckPlace => typeof x === "string" && (CHECK_PLACES as readonly string[]).includes(x);

/** The Guhagar side's meat, which the office types in each week. */
export const LOCAL_MEAT = ["chicken", "chicken_boneless", "mutton", "eggs"] as const satisfies readonly MarketId[];

/** Who set one price, and the day it is for. */
export interface PriceWho {
  /** the weekly web check, or the office */
  by: "ai" | "office";
  /** the day the price was published (a check) or asked at the shop (the office), YYYY-MM-DD */
  on: string;
  /** the office's prices: where it was asked */
  at?: CheckPlace;
}

export interface MarketRates {
  /** the day fish and meat were last checked on the web */
  checked_on: string;
  /** who wrote last */
  by: "ai" | "office";
  /** 2: each price says whether it is a shop or a wholesale price, and when it was seen; 3: and who set it (`who`) */
  v?: number;
  rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band>>>>;
  kinds?: Partial<Record<MarketId, Partial<Record<MarketPlace, "shop" | "wholesale">>>>;
  seen?: Partial<Record<MarketId, Partial<Record<MarketPlace, string>>>>;
  /** who set each price and when; saved rates from before it have none, and read as the check's */
  who?: Partial<Record<MarketId, Partial<Record<MarketPlace, PriceWho>>>>;
  sources: { title: string; url: string }[];
  note?: string;
  /** the day groceries were last checked */
  grocery_on?: string;
  /** the day Mumbai's cooking oil was last checked (every three days) */
  oil_on?: string;
}

/** A price that came from the web and is older than this many days is marked with its date on the Rates page. */
export const OLD_AFTER_DAYS = 7;

/** Whole days from one YYYY-MM-DD to another (later minus earlier). */
export const daysFrom = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);

/**
 * Who set a saved price. Rates saved before `who` read as the check's, dated
 * the day the price was seen, else the day of the check that found it.
 */
export function whoOf(m: MarketRates, id: MarketId, place: MarketPlace): PriceWho | null {
  if (!m.rows[id]?.[place]) return null;
  const w = m.who?.[id]?.[place];
  if (w && (w.by === "ai" || w.by === "office") && /^\d{4}-\d{2}-\d{2}$/.test(w.on)) return w;
  const grocery = MARKET_ITEMS.find((x) => x.id === id)?.group === "grocery";
  const on = m.seen?.[id]?.[place] ?? (grocery ? (m.grocery_on ?? m.checked_on) : m.checked_on);
  return { by: "ai", on };
}

/** A band inside the item's range, low first; else null. */
export function cleanBand(lo: number | null | undefined, hi: number | null | undefined, [min, max]: readonly [number, number]): Band | null {
  const a = Number(lo);
  const b = Number(hi ?? lo);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const [l, h] = a <= b ? [a, b] : [b, a];
  if (l < min || h > max) return null;
  return [Math.round(l), Math.round(h)];
}

/** "₹30–40" or "₹35". */
export const bandText = ([l, h]: Band) => (l === h ? `₹${l.toLocaleString("en-IN")}` : `₹${l.toLocaleString("en-IN")}–${h.toLocaleString("en-IN")}`);
