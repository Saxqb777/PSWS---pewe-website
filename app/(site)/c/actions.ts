"use server";

import { placeWithCountry } from "@/lib/place-country";
import { formPhone } from "@/lib/dial-codes";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { ipHash } from "@/lib/erp/enquiry";
import { addEntry, collectByCode, entryByToken, gaveTooMuch, payPromise, type Entry } from "@/lib/erp/collect";
import { pictureBytes } from "@/lib/erp/files";
import { clean, toPaise, todayIST } from "@/lib/erp/labels";
import { indianMobile } from "@/lib/board";
import { COLLECT, type CollectLang } from "@/lib/i18n/collect";
import type { FormState } from "@/lib/erp/form-state";

const words = (data: FormData) => {
  const l = String(data.get("lang") ?? "");
  return COLLECT[(l === "hn" || l === "ur" ? l : "en") as CollectLang];
};

/** The giver's own link is remembered on their phone, so opening the shared link again finds their commitment. */
export const keptKey = async (code: string) => `psws_c_${code}`;

const METHODS = ["upi", "bank", "cash"] as const;

/** What was paid: how, the reference, the day; and the screenshot, needed unless it was cash in hand. */
async function readPayment(data: FormData, t: ReturnType<typeof words>, errors: Record<string, string>) {
  const m = String(data.get("method") ?? "");
  const method = (METHODS as readonly string[]).includes(m) ? (m as Entry["method"]) : "upi";
  const reference = clean(data.get("reference"), 40)?.toUpperCase() ?? null;
  const paid_on = String(data.get("paid_on") ?? "").trim() || todayIST();
  const twoMonths = new Date(Date.now() + 330 * 60000 - 62 * 864e5).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paid_on) || paid_on > todayIST() || paid_on < twoMonths) errors.paid_on = t.e.paidOn;
  const shot = data.get("shot");
  const pic = await pictureBytes(shot, { papers: true });
  if (pic && "error" in pic) errors.shot = pic.error;
  else if (!pic && method !== "cash") errors.shot = t.e.shot;
  return { method, reference, paid_on, shot: pic ? shot : null };
}

/** "I have paid" or "I will pay later", from the shared link, with no login. */
export async function giveAction(code: string, _: FormState, data: FormData): Promise<FormState> {
  const t = words(data);
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) return { done: t.donePaid };
  const c = await collectByCode(code);
  if (!c || c.status !== "open") return { error: t.e.closed };

  const errors: Record<string, string> = {};
  const name = clean(data.get("name"), 60);
  if (!name || name.length < 2) errors.name = t.e.name;
  const phone = formPhone(data, indianMobile);
  if (!phone) errors.phone = t.e.phone;
  const place = placeWithCountry(clean(data.get("place"), 40))?.slice(0, 60) ?? null;
  const amount_paise = toPaise(data.get("amount"));
  if (!amount_paise || amount_paise > 10_00_000 * 100) errors.amount = t.e.amount;
  const paid = data.get("mode") === "paid";
  let pay_by: string | null = null;
  let pay: Awaited<ReturnType<typeof readPayment>> | null = null;
  if (paid) pay = await readPayment(data, t, errors);
  else {
    pay_by = String(data.get("pay_by") ?? "").trim() || null;
    if (pay_by && (!/^\d{4}-\d{2}-\d{2}$/.test(pay_by) || pay_by < todayIST())) errors.pay_by = t.e.payBy;
  }
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await gaveTooMuch(ip)) return { error: t.e.tooMany };
  const e = await addEntry(
    c,
    {
      name: name!,
      phone: phone!,
      place,
      amount_paise: amount_paise!,
      paid,
      pay_by,
      method: pay?.method ?? null,
      reference: pay?.reference ?? null,
      paid_on: pay?.paid_on ?? null,
    },
    ip,
    pay?.shot ?? null,
  );
  (await cookies()).set(await keptKey(code), e.token, { path: "/c", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
  redirect(`/c/${code}/${e.token}?new=1&lang=${String(data.get("lang") ?? "en")}`);
}

/** A commitment kept: the giver opens their own link and adds the payment. */
export async function payAction(code: string, token: string, _: FormState, data: FormData): Promise<FormState> {
  const t = words(data);
  const c = await collectByCode(code);
  const e = c ? await entryByToken(c.id, token) : null;
  if (!c || !e) return { error: t.e.closed };
  const errors: Record<string, string> = {};
  const amount_paise = toPaise(data.get("amount"));
  if (!amount_paise || amount_paise > 10_00_000 * 100) errors.amount = t.e.amount;
  const pay = await readPayment(data, t, errors);
  if (Object.keys(errors).length) return { errors };
  await payPromise(c, e, { method: pay.method, reference: pay.reference, paid_on: pay.paid_on, amount_paise: amount_paise! }, pay.shot);
  redirect(`/c/${code}/${token}?paid=1&lang=${String(data.get("lang") ?? "en")}`);
}
