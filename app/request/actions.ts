"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { addEnquiry, ipHash, tooMany } from "@/lib/erp/enquiry";
import { keepPicture } from "@/lib/erp/files";
import { KINDS, clean, cleanLong, isKey, normalPhone } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";

/** A request for help, from anyone, with no login. */
export async function sendRequest(_: FormState, data: FormData): Promise<FormState> {
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) redirect("/request?sent=1");

  const forElse = data.get("who") === "else";
  const errors: Record<string, string> = {};
  const name = clean(data.get("name"), 80);
  if (!name) errors.name = forElse ? "Their name, please." : "Your name, please. (Aapka naam)";
  const phone = normalPhone(data.get("phone"));
  if (!phone) errors.phone = "A mobile number the office can ring, e.g. 98123 45678.";
  const place = clean(data.get("place"), 60);
  const by_name = forElse ? clean(data.get("by_name"), 80) : null;
  if (forElse && !by_name) errors.by_name = "Your own name, so the office knows who wrote in.";
  const by_phone = forElse ? normalPhone(data.get("by_phone")) : null;
  const kind = data.get("kind");
  if (!isKey(KINDS, kind)) errors.kind = "Pick what the help is for. (Kis cheez ke liye?)";
  const details = cleanLong(data.get("details"), 2000);
  if (!details || details.length < 10) errors.details = "A few lines: what happened, and what is needed.";
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await tooMany(phone!, ip))
    return { error: "The office already has your request from today and will ring you. (Aaj ka request pahunch gaya hai.)" };

  const photo = await keepPicture(data.get("photo"), "enquiry", null);
  if (photo && "error" in photo) return { errors: { photo: photo.error } };

  await addEnquiry(
    { name: name!, phone: phone!, place, by_name, by_phone, kind: kind as keyof typeof KINDS, details: details!, photo_id: photo?.id ?? null },
    ip,
  );
  redirect("/request?sent=1");
}
