/**
 * What the Rates page shows: the currencies Pewe's people earn in, gold and
 * silver the way India reads them, and fuel in Maharashtra. No server code,
 * so the front page can use the words too.
 */

export const RATE_GROUPS: { name: string; currencies: { code: string; name: string; per?: number }[] }[] = [
  {
    name: "Gulf",
    currencies: [
      { code: "AED", name: "UAE dirham" },
      { code: "SAR", name: "Saudi riyal" },
      { code: "QAR", name: "Qatar riyal" },
      { code: "OMR", name: "Oman rial" },
      { code: "KWD", name: "Kuwait dinar" },
      { code: "BHD", name: "Bahrain dinar" },
    ],
  },
  {
    name: "Africa",
    currencies: [
      { code: "TZS", name: "Tanzania shilling", per: 1000 },
      { code: "RWF", name: "Rwanda franc", per: 1000 },
    ],
  },
  {
    name: "America and Europe",
    currencies: [
      { code: "USD", name: "US dollar" },
      { code: "EUR", name: "Euro" },
      { code: "GBP", name: "UK pound" },
      { code: "CAD", name: "Canada dollar" },
    ],
  },
];

export const FUELS = [
  { key: "petrol", name: "Petrol", unit: "litre" },
  { key: "power_petrol", name: "Premium petrol (Power, Speed, XP95)", unit: "litre" },
  { key: "diesel", name: "Diesel", unit: "litre" },
  { key: "cng", name: "CNG", unit: "kg" },
  { key: "lpg_domestic", name: "LPG cylinder for the home (14.2 kg)", unit: "cylinder" },
  { key: "lpg_commercial", name: "LPG cylinder for shops (19 kg)", unit: "cylinder" },
] as const;
export type FuelKey = (typeof FUELS)[number]["key"];

/** A sane range for each, so a wrong number read off the web is not shown. */
export const FUEL_RANGE: Record<FuelKey, [number, number]> = {
  petrol: [80, 160],
  power_petrol: [85, 175],
  diesel: [70, 150],
  cng: [50, 150],
  lpg_domestic: [500, 1600],
  lpg_commercial: [1200, 3500],
};

export interface FuelPrices {
  prices: Partial<Record<FuelKey, number>>;
  /** the same prices in Mumbai, for families there and to compare */
  mumbai?: Partial<Record<FuelKey, number>>;
  /** where the prices are for: Ratnagiri, or Mumbai when Ratnagiri's were not found */
  place: string;
  /** the day the prices were checked, YYYY-MM-DD */
  checked_on: string;
  by: "ai" | "office";
  sources: { title: string; url: string }[];
  /** the date the newest price found was for, when older than the check */
  as_of?: string;
  /** for the office: what the AI says about its numbers (dates, sources that disagree) */
  note?: string;
}

/** "₹1,23,456" with Indian grouping; whole rupees above 100, else two decimals; with paise when asked (fuel). */
export function rupees(n: number, paise = false): string {
  const whole = n >= 100 && !paise;
  return `₹${n.toLocaleString("en-IN", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 })}`;
}
