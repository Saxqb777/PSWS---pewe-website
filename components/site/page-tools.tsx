"use client";

import { useRef } from "react";
import { TextSize } from "./text-size";
import { HTML_LANG, LANGS, LANG_COOKIE, LANG_NAMES, RTL, type Lang } from "@/lib/lang";
import { HelpInHead, useInFrame } from "./page-head";
import t from "./page-tools.module.css";

/** The words of the two tools themselves, in each language. */
const WORDS: Record<Lang, { language: string; how: string; close: string }> = {
  en: { language: "Language", how: "How to use", close: "Close" },
  hn: { language: "Bhasha", how: "Kaise use karein", close: "Band karein" },
  hi: { language: "भाषा", how: "कैसे इस्तेमाल करें", close: "बंद करें" },
  mr: { language: "भाषा", how: "कसे वापरावे", close: "बंद करा" },
  ur: { language: "زبان", how: "کیسے استعمال کریں", close: "بند کریں" },
  ar: { language: "اللغة", how: "طريقة الاستخدام", close: "إغلاق" },
};

export interface Guide {
  title: string;
  steps: string[];
}

/**
 * At the top right of a daily page: the language, and a "?" that opens a
 * short guide to what can be done on the page. Choosing a language keeps it
 * for every page (a cookie) and opens this page again in it.
 */
export function PageTools({ lang, guide, langs = true, band = false }: { lang: Lang; guide: Guide; langs?: boolean; /** on the front page's navy band */ band?: boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  const inFrame = useInFrame();
  const w = WORDS[lang];
  const choose = (l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    const u = new URL(window.location.href);
    u.searchParams.set("lang", l);
    window.location.assign(u.toString());
  };
  // under the navy page head, the language and text size are in the head already: only the guide moves up into it
  if (inFrame && !band) return <HelpInHead lang={lang} guide={guide} />;
  return (
    <div className={`${t.tools} ${band ? t.band : ""}`}>
      {langs && (
        <label className={t.lang}>
          <span className={t.globe} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="9" />
              <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
            </svg>
          </span>
          <span className={t.sr}>{w.language}</span>
          <select value={lang} onChange={(e) => choose(e.target.value as Lang)} aria-label={w.language}>
            {LANGS.map((l) => (
              <option key={l} value={l} lang={HTML_LANG[l]}>
                {LANG_NAMES[l]}
              </option>
            ))}
          </select>
        </label>
      )}
      <TextSize lang={lang} className={t.size} />
      <button type="button" className={t.help} onClick={() => box.current?.showModal()}>
        <span className={t.q} aria-hidden="true">
          ?
        </span>
        {w.how}
      </button>
      <dialog
        ref={box}
        className={t.dialog}
        lang={HTML_LANG[lang]}
        dir={RTL[lang] ? "rtl" : undefined}
        aria-labelledby="page-guide-title"
        onClick={(e) => {
          // a tap on the dark backdrop closes it
          if (e.target === box.current) box.current?.close();
        }}
      >
        <div className={t.sheet}>
          <h2 id="page-guide-title" className={t.title}>
            {guide.title}
          </h2>
          <ol className={t.steps}>
            {guide.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <button type="button" className={t.close} onClick={() => box.current?.close()}>
            {w.close}
          </button>
        </div>
      </dialog>
    </div>
  );
}
