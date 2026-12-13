import "server-only";
import { db, logChange } from "./db";
import type { User } from "./auth";

/**
 * The shipping desk on the Rates page: a few numbers the office types each
 * week (ships' fuel at Singapore, the World Container Index, Nhava Sheva to
 * Jebel Ali for a 20 ft and a 40 ft box) and a short note on announced rate
 * rises. Kept as one row in erp_setting; no feed, nothing found by itself.
 */
export interface ShippingDesk {
  /** VLSFO at Singapore, US$ a tonne */
  vlsfo: number | null;
  /** Drewry World Container Index, US$ a 40 ft box */
  wci: number | null;
  /** Nhava Sheva → Jebel Ali, US$ a box */
  lane20: number | null;
  lane40: number | null;
  /** rate rises announced, in the office's words */
  gri: string;
  /** the week it is for, YYYY-MM-DD */
  week: string;
}

const KEY = "shipping_desk";

/** What each number may be, so a slip of a finger is caught. */
export const SHIPPING_RANGE = {
  vlsfo: [200, 2000],
  wci: [300, 25000],
  lane20: [50, 15000],
  lane40: [50, 25000],
} as const;

const num = (x: unknown, [lo, hi]: readonly [number, number]) => (typeof x === "number" && x >= lo && x <= hi ? x : null);

/** The desk as last typed, or null when the office has typed nothing yet. Never throws. */
export async function shippingDesk(): Promise<ShippingDesk | null> {
  try {
    const rows = await db()`SELECT value FROM erp_setting WHERE key = ${KEY}`;
    const raw = rows[0]?.value as string | undefined;
    if (!raw) return null;
    const j = JSON.parse(raw) as Partial<ShippingDesk>;
    const d: ShippingDesk = {
      vlsfo: num(j.vlsfo, SHIPPING_RANGE.vlsfo),
      wci: num(j.wci, SHIPPING_RANGE.wci),
      lane20: num(j.lane20, SHIPPING_RANGE.lane20),
      lane40: num(j.lane40, SHIPPING_RANGE.lane40),
      gri: typeof j.gri === "string" ? j.gri.slice(0, 400) : "",
      week: typeof j.week === "string" && /^\d{4}-\d{2}-\d{2}$/.test(j.week) ? j.week : "",
    };
    return d.vlsfo || d.wci || d.lane20 || d.lane40 || d.gri ? d : null;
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
