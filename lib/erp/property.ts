import "server-only";
import { z } from "zod";
import type { User } from "./auth";
import { logChange } from "./db";
import { cleanSources, searchTheWeb, setSetting, setting, todayIST, whenOld } from "./web-check";
import { RATE_ROWS, STARTING_RATES, type PropertyRates } from "@/lib/property";

const KEY = "property_rates";

/** What the page shows: the last check, or the starting figures. */
export async function propertyRates(): Promise<PropertyRates> {
  try {
    const raw = await setting(KEY);
    return raw ? (JSON.parse(raw) as PropertyRates) : STARTING_RATES;
  } catch {
    return STARTING_RATES;
  }
}

const Found = z.object({
  rows: z
    .array(z.object({ id: z.string().describe("the row's id exactly as listed"), low: z.number().nullable(), high: z.number().nullable() }))
    .describe("one entry per row listed, in rupees per the row's unit"),
  note: z.string().describe("one or two short sentences for the office: how fresh the figures are, and anything uncertain"),
  sources: z.array(z.object({ title: z.string(), url: z.string() })).describe("every page a number came from: its title and full https:// address, taken from your search results or the pages you opened. Never leave this empty when a number is given"),
});

const unitWord = { sqft: "per square foot", guntha: "per guntha", acre: "per acre" } as const;

const ASK = (was: PropertyRates) => `Find today's typical MARKET rates (asking or transacted, not the government ready reckoner) for these places in Maharashtra, India. For each row give a low and high in rupees, in the unit stated. Last month's figures are given; change them only where recent listings or reports show a different range.
${RATE_ROWS.map((r) => `- ${r.id}: ${r.en} (${r.group === "pewe" ? "interior villages of Guhagar taluka such as Pewe" : r.group}), ${r.kind}, ${unitWord[r.unit]}; last month ₹${(was.rows[r.id] ?? r.start).join("–")}`).join("\n")}
Prefer 99acres, MagicBricks, Housing.com and NoBroker price trends for Mumbai, Thane and Mira Road; local listings and news for Chiplun, Guhagar and the villages. Use null where nothing reasonable is found. Never guess. Today is ${todayIST()}. List the pages you used.`;

/** Check this month's rates on the web; keep what passes the ranges. */
export async function checkPropertyRates(u: User | null): Promise<{ ok: true; rates: PropertyRates } | { ok: false; why: string }> {
  const was = await propertyRates();
  const r = await searchTheWeb(ASK(was), Found, 12);
  if (!r.ok) return r;
  // a change with no page behind it is not trusted: keep last month's figures
  const sources = cleanSources(r.found.sources);
  if (!sources.length) return { ok: false, why: "The check gave no sources this time, so nothing was changed." };
  const rows = { ...was.rows };
  let found = 0;
  for (const row of RATE_ROWS) {
    const got = r.found.rows.find((x) => x.id === row.id);
    if (!got || got.low == null) continue;
    const lo = Math.round(Math.min(got.low, got.high ?? got.low));
    const hi = Math.round(Math.max(got.low, got.high ?? got.low));
    if (lo < row.range[0] || hi > row.range[1]) continue;
    rows[row.id] = [lo, hi];
    found++;
  }
  if (!found) return { ok: false, why: "No property rate was found this time." };
  const rates: PropertyRates = { checked_on: todayIST(), by: "ai", rows, sources, note: r.found.note.slice(0, 600) };
  await setSetting(KEY, JSON.stringify(rates), u?.id ?? null);
  if (u) await logChange(u.id, "changed", "rates", null, "Checked the property rates");
  return { ok: true, rates };
}

/** The starting figures, or a month old: check (at most every six hours). */
export async function ensurePropertyFresh(): Promise<void> {
  const p = await propertyRates();
  await whenOld("property_tried_at", p.by === "start" ? null : p.checked_on, 32, () => checkPropertyRates(null));
}

/** The office corrects some rows; the rest stay. */
export async function savePropertyByOffice(u: User, rows: Record<string, [number, number]>): Promise<void> {
  const was = await propertyRates();
  const rates: PropertyRates = { checked_on: todayIST(), by: "office", rows: { ...was.rows, ...rows }, sources: was.sources, note: was.note };
  await setSetting(KEY, JSON.stringify(rates), u.id);
  await logChange(u.id, "changed", "rates", null, "Corrected the property rates");
}
