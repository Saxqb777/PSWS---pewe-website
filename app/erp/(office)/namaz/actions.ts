"use server";

import { revalidatePath } from "next/cache";
import { requireNamazKeeper } from "@/lib/erp/auth";
import { JAMAAT_LABEL, JAMAAT_NAMES, normalTime, saveJamaat, type Jamaat } from "@/lib/erp/jamaat";
import type { FormState } from "@/lib/erp/form-state";

/** The office sets the azaan and jamaat times; the front page shows them from then on. */
export async function saveNamaz(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireNamazKeeper();
  const errors: Record<string, string> = {};
  const j = { azaan: {} } as Jamaat & { azaan: NonNullable<Jamaat["azaan"]> };
  for (const name of JAMAAT_NAMES) {
    const raw = String(data.get(name) ?? "").trim();
    const t = normalTime(raw, name);
    if (raw && !t) errors[name] = `A time like 5:55 am, for ${JAMAAT_LABEL[name]}.`;
    j[name] = t;
    const rawA = String(data.get(`azaan_${name}`) ?? "").trim();
    const a = normalTime(rawA, name);
    if (rawA && !a) errors[`azaan_${name}`] = `A time like 5:55 am, for the ${JAMAAT_LABEL[name]} azaan.`;
    j.azaan[name] = a;
  }
  const rawK = String(data.get("khutba_jumuah") ?? "").trim();
  const k = normalTime(rawK, "jumuah");
  if (rawK && !k) errors.khutba_jumuah = "A time like 1:15 pm, for the Jumu'ah khutba.";
  j.khutba = k;
  if (Object.keys(errors).length) return { errors };
  await saveJamaat(u, j);
  revalidatePath("/");
  revalidatePath("/erp/namaz");
  return { done: "Saved. The front page shows these now." };
}
