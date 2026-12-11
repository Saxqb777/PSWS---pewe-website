"use client";

import { useEffect, useState } from "react";
import { LIVE } from "@/lib/i18n/live";
import type { Lang } from "@/lib/lang";
import l from "./shell.module.css";
import { Digits } from "./digits";

export const INTRO_KEY = "pewe:intro";

/**
 * Runs before the page is drawn: the intro shows only once a day, never to
 * those who ask for less motion, and never when the page was opened from a
 * link inside the site (a # or a ?lang change keeps it quiet too).
 */
export const INTRO_BOOT = `try{var d=new Date(Date.now()+198e5).toISOString().slice(0,10);if(localStorage.getItem("${INTRO_KEY}")!==d&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!location.hash){document.documentElement.setAttribute("data-intro","");localStorage.setItem("${INTRO_KEY}",d)}}catch(e){}`;

/**
 * 00, the intro: once a day, at most a second and a half, and skippable.
 * Pixel digits count 000 to 100 over the line of the creek and the hills.
 */
export function Intro({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  const [n, setN] = useState(0);
  useEffect(() => {
    const root = document.documentElement;
    if (!root.hasAttribute("data-intro")) return;
    let raf = 0;
    let done = false;
    const end = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      root.setAttribute("data-intro", "out");
      window.setTimeout(() => root.removeAttribute("data-intro"), 340);
      window.removeEventListener("keydown", end);
    };
    // the count runs from the first paint (the page's own clock starts there), not from when the script woke
    const step = (t: number) => {
      const p = Math.min(1, t / 1100);
      setN(Math.round(100 * (1 - Math.pow(1 - p, 2))));
      if (p < 1) raf = requestAnimationFrame(step);
      else window.setTimeout(end, 180);
    };
    raf = requestAnimationFrame(step);
    window.addEventListener("keydown", end);
    // never longer than 1.5 seconds, whatever happens
    const cap = window.setTimeout(end, Math.max(0, 1250 - performance.now()));
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(cap);
      window.removeEventListener("keydown", end);
    };
  }, []);

  const skip = () => {
    const root = document.documentElement;
    root.setAttribute("data-intro", "out");
    window.setTimeout(() => root.removeAttribute("data-intro"), 340);
  };

  return (
    <div className={l.intro} onClick={skip} aria-hidden="true">
      <button type="button" className={l.skip} onClick={skip} tabIndex={-1}>
        {w.skip}
      </button>
      <div className={l.introIn}>
        <span className={l.introNum} dir="ltr">
          <Digits text={String(n).padStart(3, "0")} />
        </span>
        <svg className={l.introHorizon} viewBox="0 0 600 70" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M0 44 C 40 30, 70 34, 100 40 S 160 24, 200 32 S 260 40, 290 30 S 330 18, 360 28 S 430 40, 470 30 S 540 22, 600 36" opacity="0.55" />
          <path d="M0 52 H 600" />
          <path d={`M0 52 H ${n * 6}`} stroke="#cfa24b" strokeWidth="4" />
          <path d="M40 62h40M150 66h60M330 62h50M470 66h70" opacity="0.4" />
        </svg>
        <span className={l.mono} style={{ color: "rgba(245, 236, 218, .8)" }}>
          {w.waking}
        </span>
      </div>
    </div>
  );
}
