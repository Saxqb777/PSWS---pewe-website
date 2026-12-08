"use server";

import { headers } from "next/headers";
import { ipHash } from "@/lib/erp/enquiry";
import { askForCard, askedTooMuch } from "@/lib/erp/cards";
import { clean } from "@/lib/erp/labels";
import { readEmail } from "@/lib/erp/board-read";
import { indianMobile } from "@/lib/board";
import { WADIS } from "@/lib/wadis";
import { CARD } from "@/lib/i18n/card";
import { isLang } from "@/lib/lang";
import type { FormState } from "@/lib/erp/form-state";

/** "Ask for my card": checked box by box; it waits for a committee member to make it. */
export async function askCard(_: FormState, data: FormData): Promise<FormState> {
  const langRaw = data.get("lang");
  const t = CARD[isLang(langRaw) ? langRaw : "en"];
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) return { done: t.done };

  const errors: Record<string, string> = {};
  const name = clean(data.get("name"), 60);
  if (!name || name.length < 2) errors.name = t.e.name;
  const title = clean(data.get("title"), 60);
  if (!title || title.length < 2) errors.title = t.e.title;
  const phone = indianMobile(data.get("phone"));
  if (!phone) errors.phone = t.e.phone;
  const waRaw = String(data.get("whatsapp") ?? "").trim();
  const whatsapp = waRaw ? indianMobile(waRaw) : null;
  if (waRaw && !whatsapp) errors.whatsapp = t.e.phone;
  const email = readEmail(data.get("email"));
  if (email === false) errors.email = t.e.email;
  const wadi = String(data.get("wadi") ?? "");
  if (!WADIS.some((w) => w.id === wadi)) errors.wadi = t.e.wadi;
  const note = clean(data.get("note"), 200);
  if (!note || note.length < 3) errors.note = t.e.note;
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await askedTooMuch(ip)) return { error: t.e.tooMany };
  await askForCard(
    {
      name: name!,
      name_mr: clean(data.get("name_mr"), 60),
      title,
      title_mr: clean(data.get("title_mr"), 60),
      business: clean(data.get("business"), 60),
      phone: phone!,
      whatsapp: whatsapp && whatsapp !== phone ? whatsapp : null,
      email: email || null,
      wadi,
      city: clean(data.get("city"), 40),
      note,
    },
    ip,
  );
  return { done: t.done };
}
