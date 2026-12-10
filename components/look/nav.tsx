"use client";

import { useEffect, useState } from "react";
import { NAV_GROUPS, PLACES_NAV } from "@/lib/nav";
import s from "./look.module.css";

const icon = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  namaz: "M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z",
  board: "M4 4h16v16H4zM8 9h8M8 13h8M8 17h5",
  rates: "M4 19V9M10 19V5M16 19v-7M22 19H2",
  menu: "M4 7h16M4 12h16M4 17h16",
};
const Ic = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** The floating pill at the top, the dock at the bottom of a phone, and the menu sheet. */
export function LookNav() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [open]);
  return (
    <>
      <header className={s.top}>
        <a className={s.brand} href="/preview/look">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/psws-seal.jpg" alt="" />
          <b>Pewe</b>
        </a>
        <nav className={s.topLinks} aria-label="Main">
          <a href="/namaz">Namaz</a>
          <a href="/board">Board</a>
          <a href="/rates">Rates</a>
          <a href="/bus">Bus</a>
          <a href="/news">News</a>
          <a href="/request">Ask for help</a>
        </nav>
        <span className={s.topGap} />
        <a className={s.donate} href="/give">
          Donate
        </a>
        <button type="button" className={s.menuBtn} aria-label="Menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <Ic d={icon.menu} />
        </button>
      </header>

      <nav className={s.dock} aria-label="Quick">
        <a href="/preview/look" aria-current="page">
          <Ic d={icon.home} />
          Home
        </a>
        <a href="/namaz">
          <Ic d={icon.namaz} />
          Namaz
        </a>
        <a href="/board">
          <Ic d={icon.board} />
          Board
        </a>
        <a href="/rates">
          <Ic d={icon.rates} />
          Rates
        </a>
        <button type="button" onClick={() => setOpen(true)} aria-expanded={open}>
          <Ic d={icon.menu} />
          Menu
        </button>
      </nav>

      {open && (
        <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Every page on Pewe">
          <button type="button" className={s.sheetClose} onClick={() => setOpen(false)} autoFocus>
            Close
          </button>
          {NAV_GROUPS.map((g) => (
            <section key={g.id}>
              <h2>{g.name.en}</h2>
              <ul>
                {g.places.map((k) => {
                  const p: { href: string; name: { en: string }; line?: string } = PLACES_NAV[k];
                  return (
                    <li key={k}>
                      <a href={p.href}>
                        {p.name.en}
                        {p.line && <span>{p.line}</span>}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
