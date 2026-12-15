"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/lang";

import { TEXT_SIZES as STEPS, TEXT_SIZE_KEY as KEY, TEXT_SIZE_LABELS as LABELS, TEXT_SIZE_NORMAL as NORMAL } from "@/lib/text-size";
const WORD: Record<Lang, string> = { en: "Text size", hn: "Akshar ka size", hi: "अक्षर का आकार", mr: "अक्षरांचा आकार", ur: "حروف کا سائز", ar: "حجم الخط" };


/**
 * "A+": bigger letters for older eyes, or smaller ones ("A-"), in four steps;
 * each tap goes to the next and round again. The whole page grows or shrinks
 * together (bars, words and buttons), and the choice stays on this phone.
 */
export function TextSize({ lang, className }: { lang: Lang; className?: string }) {
  const [step, setStep] = useState(NORMAL);
  useEffect(() => {
    try {
      const z = parseFloat(localStorage.getItem(KEY) ?? "1");
      const i = STEPS.indexOf(z);
      if (i >= 0) setStep(i);
    } catch {}
  }, []);
  const next = () => {
    const i = (step + 1) % STEPS.length;
    setStep(i);
    try {
      localStorage.setItem(KEY, String(STEPS[i]));
    } catch {}
    document.documentElement.style.setProperty("--pewe-zoom", String(STEPS[i]));
  };
  return (
    <button type="button" className={className} onClick={next} aria-label={`${WORD[lang]}: ${step + 1} / ${STEPS.length}`} title={WORD[lang]}>
      <span aria-hidden="true" style={{ fontWeight: 700, letterSpacing: 0 }}>
        {LABELS[step]}
      </span>
    </button>
  );
}
