"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { PHOTO_ERRORS, cleanSignature, readPhoto, type Photo } from "./signature-photo";
import styles from "./erp.module.css";
import d from "./docs.module.css";

type Save = (png: string) => void;

/**
 * Your signature, given once: drawn with a finger or a mouse, or a photo of
 * it signed on paper. Either way it is kept as a picture of the ink alone and
 * placed on each letter you sign. Saved through the action given.
 */
export function SignaturePad({ save, existing }: { save: (png: string) => Promise<string | null>; existing?: string | null }) {
  const [way, setWay] = useState<"draw" | "photo">("draw");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const send: Save = (png) =>
    start(async () => {
      const err = await save(png);
      setMsg(err ? { ok: false, text: err } : { ok: true, text: "Saved. It goes on every letter you sign." });
    });

  const pick = (w: "draw" | "photo") => {
    setWay(w);
    setMsg(null);
  };

  return (
    <div className={d.pad}>
      {existing && (
        <div className={d.padNow}>
          <span className={d.padNowLabel}>Your signature now</span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={existing} alt="Your signature" className={d.padNowImg} />
        </div>
      )}

      <div className={d.ways} role="group" aria-label="How to give your signature">
        <button type="button" className={d.way} aria-pressed={way === "draw"} onClick={() => pick("draw")}>
          <span className={d.wayIcon} aria-hidden="true">
            ✎
          </span>
          <span>
            Draw it
            <small>Ungli se banaiye</small>
          </span>
        </button>
        <button type="button" className={d.way} aria-pressed={way === "photo"} onClick={() => pick("photo")}>
          <span className={d.wayIcon} aria-hidden="true">
            ⇪
          </span>
          <span>
            Upload a photo of your signature
            <small>Kagaz par sign ki photo</small>
          </span>
        </button>
      </div>

      {way === "draw" ? <DrawBox onSave={send} pending={pending} /> : <PhotoBox onSave={send} pending={pending} />}

      {msg && (
        <p role={msg.ok ? "status" : "alert"} className={msg.ok ? styles.formDone : styles.formError}>
          {msg.text}
        </p>
      )}
    </div>
  );
}

/** Draw the signature in the box, as on paper. */
function DrawBox({ onSave, pending }: { onSave: Save; pending: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [inked, setInked] = useState(false);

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
  };

  return (
    <>
      <canvas
        ref={ref}
        aria-label="Draw your signature here"
        className={d.drawBox}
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
      <p className={d.padHint}>Sign inside the box with your finger, as you sign on paper. (Box mein ungli se sign kijiye.)</p>
      <div className={styles.actions}>
        <button type="button" className={styles.btn} disabled={!inked || pending} onClick={() => onSave(ref.current!.toDataURL("image/png"))}>
          {pending ? "Saving…" : "Save my signature"}
        </button>
        <button type="button" className={styles.btnQuiet} onClick={clear}>
          Clear
        </button>
      </div>
    </>
  );
}

/** How much is cleared away: the slider's ends and where it starts. */
const LEAST = 0.06;
const MOST = 0.36;
const START = 0.16;

/**
 * A photo of the signature on paper: the paper is taken away in the phone,
 * and what is left is shown on a checked background before it is saved.
 */
function PhotoBox({ onSave, pending }: { onSave: Save; pending: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [reading, setReading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [strength, setStrength] = useState(START);
  const [over, setOver] = useState(false);
  // the slider moves at once; the picture follows a moment later
  const soft = useDeferredValue(strength);

  const result = useMemo(() => {
    if (!photo) return null;
    try {
      return { ok: cleanSignature(photo, soft) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "This photo could not be used. Try another." };
    }
  }, [photo, soft]);

  const choose = async (file: File | undefined) => {
    if (!file) return;
    setErr(null);
    setPhoto(null);
    setReading(true);
    setStrength(START);
    try {
      setPhoto(await readPhoto(file));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "This photo could not be opened. Choose a JPG or PNG photo.");
    } finally {
      setReading(false);
      if (input.current) input.current.value = "";
    }
  };

  const problem = err ?? (result && "error" in result ? result.error : null);
  const ready = result && "ok" in result ? result.ok : null;

  return (
    <>
      <label
        className={`${d.drop} ${over ? d.dropOver : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          choose(e.dataTransfer.files?.[0]);
        }}
      >
        <input ref={input} type="file" accept="image/*" className={d.dropInput} onChange={(e) => choose(e.target.files?.[0])} />
        <span className={d.dropIcon} aria-hidden="true">
          ⇪
        </span>
        <span className={d.dropMain}>{reading ? "Opening the photo…" : photo ? "Choose another photo" : "Choose a photo of your signature"}</span>
        <span className={d.dropSub}>Take one with the camera, or pick from the gallery. (Camera ya gallery se.)</span>
      </label>

      {!photo && !reading && (
        <ul className={d.tips}>
          <li>Sign on plain white paper with a dark blue or black pen.</li>
          <li>Take the photo from straight above, in good light, without your shadow on it.</li>
          <li>Come close, so the signature fills most of the photo.</li>
        </ul>
      )}

      {problem && (
        <p role="alert" className={styles.formError}>
          {problem}
          {photo && problem === PHOTO_ERRORS.noInk && strength > LEAST && " If your signature is light, slide the Clean-up below towards Keep faint lines."}
        </p>
      )}

      {ready && (
        <div className={d.preview}>
          <span className={d.previewLabel}>This is how it will go on letters · Letter par aisa dikhega</span>
          <div className={d.checker}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ready.png} alt="Your signature, taken from the photo" className={d.previewImg} />
          </div>
          {ready.atEdge && (
            <p className={d.previewWarn}>
              The signature reaches the edge of the photo. Check nothing is cut off and no table or shadow shows; if it does, take the photo again.
            </p>
          )}
        </div>
      )}

      {photo && (
        <div className={d.preview}>
          <label className={d.slider}>
            <span className={d.sliderHead}>Clean-up</span>
            <input type="range" min={LEAST} max={MOST} step={0.01} value={strength} onChange={(e) => setStrength(Number(e.target.value))} />
            <span className={d.sliderEnds}>
              <span>← Keep faint lines</span>
              <span>Remove more marks →</span>
            </span>
          </label>
          <p className={d.padHint}>If grey patches or dots show, slide right. If the lines look broken, slide left.</p>
        </div>
      )}

      <div className={styles.actions}>
        <button type="button" className={styles.btn} disabled={!ready || pending} onClick={() => ready && onSave(ready.png)}>
          {pending ? "Saving…" : "Save my signature"}
        </button>
      </div>
    </>
  );
}
