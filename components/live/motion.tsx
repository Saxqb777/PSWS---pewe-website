"use client";

import { useEffect } from "react";


/**
 * The page's one motion controller, so the whole page costs one scroll
 * listener and three observers (the third only notices parts that stream in late):
 *  - reveals: [data-reveal], [data-reveal-rise] and [data-blur] get data-in once seen;
 *  - the part in view: the header's counter and name, and the page's colour (paper, green, ink);
 *  - the scroll: the ruler under the header, the header's turn into a pill, the fly through
 *    the gate (--fly), One by one (a card at a time) and the boat across the creek (--boat).
 * For those who ask for less motion it only writes the counter and the ruler.
 */
export function Motion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>("[data-live]");
    if (!root) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) root.setAttribute("data-motion", "");

    // reveals
    const seen = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            seen.unobserve(e.target);
          }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    const REVEAL = "[data-reveal], [data-reveal-rise], [data-blur]";
    root.querySelectorAll(REVEAL).forEach((el) => seen.observe(el));
    // a part that streams in after the page (the day's ayah on its first fetch) is watched as it arrives,
    // so it never stays hidden until a refresh
    const late = new MutationObserver((ms) => {
      for (const m of ms)
        for (const n of m.addedNodes) {
          if (!(n instanceof Element)) continue;
          if (n.matches(REVEAL) && !n.hasAttribute("data-in")) seen.observe(n);
          n.querySelectorAll(REVEAL).forEach((el) => !el.hasAttribute("data-in") && seen.observe(el));
        }
    });
    late.observe(root, { childList: true, subtree: true });

    // the part in view
    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-section]"));
    const num = document.querySelector<HTMLElement>("[data-c-num]");
    const name = document.querySelector<HTMLElement>("[data-c-name]");
    // On a phone each part keeps its own colour: there the address bar comes and goes while scrolling,
    // the line in the middle of the screen moves with it, and the whole page flashed between colours.
    const shift = !still && !window.matchMedia("(max-width: 699px)").matches;
    if (shift) {
      // the gate is paper; the tone follows the part in view from here
      root.dataset.tone = "paper";
      root.setAttribute("data-shift", "");
    }
    const active = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          const n = el.dataset.section ?? "1";
          if (num) num.textContent = n.padStart(2, "0");
          if (name) name.textContent = el.dataset.name ?? "";
          if (shift && !el.hasAttribute("data-keep")) root.dataset.tone = el.dataset.tone ?? "paper";
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((el) => active.observe(el));

    const gate = root.querySelector<HTMLElement>("#gate");
    const story = root.querySelector<HTMLElement>("[data-story]");
    const ac = new AbortController();

    const progress = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : r.top < 0 ? 1 : 0;
    };

    // One by one: the card for the place the scroll has reached; the rest are put out of reach
    const one = still ? null : root.querySelector<HTMLElement>("[data-one]");
    const oItems = one ? Array.from(one.querySelectorAll<HTMLElement>("[data-ostep]")) : [];
    const oCards = one ? Array.from(one.querySelectorAll<HTMLElement>("[data-ocard]")) : [];
    const oList = one?.querySelector<HTMLElement>("[data-olist]") ?? null;
    const oBar = one?.querySelector<HTMLElement>("[data-obar]") ?? null;
    let lastOne = -1;
    const setOne = (k: number) => {
      if (k === lastOne) return;
      lastOne = k;
      oItems.forEach((b, i) => (i === k ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
      oCards.forEach((c, i) => {
        c.toggleAttribute("data-on", i === k);
        c.toggleAttribute("inert", i !== k);
      });
      // on a phone the places are a row of chips: keep this one in sight (sideways only, the page stays put)
      const b = oItems[k];
      if (oList && b && oList.scrollWidth > oList.clientWidth) {
        const lr = oList.getBoundingClientRect();
        const br = b.getBoundingClientRect();
        oList.scrollBy({ left: br.left + br.width / 2 - (lr.left + lr.width / 2), behavior: "smooth" });
      }
    };
    if (one && oCards.length) {
      setOne(0);
      // a tap on a place scrolls the page to its card
      oItems.forEach((b, i) =>
        b.addEventListener(
          "click",
          () => {
            const top = window.scrollY + one.getBoundingClientRect().top;
            const span = one.getBoundingClientRect().height - window.innerHeight;
            window.scrollTo({ top: top + Math.max(0, span) * ((i + 0.5) / oItems.length), behavior: "smooth" });
          },
          { signal: ac.signal },
        ),
      );
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty("--scroll", String(max > 0 ? Math.min(1, y / max) : 0));
        // the bar turns into the floating pill past 48px and back only under 16px, so a finger resting near the line does not make it jump
        if (y > 48) root.setAttribute("data-compact", "");
        else if (y < 16) root.removeAttribute("data-compact");
        if (still) return;
        if (gate) {
          const fly = progress(gate);
          gate.style.setProperty("--fly", fly.toFixed(4));
          // the first screen's buttons have faded by now: out of reach too, so no hidden tap lands on them
          gate.toggleAttribute("data-flown", fly > 0.24);
        }
        if (one && oCards.length) {
          const p = progress(one);
          const at = p * oCards.length;
          // a card changes only once the scroll is a little past the line, so a finger resting on it does not flick back and forth
          if (lastOne < 0 || at < lastOne - 0.12 || at > lastOne + 1.12) setOne(Math.min(oCards.length - 1, Math.max(0, Math.floor(at))));
          oBar?.style.setProperty("--p", p.toFixed(4));
        }
        if (story) {
          const r = story.getBoundingClientRect();
          const p = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (r.height + window.innerHeight)));
          story.style.setProperty("--boat", p.toFixed(4));
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      seen.disconnect();
      late.disconnect();
      active.disconnect();
      ac.abort();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return null;
}
