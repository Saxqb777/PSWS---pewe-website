"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { SURAHS } from "@/lib/quran";
import type { Lang } from "@/lib/lang";
import s from "./quran-card.module.css";

const W: Record<Lang, { name: string; open: string; go: string; page: string; start: string; friday: string }> = {
  en: { name: "The Holy Quran", open: "Open", go: "Continue", page: "page", start: "Read and listen, ayah by ayah", friday: "Friday: read Surah Al-Kahf" },
  hn: { name: "Quran Shareef", open: "Kholiye", go: "Jaari rakhiye", page: "safha", start: "Padhiye aur suniye, ayat-ayat", friday: "Jumma: Surah Al-Kahf padhiye" },
  hi: { name: "क़ुरआन शरीफ़", open: "खोलिए", go: "जारी रखिए", page: "सफ़्हा", start: "पढ़िए और सुनिए, आयत-आयत", friday: "जुमा: सूरह अल-कहफ़ पढ़िए" },
  mr: { name: "कुरआन शरीफ", open: "उघडा", go: "पुढे वाचा", page: "पान", start: "वाचा आणि ऐका, आयत-आयत", friday: "जुम्मा: सूरा अल-कहफ वाचा" },
  ur: { name: "قرآنِ مجید", open: "کھولیے", go: "جاری رکھیے", page: "صفحہ", start: "پڑھیے اور سنیے، آیت آیت", friday: "جمعہ: سورۃ الکہف پڑھیے" },
  ar: { name: "المصحف الشريف", open: "افتح", go: "تابِع", page: "صفحة", start: "اقرأ واستمع، آية آية", friday: "الجمعة: اقرأ سورة الكهف" },
};

/**
 * The Quran, near the top of the front page: its name in Arabic, and where
 * this phone left off ("Continue: 18. Al-Kahf, page 296"), or on a Friday a
 * word to read Al-Kahf. One tap opens the book.
 */
export function QuranCard({ lang }: { lang: Lang }) {
  const w = W[lang];
  const [last, setLast] = useState<{ n: number; page: number } | null>(null);
  const [friday, setFriday] = useState(false);
  useEffect(() => {
    try {
      const v = JSON.parse(localStorage.getItem("pewe_quran_last") ?? "null");
      if (v && v.n >= 1 && v.n <= 114 && v.page >= 1) setLast(v);
    } catch {}
    setFriday(new Date().getDay() === 5);
  }, []);

  const kahf = friday && last?.n !== 18;
  // the book opens where this phone left it; a surah in the link would start it afresh
  const href = kahf ? "/quran#18" : "/quran";
  const surah = last ? `${last.n}. ${lang === "ur" || lang === "ar" ? SURAHS[last.n - 1][1] : SURAHS[last.n - 1][0]}` : "";
  const line = kahf ? w.friday : last ? `${w.go}: ${surah} · ${w.page} ${last.page}` : w.start;

  return (
    <Go className={s.card} href={href} lang={lang === "hn" ? "hi-Latn" : lang} dir={lang === "ur" || lang === "ar" ? "rtl" : undefined}>
      <span className={s.text}>
        <b className={s.ar} lang="ar" dir="rtl">
          القرآن الكريم
        </b>
        <span className={s.name}>{w.name}</span>
        <span className={s.line}>{line}</span>
      </span>
      <span className={s.go}>
        {last && !kahf ? w.go : w.open} <span aria-hidden="true">{lang === "ur" || lang === "ar" ? "←" : "→"}</span>
      </span>
    </Go>
  );
}
