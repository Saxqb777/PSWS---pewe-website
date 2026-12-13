"use server";

import { formPhone } from "@/lib/dial-codes";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { ipHash } from "@/lib/erp/enquiry";
import { clean } from "@/lib/erp/labels";
import { anyMobile } from "@/lib/board";
import { isLang, type Lang } from "@/lib/lang";
import { PICK } from "@/lib/i18n/cricket-pick";
import { pickMatches, pickedTooMuch, savePick } from "@/lib/erp/cricket-pick";
import type { FormState } from "@/lib/erp/form-state";

/** "Who will win?": a guess on each open match the person ticked, with one name and one mobile. */
export async function sendPicks(_: FormState, data: FormData): Promise<FormState> {
  const lang: Lang = isLang(data.get("lang")) ? (data.get("lang") as Lang) : "en";
  const t = PICK[lang];
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) return { done: t.done("") };
  const open = (await pickMatches()).filter((m) => m.open);
  if (!open.length) return { error: t.eClosed };
  const chosen: { key: string; title: string; team: string }[] = [];
  for (const m of open) {
    const v = data.get(`pick:${m.key}`);
    if (typeof v === "string" && (m.teams as string[]).includes(v)) chosen.push({ key: m.key, title: m.title, team: v });
  }
  const errors: Record<string, string> = {};
  if (!chosen.length) errors[`pick:${open[0].key}`] = t.eTeam;
  const name = clean(data.get("name"), 40);
  if (!name || name.length < 2) errors.name = t.eName;
  const phone = formPhone(data, anyMobile);
  if (!phone) errors.phone = t.eMobile;
  if (Object.keys(errors).length) return { errors };
  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await pickedTooMuch(ip)) return { error: t.eMany };
  for (const c of chosen) await savePick({ ...c, name: name!, phone: phone!, ip });
  revalidatePath("/cricket");
  return { done: t.done(chosen.map((c) => c.team).join(", ")) };
}
