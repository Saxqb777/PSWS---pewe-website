"use client";

import s from "./logistics.module.css";

/** Narrows the short forms on the page as you type: by the letters, the full name or the meaning. */
export function TermFilter({ label, placeholder, target }: { label: string; placeholder: string; target: string }) {
  return (
    <label className={s.filter}>
      {label}
      <input
        type="search"
        placeholder={placeholder}
        autoComplete="off"
        onInput={(e) => {
          const q = e.currentTarget.value.trim().toLowerCase();
          const box = document.getElementById(target);
          if (!box) return;
          box.querySelectorAll<HTMLElement>("[data-find]").forEach((el) => {
            el.hidden = !!q && !(el.dataset.find ?? "").includes(q);
          });
          box.querySelectorAll<HTMLElement>("[data-letter]").forEach((sec) => {
            sec.hidden = !!q && !sec.querySelector("[data-find]:not([hidden])");
          });
        }}
      />
    </label>
  );
}
