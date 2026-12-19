"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { getEntry, makeCollect, makesLinks, markEntry, seesLinks, setCollectOpen } from "@/lib/erp/collect";
import { clean, cleanLong, handlesMoney, toPaise, todayIST } from "@/lib/erp/labels";
import { type FormState } from "@/lib/erp/form-state";

export async function makeCollectAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser();
  if (!(await makesLinks(u))) return { error: "You have not been given collection links yet. Ask the website owner." };
  const errors: Record<string, string> = {};
  const title = clean(data.get("title"), 80);
  if (!title || title.length < 3) errors.title = "What the collection is for, e.g. Carpet for the hall.";
  const about = cleanLong(data.get("about"), 800);
  const eachRaw = String(data.get("each") ?? "").trim();
  const each_paise = eachRaw ? toPaise(eachRaw) : null;
  if (eachRaw && !each_paise) errors.each = "Rupees, numbers only.";
  const targetRaw = String(data.get("target") ?? "").trim();
  const target_paise = targetRaw ? toPaise(targetRaw) : null;
  if (targetRaw && !target_paise) errors.target = "Rupees, numbers only.";
  const ends_on = String(data.get("ends_on") ?? "").trim() || null;
  if (ends_on && (!/^\d{4}-\d{2}-\d{2}$/.test(ends_on) || ends_on < todayIST())) errors.ends_on = "Today or a later day.";
  if (Object.keys(errors).length) return { errors };
  const c = await makeCollect(u, {
    title: title!,
    about,
    each_paise,
    target_paise,
    ends_on,
    close_when_full: data.get("close_when_full") === "on",
  });
  revalidatePath("/erp/collect");
  redirect(`/erp/collect/${c.id}?new=1`);
}

export async function openCloseAction(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser();
  if (!(await makesLinks(u))) return { error: "Only those who make collection links can do this." };
  const open = data.get("to") === "open";
  const ends_on = String(data.get("ends_on") ?? "").trim() || null;
  if (open && ends_on && (!/^\d{4}-\d{2}-\d{2}$/.test(ends_on) || ends_on < todayIST())) return { errors: { ends_on: "Today or a later day." } };
  await setCollectOpen(u, id, open, ends_on);
  revalidatePath(`/erp/collect/${id}`);
  return { done: open ? "Open again." : "Closed. New people cannot give now; commitments can still be paid." };
}

/** Not found in the bank (the Accountant), or a commitment that will not come (whoever makes the links). */
export async function markEntryAction(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser();
  const e = await getEntry(id);
  if (!e) return { error: "Not found." };
  const to = data.get("to") === "dropped" ? "dropped" : "not_found";
  if (to === "not_found" && !handlesMoney(u)) return { error: "Only the Accountant marks a payment not found." };
  if (to === "dropped" && !(await seesLinks(u))) return { error: "Not allowed." };
  await markEntry(u, id, to, clean(data.get("note"), 200));
  // the red counts on the menu change too
  revalidatePath("/erp", "layout");
  return { done: to === "dropped" ? "Marked as not coming." : "Marked not found. Ring them to check." };
}
