/**
 * The janaza time, read from a death notice's "where and when": after which
 * namaz, and the clock time, if the notice says so for today. Nothing else
 * is read from it (never a name). No imports, so a plain test can run it:
 * scripts/test/janaza-time.test.mjs.
 */

/** The five namaz a janaza can be after. */
export type AfterNamaz = "Fajr" | "Zuhr" | "Asr" | "Maghrib" | "Isha";

/** A word on its own: no letter or mark of the same word just before or after it (\b only knows English letters). */
const word = (alts: string) => new RegExp(`(?<![\\p{L}\\p{M}])(?:${alts})(?![\\p{L}\\p{M}])`, "iu");

/** In English as whole words; in the other scripts as written, since Marathi joins "नंतर" on ("जोहरनंतर"). */
const NAMAZ_SAID: [AfterNamaz, RegExp][] = [
  ["Fajr", /\b(fajr|fajar)\b|फ़ज्र|फज्र|फजर|فجر/i],
  ["Zuhr", /\b(zuhr|zohr|zohar|zuhar|dhuhr|duhr)\b|ज़ुहर|जुहर|ज़ोहर|जोहर|ظہر|ظهر/i],
  ["Asr", /\b(asr|asar)\b|अस्र|असर|عصر/i],
  ["Maghrib", /\b(maghrib|magrib|mughrib)\b|मग़रिब|मगरिब|मगरीब|مغرب/i],
  ["Isha", /\b(isha|esha)\b|इशा|ईशा|عشاء|عشا/i],
];

/**
 * Another day named in the notice ("tomorrow", "kal"): then no time is said,
 * only that there is a notice. As whole words only: "कल" is inside
 * "निकलेगा" and "کل" inside "نکلے", and those are the usual way to say it.
 */
const OTHER_DAY = word("tomorrow|kal|kaal|parso|parson|उद्या|कल|परसों|परवा|کل|پرسوں");

/** "after Zuhr", "4:30 pm", "16:30" in the notice's "where and when": what can be said of the time, nothing else. */
export function janazaTime(field: string | null): { after: AfterNamaz | null; clock: string | null } {
  const s = (field ?? "").normalize("NFC");
  if (!s || OTHER_DAY.test(s)) return { after: null, clock: null };
  const after = NAMAZ_SAID.find(([, rx]) => rx.test(s))?.[0] ?? null;
  let clock: string | null = null;
  const ampm = /\b(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?\s?m\.?|p\.?\s?m\.?)(?![a-z])/i.exec(s);
  if (ampm) {
    const h = Number(ampm[1]);
    const m = Number(ampm[2] ?? 0);
    if (h >= 1 && h <= 12 && m < 60) clock = `${h}:${String(m).padStart(2, "0")} ${/^p/i.test(ampm[3]) ? "pm" : "am"}`;
  } else {
    // a 24-hour time is only sure past noon: "16:30"
    const h24 = /\b(1[3-9]|2[0-3])[:.]([0-5]\d)\b/.exec(s);
    if (h24) clock = `${Number(h24[1]) - 12}:${h24[2]} pm`;
  }
  return { after, clock };
}
