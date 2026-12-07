"use client";

import { useEffect } from "react";
import s from "./history.module.css";

/**
 * Lets each part marked data-reveal rise in gently as it scrolls into view.
 * What is already on the screen stays put; nothing moves for those who ask
 * for less motion, and everything shows without JavaScript.
 */
export function Reveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      (seen) => {
        for (const e of seen) {
          if (!e.isIntersecting) continue;
          e.target.classList.remove(s.waiting);
          e.target.classList.add(s.risen);
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    for (const el of document.querySelectorAll<HTMLElement>("[data-reveal]")) {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add(s.waiting);
        io.observe(el);
      }
    }
    return () => io.disconnect();
  }, []);
  return null;
}
