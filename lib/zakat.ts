/**
 * Zakat, the way Papa's calculator (Zakatcalculator.xlsx) works it out:
 * 2.5% on gold, silver, cash, money lent and invested, land held for sale,
 * rent saved, business stock, a share in a firm and animals; debts taken for
 * that wealth come off at the same 2.5%; crops pay at harvest, 10% when rain
 * waters them, 5% when the farmer does, 7.5% when both. Added to the sheet:
 * nisab, the least wealth on which Zakat is due (silver's by default, as most
 * ulama in India count it; gold's on a tap). No server here: the page and the
 * calculator both use it, and nothing typed leaves the phone.
 */

export const TOLA = 11.6638;
/** 52.5 tola of silver, 7.5 tola of gold */
export const NISAB_GRAMS = { silver: 612.36, gold: 87.48 } as const;
export type NisabBy = keyof typeof NISAB_GRAMS;

export type Pool = "wealth" | "crop" | "debt";
export type SectionId = "gold" | "silver" | "cash" | "invest" | "property" | "business" | "partner" | "crops" | "animals" | "stones" | "debts";

/** grams of gold of a carat, grams of silver (utensils count 90%), or rupees; "less" comes off its section */
export type FieldKind = { t: "gold"; carat: "24" | "22" | "18" } | { t: "silver"; share: number } | { t: "money"; less?: boolean; rate?: number };

export interface ZField {
  id: string;
  kind: FieldKind;
}

export interface ZSection {
  id: SectionId;
  pool: Pool;
  /** the share paid: 2.5% for wealth; crops carry their own on each field */
  rate: number;
  fields: ZField[];
}

const money = (id: string, extra: Partial<{ less: boolean; rate: number }> = {}): ZField => ({ id, kind: { t: "money", ...extra } });

/** In the order of Papa's sheet, the common ones first. */
export const SECTIONS: ZSection[] = [
  {
    id: "gold",
    pool: "wealth",
    rate: 0.025,
    fields: [
      { id: "g24", kind: { t: "gold", carat: "24" } },
      { id: "g22", kind: { t: "gold", carat: "22" } },
      { id: "g18", kind: { t: "gold", carat: "18" } },
      money("goldOther"),
    ],
  },
  {
    id: "silver",
    pool: "wealth",
    rate: 0.025,
    fields: [
      { id: "silverPure", kind: { t: "silver", share: 1 } },
      // household silver is usually 90% pure: count 90% of its weight
      { id: "silverUtensils", kind: { t: "silver", share: 0.9 } },
    ],
  },
  { id: "cash", pool: "wealth", rate: 0.025, fields: [money("hand"), money("savings"), money("current"), money("fd")] },
  {
    id: "invest",
    pool: "wealth",
    rate: 0.025,
    fields: [money("lent"), money("bonds"), money("pf"), money("insurance"), money("shares"), money("deposits"), money("chits"), money("otherWealth")],
  },
  { id: "property", pool: "wealth", rate: 0.025, fields: [money("landTrade"), money("rent")] },
  {
    id: "business",
    pool: "wealth",
    rate: 0.025,
    fields: [money("stock"), money("deadStock"), money("credit"), money("suppliers", { less: true }), money("badDebts", { less: true })],
  },
  {
    id: "partner",
    pool: "wealth",
    rate: 0.025,
    fields: [money("capital"), money("firmLoans"), money("withdrawals", { less: true }), money("profit")],
  },
  {
    id: "crops",
    pool: "crop",
    rate: 0,
    fields: [money("rain", { rate: 0.1 }), money("irrigated", { rate: 0.05 }), money("mixed", { rate: 0.075 })],
  },
  { id: "animals", pool: "wealth", rate: 0.025, fields: [money("animals")] },
  { id: "stones", pool: "wealth", rate: 0.025, fields: [money("stones")] },
  { id: "debts", pool: "debt", rate: 0.025, fields: [money("loanFriends"), money("loanBank"), money("tax")] },
];

export const SECTION_IDS = SECTIONS.map((s) => s.id);
/** what most homes have: open when someone first comes */
export const FIRST_OPEN: SectionId[] = ["gold", "silver", "cash"];

export interface Prices {
  /** rupees a gram, 24 carat (999) */
  gold24: number;
  /** rupees a gram, fine silver (999) */
  silver: number;
}

/** Rupees a gram for each carat, from the 24 carat price. */
export const caratPrice = (gold24: number, carat: "24" | "22" | "18") => (carat === "24" ? gold24 : (gold24 * (carat === "22" ? 0.916 : 0.75)) / 0.999);

export interface Input {
  on: SectionId[];
  /** what was typed: grams for gold and silver, rupees for the rest */
  values: Record<string, number>;
  prices: Prices;
  nisabBy: NisabBy;
}

export interface SectionResult {
  id: SectionId;
  /** the section's worth in rupees (debts as a plus figure) */
  value: number;
  /** its Zakat as Papa's sheet shows it: debts negative */
  zakat: number;
}

export interface Result {
  sections: SectionResult[];
  /** gold, silver, cash and the rest, less debts */
  net: number;
  nisab: { silver: number; gold: number; used: number };
  /** the net is at or above nisab */
  due: boolean;
  /** 2.5% of the net, when due */
  onWealth: number;
  /** crops: at harvest, whatever the nisab */
  onCrops: number;
  /** what to pay, to the rupee above */
  total: number;
}

/** A field's worth in rupees, before its section's rate. */
export function fieldValue(f: ZField, typed: number, prices: Prices): number {
  const v = Number.isFinite(typed) && typed > 0 ? typed : 0;
  if (f.kind.t === "gold") return v * caratPrice(prices.gold24, f.kind.carat);
  if (f.kind.t === "silver") return v * f.kind.share * prices.silver;
  return f.kind.less ? -v : v;
}

export function compute({ on, values, prices, nisabBy }: Input): Result {
  const open = new Set(on);
  const sections: SectionResult[] = [];
  let wealth = 0;
  let debts = 0;
  let onCrops = 0;
  for (const s of SECTIONS) {
    if (!open.has(s.id)) continue;
    let value = 0;
    let zakat = 0;
    for (const f of s.fields) {
      const v = fieldValue(f, values[f.id] ?? 0, prices);
      value += v;
      if (s.pool === "crop" && f.kind.t === "money") zakat += v * (f.kind.rate ?? 0);
    }
    if (s.pool === "wealth") {
      zakat = value * s.rate;
      wealth += value;
    } else if (s.pool === "debt") {
      zakat = -value * s.rate;
      debts += value;
    } else onCrops += zakat;
    sections.push({ id: s.id, value, zakat });
  }
  const net = wealth - debts;
  const nisab = { silver: NISAB_GRAMS.silver * prices.silver, gold: NISAB_GRAMS.gold * prices.gold24, used: 0 };
  nisab.used = nisab[nisabBy];
  const due = net > 0 && net >= nisab.used;
  const onWealth = due ? net * 0.025 : 0;
  return { sections, net, nisab, due, onWealth, onCrops, total: Math.max(0, Math.ceil(onWealth + onCrops - 1e-9)) };
}

/** "1,25,000" or "1.25 lakh" or "2.4 crore": how people here say big sums. */
export function lakhs(n: number): string | null {
  if (n >= 1e7) return `${(n / 1e7).toLocaleString("en-IN", { maximumFractionDigits: 2 })} crore`;
  if (n >= 1e5) return `${(n / 1e5).toLocaleString("en-IN", { maximumFractionDigits: 2 })} lakh`;
  return null;
}
