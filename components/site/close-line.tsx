import { Go } from "@/components/site/go";
import { ayahOfDay } from "@/lib/ayah-of-day";
import { inTime } from "@/lib/in-time";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import r from "./related.module.css";

const WORDS: Record<Lang, string> = { en: "From the Quran", hn: "Quran se", hi: "क़ुरआन से", mr: "कुरआनमधून", ur: "قرآن سے", ar: "من القرآن" };

/** The last line of every page: the day's ayah, in the reader's language, between brass rules. None if it does not come quickly. */
export async function CloseLine({ lang }: { lang: Lang }) {
  const a = await inTime(ayahOfDay(lang), 1500, null);
  if (!a) return null;
  return (
    <aside className={r.close} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <p className={r.closeK}>{WORDS[lang]}</p>
      <q className={r.verse}>{a.meaning}</q>
      <p className={r.ref}>
        <Go href={`/quran#${a.surah}`}>
          {a.surahName} <bdi dir="ltr">{`${a.surah}:${a.ayah}`}</bdi>
        </Go>
      </p>
    </aside>
  );
}
