"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { PeweEngine } from "@/components/pewe/engine/engine";
import type { Lang } from "@/lib/lang";
import pewe from "@/components/pewe/pewe.module.css";
import { goesHome } from "./idle-home";
import s from "./idle-village.module.css";

/** How long with no touch, scroll or key before the village comes up: a full minute, so it never rushes anyone. */
const IDLE_MS = 60000;

/** Pages it may come up on: the ones people look at. Never over a form, the office, or the 3D village itself. */
const ON = ["/", "/board", "/board/marriages", "/numbers", "/news", "/calendar", "/rates", "/cricket", "/namaz", "/bus", "/about", "/works", "/accounts", "/members"];

const WORDS: Record<Lang, { back: string; open: string }> = {
  en: { back: "Tap anywhere to go back", open: "Open the 3D village" },
  hn: { back: "Wapas jaane ke liye kahin bhi dabaiye", open: "3D gaon kholiye" },
  hi: { back: "वापस जाने के लिए कहीं भी दबाइए", open: "3D गाँव खोलिए" },
  mr: { back: "परत जाण्यासाठी कुठेही दाबा", open: "3D गाव उघडा" },
  ur: { back: "واپس جانے کے لیے کہیں بھی دبائیں", open: "3D گاؤں کھولیں" },
  ar: { back: "اضغط في أي مكان للرجوع", open: "افتح القرية بتقنية 3D" },
};

function slowData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  return !!c && (!!c.saveData || /(^|-)2g$/.test(c.effectiveType ?? ""));
}

/**
 * When nobody has touched the page for a while, the village rises over it,
 * slowly, and flies its own tour of Pewe with a line for each place. Any
 * touch, scroll or key sends it away again, and the page is as it was.
 * Not on slow data, without 3D, while typing, or with a menu or guide open.
 */
export function IdleVillage({ lang = "en" }: { lang?: Lang }) {
  const pathname = usePathname() ?? "/";
  // a page that goes back to the front page after a still minute leaves the village to the front page, so the two never race
  const allowed = ON.includes(pathname) && !goesHome(pathname);
  const [shown, setShown] = useState(false);
  const [line, setLine] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const engine = useRef<PeweEngine | null>(null);
  const touring = useRef(false);
  const shownRef = useRef(false);

  // the clock: any sign of a person starts it again; a hidden tab stops it
  useEffect(() => {
    if (!allowed) return;
    let gl = false;
    try {
      gl = !!document.createElement("canvas").getContext("webgl2");
    } catch {
      gl = false;
    }
    if (!gl || slowData()) return;
    let timer = 0;
    const busy = () =>
      document.visibilityState !== "visible" ||
      document.body.style.overflow === "hidden" ||
      !!document.querySelector("dialog[open]") ||
      (document.activeElement instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
    const arm = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (busy()) arm();
        else {
          shownRef.current = true;
          setShown(true);
        }
      }, IDLE_MS);
    };
    const wake = () => {
      if (shownRef.current) {
        shownRef.current = false;
        setShown(false);
      }
      arm();
    };
    const events = ["pointerdown", "pointermove", "keydown", "wheel", "touchstart", "scroll"] as const;
    for (const e of events) window.addEventListener(e, wake, { passive: true });
    document.addEventListener("visibilitychange", wake);
    arm();
    return () => {
      window.clearTimeout(timer);
      for (const e of events) window.removeEventListener(e, wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [allowed]);

  // the village: made the first time it is wanted, then kept, and paused while away
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("pewe:idle", { detail: shown }));
    if (!shown) {
      engine.current?.cancelTour();
      engine.current?.setPaused(true);
      return;
    }
    let cancelled = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const run = async () => {
      if (!engine.current) {
        const { createEngine } = await import("@/components/pewe/engine/engine");
        if (cancelled || !canvas.current || !labels.current) return;
        engine.current = await createEngine(canvas.current, {
          lowPower:
            window.matchMedia("(pointer: coarse)").matches || Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.hardwareConcurrency ?? 8) <= 4,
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
        if (cancelled) return;
      }
      const e = engine.current!;
      e.setPaused(false);
      e.resize();
      if (reduced) {
        await e.playIntro("none");
        return;
      }
      // the tour, again and again, while nobody is there
      touring.current = true;
      while (touring.current && !cancelled) {
        const end = await e.tour((l) => setLine(l));
        if (end === "cancelled") break;
      }
    };
    run().catch(() => {
      shownRef.current = false;
      setShown(false);
    });
    return () => {
      cancelled = true;
      touring.current = false;
    };
  }, [shown]);

  // gone from the page for good: the village goes too
  useEffect(
    () => () => {
      engine.current?.dispose();
      engine.current = null;
    },
    [],
  );

  if (!allowed) return null;
  const w = WORDS[lang];
  return (
    <div className={`${s.veil} ${shown ? s.on : ""}`} aria-hidden={!shown}>
      <canvas ref={canvas} className={s.canvas} />
      <div ref={labels} className={s.labels} />
      {line && <p className={s.line}>{line}</p>}
      <p className={s.back}>{w.back}</p>
      <Go className={s.open} href="/village" tabIndex={shown ? 0 : -1}>
        ▶ {w.open}
      </Go>
    </div>
  );
}
