import type { Metadata } from "next";
import { Amiri_Quran } from "next/font/google";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { QURAN } from "@/lib/i18n/media";
import { PageHead } from "@/components/site/page-head";
import { QuranReader } from "@/components/site/quran-reader";
import { Khatam } from "@/components/site/khatam";
import { KhatamGroups } from "@/components/site/khatam-groups";
import pewe from "@/components/pewe/pewe.module.css";
import p from "@/components/site/pages.module.css";
import dl from "@/components/site/daily.module.css";
import m from "@/components/site/media.module.css";

/** A face made for the Quran's own marks, so every phone shows the text whole; only this page loads it. */
const quranFont = Amiri_Quran({ weight: "400", subsets: ["arabic"], variable: "--font-quran", display: "swap", preload: false });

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
    <>
      <PageHead lang={lang} title={t.title} em={t.titleEm} guide={t.guide} />
    <section className={`${pewe.section} ${p.head} ${dl.head} ${quranFont.variable}`}>
      <div {...say}>
        <QuranReader t={t} lang={lang} />
        {/* the village's Khatam: all 30 juz by name, each free one ready to take */}
        <div className={m.khatamBlock}>
          <Khatam lang={lang} full />
          {/* a khatam of their own: for a family, friends or a mohalla, shared by its link */}
          <KhatamGroups lang={lang} />
        </div>
      </div>
    </section>
    </>
  );
}
