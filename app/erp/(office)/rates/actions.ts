"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { checkRatesWithAI, saveFuelByOffice } from "@/lib/erp/rates";
import { checkCricketWithAI } from "@/lib/erp/cricket";
import { FUELS, FUEL_RANGE, type FuelKey } from "@/lib/rates";
import { clean } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";

const fresh = () => {
  revalidatePath("/erp/rates");
  revalidatePath("/rates");
};

/** Ask the AI now, instead of waiting for the 2nd of the month. */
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
