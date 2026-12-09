"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import styles from "./erp.module.css";

/**
 * Draw your signature once, with a finger or a mouse. It is kept as a
 * picture and placed on each letter you sign. Saved through the action given.
 */
export function SignaturePad({ save, existing }: { save: (png: string) => Promise<string | null>; existing?: string | null }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [inked, setInked] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  // a sharp line on any screen: the canvas is drawn at the screen's own pixels
  useEffect(() => {
    const c = ref.current!;
    const ratio = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    c.width = c.clientWidth * ratio;
    c.height = c.clientHeight * ratio;
    const g = c.getContext("2d")!;
    g.scale(ratio, ratio);
    g.lineWidth = 2.4;
    g.lineCap = "round";
    g.lineJoin = "round";
    g.strokeStyle = "#13245c";
  }, []);

  const at = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const clear = () => {
    const c = ref.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setInked(false);
    setMsg(null);
  };

  return (
    <div style={{ display: "grid", gap: 10, maxWidth: 520 }}>
      {existing && (
        <p style={{ margin: 0 }}>
          <span className={styles.muted}>Your signature now:</span>
          <br />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={existing} alt="Your signature" style={{ height: 70, background: "#fff", border: "1px solid #ddd", padding: 4 }} />
        </p>
      )}
      <canvas
        ref={ref}
        aria-label="Draw your signature here"
        style={{ width: "100%", height: 170, background: "#fff", border: "2px dashed #9aa39a", touchAction: "none", cursor: "crosshair" }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          last.current = at(e);
        }}
        onPointerMove={(e) => {
          if (!drawing.current || !last.current) return;
          const p = at(e);
          const g = ref.current!.getContext("2d")!;
          g.beginPath();
          g.moveTo(last.current.x, last.current.y);
          g.lineTo(p.x, p.y);
          g.stroke();
          last.current = p;
          if (!inked) setInked(true);
        }}
        onPointerUp={() => {
          drawing.current = false;
          last.current = null;
        }}
        onPointerCancel={() => {
          drawing.current = false;
          last.current = null;
        }}
      />
      <p className={styles.muted} style={{ margin: 0 }}>
        Sign inside the box with your finger, as you sign on paper. (Box mein ungli se sign kijiye.)
      </p>
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.btn}
          disabled={!inked || pending}
          onClick={() => {
            const png = ref.current!.toDataURL("image/png");
            start(async () => {
              const err = await save(png);
              setMsg(err ? { ok: false, text: err } : { ok: true, text: "Saved. It goes on every letter you sign." });
            });
          }}
        >
          {pending ? "Saving…" : "Save my signature"}
        </button>
        <button type="button" className={styles.btnQuiet} onClick={clear}>
          Clear
        </button>
      </div>
      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={msg.ok ? styles.formDone : styles.formError}>
          {msg.text}
        </p>
      )}
    </div>
  );
}
