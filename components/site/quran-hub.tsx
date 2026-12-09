"use client";

import { useEffect, useRef, useState } from "react";
import { SURAHS, ayahAudio } from "@/lib/quran";
import { LIVE_URL } from "@/lib/site";
import type { Lang } from "@/lib/lang";
import type { AyahOfDay } from "@/lib/ayah-of-day";
import { Khatam } from "./khatam";
import { ThingIcon } from "./thing-icon";
import { WaIcon } from "./contact-buttons";
import s from "./quran-hub.module.css";

const W: Record<Lang, { name: string; today: string; listen: string; pause: string; share: string; go: string; open: string; start: string; page: string; friday: string; quick: string; read: string; khatam: string; recite: string; was: string }> = {
  en: { name: "The Holy Quran", today: "Ayah of the day", listen: "Listen", pause: "Pause", share: "Share", go: "Continue reading", open: "Open", start: "Start reading", page: "page", friday: "Friday: read Surah Al-Kahf", quick: "Read now", read: "Read", khatam: "Khatam", recite: "Listen to the recitation", was: "You were reading" },
  hn: { name: "Quran Shareef", today: "Aaj ki ayat", listen: "Suniye", pause: "Rokiye", share: "Bhejiye", go: "Padhna jaari rakhiye", open: "Kholiye", start: "Padhna shuru kijiye", page: "safha", friday: "Jumma: Surah Al-Kahf padhiye", quick: "Abhi padhiye", read: "Padhiye", khatam: "Khatam", recite: "Tilawat suniye", was: "Aap padh rahe the" },
  hi: { name: "क़ुरआन शरीफ़", today: "आज की आयत", listen: "सुनिए", pause: "रोकिए", share: "भेजिए", go: "पढ़ना जारी रखिए", open: "खोलिए", start: "पढ़ना शुरू कीजिए", page: "सफ़्हा", friday: "जुमा: सूरह अल-कहफ़ पढ़िए", quick: "अभी पढ़िए", read: "पढ़िए", khatam: "ख़त्म", recite: "तिलावत सुनिए", was: "आप पढ़ रहे थे" },
  mr: { name: "कुरआन शरीफ", today: "आजची आयत", listen: "ऐका", pause: "थांबवा", share: "पाठवा", go: "पुढे वाचा", open: "उघडा", start: "वाचायला सुरुवात करा", page: "पान", friday: "जुम्मा: सूरा अल-कहफ वाचा", quick: "आत्ता वाचा", read: "वाचा", khatam: "खत्म", recite: "तिलावत ऐका", was: "तुम्ही वाचत होता" },
  ur: { name: "قرآنِ مجید", today: "آج کی آیت", listen: "سنیے", pause: "روکیے", share: "بھیجیے", go: "پڑھنا جاری رکھیے", open: "کھولیے", start: "پڑھنا شروع کیجیے", page: "صفحہ", friday: "جمعہ: سورۃ الکہف پڑھیے", quick: "ابھی پڑھیے", read: "پڑھیے", khatam: "ختم", recite: "تلاوت سنیے", was: "آپ پڑھ رہے تھے" },
};

/** The surahs read most in Pewe, one tap each. */
const QUICK = [36, 67, 18, 56, 55];
const QUICK_NAMES: Record<number, { deva: string; mr?: string }> = {
  36: { deva: "यासीन" },
  67: { deva: "अल-मुल्क" },
  18: { deva: "अल-कहफ़", mr: "अल-कहफ" },
  56: { deva: "अल-वाक़िआ", mr: "अल-वाकिआ" },
  55: { deva: "अर-रहमान" },
};
const surahName = (lang: Lang, n: number) =>
  lang === "ur" ? SURAHS[n - 1][1] : lang === "hi" ? (QUICK_NAMES[n]?.deva ?? SURAHS[n - 1][0]) : lang === "mr" ? (QUICK_NAMES[n]?.mr ?? QUICK_NAMES[n]?.deva ?? SURAHS[n - 1][0]) : SURAHS[n - 1][0];

/**
 * The Quran on the front page: the ayah of the day (the same for everyone,
 * to read, hear and send on), the way back to where this phone left the
 * book, the surahs read most, and the village's Khatam. On a wide screen the
 * three stand side by side.
 */
