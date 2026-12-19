"use server";

import { after } from "next/server";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ipHash } from "@/lib/erp/enquiry";
import { CARD_EDIT_COOKIE, fillMarathi, inMarathi, openCardEdit, readPin, saveCardEdit } from "@/lib/erp/cards";
import { readHandle, socialOf, type Social, type SocialKind } from "@/lib/socials";
import { clean } from "@/lib/erp/labels";
import { readEmail } from "@/lib/erp/board-read";
import { indianMobile } from "@/lib/board";
import { formPhone } from "@/lib/dial-codes";
import { WADIS } from "@/lib/wadis";
import { CARD } from "@/lib/i18n/card";
import { isLang } from "@/lib/lang";
import type { FormState } from "@/lib/erp/form-state";

// wrong tries from one connection, kept only in this server's memory: ten in a quarter of an hour.
// The lasting guard is on the card itself (five wrong PINs close it for an hour).
const TRIES = new Map<string, number[]>();
const MOST_TRIES = 10;
const TRY_WINDOW = 15 * 60_000;

function triedTooMuch(ip: string | null): boolean {
  if (!ip) return false;
  const recent = (TRIES.get(ip) ?? []).filter((at) => at > Date.now() - TRY_WINDOW);
  if (recent.length) TRIES.set(ip, recent);
  else TRIES.delete(ip);
  return recent.length >= MOST_TRIES;
}

function countTry(ip: string | null) {
  if (!ip) return;
  // the list never grows without end
  if (TRIES.size > 5000) TRIES.clear();
  TRIES.set(ip, [...(TRIES.get(ip) ?? []), Date.now()]);
}

/** Step 1: the mobile number on the card and its PIN. Right: a pass for 30 minutes, and the card's boxes open. */
export async function openMyCard(_: FormState, data: FormData): Promise<FormState> {
  const langRaw = data.get("lang");
  const lang = isLang(langRaw) ? langRaw : "en";
  const t = CARD[lang];
  // one line for everything that can be wrong, so nobody learns whether a number has a card
  const wrong = { error: `${t.edit.wrong} ${t.edit.noPin}` };
  // a box no person can see: a machine that fills it gets the same answer as a wrong PIN
  if (String(data.get("website") ?? "")) return wrong;

  const errors: Record<string, string> = {};
  const phone = formPhone(data, indianMobile);
  if (!phone) errors.phone = t.e.phone;
  const pin = readPin(data.get("pin"));
  if (!pin) errors.pin = t.e.pin;
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (triedTooMuch(ip)) return { error: t.edit.tooMany };
  const pass = await openCardEdit(phone!, pin!);
  if (!pass) {
    countTry(ip);
    return wrong;
  }
  (await cookies()).set(CARD_EDIT_COOKIE, pass.token, {
    httpOnly: true,
    // always over https on the live site; plain http only on a developer's own machine
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/card",
    expires: pass.expires,
  });
  redirect(`/card/edit?lang=${lang}`);
}

/** Step 2: the owner's changes, straight onto the card. The name and the mobile number are not theirs to change here. */
export async function saveMyCard(_: FormState, data: FormData): Promise<FormState> {
  const langRaw = data.get("lang");
  const lang = isLang(langRaw) ? langRaw : "en";
  const t = CARD[lang];

  const errors: Record<string, string> = {};
  const title = clean(data.get("title"), 60);
  if (title && title.length < 2) errors.title = t.e.title;
  const waRaw = String(data.get("whatsapp") ?? "").trim();
  const whatsapp = waRaw ? formPhone(data, indianMobile, "whatsapp", "wa_cc") : null;
  if (waRaw && !whatsapp) errors.whatsapp = t.e.phone;
  const email = readEmail(data.get("email"));
  if (email === false) errors.email = t.e.email;
  const wadiRaw = String(data.get("wadi") ?? "");
  const wadi = wadiRaw ? wadiRaw : null;
  if (wadi && !WADIS.some((w) => w.id === wadi)) errors.wadi = t.e.wadi;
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
  // a new PIN only when the box is filled
  const pinRaw = String(data.get("new_pin") ?? "").trim();
  const newPin = pinRaw ? readPin(pinRaw) : null;
  if (pinRaw && !newPin) errors.new_pin = t.e.pin;
  if (Object.keys(errors).length) return { errors };

  const token = (await cookies()).get(CARD_EDIT_COOKIE)?.value;
  const saved = token
    ? await saveCardEdit(
        token,
        {
          title: title || null,
          title_mr: inMarathi(clean(data.get("title_mr"), 60)),
          business: clean(data.get("business"), 60),
          business_mr: inMarathi(clean(data.get("business_mr"), 60)),
          socials: socials.slice(0, 6),
          whatsapp,
          email: email || null,
          wadi,
          city: clean(data.get("city"), 40),
        },
        newPin,
      )
    : null;
  // the 30 minutes ran out, or the card was taken down meanwhile: back to the number and the PIN
  if (!saved) redirect(`/card/edit?lang=${lang}&over=1`);
  const page = saved.code ? `/card/${saved.code}` : null;
  if (page) revalidatePath(page);
  // Marathi emptied because its English changed is written again, once the form has answered
  after(() => fillMarathi(saved.id).catch(() => {}));
  // a new number each time, so the page shows the saved card afresh
  redirect(`/card/edit?lang=${lang}&saved=${Date.now().toString(36)}`);
}
