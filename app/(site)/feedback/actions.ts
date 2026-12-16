"use server";

import { headers } from "next/headers";
import { formPhone } from "@/lib/dial-codes";
import { ipHash } from "@/lib/erp/enquiry";
import { clean, cleanLong } from "@/lib/erp/labels";
import { anyMobile } from "@/lib/board";
import { isLang, type Lang } from "@/lib/lang";
import { FEEDBACK } from "@/lib/i18n/feedback";
import { saveLike, saveNote, sentTooMuch } from "@/lib/erp/feedback";
import type { FormState } from "@/lib/erp/form-state";

/** The thumbs-up in the top bar: a like, or a note that becomes a ticket for the website owner. */

const pageOf = (raw: unknown) => {
  const s = String(raw ?? "");
  return s.startsWith("/") ? s.slice(0, 120) : null;
};
const ipNow = async () => ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);

export async function sendLike(page: string, lang: string): Promise<void> {
  const ip = await ipNow();
  // past a few from one connection in a day, they are thanked and not counted again
  if (await sentTooMuch("like", ip)) return;
  await saveLike({ page: pageOf(page), lang: isLang(lang) ? lang : "en", ip });
}

export async function sendNote(_: FormState, data: FormData): Promise<FormState> {
  const lang: Lang = isLang(data.get("lang")) ? (data.get("lang") as Lang) : "en";
  const t = FEEDBACK[lang];
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) return { done: t.done };
  const errors: Record<string, string> = {};
  const note = cleanLong(data.get("note"), 2000);
  if (!note || note.length < 3) errors.note = t.eNote;
  const name = clean(data.get("name"), 60);
  // the mobile is only for those who want a reply
  const typed = String(data.get("phone") ?? "").trim();
  const phone = typed ? formPhone(data, anyMobile) : null;
  if (typed && !phone) errors.phone = t.eMobile;
  if (Object.keys(errors).length) return { errors };
  const ip = await ipNow();
  if (await sentTooMuch("note", ip)) return { error: t.eMany };
  await saveNote({ note: note!, name, phone, page: pageOf(data.get("page")), lang, ip });
  return { done: t.done };
}
