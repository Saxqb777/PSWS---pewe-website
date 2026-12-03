import "server-only";
import { db, logChange } from "./db";
import type { User } from "./auth";

/**
 * The jamaat times at the village, as the office keeps them: fixed by the
 * committee and changed with the season, unlike the start times, which the
 * sun gives. Kept in erp_setting as namaz_fajr, namaz_zuhr, namaz_asr,
 * namaz_maghrib, namaz_isha, namaz_jumuah. An empty one means "as the sun
 * says" (Maghrib, usually).
 */

import { JAMAAT_NAMES, NO_JAMAAT, type Jamaat, type JamaatName } from "@/lib/namaz";

export { JAMAAT_NAMES };
export type { Jamaat, JamaatName };

export const JAMAAT_LABEL: Record<JamaatName, string> = {
  fajr: "Fajr",
  zuhr: "Zuhr",
  asr: "Asr",
  maghrib: "Maghrib",
  isha: "Isha",
  jumuah: "Jumu'ah (Friday)",
};

/** "5.55", "5:55", "5:55 am", "13:00" → "5:55 am"; null when it is not a time. Morning before Zuhr, else afternoon, when no am/pm is given. */
export function normalTime(raw: unknown, name: JamaatName): string | null {
  const s = String(raw ?? "").trim().toLowerCase();
  if (!s) return null;
  const m = /^(\d{1,2})[:.](\d{2})\s*(am|pm)?$/.exec(s);
  if (!m) return null;
  let h = Number(m[1]);
  const mm = Number(m[2]);
  if (h > 23 || mm > 59) return null;
  if (m[3]) {
    h = (h % 12) + (m[3] === "pm" ? 12 : 0);
  } else if (h <= 12) {
    // no am/pm: Fajr is in the morning, everything else after noon
    const morning = name === "fajr";
    if (!morning && h < 12) h += 12;
    if (morning && h === 12) h = 0;
  }
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

const EMPTY: Jamaat = NO_JAMAAT;

export async function jamaatTimes(): Promise<Jamaat> {
  try {
    const rows = await db()`SELECT key, value FROM erp_setting WHERE key LIKE 'namaz_%'`;
    const j: Jamaat = { ...EMPTY };
    for (const r of rows) {
      const name = String(r.key).replace("namaz_", "") as JamaatName;
      if (JAMAAT_NAMES.includes(name)) j[name] = r.value ? String(r.value) : null;
    }
    return j;
  } catch {
    return { ...EMPTY };
  }
}

export async function saveJamaat(u: User, j: Jamaat) {
  for (const name of JAMAAT_NAMES) {
    await db()`
      INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${`namaz_${name}`}, ${j[name]}, now(), ${u.id})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  }
  await logChange(u.id, "changed", "setting", 0,
    `Jamaat times: ${JAMAAT_NAMES.map((n) => `${JAMAAT_LABEL[n]} ${j[n] ?? "as the sun says"}`).join(", ")}`);
}
