"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { saveSiteMessage } from "@/lib/erp/notices";
import { clean } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";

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
  if (Object.keys(errors).length) return { errors };
  await saveSiteMessage(u, { text: text!, urgent: data.get("urgent") === "on", until, at: new Date().toISOString() });
  revalidatePath("/", "layout");
  return { done: "Saved. Every page of the website shows it now." };
}
