"use server";

import { formPhone } from "@/lib/dial-codes";
import { headers } from "next/headers";
import { ipHash } from "@/lib/erp/enquiry";
import { clean } from "@/lib/erp/labels";
import { indianMobile } from "@/lib/board";
import { isLang, type Lang } from "@/lib/lang";
import { SOCIAL } from "@/lib/i18n/social";
import { PLATFORMS, isPlatform, socialLink } from "@/lib/social";
import { WADIS } from "@/lib/wadis";
import { suggestPage, suggestedTooMuch } from "@/lib/erp/social";
import type { FormState } from "@/lib/erp/form-state";

/** Someone suggests a Pewe page: it waits for the office to check it. */
export async function sendPage(_: FormState, data: FormData): Promise<FormState> {
  const lang: Lang = isLang(data.get("lang")) ? (data.get("lang") as Lang) : "en";
  const t = SOCIAL[lang];
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) return { done: t.done };
  const errors: Record<string, string> = {};
  const platform = data.get("platform");
  if (!isPlatform(platform)) errors.platform = t.e.platform;
  const title = clean(data.get("title"), 80);
  if (!title || title.length < 2) errors.title = t.e.name;
  const url = isPlatform(platform) ? socialLink(data.get("url"), platform) : null;
  if (!url) errors.url = t.e.link(isPlatform(platform) ? PLATFORMS[platform].name : "");
  const wadiRaw = String(data.get("wadi") ?? "");
  const wadi = WADIS.some((w) => w.id === wadiRaw) ? wadiRaw : null;
  const whose = data.get("whose") === "other" ? "other" : "mine";
  const name = clean(data.get("name"), 40);
  if (!name || name.length < 2) errors.name = t.e.yourName;
  const phone = formPhone(data, indianMobile);
  if (!phone) errors.phone = t.e.mobile;
  if (Object.keys(errors).length) return { errors };
  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await suggestedTooMuch(ip)) return { error: t.e.many };
  await suggestPage({ platform: platform as never, title: title!, url: url!, wadi, whose, name: name!, phone: phone!, ip });
  return { done: t.done };
}
