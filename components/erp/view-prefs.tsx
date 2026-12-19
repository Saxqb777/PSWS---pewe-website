"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./erp.module.css";
import { OFFICE_LANGS, type OfficeLang } from "./office-words";
import { LANG_EVENT } from "./office-lang";

type Tz = "s" | "m" | "l" | "xl";
type Theme = "light" | "dark" | "auto";
const KEY = "psws-office-view";

/** Runs before the page shows, so the chosen look never flashes. Placed inside the office's outer box. */
export const VIEW_BOOT = `(function(){try{var v=JSON.parse(localStorage.getItem("${KEY}")||"{}"),e=document.currentScript.parentElement;if(v.tz&&v.tz!=="m")e.setAttribute("data-tz",v.tz);if(v.theme&&v.theme!=="light")e.setAttribute("data-theme",v.theme)}catch(_){}})()`;

type View = { tz: Tz; theme: Theme; lang: OfficeLang };

function read(): View {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { tz: v.tz ?? "m", theme: v.theme ?? "light", lang: v.lang ?? "en" };
  } catch {
    return { tz: "m", theme: "light", lang: "en" };
  }
}

/** Aa: text size A− / A / A+ / A++ and Light / Dark / Auto, kept on this phone. */
export function ViewPrefs() {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState<View>({ tz: "m", theme: "light", lang: "en" });
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => setV(read()), []);
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", away);
    window.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  const save = (next: View) => {
    setV(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    if (next.lang !== v.lang) window.dispatchEvent(new Event(LANG_EVENT));
    const e = document.querySelector<HTMLElement>("[data-office]");
    if (!e) return;
    if (next.tz === "m") e.removeAttribute("data-tz");
    else e.setAttribute("data-tz", next.tz);
    if (next.theme === "light") e.removeAttribute("data-theme");
    else e.setAttribute("data-theme", next.theme);
  };

  const sizes: [Tz, string][] = [["s", "A−"], ["m", "A"], ["l", "A+"], ["xl", "A++"]];
  const themes: [Theme, string][] = [["light", "Light"], ["dark", "Dark"], ["auto", "Auto"]];
  return (
    <div className={styles.view} ref={box}>
      <button type="button" className={styles.viewBtn} aria-expanded={open} aria-label="Language, text size and light or dark" onClick={() => setOpen((o) => !o)}>
        Aa
      </button>
      {open && (
        <div className={styles.viewCard} role="dialog" aria-label="How the office looks">
          <p>Language · भाषा</p>
          <div className={styles.viewRow} translate="no">
            {OFFICE_LANGS.map((l) => (
              <button key={l.id} type="button" aria-pressed={v.lang === l.id} onClick={() => save({ ...v, lang: l.id })}>
                {l.name}
              </button>
            ))}
          </div>
          <p>Text size</p>
          <div className={styles.viewRow}>
            {sizes.map(([k, l]) => (
              <button key={k} type="button" aria-pressed={v.tz === k} onClick={() => save({ ...v, tz: k })}>
                {l}
              </button>
            ))}
          </div>
          <p>Light or dark</p>
          <div className={styles.viewRow}>
            {themes.map(([k, l]) => (
              <button key={k} type="button" aria-pressed={v.theme === k} onClick={() => save({ ...v, theme: k })}>
                {l}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
