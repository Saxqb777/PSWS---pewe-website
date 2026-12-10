"use client";

import { useEffect, useRef, useState } from "react";
import { Digits } from "./digits";

/**
 * A number that counts up once it comes into view ("51+" counts to 51 and
 * keeps its "+"). The real number is always there for screen readers, and
 * it stays still for those who ask for less motion.
 */
export function Counter({ value }: { value: string }) {
  const m = value.match(/^(\d+)(.*)$/);
  const target = m ? parseInt(m[1], 10) : 0;
  const tail = m ? m[2] : "";
  // a year counts up only its last part, from 2000
  const from = target > 1900 ? 2000 : 0;
  const [n, setN] = useState<number | null>(null);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!m || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (box.top < window.innerHeight) return; // already in view when the page opened: leave it as it is
    setN(from);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / 1100);
        const eased = 1 - Math.pow(1 - p, 3);
        setN(Math.round(from + (target - from) * eased));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span ref={ref}>
      <span aria-hidden="true">
        <Digits text={n === null ? value : `${n}${tail}`} />
      </span>
      <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{value}</span>
    </span>
  );
}
