/**
 * Land and length, the way Maharashtra measures them: 1 guntha is 1,089
 * square feet (33 ft × 33 ft), 40 guntha make an acre, an are (R) is 100
 * square metres and a hectare 100 ares. All in square feet underneath.
 */

export const AREA_UNITS = [
  { id: "guntha", perUnit: 1089 },
  { id: "acre", perUnit: 43560 },
  { id: "sqft", perUnit: 1 },
  { id: "sqm", perUnit: 10.76391041671 },
  { id: "gaj", perUnit: 9 },
  { id: "are", perUnit: 1076.391041671 },
  { id: "hectare", perUnit: 107639.1041671 },
] as const;
export type AreaUnit = (typeof AREA_UNITS)[number]["id"];

export const LENGTH_UNITS = [
  { id: "ft", perUnit: 1 },
  { id: "in", perUnit: 1 / 12 },
  { id: "m", perUnit: 3.280839895 },
  { id: "cm", perUnit: 0.03280839895 },
  { id: "yd", perUnit: 3 },
] as const;
export type LengthUnit = (typeof LENGTH_UNITS)[number]["id"];

const areaPer = Object.fromEntries(AREA_UNITS.map((u) => [u.id, u.perUnit])) as Record<AreaUnit, number>;
const lengthPer = Object.fromEntries(LENGTH_UNITS.map((u) => [u.id, u.perUnit])) as Record<LengthUnit, number>;

export const toSqft = (v: number, u: AreaUnit) => v * areaPer[u];
export const fromSqft = (sqft: number, u: AreaUnit) => sqft / areaPer[u];
export const toFt = (v: number, u: LengthUnit) => v * lengthPer[u];
export const fromFt = (ft: number, u: LengthUnit) => ft / lengthPer[u];

/** A plain number to show: no long tails, Indian grouping. */
export function nice(n: number): string {
  if (!Number.isFinite(n) || n === 0) return "0";
  const a = Math.abs(n);
  const digits = a >= 1000 ? 0 : a >= 100 ? 1 : a >= 1 ? 2 : a >= 0.01 ? 4 : 6;
  return n.toLocaleString("en-IN", { maximumFractionDigits: digits });
}

/** "12 ft 6 in" from feet. */
export function feetInches(ft: number): string {
  if (!Number.isFinite(ft) || ft <= 0) return "0 ft";
  let f = Math.floor(ft);
  let i = Math.round((ft - f) * 12 * 10) / 10;
  if (i >= 12) {
    f += 1;
    i = 0;
  }
  return i ? `${f.toLocaleString("en-IN")} ft ${i} in` : `${f.toLocaleString("en-IN")} ft`;
}
