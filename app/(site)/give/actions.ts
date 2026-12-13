"use server";

import { headers } from "next/headers";
import { ipHash } from "@/lib/erp/enquiry";
import { pictureBytes } from "@/lib/erp/files";
import { addPaidNote, paidTooMuch, referenceSent } from "@/lib/erp/paid";
import { clean, normalPhone, toPaise, todayIST } from "@/lib/erp/labels";
import { formPhone } from "@/lib/dial-codes";
import { isPaidFund } from "@/lib/paid";
import type { FormState } from "@/lib/erp/form-state";

/**
 * "I have paid", from the Donate page, with no login: who, a mobile for the
 * receipt, what for, how much, the reference and the day. The PSWS
 * Accountant finds it in the bank. Nothing here takes money.
 */
export async function sendPaidNote(_: FormState, data: FormData): Promise<FormState> {
  const thanks = "Received, thank you. The PSWS Accountant will find it in the bank and send your numbered receipt on WhatsApp.";
  if (String(data.get("website") ?? "")) return { done: thanks };
  const errors: Record<string, string> = {};
  const name = clean(data.get("name"), 80);
  if (!name) errors.name = "Your name, as it should be on the receipt.";
  const phone = formPhone(data, normalPhone);
  if (!phone) errors.phone = "A mobile number with WhatsApp, for the receipt.";
  const fund = data.get("fund");
  if (!isPaidFund(fund)) errors.fund = "What is it for? Pick one.";
  const amount_paise = toPaise(data.get("amount"));
  if (!amount_paise || amount_paise > 1_00_00_000 * 100) errors.amount = "The amount you paid, in rupees. Numbers only.";
  const reference = String(data.get("reference") ?? "").replace(/[\s-]+/g, "").toUpperCase();
  if (!/^[A-Z0-9]{6,30}$/.test(reference)) errors.reference = "The UPI reference (12 digits) or the bank's UTR, as on your payment screen.";
  const paid_on = String(data.get("paid_on") ?? "").trim() || todayIST();
  const yearAgo = new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(paid_on) || paid_on > todayIST() || paid_on < yearAgo) errors.paid_on = "The day you paid: today or a day before.";
  const shot = data.get("shot");
  if (shot && typeof shot !== "string" && shot.size > 0) {
    const pic = await pictureBytes(shot, { papers: true });
    if (pic && "error" in pic) errors.shot = pic.error;
  }
  if (Object.keys(errors).length) return { errors };
  if (await referenceSent(reference)) return { errors: { reference: "This reference has already been sent. The Accountant will find it; you do not need to send it again." } };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await paidTooMuch(ip)) return { error: "Too many have come from here today. Please send it on WhatsApp instead." };
  await addPaidNote({ name: name!, phone: phone!, fund: fund as never, amount_paise: amount_paise!, reference, paid_on }, ip, shot);
  return { done: thanks };
}
