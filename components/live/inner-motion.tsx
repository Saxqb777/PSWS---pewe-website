"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** What comes up into view as the page is read: blocks in a section, grid cells, list rows, cards. */
const BLOCKS = ":scope section > *, :scope [class*='rid'] > *, :scope ul[class] > li, :scope ol[class] > li, :scope article";

/**
 * The other pages' share of the front page's motion: blocks below the first
 * screen rise into place as they are reached, a few at a time. Only what is
 * not yet on screen, never inside a sideways row or a form being filled in,
 * and nothing at all for those who ask for less motion (the page is then as
 * it always was). The header's pill and ruler come from Motion.
 */
export function InnerMotion() {
  const pathname = usePathname();
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-inner]");
    const main = root?.querySelector("main");
    if (!root || !main || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const picked = new Set<HTMLElement>();
    const seen = new IntersectionObserver(
      (es) => {
        let k = 0;
        for (const e of es)
          if (e.isIntersecting) {
            const el = e.target as HTMLElement;
            el.style.setProperty("--rv", String(k++ % 5));
            el.setAttribute("data-in", "");
            seen.unobserve(el);
          }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const pick = () => {
      const fold = window.innerHeight;
      for (const el of Array.from(main.querySelectorAll<HTMLElement>(BLOCKS))) {
        if (picked.size > 160) break;
        // one level only: not inside something already rising, a form, a dialog or the page's head
        if (el.closest("form, dialog, header, [data-rv]") || Array.from(picked).some((p) => p.contains(el))) continue;
        const parent = el.parentElement;
        if (parent) {
          const o = getComputedStyle(parent).overflowX;
          if (o === "auto" || o === "scroll" || o === "hidden") continue;
        }
        const r = el.getBoundingClientRect();
        if (r.top < fold - 40 || r.height === 0) continue;
        picked.add(el);
        el.setAttribute("data-rv", "");
        seen.observe(el);
      }
    };
    pick();
    // a page opened in place shows its loading screen first: its own blocks are picked when they arrive
    let frame = 0;
    const swapped = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(pick);
    });
    swapped.observe(main, { childList: true });
    return () => {
      cancelAnimationFrame(frame);
      swapped.disconnect();
      seen.disconnect();
      picked.forEach((el) => {
        el.removeAttribute("data-rv");
        el.removeAttribute("data-in");
      });
    };
  }, [pathname]);
  return null;
}
