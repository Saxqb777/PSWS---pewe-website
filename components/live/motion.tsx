"use client";

import { useEffect } from "react";


/**
 * The page's one motion controller, so the whole page costs one scroll
 * listener and two observers:
 *  - reveals: [data-reveal], [data-reveal-rise] and [data-blur] get data-in once seen;
 *  - the part in view: the header's counter and name, and the page's colour (paper, green, ink);
 *  - the scroll: the ruler under the header, the header's turn into a pill, the fly through
 *    the gate (--fly), the Zakat steps (WAIT, then DONE) and the boat across the creek (--boat).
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
    root.querySelectorAll("[data-reveal], [data-reveal-rise], [data-blur]").forEach((el) => seen.observe(el));

    // the part in view
    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-section]"));
    const num = document.querySelector<HTMLElement>("[data-c-num]");
    const name = document.querySelector<HTMLElement>("[data-c-name]");
    if (!still) {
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
          if (!still && !el.hasAttribute("data-keep")) root.dataset.tone = el.dataset.tone ?? "paper";
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sections.forEach((el) => active.observe(el));

    const gate = root.querySelector<HTMLElement>("#gate");
    const zakat = root.querySelector<HTMLElement>("[data-zakat]");
    const steps = zakat ? Array.from(zakat.querySelectorAll<HTMLElement>("[data-zstep]")) : [];
    const photos = zakat ? Array.from(zakat.querySelectorAll<HTMLElement>("[data-zphoto]")) : [];
    const story = root.querySelector<HTMLElement>("[data-story]");
    let lastStep = -2;

    const progress = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : r.top < 0 ? 1 : 0;
    };
    // the done pill's class name, learnt once from the server's markup (all start done)
    const doneClass = steps[0]?.querySelector<HTMLElement>("[data-pill]")?.className.split(" ").find((c) => c.includes("pillDone"));
    const setStepPills = (k: number) => {
      if (k === lastStep) return;
      lastStep = k;
      steps.forEach((st, i) => {
        st.dataset.state = i < k ? "done" : i === k ? "now" : "wait";
        const pill = st.querySelector<HTMLElement>("[data-pill]");
        if (!pill) return;
        const done = i <= k;
        pill.textContent = (done ? pill.dataset.done : pill.dataset.wait) ?? "";
        pill.dataset.state = done ? "done" : "wait";
        if (doneClass) pill.classList.toggle(doneClass, done);
      });
      photos.forEach((p, i) => (i === Math.max(0, k) ? p.setAttribute("data-on", "") : p.removeAttribute("data-on")));
    };

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        root.style.setProperty("--scroll", String(max > 0 ? Math.min(1, y / max) : 0));
        if (y > 40) root.setAttribute("data-compact", "");
        else root.removeAttribute("data-compact");
        if (still) return;
        if (gate) gate.style.setProperty("--fly", progress(gate).toFixed(4));
        if (zakat && steps.length) {
          const p = progress(zakat);
          setStepPills(p <= 0 ? -1 : Math.min(steps.length - 1, Math.floor(p * steps.length * 1.05)));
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
      active.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return null;
}
