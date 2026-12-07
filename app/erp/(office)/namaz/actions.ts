"use server";

import { revalidatePath } from "next/cache";
import { requireNamazKeeper } from "@/lib/erp/auth";
import { JAMAAT_LABEL, JAMAAT_NAMES, normalTime, saveJamaat, type Jamaat } from "@/lib/erp/jamaat";
import type { FormState } from "@/lib/erp/form-state";

/** The office sets the jamaat times; the front page shows them from then on. */
export async function saveNamaz(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireNamazKeeper();
  const errors: Record<string, string> = {};
  const j = {} as Jamaat;
  for (const name of JAMAAT_NAMES) {
    const raw = String(data.get(name) ?? "").trim();
    const t = normalTime(raw, name);
    if (raw && !t) errors[name] = `A time like 5:55 am, for ${JAMAAT_LABEL[name]}.`;
    j[name] = t;
  }
  if (Object.keys(errors).length) return { errors };
  await saveJamaat(u, j);
  revalidatePath("/");
  revalidatePath("/erp/namaz");
  return { done: "Saved. The front page shows these now." };
}
