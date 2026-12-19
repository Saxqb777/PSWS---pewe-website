"use server";

import { after } from "next/server";
import { headers } from "next/headers";
import { ipHash } from "@/lib/erp/enquiry";
import { askForCard, askedTooMuch, fillMarathi, inMarathi, readPin } from "@/lib/erp/cards";
import { readHandle, socialOf, type Social, type SocialKind } from "@/lib/socials";
import { clean } from "@/lib/erp/labels";
import { readEmail } from "@/lib/erp/board-read";
import { indianMobile } from "@/lib/board";
import { formPhone } from "@/lib/dial-codes";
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
  // what you do, where, and the wadi are all optional; a box that is filled must make sense
  const title = clean(data.get("title"), 60);
  if (title && title.length < 2) errors.title = t.e.title;
  // any country's mobile, read for the country picked beside the box (India first)
  const phone = formPhone(data, indianMobile);
  if (!phone) errors.phone = t.e.phone;
  // four digits of their own choosing, to change the card later; kept only as a hash
  const pin = readPin(data.get("pin"));
  if (!pin) errors.pin = t.e.pin;
  const waRaw = String(data.get("whatsapp") ?? "").trim();
  const whatsapp = waRaw ? formPhone(data, indianMobile, "whatsapp", "wa_cc") : null;
  if (waRaw && !whatsapp) errors.whatsapp = t.e.phone;
  const email = readEmail(data.get("email"));
  if (email === false) errors.email = t.e.email;
  const wadiRaw = String(data.get("wadi") ?? "");
  const wadi = wadiRaw ? wadiRaw : null;
  if (wadi && !WADIS.some((w) => w.id === wadi)) errors.wadi = t.e.wadi;
  const note = clean(data.get("note"), 200);
  if (!note || note.length < 3) errors.note = t.e.note;
  // one or more social media handles: the site, and the handle or link typed for it
  const kinds = data.getAll("social_kind").map(String);
  const handles = data.getAll("social_handle");
  const socials: Social[] = [];
  kinds.forEach((k, i) => {
    const typed = String(handles[i] ?? "").trim();
    if (!typed || !socialOf(k)) return;
    const handle = readHandle(k as SocialKind, typed);
    if (handle) socials.push({ kind: k as SocialKind, handle });
    else errors.socials = t.e.social;
  });
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await askedTooMuch(ip)) return { error: t.e.tooMany };
  const id = await askForCard(
    {
      name: name!,
      name_mr: inMarathi(clean(data.get("name_mr"), 60)),
      title: title || null,
      title_mr: inMarathi(clean(data.get("title_mr"), 60)),
      business: clean(data.get("business"), 60),
      business_mr: inMarathi(clean(data.get("business_mr"), 60)),
      socials: socials.slice(0, 6),
      phone: phone!,
      whatsapp: whatsapp && whatsapp !== phone ? whatsapp : null,
      email: email || null,
      wadi,
      city: clean(data.get("city"), 40),
      note,
    },
    ip,
    pin!,
  );
  // one card for one mobile: a second ask, or a second tap, adds nothing
  if (id === null) return { error: t.e.already };
  // the Marathi side, written from the English for the boxes left empty, once the form has answered
  after(() => fillMarathi(id).catch(() => {}));
  return { done: t.done };
}
