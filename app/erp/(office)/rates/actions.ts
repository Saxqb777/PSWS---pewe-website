"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { checkRatesWithAI, saveFuelByOffice } from "@/lib/erp/rates";
import { checkCricketWithAI } from "@/lib/erp/cricket";
import { FUELS, FUEL_RANGE, type FuelKey } from "@/lib/rates";
import { clean } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";
import { checkMarketRates, saveMarketByOffice } from "@/lib/erp/market";
import { checkPropertyRates, savePropertyByOffice } from "@/lib/erp/property";
import { CHECK_PLACE_EN, LOCAL_MEAT, MARKET_ITEMS, MARKET_PLACES, cleanBand, daysFrom, isCheckPlace, type Band, type MarketId, type MarketPlace } from "@/lib/market";
import { todayIST } from "@/lib/erp/web-check";
import { RATE_ROWS } from "@/lib/property";
import { BUNKER_FUELS, BUNKER_PORTS, ROUTES, SHIPPING_RANGE, emptyBunker, emptyLanes, saveShippingDesk } from "@/lib/erp/shipping";
import { SHIP_FORM } from "@/lib/erp/shipping-form";
import { checkShippingWeb } from "@/lib/erp/shipping-check";

const fresh = () => {
  revalidatePath("/erp/rates");
  revalidatePath("/rates");
};

/** The full check now (all fuel and gas, both places, and gold), instead of waiting for the 2nd of the month. */
export async function checkNowAction(): Promise<FormState> {
  const u = await requireUser("admin");
  const r = await checkRatesWithAI(u);
  fresh();
  return r.ok ? { done: `Checked: prices for ${r.fuel.place}, ${r.fuel.checked_on}.` } : { error: r.why };
}

/** Check today's cricket now, instead of waiting for the morning. */
export async function checkCricketNowAction(): Promise<FormState> {
  const u = await requireUser("admin");
  const r = await checkCricketWithAI(u);
  revalidatePath("/erp/rates");
  revalidatePath("/cricket");
  revalidatePath("/");
  return r.ok ? { done: `Checked: ${r.day.today.length} match${r.day.today.length === 1 ? "" : "es"} today.` } : { error: r.why };
}

/** The office types or corrects the prices. */
export async function saveFuelAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("admin");
  const errors: Record<string, string> = {};
  const prices: Partial<Record<FuelKey, number>> = {};
  for (const { key, name } of FUELS) {
    const raw = String(data.get(key) ?? "").replace(/[₹,\s]/g, "");
    if (!raw) continue;
    const n = Number(raw);
    const [lo, hi] = FUEL_RANGE[key];
    if (!Number.isFinite(n) || n < lo || n > hi) errors[key] = `${name}: between ₹${lo} and ₹${hi}.`;
    else prices[key] = Math.round(n * 100) / 100;
  }
  const place = clean(data.get("place"), 40) || "Ratnagiri";
  if (Object.keys(errors).length) return { errors };
  if (!Object.keys(prices).length) return { error: "Type at least one price." };
  await saveFuelByOffice(u, prices, place);
  fresh();
  return { done: "Saved. The Rates page shows these now." };
}

/* ------------------------------------------------------------ market and property rates */


/** "30-40", "30 – 40" or "35" → a band in range; "" → null (clear); anything else → false. */
function band(raw: FormDataEntryValue | null, range: readonly [number, number]): Band | null | false {
  const s = String(raw ?? "").replace(/[₹,\s]/g, "");
  if (!s) return null;
  const m = s.match(/^(\d+(?:\.\d+)?)(?:[-–](\d+(?:\.\d+)?))?$/);
  if (!m) return false;
  return cleanBand(Number(m[1]), m[2] ? Number(m[2]) : Number(m[1]), range) ?? false;
}

export async function checkMarketNowAction(): Promise<FormState> {
  const u = await requireUser("admin");
  const r = await checkMarketRates(u);
  fresh();
  return r.ok ? { done: `Checked: market rates for ${r.rates.checked_on}.` } : { error: r.why };
}

export async function checkPropertyNowAction(): Promise<FormState> {
  const u = await requireUser("admin");
  const r = await checkPropertyRates(u);
  revalidatePath("/erp/rates");
  revalidatePath("/property");
  return r.ok ? { done: `Checked: property rates for ${r.rates.checked_on}.` } : { error: r.why };
}

/** The shipping desk's weekly check now: published fuel and freight prices, rate rises, and berthing delays at Nhava Sheva and Mundra. */
export async function checkShippingNowAction(): Promise<FormState> {
  const u = await requireUser("admin");
  const r = await checkShippingWeb(u);
  revalidatePath("/erp/rates");
  revalidatePath("/logistics/live");
  revalidatePath("/logistics/tools/gulf");
  return r.ok ? { done: `Checked: shipping prices for ${r.auto.checked_on}.` } : { error: r.why };
}

/** Where the office asked, from the form; the Guhagar side's places only. */
function askedAt(raw: FormDataEntryValue | null) {
  const at = String(raw ?? "");
  return isCheckPlace(at) && at !== "mumbai" ? at : null;
}

/**
 * The office corrects any market rate. Only the boxes it changed become the
 * office's (dated today, the Guhagar side's at the place picked); the rest
 * keep who set them. An emptied box takes the price away.
 */
