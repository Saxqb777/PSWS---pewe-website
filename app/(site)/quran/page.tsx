import type { Metadata } from "next";
import { Amiri_Quran } from "next/font/google";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { QURAN } from "@/lib/i18n/media";
import { PageTools } from "@/components/site/page-tools";
import { QuranReader } from "@/components/site/quran-reader";
import { Khatam } from "@/components/site/khatam";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import m from "@/components/site/media.module.css";

/** A face made for the Quran's own marks, so every phone shows the text whole; only this page loads it. */
const quranFont = Amiri_Quran({ weight: "400", subsets: ["arabic"], variable: "--font-quran", display: "swap" });

export const metadata: Metadata = {
  title: "The Holy Quran",
  description: "Listen to the Quran recited by Mishary Rashid Alafasy and read it with Urdu, Hindi or English translation; save surahs on the phone for no internet.",
};

/** The Quran: listen, read, and keep surahs on the phone for when there is no internet. */
export default async function QuranPage({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const lang = await pageLang((await searchParams).lang);
  const t = QURAN[lang];
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <section className={`${pewe.section} ${p.head} ${dl.head} ${quranFont.variable}`}>
      <PageTools lang={lang} guide={t.guide} />
      <div {...say}>
        <p className={pewe.eyebrow}>{t.eyebrow}</p>
        <h1 className={`${p.title} ${m.quranTitle}`}>
          {t.title} <em>{t.titleEm}</em>
        </h1>
        <QuranReader t={t} lang={lang} />
        {/* the village's Khatam: all 30 juz by name, each free one ready to take */}
        <div className={m.khatamBlock}>
          <Khatam lang={lang} full />
        </div>
      </div>
    </section>
  );
}
