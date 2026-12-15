"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import type { PeweEngine } from "@/components/pewe/engine/engine";
import pewe from "@/components/pewe/pewe.module.css";
import h from "./home.module.css";

/** Data Saver on, or a 2G connection: keep the photograph. */
function slowData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (!!c.saveData || /(^|-)2g$/.test(c.effectiveType ?? ""));
}

/**
 * The village at the top of the front page: the photograph at once, then the
 * living 3D model drawn over it once the tiles are on screen. It is a picture,
 * not a game here: a tap anywhere opens the full 3D village, and a swipe still
 * scrolls the page. On slow data, or with no 3D in the phone, the photograph stays.
 */
export function VillageStrip({ name, alt, go }: { name: string; alt: string; go: string }) {
  const box = useRef<HTMLAnchorElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    let gl = false;
    try {
      gl = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      gl = false;
    }
    if (!gl || slowData()) return;
    let engine: PeweEngine | null = null;
    let disposed = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = async () => {
      try {
        const { createEngine } = await import("@/components/pewe/engine/engine");
        if (disposed || !canvas.current || !labels.current) return;
        engine = await createEngine(canvas.current, {
          lowPower:
            window.matchMedia("(pointer: coarse)").matches || Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency ?? 8) <= 4,
          reducedMotion: reduced,
          portrait: false,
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
          onSelect: (id) => window.location.assign(`/village?p=${id}`),
        });
        if (disposed) {
          engine.dispose();
          return;
        }
        engine.resize();
        setLive(true);
        await engine.playIntro(reduced ? "none" : "short");
      } catch {
        // the photograph stays
      }
    };
    // after the tiles: when the phone is idle, or in a moment
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const id = w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 2500 }) : window.setTimeout(start, 1200);
    const onResize = () => engine?.resize();
    // the full-screen village is up over the page: this one rests
    const onIdle = (e: Event) => engine?.setPaused(!!(e as CustomEvent<boolean>).detail);
    window.addEventListener("pewe:idle", onIdle);
    const io = new IntersectionObserver(([e]) => engine?.setPaused(!e.isIntersecting), { threshold: 0.02 });
    if (box.current) io.observe(box.current);
    window.addEventListener("resize", onResize);
    return () => {
      disposed = true;
      if (!w.requestIdleCallback) window.clearTimeout(id);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pewe:idle", onIdle);
      engine?.dispose();
    };
  }, []);

  return (
    <Go ref={box} className={`${h.strip} ${live ? h.stripLive : ""}`} href="/village">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/hero/hero.jpg" alt="" className={h.stripImg} />
      <canvas ref={canvas} className={h.stripCanvas} aria-hidden="true" />
      <div ref={labels} className={h.stripLabels} aria-hidden="true" />
      <span className={h.stripText}>
        <b>{name}</b>
        <span>{alt}</span>
      </span>
      <span className={h.stripGo}>▶ {go}</span>
    </Go>
  );
}