export async function saveMarketAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("admin");
  const errors: Record<string, string> = {};
  const at = askedAt(data.get("at"));
  if (!at) errors.at = "Pick where the Guhagar side's prices were asked.";
  const rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band | null>>>> = {};
  for (const item of MARKET_ITEMS.filter((x) => x.group !== "veg")) {
    for (const place of MARKET_PLACES) {
      const key = `${item.id}_${place}`;
      const b = band(data.get(key), item.range);
      if (b === false) errors[key] = `${item.en}: like 30-40, between ₹${item.range[0]} and ₹${item.range[1]}.`;
      else (rows[item.id] ??= {})[place] = b;
    }
  }
  if (Object.keys(errors).length || !at) return { errors };
  const changed = await saveMarketByOffice(u, rows, { at });
  fresh();
  return { done: changed ? `Saved ${changed} change${changed === 1 ? "" : "s"}. The Rates page shows them now.` : "Nothing was changed." };
}

/**
 * This week's chicken, boneless chicken, mutton and eggs on the Guhagar side,
 * as the office asked them at the shop. Each price typed is dated the day
 * asked, even when it did not change; an empty box keeps what is shown now.
 * A check on the web never replaces these with an older price.
 */
export async function saveLocalMeatAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("admin");
  const errors: Record<string, string> = {};
  const today = todayIST();
  const at = askedAt(data.get("at"));
  if (!at) errors.at = "Pick where you asked.";
  const on = String(data.get("on") ?? "").trim() || today;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(on) || Number.isNaN(Date.parse(on)) || on > today || daysFrom(on, today) > 14) errors.on = "Pick the day you asked: today, or up to two weeks back.";
  const rows: Partial<Record<MarketId, Partial<Record<MarketPlace, Band>>>> = {};
  for (const id of LOCAL_MEAT) {
    const item = MARKET_ITEMS.find((x) => x.id === id)!;
    const b = band(data.get(id), item.range);
    if (b === false) errors[id] = `${item.en}: like ${id === "eggs" ? "84" : "220-240"}, between ₹${item.range[0]} and ₹${item.range[1]}.`;
    else if (b) rows[id] = { konkan: b };
  }
  if (Object.keys(errors).length || !at) return { errors };
  if (!Object.keys(rows).length) return { error: "Type at least one price." };
  await saveMarketByOffice(u, rows, { on, at, confirm: true });
  fresh();
  return { done: `Saved. The Rates page now says these were checked at ${CHECK_PLACE_EN[at]} on ${on}.` };
}

export async function savePropertyAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("admin");
  const errors: Record<string, string> = {};
  const rows: Record<string, [number, number]> = {};
  for (const r of RATE_ROWS) {
    const b = band(data.get(r.id), r.range);
    if (b === false) errors[r.id] = `${r.en}: like 2500-3200, between ₹${r.range[0].toLocaleString("en-IN")} and ₹${r.range[1].toLocaleString("en-IN")}.`;
    else if (b) rows[r.id] = b;
  }
  if (Object.keys(errors).length) return { errors };
  await savePropertyByOffice(u, rows);
  revalidatePath("/erp/rates");
  revalidatePath("/property");
  return { done: "Saved. The Property and land page shows these now." };
}

/* ------------------------------------------------------------ the shipping desk */

/** The office types this week's shipping numbers; an empty box shows nothing. */
export async function saveShippingAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("admin");
  const errors: Record<string, string> = {};
  const read = (field: string, label: string, [lo, hi]: readonly [number, number]): number | null => {
    const raw = String(data.get(field) ?? "").replace(/[$,\s]/g, "");
    if (!raw) return null;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < lo || n > hi) {
      errors[field] = `${label}: between US$ ${lo} and US$ ${hi}.`;
      return null;
    }
    return Math.round(n);
  };
  const bunker = emptyBunker();
  for (const p of BUNKER_PORTS)
    for (const f of BUNKER_FUELS) bunker[p][f] = read(`b_${p}_${f}`, `${SHIP_FORM.fuel[f]} at ${SHIP_FORM.port[p]}`, SHIPPING_RANGE[f]);
  const lanes = emptyLanes();
  for (const r of ROUTES)
    lanes[r] = {
      c20: read(`r_${r}_20`, `Nhava Sheva → ${SHIP_FORM.route[r]}, 20 ft`, SHIPPING_RANGE.c20),
      c40: read(`r_${r}_40`, `Nhava Sheva → ${SHIP_FORM.route[r]}, 40 ft`, SHIPPING_RANGE.c40),
    };
  const wci = read("wci", "World Container Index", SHIPPING_RANGE.wci);
  const week = String(data.get("week") ?? "").trim();
  if (week && !/^\d{4}-\d{2}-\d{2}$/.test(week)) errors.week = "Pick the week's date.";
  if (Object.keys(errors).length) return { errors };
  const gri = clean(data.get("gri"), 400) ?? "";
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  await saveShippingDesk(u, { bunker, wci, lanes, gri, week: week || today });
  fresh();
  // the desk is on Gulf & Shipping now
  revalidatePath("/logistics/live");
  revalidatePath("/logistics/tools/gulf");
  return { done: "Saved. The Gulf & Shipping page shows these now." };
}
