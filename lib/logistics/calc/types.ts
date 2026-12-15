/**
 * The calculators of Shipping & Clearance (the guide's Appendix B, 50 in all):
 * what each one asks, what it works out, its formula, a worked example that the
 * tests check, and what to watch for. Words are in English, like the guide.
 * The maths is plain functions, so the tests and the page run the same code.
 */

export type GroupKey = "size" | "freight" | "duty" | "port" | "money" | "stock" | "trade" | "decide" | "kpi";

/** The values as typed, after checking: numbers as numbers, dates as "2026-03-14", picks as their value. */
export type V = Record<string, number | string>;

export interface Field {
  k: string;
  label: string;
  /** shown after the box: "cm", "kg", "%", "days"; "$" means the amount's currency */
  unit?: string;
  /** "num" when not given */
  kind?: "num" | "int" | "date" | "pick";
  /** the worked example's value; "" leaves the box empty */
  ex: number | string;
  /** lowest allowed; 0 when not given */
  min?: number;
  max?: number;
  /** may be left empty: then it counts as 0 */
  optional?: boolean;
  hint?: string;
  /** for a pick: [value, label] */
  pick?: [string, string][];
  /** only asked when this says so (a method or option chosen above) */
  show?: (v: V) => boolean;
}

export interface Row {
  label: string;
  value: number | string;
  /** "$" means the amount's currency */
  unit?: string;
  /** decimal places shown; 2 when not given */
  dp?: number;
  /** the answer: shown big */
  main?: boolean;
  /** a short word under the value: "Over budget" */
  note?: string;
}

export type Result = Row[] | { error: string };

export interface Calc {
  slug: string;
  /** the Appendix B numbers this page covers */
  nums: number[];
  group: GroupKey;
  title: string;
  /** the question it answers, one line */
  line: string;
  /** works in money: show the currency picker */
  money?: boolean;
  fields: Field[];
  run: (v: V) => Result;
  /** the formula, line by line */
  how: string[];
  /** the worked example in words, with its answer */
  example: string;
  /** checked by the tests: [row label, the value the example must give] */
  check: [string, number | string][];
  /** limits and what to confirm */
  know: string[];
  /** guide topics to read */
  topics: number[];
}

export const GROUPS: GroupKey[] = ["size", "freight", "duty", "port", "money", "stock", "trade", "decide", "kpi"];

/* ---------- small helpers the calculators share ---------- */

export const err = (error: string): Result => ({ error });

export const n = (v: V, k: string): number => {
  const x = v[k];
  return typeof x === "number" ? x : Number(x) || 0;
};

export const s = (v: V, k: string): string => String(v[k] ?? "");

const DAY = 86_400_000;
const at = (iso: string) => Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, Number(iso.slice(8, 10)));

/** Whole days from one date to another (later minus earlier). */
export const daysBetween = (from: string, to: string) => Math.round((at(to) - at(from)) / DAY);

/** A date plus some days, as "2026-03-14". */
export const plusDays = (iso: string, d: number) => new Date(at(iso) + d * DAY).toISOString().slice(0, 10);

/** 0 Sunday … 6 Saturday */
export const weekday = (iso: string) => new Date(at(iso)).getUTCDay();

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Sat 14 Mar 2026" */
export const showDate = (iso: string) => {
  const d = new Date(at(iso));
  return `${DAYS[d.getUTCDay()].slice(0, 3)} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

/** The usual containers: typical inside size (cm), volume (m³) and payload (kg). Each line's own figures differ. */
export const CONTAINERS: Record<string, { name: string; l: number; w: number; h: number; m3: number; kg: number }> = {
  "20": { name: "20 ft dry", l: 590, w: 235, h: 239, m3: 33, kg: 28000 },
  "40": { name: "40 ft dry", l: 1203, w: 235, h: 239, m3: 67, kg: 26500 },
  "40hc": { name: "40 ft high cube", l: 1203, w: 235, h: 269, m3: 76, kg: 26500 },
};

export const CONTAINER_PICK: [string, string][] = Object.entries(CONTAINERS).map(([k, c]) => [k, c.name]);
