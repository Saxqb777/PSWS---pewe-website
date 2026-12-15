import "server-only";
import type { Lang } from "@/lib/lang";

/**
 * The ayah of the day on the front page: the same one for everyone in Pewe
 * each day, from a short list of well-known ayat of hope, patience,
 * gratitude and dua. The words come from the same Quran service as the
 * Quran page (Uthmani text and the reader's translations), kept for a day.
 * No answer, no ayah: the page never waits on it.
 */

const AYAT = [
  "2:152", "2:153", "2:186", "2:201", "3:8", "3:139", "3:173", "3:200", "7:23", "9:51",
  "11:115", "12:87", "13:28", "14:7", "16:128", "17:24", "17:80", "18:10", "20:25", "20:114",
  "21:87", "23:118", "25:74", "29:69", "33:41", "39:53", "40:60", "47:7", "49:10", "55:13",
  "65:3", "73:8", "93:5", "94:5", "94:6", "2:45",
];

/** On a Friday, from Surah Al-Kahf. */
const FRIDAY = "18:10";

/** The translation each language reads, as on the Quran page; Marathi reads the Hindi, Arabic the plain tafsir (al-Muyassar). */
const EDITION: Record<Lang, string> = { en: "en.sahih", hn: "en.sahih", hi: "hi.hindi", mr: "hi.hindi", ur: "ur.jalandhry", ar: "ar.muyassar" };

export interface AyahOfDay {
  ref: string;
  surah: number;
  ayah: number;
  /** the ayah's number in the whole Quran, for its recitation */
  global: number;
  surahName: string;
  surahArabic: string;
  arabic: string;
  meaning: string;
}

/** Today's ayah in India time; the same all day for everyone. */
export function ayahRefToday(now = new Date()): string {
  const ist = new Date(now.getTime() + 330 * 60000);
  if (ist.getUTCDay() === 5) return FRIDAY;
  const day = Math.floor(ist.getTime() / 86400000);
  return AYAT[day % AYAT.length];
}

export async function ayahOfDay(lang: Lang, now = new Date()): Promise<AyahOfDay | null> {
  const ref = ayahRefToday(now);
  try {
    const r = await fetch(`https://api.alquran.cloud/v1/ayah/${ref}/editions/quran-uthmani,${EDITION[lang]}`, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
    });
    if (!r.ok) return null;
    const j = (await r.json()) as {
      data?: { number: number; text: string; numberInSurah: number; surah: { number: number; name: string; englishName: string } }[];
    };
    const [ar, tr] = j.data ?? [];
    if (!ar?.text || !tr?.text) return null;
    return {
      ref,
      surah: ar.surah.number,
      ayah: ar.numberInSurah,
      global: ar.number,
      surahName: ar.surah.englishName,
      surahArabic: ar.surah.name.replace(/^سُورَةُ\s*/, ""),
      arabic: ar.text,
      meaning: tr.text,
    };
  } catch {
    return null;
  }
}
