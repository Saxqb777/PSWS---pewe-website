/**
 * Property rates for the Property & land page: flats, shops and land in
 * Mumbai, Thane and Mira Road, the Konkan towns near us, and Pewe's own kind
 * of village land. Approximate market rates, not the government's ready
 * reckoner. They start from figures gathered in December 2026 and are checked
 * on the web each month; the office can correct any. Each row has a sane
 * range: a number outside it is not saved.
 */

export type RateUnit = "sqft" | "guntha" | "acre";
export type PlaceGroup = "mumbai" | "thane" | "konkan" | "pewe";
export type RateKind = "flat" | "shop" | "plot" | "farm";

export interface RateRow {
  id: string;
  group: PlaceGroup;
  kind: RateKind;
  unit: RateUnit;
  /** the name as written in English; the page gives other languages where they differ */
  en: string;
  /** what was gathered in December 2026: where the page starts */
  start: [number, number];
  /** a number outside this is not saved */
  range: [number, number];
}

const L = 100000;

export const RATE_ROWS: RateRow[] = [
  { id: "worli", group: "mumbai", kind: "flat", unit: "sqft", en: "Worli and South Mumbai", start: [59000, 73100], range: [20000, 200000] },
  { id: "bandra", group: "mumbai", kind: "flat", unit: "sqft", en: "Bandra", start: [47900, 61350], range: [15000, 150000] },
  { id: "andheri", group: "mumbai", kind: "flat", unit: "sqft", en: "Andheri", start: [30750, 42350], range: [10000, 100000] },
  { id: "goregaon", group: "mumbai", kind: "flat", unit: "sqft", en: "Goregaon and Malad", start: [23300, 34400], range: [8000, 90000] },
  { id: "borivali", group: "mumbai", kind: "flat", unit: "sqft", en: "Borivali and Kandivali", start: [24600, 31550], range: [8000, 90000] },
  { id: "chembur", group: "mumbai", kind: "flat", unit: "sqft", en: "Chembur and Powai", start: [26400, 33000], range: [8000, 90000] },
  { id: "mulund", group: "mumbai", kind: "flat", unit: "sqft", en: "Mulund, Bhandup and Vikhroli", start: [19100, 28500], range: [6000, 80000] },
  { id: "thaneWest", group: "thane", kind: "flat", unit: "sqft", en: "Thane West", start: [15850, 21250], range: [5000, 60000] },
  { id: "ghodbunder", group: "thane", kind: "flat", unit: "sqft", en: "Ghodbunder Road", start: [11050, 13500], range: [4000, 45000] },
  { id: "kalwa", group: "thane", kind: "flat", unit: "sqft", en: "Kalwa and Mumbra", start: [3535, 11660], range: [2000, 40000] },
  { id: "miraRoad", group: "thane", kind: "flat", unit: "sqft", en: "Mira Road", start: [8730, 13415], range: [3000, 45000] },
  { id: "chiplunFlat", group: "konkan", kind: "flat", unit: "sqft", en: "Chiplun town: flats", start: [2600, 3400], range: [1000, 12000] },
  { id: "guhagarFlat", group: "konkan", kind: "flat", unit: "sqft", en: "Guhagar town and coast: flats", start: [2500, 3200], range: [1000, 12000] },
  { id: "shringartaliFlat", group: "konkan", kind: "flat", unit: "sqft", en: "Shringartali and nearby: flats", start: [2000, 2600], range: [800, 10000] },
  { id: "konkanShop", group: "konkan", kind: "shop", unit: "sqft", en: "Chiplun and Guhagar: shops", start: [4500, 9500], range: [1500, 30000] },
  { id: "konkanPlot", group: "konkan", kind: "plot", unit: "sqft", en: "Chiplun and Guhagar: NA plots", start: [250, 450], range: [50, 3000] },
  { id: "konkanFarm", group: "konkan", kind: "farm", unit: "acre", en: "Farm land near the towns and coast", start: [15 * L, 35 * L], range: [2 * L, 300 * L] },
  { id: "gaothan", group: "pewe", kind: "plot", unit: "sqft", en: "Gaothan house plot", start: [150, 300], range: [30, 2000] },
  { id: "naPlot", group: "pewe", kind: "plot", unit: "sqft", en: "NA residential plot", start: [200, 400], range: [30, 2500] },
  { id: "bagayat", group: "pewe", kind: "farm", unit: "acre", en: "Bagayat: mango, cashew, coconut, supari", start: [12 * L, 25 * L], range: [1 * L, 200 * L] },
  { id: "varkas", group: "pewe", kind: "farm", unit: "acre", en: "Varkas or jirayat: hill slope, fallow", start: [5 * L, 12 * L], range: [50000, 100 * L] },
  { id: "villageShop", group: "pewe", kind: "shop", unit: "sqft", en: "Village shop or gala", start: [2500, 4500], range: [500, 20000] },
];

export const PLACE_GROUPS: PlaceGroup[] = ["pewe", "konkan", "mumbai", "thane"];

export interface PropertyRates {
  checked_on: string;
  by: "start" | "ai" | "office";
  rows: Record<string, [number, number]>;
  sources: { title: string; url: string }[];
  note?: string;
}

/** Where the page starts, until the first monthly check. */
export const STARTING_RATES: PropertyRates = {
  checked_on: "2026-12-07",
  by: "start",
  rows: Object.fromEntries(RATE_ROWS.map((r) => [r.id, r.start])),
  // the first monthly check fills in the pages it used
  sources: [],
};

/** The government's ready reckoner, for official values. */
export const READY_RECKONER = "https://igrmaharashtra.gov.in/";

/** "₹12–25 lakh" style for big land sums; "₹2,500–3,200" for small. */
export function rateText([lo, hi]: [number, number]): string {
  const f = (n: number) => (n >= 1e7 ? `${+(n / 1e7).toFixed(2)} cr` : n >= 1e5 ? `${+(n / 1e5).toFixed(2)} lakh` : n.toLocaleString("en-IN"));
  if (lo >= 1e5 && hi >= 1e5) {
    const unit = hi >= 1e7 ? "cr" : "lakh";
    const d = unit === "cr" ? 1e7 : 1e5;
    return `₹${+(lo / d).toFixed(2)}–${+(hi / d).toFixed(2)} ${unit}`;
  }
  return lo === hi ? `₹${f(lo)}` : `₹${f(lo)}–${f(hi)}`;
}
