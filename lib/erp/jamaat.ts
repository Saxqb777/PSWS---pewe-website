import "server-only";
import { db, logChange } from "./db";
import type { User } from "./auth";

/**
 * The jamaat times at the village, as the office keeps them: fixed by the
 * committee and changed with the season, unlike the start times, which the
 * sun gives. Kept in erp_setting as namaz_fajr, namaz_zuhr, namaz_asr,
 * namaz_maghrib, namaz_isha, namaz_jumuah, and Friday's khutba as
 * khutba_jumuah. An empty one means "as the sun says" (Maghrib, usually).
 */

import { JAMAAT_NAMES, NO_JAMAAT, type Azaan, type Jamaat, type JamaatName } from "@/lib/namaz";

export { JAMAAT_NAMES };
export type { Azaan, Jamaat, JamaatName };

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

/** The jamaat times, with the azaan times (erp_setting azaan_fajr … azaan_jumuah) riding along. */
export async function jamaatTimes(): Promise<Jamaat> {
  try {
    const rows = await db()`SELECT key, value FROM erp_setting WHERE key LIKE 'namaz_%' OR key LIKE 'azaan_%' OR key = 'khutba_jumuah'`;
    const j: Jamaat = { ...EMPTY };
    const azaan: Azaan = {};
    for (const r of rows) {
      const key = String(r.key);
      if (key === "khutba_jumuah") {
        j.khutba = r.value ? String(r.value) : null;
        continue;
      }
      const isAzaan = key.startsWith("azaan_");
      const name = key.replace(/^(namaz|azaan)_/, "") as JamaatName;
      if (!JAMAAT_NAMES.includes(name)) continue;
      const v = r.value ? String(r.value) : null;
      if (isAzaan) azaan[name] = v;
      else j[name] = v;
    }
    if (Object.values(azaan).some(Boolean)) j.azaan = azaan;
    return j;
  } catch {
    return { ...EMPTY };
  }
}

export async function saveJamaat(u: User, j: Jamaat) {
  for (const name of JAMAAT_NAMES) {
    for (const [key, value] of [[`namaz_${name}`, j[name]], [`azaan_${name}`, j.azaan?.[name] ?? null]] as const) {
      await db()`
        INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${key}, ${value}, now(), ${u.id})
        ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
    }
  }
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES ('khutba_jumuah', ${j.khutba ?? null}, now(), ${u.id})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  await logChange(u.id, "changed", "setting", 0,
    `Namaz times: ${JAMAAT_NAMES.map((n) => `${JAMAAT_LABEL[n]} azaan ${j.azaan?.[n] ?? "as the sun says"}, jamaat ${j[n] ?? "as the sun says"}`).join("; ")}; Jumu'ah khutba ${j.khutba ?? "not given"}`);
}
