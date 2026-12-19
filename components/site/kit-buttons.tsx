"use client";

import { useState } from "react";
import k from "./logistics-kit.module.css";
import { printPage } from "@/lib/print-page";

/** Copies a ready email (or any text) with one tap; says so for two seconds. */
export function CopyText({ text, label, done, lang, dir }: { text: string; label: string; done: string; lang: string; dir?: "rtl" }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={k.btn}
      lang={lang}
      dir={dir}
      onClick={() =>
        navigator.clipboard?.writeText(text).then(
          () => {
            setOk(true);
            setTimeout(() => setOk(false), 2000);
          },
          () => setOk(false),
        )
      }
    >
      <span aria-live="polite">{ok ? done : label}</span>
    </button>
  );
}

/** Prints the page (the SOP on its own, without the site around it). */
export function PrintButton({ label, lang, dir }: { label: string; lang: string; dir?: "rtl" }) {
  return (
    <button type="button" className={k.btnGhost} onClick={printPage} lang={lang} dir={dir}>
      {label}
    </button>
  );
}
