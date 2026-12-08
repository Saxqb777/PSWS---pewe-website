/**
 * Market rates on the Rates page: a general retail rate for vegetables,
 * fish, chicken, mutton and eggs, in Mumbai and on our side of the Konkan
 * (Ratnagiri, Chiplun). Checked on the web once a week; the office can
 * correct any. Each item has a sane range: a number outside it is not saved.
 */

export type MarketGroup = "veg" | "fish" | "meat";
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
  { id: "chicken", group: "meat", unit: "kg", en: "Chicken (cleaned)", range: [100, 700] },
  { id: "broiler", group: "meat", unit: "kg", en: "Broiler, live bird", range: [60, 350] },
  { id: "mutton", group: "meat", unit: "kg", en: "Mutton", range: [400, 1800] },
  { id: "eggs", group: "meat", unit: "dozen", en: "Eggs", range: [40, 250] },
] as const satisfies readonly { id: string; group: MarketGroup; unit: "kg" | "dozen"; en: string; range: readonly [number, number] }[];

export type MarketId = (typeof MARKET_ITEMS)[number]["id"];

/** low and high, rupees */
export type Band = [number, number];

export interface MarketRates {
  checked_on: string;
  by: "ai" | "office";
  /** 2: each price says whether it is a shop or a wholesale price, and when it was seen */
  v?: number;
  rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band>>>>;
  kinds?: Partial<Record<MarketId, Partial<Record<MarketPlace, "shop" | "wholesale">>>>;
  seen?: Partial<Record<MarketId, Partial<Record<MarketPlace, string>>>>;
  sources: { title: string; url: string }[];
  note?: string;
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
