import { Go } from "@/components/site/go";
import { Suspense } from "react";
import { Amiri_Quran } from "next/font/google";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import type { TodayFacts } from "@/lib/erp/today";
import { ayahOfDay } from "@/lib/ayah-of-day";
import { QUICK_SURAHS, quickSurahName } from "@/lib/quran";
import { inTime } from "@/lib/in-time";
import { islamicDayNow } from "@/lib/islamic-day";
import { LIVE } from "@/lib/i18n/live";
import { QURAN_PART } from "@/lib/i18n/live-more";
import { GROUP_WORDS } from "@/lib/khatam-groups";
import { LabelRow } from "./label-row";
import l from "./shell.module.css";
import s from "./sections.module.css";

// the Quran's own letters for the whole ayah (the front page's own Arabic is cut to the prayer names);
// fetched only when the ayah is drawn, the same font as the Quran page
const quranFont = Amiri_Quran({ weight: "400", subsets: ["arabic"], variable: "--font-quran", display: "swap", preload: false });

// when the day's ayah cannot be fetched in time: Bismillah, the opening of Al-Faatiha, so the place is never empty
const BISMILLAH = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

/** The day's ayah from the fixed list (lib/ayah-of-day.ts); Bismillah if it does not come in time. It streams in, so the page never waits for it. */
async function Ayah({ lang, label }: { lang: Lang; label: string }) {
  const got = await inTime(ayahOfDay(lang), 4000, null);
  const a = got ?? { arabic: BISMILLAH, meaning: QURAN_PART[lang].bismillah, surah: 1, ayah: 1, surahName: "Al-Faatiha" };
  return (
    <div className={`${s.qAyah} ${quranFont.variable}`} data-reveal>
      <span className={l.mono}>{label}</span>
      <p className={s.qAr} lang="ar" dir="rtl">
        {a.arabic}
      </p>
      <p className={s.qMeaning}>{a.meaning}</p>
      <Go className={s.qRef} href={`/quran#${a.surah}`}>
        {a.surahName} <bdi dir="ltr">{`${a.surah}:${a.ayah}`}</bdi>
      </Go>
    </div>
  );
}

/**
 * 05, the Quran: the first part after the 3D village. The day's ayah (in
 * Arabic and the reader's language), then Read, Listen, Surah Al-Kahf on a
 * Friday, the surahs read most (one tap each), and the village Khatam's thirty juz.
 */
export function QuranPart({ lang, f, nowMs, khatamDone }: { lang: Lang; f: TodayFacts; nowMs: number; khatamDone: number | null }) {
  const w = LIVE[lang];
  const q = QURAN_PART[lang];
  const rtl = RTL[lang];
  const { friday } = islamicDayNow(new Date(nowMs), f.hijriShift);
  const done = khatamDone === null ? null : Math.max(0, Math.min(30, khatamDone));
  return (
    <section className={s.section} id="quran" data-section="5" data-name={w.sections[10]} data-tone="paper" aria-labelledby="quran-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={l.wrap}>
        <LabelRow n={5} name={w.sections[10]} status={friday ? q.friday : undefined} />
        <h2 className={`${s.h2} ${l.rise}`} id="quran-h" data-reveal-rise>
          <span>
            <span>{q.title}</span>
          </span>
        </h2>
        <div className={s.qPart}>
          <Suspense fallback={null}>
            <Ayah lang={lang} label={q.ayah} />
          </Suspense>
          <div className={s.qSide} data-reveal style={{ ["--i" as string]: 1 }}>
            <p className={s.qLine}>{q.line}</p>
            <div className={s.qBtns}>
              <Go className={`${l.btn} ${l.ink}`} href="/quran">
                {w.read}
              </Go>
              <Go className={`${l.btn} ${l.ghost} ${s.qGhost}`} href="/quran#listen">
                {w.listen}
              </Go>
              {friday && (
                <Go className={`${l.btn} ${l.acc}`} href="/quran#18">
                  {w.kahf}
                </Go>
              )}
            </div>
            <nav className={s.qQuick} aria-label={q.quick}>
              <span className={l.mono}>{q.quick}</span>
              <span>
                {QUICK_SURAHS.map((n) => (
                  <Go key={n} href={`/quran#${n}`} aria-current={n === 18 && friday ? "true" : undefined}>
                    {quickSurahName(lang, n)}
                  </Go>
                ))}
              </span>
            </nav>
            <Go className={s.khatam} href="/quran#khatam">
              <span className={s.juzLine}>
                <b>{w.khatam}</b>
                {done !== null && <span>{w.juzRead(done)}</span>}
              </span>
              <span className={s.juz} aria-hidden="true">
                {Array.from({ length: 30 }, (_, i) => (
                  <i key={i} className={done !== null && i < done ? s.read : undefined} />
                ))}
              </span>
            </Go>
            {/* a khatam of their own, for a family, friends or a mohalla */}
            <Go className={s.qGroups} href="/quran#groups">
              {GROUP_WORDS[lang].homeLink} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
            </Go>
          </div>
        </div>
      </div>
    </section>
  );
}
