"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import type { PeweEngine } from "@/components/pewe/engine/engine";
import { RTL, type Lang } from "@/lib/lang";
import { LIVE } from "@/lib/i18n/live";
import pewe from "@/components/pewe/pewe.module.css";
import l from "./shell.module.css";
import s from "./sections.module.css";

function slowData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (!!c.saveData || /(^|-)2g$/.test(c.effectiveType ?? ""));
}

/**
 * Under part 02, the live 3D village: it flies its own tour of Pewe, and a
 * tap anywhere on it opens the full village to walk. The 3D is fetched only
 * as the band comes near, and stops drawing while it is off the screen or
 * while the village rises over the whole page after a still minute. It never
 * takes a finger: the page scrolls over it as over a picture. On slow data
 * or without 3D, the band keeps its words and its button; with less motion
 * asked for, the village stands still.
 */
export function VillageBand({ lang }: { lang: Lang }) {
  const w = LIVE[lang];
  const rtl = RTL[lang];
  const box = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const engine = useRef<PeweEngine | null>(null);
  const [state, setState] = useState<"wait" | "on" | "off">("wait");
  const [line, setLine] = useState<string | null>(null);
  // the tour's lines are in English: they are shown where English is read
  const lines = lang === "en" || lang === "hn";

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let gl = false;
    try {
      gl = !!document.createElement("canvas").getContext("webgl2");
    } catch {}
    if (!gl || slowData()) {
      setState("off");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cancelled = false;
    let started = false;
    let inView = false;
    let idle = false;
    let touring = false;
    const draw = () => engine.current?.setPaused(!inView || idle);

    const start = async () => {
      started = true;
      const { createEngine } = await import("@/components/pewe/engine/engine");
      if (cancelled || !canvas.current || !labels.current) return;
      const e = await createEngine(canvas.current, {
        lowPower: window.matchMedia("(pointer: coarse)").matches || Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency ?? 8) <= 4,
        reducedMotion: reduced,
        portrait: el.clientHeight > el.clientWidth,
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
      if (cancelled) {
        e.dispose();
        return;
      }
      engine.current = e;
      setState("on");
      e.resize();
      draw();
      if (reduced) {
        await e.playIntro("none");
        return;
      }
      touring = true;
      while (touring && !cancelled) {
        const end = await e.tour((t) => lines && setLine(t));
        if (end === "cancelled") break;
      }
    };

    // fetched a screen ahead, so it is flying by the time it is seen
    const near = new IntersectionObserver(
      ([en]) => {
        if (en.isIntersecting && !started) start().catch(() => !cancelled && setState("off"));
      },
      { rootMargin: "100% 0px" },
    );
    const seen = new IntersectionObserver(([en]) => {
      inView = en.isIntersecting;
      draw();
    });
    near.observe(el);
    seen.observe(el);
    const onIdle = (ev: Event) => {
      idle = !!(ev as CustomEvent<boolean>).detail;
      draw();
    };
    const onResize = () => engine.current?.resize();
    window.addEventListener("pewe:idle", onIdle);
    window.addEventListener("resize", onResize);
    return () => {
      cancelled = true;
      touring = false;
      near.disconnect();
      seen.disconnect();
      window.removeEventListener("pewe:idle", onIdle);
      window.removeEventListener("resize", onResize);
      engine.current?.cancelTour();
      engine.current?.dispose();
      engine.current = null;
    };
  }, [lines]);

  return (
    <section ref={box} className={s.vBand} data-state={state} data-section="4" data-name={w.sections[1]} data-tone="ink" aria-labelledby="v3d-h">
      <canvas ref={canvas} className={s.vCanvas} aria-hidden="true" />
      <div ref={labels} className={s.vLabels} aria-hidden="true" />
      {/* the whole band opens the village; the button below is the one for keyboards and screen readers */}
      <Go className={s.vCover} href="/village" tabIndex={-1} aria-hidden="true" />
      <div className={s.vHead}>
        <p className={`${l.mono} ${s.vLive}`}>
          <i aria-hidden="true" /> {w.sections[1]}
        </p>
        <h2 id="v3d-h" className={`${l.display} ${s.vTitle}`}>
          {w.village3dTitle}
        </h2>
      </div>
      {line && (
        <p className={s.vLine} aria-hidden="true">
          {line}
        </p>
      )}
      <Go className={`${l.btn} ${l.acc} ${s.vBtn}`} href="/village">
        {w.village3d} <span aria-hidden="true">{rtl ? "←" : "→"}</span>
      </Go>
    </section>
  );
}
