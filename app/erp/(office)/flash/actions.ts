"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { addFlash, flashHref, removeFlash, OFFICE_FLASH_KINDS, type OfficeFlashKind } from "@/lib/erp/flash-office";
import { clean } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";

const HOURS = [2, 6, 12, 24, 48, 72];

/** The office puts a flash at the top of the front page until the hour it picks. */
export async function saveFlash(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const kind = OFFICE_FLASH_KINDS.find((k) => k === data.get("kind")) as OfficeFlashKind | undefined;
  const text = clean(data.get("text"), 200);
  const rawHref = String(data.get("href") ?? "").trim();
  const href = flashHref(rawHref);
  const hours = Number(data.get("hours"));
  const errors: Record<string, string> = {};
  if (!kind) errors.kind = "Pick one of the three.";
  if (!text || text.length < 3) errors.text = "Write the flash in a line or two.";
  if (rawHref && !href) errors.href = "Only a page of this website, starting with /, like /board or /namaz.";
  if (!HOURS.includes(hours)) errors.hours = "Pick how long it stays up.";
  if (Object.keys(errors).length) return { errors };
  await addFlash(u, { kind: kind!, text: text!, href, hours, push: data.get("push") === "on" });
  revalidatePath("/");
  revalidatePath("/erp/flash");
  // worded so it stays true after the flash is taken down: this form stays on the page
  return { done: "Put up. It shows under Up now, where you can take it down." };
}

/** Take one flash down before its hour. */
export async function takeDownFlash(data: FormData): Promise<void> {
  const u = await requireUser("editor");
  const id = Number(data.get("id"));
  if (!Number.isInteger(id) || id < 1) return;
  await removeFlash(u, id);
  revalidatePath("/");
  revalidatePath("/erp/flash");
}
