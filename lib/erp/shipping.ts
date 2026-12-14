import "server-only";
import { db, logChange } from "./db";
import type { User } from "./auth";

/**
 * The shipping desk on Gulf & Shipping (/gulf#shipping; it was on the Rates
 * page): numbers the office types each week —
 * ships' fuel (bunker) at the three big fuelling ports, the World Container
 * Index, sea freight from Nhava Sheva to the Gulf ports for a 20 ft and a
 * 40 ft box — and a short note on announced rate rises. Kept as one row in
 * erp_setting; no feed, nothing found by itself.
 */

export const BUNKER_PORTS = ["sg", "fuj", "rtm"] as const;
export const BUNKER_FUELS = ["vlsfo", "hsfo", "mgo"] as const;
/** Nhava Sheva to: Jebel Ali, Dammam, Jeddah, Hamad, Shuwaikh, Sohar, Bahrain (Khalifa Bin Salman). */
export const ROUTES = ["jea", "dmm", "jed", "hmd", "kwi", "soh", "bah"] as const;
export type BunkerPort = (typeof BUNKER_PORTS)[number];
export type BunkerFuel = (typeof BUNKER_FUELS)[number];
export type Route = (typeof ROUTES)[number];

export type Bunker = Record<BunkerPort, Record<BunkerFuel, number | null>>;
export type Lanes = Record<Route, { c20: number | null; c40: number | null }>;

export interface ShippingDesk {
  /** US$ a tonne, by port and fuel */
  bunker: Bunker;
  /** Drewry World Container Index, US$ a 40 ft box */
  wci: number | null;
  /** sea freight from Nhava Sheva, US$ a box */
  lanes: Lanes;
  /** rate rises announced, in the office's words */
  gri: string;
  /** the week it is for, YYYY-MM-DD */
  week: string;
}

const KEY = "shipping_desk";

/** What each number may be, so a slip of a finger is caught. */
export const SHIPPING_RANGE = {
  vlsfo: [200, 2000],
  hsfo: [150, 2000],
  mgo: [300, 3000],
  wci: [300, 25000],
  c20: [50, 15000],
  c40: [50, 25000],
} as const;

const num = (x: unknown, [lo, hi]: readonly [number, number]) => (typeof x === "number" && x >= lo && x <= hi ? x : null);

export const emptyBunker = (): Bunker =>
  Object.fromEntries(BUNKER_PORTS.map((p) => [p, Object.fromEntries(BUNKER_FUELS.map((f) => [f, null]))])) as Bunker;
export const emptyLanes = (): Lanes => Object.fromEntries(ROUTES.map((r) => [r, { c20: null, c40: null }])) as Lanes;

/** Every number the desk holds, to tell an empty desk from a typed one. */
export const deskNumbers = (d: ShippingDesk): number[] =>
  [
    ...BUNKER_PORTS.flatMap((p) => BUNKER_FUELS.map((f) => d.bunker[p][f])),
    d.wci,
    ...ROUTES.flatMap((r) => [d.lanes[r].c20, d.lanes[r].c40]),
  ].filter((x): x is number => x != null);

type Stored = Partial<{
  bunker: Partial<Record<string, Partial<Record<string, unknown>>>>;
  lanes: Partial<Record<string, Partial<Record<string, unknown>>>>;
  wci: unknown;
  gri: unknown;
  week: unknown;
  /** the first desk's single numbers: VLSFO at Singapore, and Nhava Sheva → Jebel Ali */
  vlsfo: unknown;
  lane20: unknown;
  lane40: unknown;
}>;

/** The desk as last typed, or null when the office has typed nothing yet. Never throws. */
export async function shippingDesk(): Promise<ShippingDesk | null> {
  try {
    const rows = await db()`SELECT value FROM erp_setting WHERE key = ${KEY}`;
    const raw = rows[0]?.value as string | undefined;
    if (!raw) return null;
    const j = JSON.parse(raw) as Stored;
    const bunker = emptyBunker();
    for (const p of BUNKER_PORTS) for (const f of BUNKER_FUELS) bunker[p][f] = num(j.bunker?.[p]?.[f], SHIPPING_RANGE[f]);
    bunker.sg.vlsfo ??= num(j.vlsfo, SHIPPING_RANGE.vlsfo);
    const lanes = emptyLanes();
    for (const r of ROUTES) lanes[r] = { c20: num(j.lanes?.[r]?.c20, SHIPPING_RANGE.c20), c40: num(j.lanes?.[r]?.c40, SHIPPING_RANGE.c40) };
    lanes.jea.c20 ??= num(j.lane20, SHIPPING_RANGE.c20);
    lanes.jea.c40 ??= num(j.lane40, SHIPPING_RANGE.c40);
    const d: ShippingDesk = {
      bunker,
      wci: num(j.wci, SHIPPING_RANGE.wci),
      lanes,
      gri: typeof j.gri === "string" ? j.gri.slice(0, 400) : "",
      week: typeof j.week === "string" && /^\d{4}-\d{2}-\d{2}$/.test(j.week) ? j.week : "",
    };
    return deskNumbers(d).length || d.gri ? d : null;
  } catch {
    return null;
  }
}

export async function saveShippingDesk(u: User, d: ShippingDesk): Promise<void> {
  const value = JSON.stringify(d);
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${KEY}, ${value}, now(), ${u.id})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  await logChange(u.id, "changed", "rates", null, `Typed in the shipping desk${d.week ? ` for the week of ${d.week}` : ""}`);
}
