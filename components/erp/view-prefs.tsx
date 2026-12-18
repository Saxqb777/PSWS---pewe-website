"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./erp.module.css";

type Tz = "s" | "m" | "l" | "xl";
type Theme = "light" | "dark" | "auto";
const KEY = "psws-office-view";

/** Runs before the page shows, so the chosen look never flashes. Placed inside the office's outer box. */
export const VIEW_BOOT = `(function(){try{var v=JSON.parse(localStorage.getItem("${KEY}")||"{}"),e=document.currentScript.parentElement;if(v.tz&&v.tz!=="m")e.setAttribute("data-tz",v.tz);if(v.theme&&v.theme!=="light")e.setAttribute("data-theme",v.theme)}catch(_){}})()`;

function read(): { tz: Tz; theme: Theme } {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "{}");
    return { tz: v.tz ?? "m", theme: v.theme ?? "light" };
  } catch {
    return { tz: "m", theme: "light" };
  }
}

/** Aa: text size A− / A / A+ / A++ and Light / Dark / Auto, kept on this phone. */
export function ViewPrefs() {
  const [open, setOpen] = useState(false);
  const [v, setV] = useState<{ tz: Tz; theme: Theme }>({ tz: "m", theme: "light" });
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

  const save = (next: { tz: Tz; theme: Theme }) => {
    setV(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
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
      <button type="button" className={styles.viewBtn} aria-expanded={open} aria-label="Text size and light or dark" onClick={() => setOpen((o) => !o)}>
        Aa
      </button>
      {open && (
        <div className={styles.viewCard} role="dialog" aria-label="How the office looks">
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
