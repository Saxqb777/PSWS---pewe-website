"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { saveSiteMessage } from "@/lib/erp/notices";
import { saveOfficeReminder } from "@/lib/erp/reminder";
import { isHijriShift, saveHijriShift } from "@/lib/erp/hijri-shift";
import { clean } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";

/** Today in Pewe, as 2026-12-10. */
const todayIso = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** The committee puts a message on every page of the website, until its last day; an urgent one flashes in red. */
export async function saveMessage(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  if (data.get("remove") === "1") {
    await saveSiteMessage(u, null);
    revalidatePath("/", "layout");
    return { done: "Taken down. The website shows no message now." };
  }
  const text = clean(data.get("text"), 200);
  const until = String(data.get("until") ?? "").trim();
  const errors: Record<string, string> = {};
  if (!text || text.length < 3) errors.text = "Write the message in a line or two.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) errors.until = "Pick the last day it shows.";
  else if (until < todayIso()) errors.until = "That day has gone. Pick today or a day after it.";
  if (Object.keys(errors).length) return { errors };
  await saveSiteMessage(u, { text: text!, urgent: data.get("urgent") === "on", until, at: new Date().toISOString() });
  revalidatePath("/", "layout");
  return { done: "Saved. Every page of the website shows it now." };
}

/** The office's own Islamic reminder on the front page, from its first day to its last; the built-in one shows on other days. */
export async function saveReminder(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  if (data.get("remove") === "1") {
    await saveOfficeReminder(u, null);
    revalidatePath("/");
    return { done: "Taken down. The front page shows the reminder for the day again." };
  }
  const title = clean(data.get("title"), 80);
  const text = clean(data.get("text"), 500);
  const from = String(data.get("from") ?? "").trim();
  const until = String(data.get("until") ?? "").trim();
  const errors: Record<string, string> = {};
  if (!title || title.length < 3) errors.title = "Give it a short heading, like: The first night of Rajab.";
  if (!text || text.length < 10) errors.text = "Write the reminder in a few lines.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from)) errors.from = "Pick the first day it shows.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) errors.until = "Pick the last day it shows.";
  else if (from && until < from) errors.until = "The last day cannot be before the first.";
  else if (until < todayIso()) errors.until = "That day has gone. Pick today or a day after it.";
  if (Object.keys(errors).length) return { errors };
  await saveOfficeReminder(u, { title: title!, text: text!, from, until, at: new Date().toISOString() });
  revalidatePath("/");
  return { done: "Saved. The front page shows it on those days." };
}

/** The Hijri date on the website, a day earlier or later than calculated, to match the moon as seen here. */
export async function saveHijri(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const n = Number(data.get("shift"));
  if (!isHijriShift(n)) return { errors: { shift: "Pick one of the three." } };
  await saveHijriShift(u, n);
  // every page that shows the Hijri date, Ramadan or the Islamic reminder
  revalidatePath("/", "layout");
  return { done: "Saved. The website shows this Hijri date now." };
}
