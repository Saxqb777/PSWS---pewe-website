"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import type { PeweEngine } from "@/components/pewe/engine/engine";
import type { PlaceId } from "@/components/pewe/places";
import pewe from "@/components/pewe/pewe.module.css";
import s from "./look.module.css";

export interface Chapter {
  /** where the camera goes: a place in Pewe, or the whole village */
  place: PlaceId | "home";
  /** "Today", "Bus", ... for the counter at the top */
  label: string;
  card: ReactNode;
}

/** Data Saver on, or a 2G connection: the still picture, never the 3D. */
function slowData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (c.saveData === true || /(^|-)2g$/.test(c.effectiveType ?? ""));
}

/**
 * Pewe from above, standing still: the 3D village fills the screen and
 * stays put while the page scrolls; each screen of scrolling is one chapter,
 * the camera flies to its place and its card takes the same spot. On a slow
 * connection, or where the 3D cannot run, the village photograph stands in
 * and the cards still change.
 */
export function Stage({ chapters }: { chapters: Chapter[] }) {
  const outer = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PeweEngine | null>(null);
  const [on, setOn] = useState(0);
  const [progress, setProgress] = useState(0);
  const [mode, setMode] = useState<"loading" | "3d" | "still">("loading");
  const n = chapters.length;

  // which chapter the scroll is on
  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = outer.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(Math.max(-r.top / span, 0), 1) : 0;
      setProgress(p);
      setOn(Math.min(n - 1, Math.floor(p * n)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [n]);

  // the 3D village, only once it is close to the screen, and never on slow data
  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    if (slowData()) {
      setMode("still");
      return;
    }
    let disposed = false;
    let engine: PeweEngine | null = null;
    let started = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lowPower =
      window.matchMedia("(pointer: coarse)").matches || Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency ?? 8) <= 4;
    const start = async () => {
      started = true;
      try {
        const { createEngine } = await import("@/components/pewe/engine/engine");
        if (disposed || !canvas.current || !labels.current) return;
        engine = await createEngine(canvas.current, {
          lowPower,
          reducedMotion: reduced,
          portrait: window.innerHeight > window.innerWidth,
          labelRoot: labels.current,
          labelClasses: {
            root: pewe.labels,
            major: pewe.major,
            minor: pewe.minor,
            city: pewe.city,
            region: pewe.region,
            active: pewe.active,
            tag: pewe.tag,
            stem: pewe.stem,
          },
          onSelect: () => {},
        });
        if (disposed) {
          engine.dispose();
          return;
        }
        engineRef.current = engine;
        await engine.playIntro("none");
        setMode("3d");
      } catch (e) {
        console.error(e);
        if (!disposed) setMode("still");
      }
    };
    // start a screen before it arrives; stop drawing once it has gone by
    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) start();
        engine?.setPaused(!e.isIntersecting);
      },
      { rootMargin: "100% 0px 100% 0px" },
    );
    near.observe(el);
    const onResize = () => engine?.resize();
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      near.disconnect();
      window.removeEventListener("resize", onResize);
      engine?.dispose();
      engineRef.current = null;
    };
  }, []);

  // fly to the chapter's place, keeping it clear of the card
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine || mode !== "3d") return;
    const wide = window.innerWidth >= 1024;
    engine.setInset(wide ? -460 : 0, wide ? 0 : Math.round(window.innerHeight * 0.42));
    const c = chapters[on];
    engine.flyTo(c.place).catch(() => {});
    engine.focus(c.place === "home" ? null : c.place);
  }, [on, mode, chapters]);

  const two = (x: number) => String(x).padStart(2, "0");
  return (
    <section ref={outer} className={s.stage} style={{ height: `${n * 100}svh` }} aria-label="Pewe from above">
      <div className={s.stick}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/hero/hero.jpg" alt="" className={s.still} style={{ opacity: mode === "3d" ? 0 : 1, transition: "opacity .8s" }} />
        <canvas ref={canvas} className={s.canvas} style={{ opacity: mode === "3d" ? 1 : 0, transition: "opacity .8s" }} aria-hidden="true" />
        <div ref={labels} className={s.labelsLayer} aria-hidden="true" />
        <div className={s.shade} />
        <div className={s.bar} style={{ width: `${Math.round(progress * 100)}%` }} />
        <p className={s.counter} aria-hidden="true">
          <b>
            {two(on + 1)}
            <i> / {two(n)}</i>
          </b>
          {chapters[on].label}
        </p>
        <div className={s.cards}>
          {chapters.map((c, i) => (
            <article key={i} className={s.card} data-on={i === on ? "1" : "0"} aria-hidden={i !== on} inert={i !== on}>
              {c.card}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
