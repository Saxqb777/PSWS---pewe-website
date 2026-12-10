import "server-only";
import { db, logChange } from "./db";
import { inTime } from "@/lib/in-time";
import { islamicDayNow } from "@/lib/islamic-day";
import { HIJRI_MONTHS } from "@/lib/namaz";
import type { User } from "./auth";

/**
 * The office's Hijri switch: the site works the Hijri date out by the
 * calculated calendar, which can be a day off from the moon as seen here.
 * The office moves it -1, 0 or +1 day (erp_setting 'hijri_shift'), and every
 * page that shows the Hijri date, Ramadan or an Islamic reminder passes it to
 * hijriOf() / ramadan() / reminderNow().
 *
 * The gap between the moon and the calculated calendar changes from month to
 * month, so a shift is kept with the Hijri month it was set in (as the
 * website showed it then) and holds for that month and the next; after that
 * the website goes back to the calculated date until the office sets it
 * again. The value is JSON in the same erp_setting row:
 * {"shift":1,"for":"1448-07","on":"2026-12-10"}. A plain "1" (as first
 * saved) holds until it is changed.
 */

export type HijriShift = -1 | 0 | 1;
export const HIJRI_SHIFTS: readonly HijriShift[] = [-1, 0, 1];
export const isHijriShift = (n: unknown): n is HijriShift => n === -1 || n === 0 || n === 1;

/** What the office saved: the shift, the Hijri month it was set in ("1448-07") and the day it was saved (YYYY-MM-DD). */
export interface HijriShiftSaved {
  shift: HijriShift;
  for: string | null;
  on: string | null;
}

const KEY = "hijri_shift";
/** read once a minute at most: it changes a few times a year */
const KEEP_MS = 60_000;
let kept: { value: HijriShiftSaved; until: number } | null = null;
const NONE: HijriShiftSaved = { shift: 0, for: null, on: null };

function parse(raw: unknown): HijriShiftSaved {
  if (raw === null || raw === undefined) return NONE;
  const text = String(raw).trim();
  const n = Number(text);
  if (text !== "" && Number.isFinite(n)) return isHijriShift(n) ? { shift: n, for: null, on: null } : NONE;
  try {
    const v = JSON.parse(text) as Partial<HijriShiftSaved>;
    if (!isHijriShift(v.shift)) return NONE;
    return { shift: v.shift, for: typeof v.for === "string" && /^\d{4}-\d{2}$/.test(v.for) ? v.for : null, on: typeof v.on === "string" ? v.on : null };
  } catch {
    return NONE;
  }
}

/** "1448-07" for a Hijri date */
const monthKey = (h: { year: number; month: number }) => `${h.year}-${String(h.month).padStart(2, "0")}`;
const monthIndex = (key: string) => Number(key.slice(0, 4)) * 12 + Number(key.slice(5, 7)) - 1;
/** "Rajab 1448" for "1448-07", and the month after it */
export const monthWords = (key: string, ahead = 0) => {
  const i = monthIndex(key) + ahead;
  return `${HIJRI_MONTHS[i % 12]} ${Math.floor(i / 12)}`;
};

/** Does a saved shift still hold now? In the month it was set in and the next one, by the date the website shows with it. */
export function shiftHolds(s: HijriShiftSaved, now = new Date()): boolean {
  if (s.shift === 0) return false;
  if (!s.for) return true;
  const gap = monthIndex(monthKey(islamicDayNow(now, s.shift).hijri)) - monthIndex(s.for);
  return gap === 0 || gap === 1;
}

async function read(): Promise<HijriShiftSaved> {
  const rows = await db()`SELECT value FROM erp_setting WHERE key = ${KEY}`;
  return parse(rows[0]?.value);
}

/** What the office saved, whether or not it still holds; the calculated date when it is not set or the database is slow. */
export async function hijriShiftSaved(): Promise<HijriShiftSaved> {
  if (kept && kept.until > Date.now()) return kept.value;
  const v = await inTime(
    read().catch(() => null),
    1500,
    null,
  );
  if (v === null) return kept?.value ?? NONE;
  kept = { value: v, until: Date.now() + KEEP_MS };
  return v;
}

/** The shift every page uses now: the office's while it holds, else 0. Never fails a page. */
export async function hijriShift(): Promise<HijriShift> {
  const s = await hijriShiftSaved();
  return shiftHolds(s) ? s.shift : 0;
}

/** The words for the office and the log: "1 day later", "as calculated", "1 day earlier". */
export const shiftWords = (s: HijriShift) => (s === 1 ? "1 day later" : s === -1 ? "1 day earlier" : "as calculated");

export async function saveHijriShift(u: User, s: HijriShift): Promise<void> {
  const now = new Date();
  const value: HijriShiftSaved = s === 0 ? NONE : { shift: s, for: monthKey(islamicDayNow(now, s).hijri), on: new Date(now.getTime() + 330 * 60000).toISOString().slice(0, 10) };
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${KEY}, ${JSON.stringify(value)}, now(), ${u.id})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  kept = { value, until: Date.now() + KEEP_MS };
  await logChange(
    u.id,
    "changed",
    "setting",
    0,
    `Hijri date on the website: ${shiftWords(s)} (${s > 0 ? "+1" : s < 0 ? "-1" : "0"} day)${value.for ? `, for ${monthWords(value.for)} and ${monthWords(value.for, 1)}` : ""}`,
  );
}
