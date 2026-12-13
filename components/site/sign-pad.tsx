"use client";

import { useEffect, useRef, useState } from "react";
import s from "./panchayat.module.css";

/**
 * A small box to sign in with a finger or the mouse, for the letter maker.
 * The signature comes back as a picture (cut to the ink) and lives only in
 * the page: it is never sent, saved, or kept in the browser.
 */
/** where the pen is, and the middle of its last stroke (where the next curve starts) */
type Pen = { x: number; y: number; mx: number; my: number };

export function SignPad({
  words,
  onDone,
}: {
  words: { pad: string; clear: string; done: string };
  /** the signature as a PNG data URL, or null when nothing was drawn */
  onDone: (png: string | null) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const last = useRef<Pen | null>(null);
  const [inked, setInked] = useState(false);

  // a sharp line on any screen: the box is drawn at the screen's own pixels
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ratio = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    c.width = Math.round(c.clientWidth * ratio);
    c.height = Math.round(c.clientHeight * ratio);
    const g = c.getContext("2d");
    if (!g) return;
    g.scale(ratio, ratio);
    g.lineWidth = 2.6;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = "#13245c";
    g.fillStyle = "#13245c";
    // the finger draws here and nothing else: no scroll, zoom or tap gesture comes of it,
    // so a tap on Done straight after signing is never swallowed
    const hold = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
    };
    for (const t of ["touchstart", "touchmove", "touchend"] as const) c.addEventListener(t, hold, { passive: false });
    return () => {
      for (const t of ["touchstart", "touchmove", "touchend"] as const) c.removeEventListener(t, hold);
    };
  }, []);

  const at = (e: { clientX: number; clientY: number }) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const clear = () => {
    const c = ref.current;
    if (!c) return;
    c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setInked(false);
  };

  /** the ink only, with a little room around it, as a picture */
  const done = () => {
    const c = ref.current;
    const g = c?.getContext("2d");
    if (!c || !g || !inked) return onDone(null);
    const { width: w, height: h } = c;
    const px = g.getImageData(0, 0, w, h).data;
    let x0 = w,
      y0 = h,
      x1 = -1,
      y1 = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (px[(y * w + x) * 4 + 3] > 8) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return onDone(null);
    const pad = Math.round(Math.max(w, h) * 0.01) + 4;
    x0 = Math.max(0, x0 - pad);
    y0 = Math.max(0, y0 - pad);
    x1 = Math.min(w - 1, x1 + pad);
    y1 = Math.min(h - 1, y1 + pad);
    const out = document.createElement("canvas");
    out.width = x1 - x0 + 1;
    out.height = y1 - y0 + 1;
    out.getContext("2d")?.drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    onDone(out.toDataURL("image/png"));
  };

  return (
    <div>
      <canvas
        ref={ref}
        className={s.pad}
        role="img"
        aria-label={words.pad}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = at(e);
          last.current = { ...p, mx: p.x, my: p.y };
          // a tap leaves a dot, like a pen does
          const g = ref.current?.getContext("2d");
          if (g) {
            g.beginPath();
            g.arc(p.x, p.y, 1.3, 0, Math.PI * 2);
            g.fill();
          }
          setInked(true);
        }}
        onPointerMove={(e) => {
          const g = ref.current?.getContext("2d");
          if (!last.current || !g) return;
          const evs = typeof e.nativeEvent.getCoalescedEvents === "function" ? e.nativeEvent.getCoalescedEvents() : [];
          for (const ev of evs.length ? evs : [e.nativeEvent]) {
            const p = at(ev);
            const l: Pen = last.current;
            // a smooth line: curve through the midpoints, not straight from point to point
            const mx = (l.x + p.x) / 2;
            const my = (l.y + p.y) / 2;
            g.beginPath();
            g.moveTo(l.mx, l.my);
            g.quadraticCurveTo(l.x, l.y, mx, my);
            g.stroke();
            last.current = { ...p, mx, my };
          }
        }}
        onPointerUp={() => {
          const g = ref.current?.getContext("2d");
          const l = last.current;
          if (g && l) {
            g.beginPath();
            g.moveTo(l.mx, l.my);
            g.lineTo(l.x, l.y);
            g.stroke();
          }
          last.current = null;
        }}
        onPointerCancel={() => {
          last.current = null;
        }}
      />
      <div className={s.signBtns}>
        <button type="button" className={s.primary} onClick={done}>
          {words.done}
        </button>
        <button type="button" className={s.secondary} onClick={clear} disabled={!inked}>
          {words.clear}
        </button>
      </div>
    </div>
  );
}