export function QuranHub({ lang, ayah, fontClass }: { lang: Lang; ayah: AyahOfDay | null; fontClass: string }) {
  const w = W[lang];
  const [last, setLast] = useState<{ n: number; page: number } | null>(null);
  const [friday, setFriday] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem("pewe_quran_last") ?? "null");
      if (v && v.n >= 1 && v.n <= 114 && v.page >= 1) setLast(v);
    } catch {}
    setFriday(new Date().getDay() === 5);
    return () => audio.current?.pause();
  }, []);

  const play = () => {
    if (!ayah) return;
    if (!audio.current) {
      audio.current = new Audio(ayahAudio(ayah.global));
      audio.current.addEventListener("ended", () => setPlaying(false));
      audio.current.addEventListener("pause", () => setPlaying(false));
      audio.current.addEventListener("play", () => setPlaying(true));
    }
    if (playing) audio.current.pause();
    else audio.current.play().catch(() => setPlaying(false));
  };

  const kahf = friday && last?.n !== 18;
  const href = kahf ? "/quran#18" : "/quran";
  const lastLine = last ? `${last.n}. ${surahName(lang, last.n)} · ${w.page} ${last.page}` : null;
  const share = ayah
    ? `https://wa.me/?text=${encodeURIComponent(`${ayah.arabic}\n\n${ayah.meaning}\n(${ayah.surahName} ${ayah.ref})\n\n${LIVE_URL}/quran#${ayah.surah}`)}`
    : null;
  const arrow = lang === "ur" ? "←" : "→";

  return (
    <section className={`${s.hub} ${fontClass}`} aria-label={w.name} lang={lang === "hn" ? "hi-Latn" : lang} dir={lang === "ur" ? "rtl" : undefined}>
      {/* Papa's tabs along the top, in the green */}
      <nav className={s.tabs} aria-label={w.name}>
        <a className={s.tab} href={href}>
          <ThingIcon name="book" size={17} />
          {w.read}
        </a>
        <a className={s.tab} href={href}>
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
            <rect x="3" y="14" width="4" height="6" />
            <rect x="17" y="14" width="4" height="6" />
          </svg>
          {w.listen}
        </a>
        <a className={s.tab} href="/quran#khatam">
          <ThingIcon name="khatam" size={17} />
          {w.khatam}
        </a>
        <span className={`${s.tab} ${s.tabOn}`} aria-current="true">
          <ThingIcon name="paper" size={17} />
          {w.today}
        </span>
      </nav>

      <div className={s.body}>
        {/* the village's Khatam: the 30 juz as a row of boxes */}
        <div className={s.colKhatam}>
          <Khatam lang={lang} />
        </div>

        {/* a page of the book itself: the double gold frame and the ayah of the day */}
        <div className={s.page}>
          {ayah ? (
            <figure className={s.ayah}>
              <figcaption className={s.ayahLabel}>
                {w.today} · <a href={`/quran#${ayah.surah}`}>{ayah.surahName} {ayah.ref}</a>
              </figcaption>
              <blockquote className={s.ayahText} lang="ar" dir="rtl">
                {ayah.arabic}
                <span className={s.ayahEnd}>{ayah.ayah.toLocaleString("ar-EG")}</span>
              </blockquote>
              <p className={s.ayahMeaning}>{ayah.meaning}</p>
              <div className={s.ayahButtons}>
                <button type="button" className={s.play} onClick={play} aria-pressed={playing}>
                  {playing ? (
                    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                      <path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                      <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
                    </svg>
                  )}
                  {playing ? w.pause : w.listen}
                </button>
                {share && (
                  <a className={s.share} href={share} target="_blank" rel="noopener noreferrer">
                    <WaIcon size={16} />
                    {w.share}
                  </a>
                )}
              </div>
            </figure>
          ) : (
            <p className={s.bismillah} lang="ar" dir="rtl">
              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </p>
          )}
        </div>

        {/* the buttons: back to where this phone left the book, the recitation, the 30 juz */}
        <div className={s.actions}>
          <a className={`${s.act} ${s.actMain}`} href={href}>
            {kahf ? w.friday : last ? w.go : w.start} <span aria-hidden="true">{arrow}</span>
          </a>
          <a className={s.act} href={href}>
            <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true">
              <path d="M8 5.5v13l11-6.5z" fill="currentColor" />
            </svg>
            {w.recite}
          </a>
          <a className={s.act} href="/quran#khatam">
            <ThingIcon name="khatam" size={16} />
            {w.khatam} · 30
          </a>
          <p className={s.actNote}>
            {kahf ? `18. ${surahName(lang, 18)}` : lastLine ? `${w.was}: ${lastLine}` : `1. ${surahName(lang, 1)}`}
          </p>
        </div>
      </div>

      <nav className={s.quick} aria-label={w.quick}>
        <span className={s.quickLabel}>
          <ThingIcon name="bookmark" size={14} />
          {w.quick}
        </span>
        {QUICK.map((n) => (
          <a key={n} href={`/quran#${n}`} className={n === 18 && friday ? s.quickOn : undefined}>
            {surahName(lang, n)}
          </a>
        ))}
      </nav>
    </section>
  );
}
