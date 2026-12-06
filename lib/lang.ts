/**
 * The site's five languages: English, Hinglish (Hindi in Roman letters, as
 * the village types it), Hindi, Marathi and Urdu. Urdu runs right to left.
 * The reader's choice is kept in a cookie, so every daily page follows it;
 * ?lang= in a link wins, so a shared link opens in the language it was sent in.
 */

export const LANGS = ["en", "hn", "hi", "mr", "ur"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (x: unknown): x is Lang => typeof x === "string" && (LANGS as readonly string[]).includes(x);
export const LANG_NAMES: Record<Lang, string> = { en: "English", hn: "Hinglish", hi: "हिन्दी", mr: "मराठी", ur: "اردو" };
export const RTL: Record<Lang, boolean> = { en: false, hn: false, hi: false, mr: false, ur: true };
/** The language tag the browser is told, so it picks its fonts and spelling right. */
export const HTML_LANG: Record<Lang, string> = { en: "en", hn: "hi-Latn", hi: "hi", mr: "mr", ur: "ur" };
export const LANG_COOKIE = "psws_lang";

/** For dates: each language's own month and day names, with the digits kept as 1 2 3 so they read the same everywhere. */
const LOCALE: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN-u-nu-latn", mr: "mr-IN-u-nu-latn", ur: "ur-IN-u-nu-latn" };

/** "2026-12-12" → "Sat 12 Dec 2026" in English, "शनि, 12 दिस॰ 2026" in Hindi, and so on. */
export function dateIn(lang: Lang, iso: string, { year = true, long = false }: { year?: boolean; long?: boolean } = {}): string {
  if (!/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso;
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString(LOCALE[lang], {
    timeZone: "UTC",
    weekday: long ? "long" : "short",
    day: "numeric",
    month: long ? "long" : "short",
    ...(year ? { year: "numeric" } : {}),
  });
}
