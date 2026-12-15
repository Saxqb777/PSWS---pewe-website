/**
 * The site's five languages: English, Hinglish (Hindi in Roman letters, as
 * the village types it), Hindi, Marathi and Urdu. Urdu runs right to left.
 * The reader's choice is kept in a cookie, so every daily page follows it;
 * ?lang= in a link wins, so a shared link opens in the language it was sent in.
 */

export const LANGS = ["en", "hn", "hi", "mr", "ur", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);
export const LANG_NAMES: Record<Lang, string> = { en: "English", hn: "Hinglish", hi: "हिन्दी", mr: "मराठी", ur: "اردو", ar: "العربية" };
export const RTL: Record<Lang, boolean> = { en: false, hn: false, hi: false, mr: false, ur: true, ar: true };
/** The language tag the browser is told, so it picks its fonts and spelling right. */
export const HTML_LANG: Record<Lang, string> = { en: "en", hn: "hi-Latn", hi: "hi", mr: "mr", ur: "ur", ar: "ar" };
export const LANG_COOKIE = "psws_lang";

/** For dates: each language's own month and day names, with the digits kept as 1 2 3 so they read the same everywhere. */
const LOCALE: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN-u-nu-latn", mr: "mr-IN-u-nu-latn", ur: "ur-IN-u-nu-latn", ar: "ar-u-nu-latn" };

/** "2026-12-12" → "Sat 12 Dec 2026" in English, "शनि, 12 दिस॰ 2026" in Hindi, and so on. */
export function dateIn(
  lang: Lang,
  iso: string,
  { year = true, long = false, weekday = true }: { year?: boolean; long?: boolean; weekday?: boolean } = {},
): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString(LOCALE[lang], {
    timeZone: "UTC",
    ...(weekday ? { weekday: long ? "long" : "short" } : {}),
    day: "numeric",
    month: long ? "long" : "short",
    ...(year ? { year: "numeric" } : {}),
  });
}

const DURATION: Record<Lang, { h: string; m: string }> = {
  en: { h: "h", m: "min" },
  hn: { h: "ghanta", m: "min" },
  hi: { h: "घंटा", m: "मिनट" },
  mr: { h: "तास", m: "मिनिटे" },
  ur: { h: "گھنٹہ", m: "منٹ" },
  ar: { h: "ساعة", m: "دقيقة" },
};

/** 78 minutes → "1 h 18 min", "1 घंटा 18 मिनट", "1 گھنٹہ 18 منٹ": the words of the language, so Urdu never mixes Latin letters into its line. */
export function durationIn(lang: Lang, minutes: number): string {
  const d = DURATION[lang];
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} ${d.h} ${m} ${d.m}` : `${m} ${d.m}`;
}
