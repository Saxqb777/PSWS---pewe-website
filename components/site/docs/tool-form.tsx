"use client";

import { useEffect, useRef, useState } from "react";
import { DOCS, formSize } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { MB, canvasBlob, drawScaled, free, isImage, loadBitmap, overKb, sizeText, stepDown, underKb } from "@/lib/docs/files";
import { jpegUnder, padJpeg } from "@/lib/docs/jpeg";
import { clearUp } from "@/lib/docs/scan";
import { Busy, Choices, Ic, Note, Picker, Problem, ResultCard, Say, Toggle, sayError, useUrls } from "./parts";
import s from "./docs.module.css";

type Kind = "photo" | "sign" | "custom";
type Spec = { w: number; h: number; min: number; max: number };

/** Common sizes on Indian government forms. Not any one scheme's rule: the form itself says what it wants. */
const PRESETS: Record<"photo" | "sign", Spec> = {
  photo: { w: 200, h: 230, min: 20, max: 50 },
  sign: { w: 140, h: 60, min: 10, max: 20 },
};

/** The photo is worked on at most this big: plenty for a box a few hundred dots wide. */
const WORK = 1600;

/** the box, by its middle and its width, in the dots of the worked-on photo; its height follows the form's shape */
type Box = { cx: number; cy: number; bw: number };

/** A passport-style photo or a signature cut to the size and KB a form asks for. */
export function FormTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const urls = useUrls();
  const [kind, setKind] = useState<Kind>("photo");
  const [custom, setCustom] = useState({ w: "300", h: "400", min: "", max: "100" });
  const [white, setWhite] = useState(false);
  const [src, setSrc] = useState<{ c: HTMLCanvasElement; url: string; name: string } | null>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ file: File; lines: string[]; ok: boolean; padded: boolean } | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; cx: number; cy: number; k: number } | null>(null);

  const spec: Spec | null =
    kind === "custom"
      ? (() => {
          const v = { w: Math.round(+custom.w), h: Math.round(+custom.h), min: +custom.min || 0, max: +custom.max };
          return v.w >= 20 && v.w <= 2000 && v.h >= 20 && v.h <= 2000 && v.max >= 5 && v.min < v.max ? v : null;
        })()
      : PRESETS[kind];
  const aspect = spec ? spec.w / spec.h : 1;

  // the biggest box of the form's shape that fits in the photo
  const most = (c: HTMLCanvasElement) => Math.min(c.width, c.height * aspect);
  const fitBox = (c: HTMLCanvasElement, bw: number, cx: number, cy: number): Box => {
    const w = Math.max(16, Math.min(bw, most(c)));
    const h = w / aspect;
    return { bw: w, cx: Math.min(Math.max(w / 2, cx), c.width - w / 2), cy: Math.min(Math.max(h / 2, cy), c.height - h / 2) };
  };
  const centred = (c: HTMLCanvasElement, share: number) => fitBox(c, most(c) * share, c.width / 2, c.height / 2);

  // a new shape (photo, signature, other): the box keeps its middle and takes the new shape
  useEffect(() => {
    if (!src) return;
    setBox((b) => (b ? fitBox(src.c, b.bw, b.cx, b.cy) : centred(src.c, 0.8)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aspect, src]);

  useEffect(() => {
    setWhite(kind === "sign");
  }, [kind]);

  const show = async (c: HTMLCanvasElement, name: string) => {
    const url = urls.make(await canvasBlob(c, "image/jpeg", 0.9));
    setSrc((old) => {
      if (old) {
        urls.drop(old.url);
        if (old.c !== c) free(old.c);
      }
      return { c, url, name };
    });
    setBox(centred(c, kind === "sign" ? 1 : 0.8));
  };

  const pick = async (f: File) => {
    setResult(null);
    setErr("");
    if (!isImage(f)) return setErr(t.err.notImage);
    if (f.size > 40 * MB) return setErr(t.err.tooBig(40));
    try {
      const bmp = await loadBitmap(f);
      const c = drawScaled(bmp, WORK);
      bmp.close();
      await show(c, f.name);
    } catch {
      setErr(t.err.badPhoto(f.name));
    }
  };

  const turn = async () => {
    if (!src) return;
    const c = drawScaled(src.c, WORK, 90);
    await show(c, src.name);
  };

  const make = async () => {
    if (!src || !box) return;
    if (!spec) return setErr(t.form.badSize);
    setErr("");
    setBusy(true);
    try {
      const bh = box.bw / aspect;
      const x = box.cx - box.bw / 2;
      const y = box.cy - bh / 2;
      // the part inside the box, at up to three times the size asked, cleaned there, then brought down to size
      const k = Math.min(1, (spec.w * 3) / box.bw);
      const crop = document.createElement("canvas");
      crop.width = Math.max(spec.w, Math.round(box.bw * k));
      crop.height = Math.max(spec.h, Math.round(bh * k));
      const g = crop.getContext("2d")!;
      g.fillStyle = "#fff";
      g.fillRect(0, 0, crop.width, crop.height);
      g.imageSmoothingQuality = "high";
      g.drawImage(src.c, x, y, box.bw, bh, 0, 0, crop.width, crop.height);
      if (white) clearUp(crop, "ink");
      const out = stepDown(crop, spec.w, spec.h);
      free(crop);
      const maxB = underKb(spec.max);
      const minB = spec.min ? overKb(spec.min) : 0;
      const r = await jpegUnder(out, maxB, 0.15, 1);
      free(out);
      let blob = r.blob;
      const padded = r.fits && blob.size < minB;
      if (padded) blob = await padJpeg(blob, Math.min(maxB - 64, minB + 512));
      if (!blob.size) throw new Say(t.err.failed);
      const name = `${kind === "photo" ? "photo" : kind === "sign" ? "signature" : "image"}-${spec.w}x${spec.h}.jpg`;
      const ok = r.fits && blob.size >= minB;
      setResult({
        file: new File([blob], name, { type: "image/jpeg" }),
        ok,
        padded,
        lines: [`\u2066${spec.w} × ${spec.h} px\u2069 · ${sizeText(blob.size)}`],
      });
    } catch (e) {
      setErr(sayError(e, t));
    } finally {
      setBusy(false);
    }
  };

  if (result)
    return (
      <ResultCardWithPreview t={t} file={result.file} urls={urls} onAgain={() => setResult(null)}>
        {result.lines.map((l) => (
          <p key={l} className={s.size2} dir="ltr">
            {l}
          </p>
        ))}
        {result.ok && spec ? (
          <p className={s.okLine}>
            <Ic.tick />
            <span>{t.form.fits(spec.min, spec.max)}</span>
          </p>
        ) : (
          <Note warn>{t.form.notFit}</Note>
        )}
        {result.padded && <p className={s.small}>{t.form.padded}</p>}
      </ResultCardWithPreview>
    );

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!src || !box || !frame.current) return;
    const r = frame.current.getBoundingClientRect();
    drag.current = { px: e.clientX, py: e.clientY, cx: box.cx, cy: box.cy, k: src.c.width / r.width };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || !src || !box) return;
    setBox(fitBox(src.c, box.bw, d.cx + (e.clientX - d.px) * d.k, d.cy + (e.clientY - d.py) * d.k));
  };
  const onKey = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!src || !box) return;
    const step = src.c.width / 50;
    const by: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = by[e.key];
    if (!m) return;
    e.preventDefault();
    setBox(fitBox(src.c, box.bw, box.cx + m[0], box.cy + m[1]));
  };

  const zoomPct = src && box ? Math.round((box.bw / most(src.c)) * 100) : 100;
  return (
    <div className={s.tool}>
      <Choices
        label={t.form.kind}
        value={kind}
        onChange={setKind}
        options={[
          { v: "photo", label: t.form.photo, line: formSize(PRESETS.photo) },
          { v: "sign", label: t.form.sign, line: formSize(PRESETS.sign) },
          { v: "custom", label: t.form.custom },
        ]}
      />
      <Note>{t.form.check}</Note>
      {kind === "custom" && (
        <div className={s.grid2}>
          {(
            [
              ["w", t.form.width],
              ["h", t.form.height],
              ["min", t.form.minKb],
              ["max", t.form.maxKb],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className={s.field}>
              <span>{label}</span>
              <input inputMode="numeric" value={custom[k]} onChange={(e) => setCustom({ ...custom, [k]: e.target.value.replace(/[^0-9]/g, "") })} dir="ltr" data-custom={k} />
            </label>
          ))}
        </div>
      )}
      {kind === "custom" && !spec && <Problem>{t.form.badSize}</Problem>}

      <div className={s.actions}>
        <Picker accept="image/*" onFiles={(f) => pick(f[0])} pick="photo">
          {t.pickPhoto}
        </Picker>
        <Picker accept="image/*" camera onFiles={(f) => pick(f[0])} quiet pick="camera">
          {t.takePhoto}
        </Picker>
      </div>
      <Problem>{err}</Problem>

      {src && box && (
        <>
          <p className={s.small}>{t.form.frame}</p>
          <div className={s.cropWrap}>
            <div
              ref={frame}
              className={s.crop}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              onKeyDown={onKey}
              tabIndex={0}
              role="application"
              aria-label={t.form.frame}
            >
              <img src={src.url} alt="" draggable={false} />
              <span
                className={s.cropBox}
                style={{
                  left: `${((box.cx - box.bw / 2) / src.c.width) * 100}%`,
                  top: `${((box.cy - box.bw / aspect / 2) / src.c.height) * 100}%`,
                  width: `${(box.bw / src.c.width) * 100}%`,
                  height: `${(box.bw / aspect / src.c.height) * 100}%`,
                }}
              />
            </div>
          </div>
          <label className={s.field}>
            <span>
              {t.form.zoom}: {zoomPct}%
            </span>
            <input
              type="range"
              min={15}
              max={100}
              value={zoomPct}
              onChange={(e) => {
                const w = (most(src.c) * +e.target.value) / 100;
                setBox(fitBox(src.c, w, box.cx, box.cy));
              }}
              data-zoom
            />
          </label>
          <div className={s.actions}>
            <button type="button" className={s.btn2} onClick={turn}>
              <Ic.turn />
              <span>{t.turn}</span>
            </button>
          </div>
          <Toggle label={t.form.white} on={white} onChange={setWhite} />
          {busy ? (
            <Busy label={t.working} />
          ) : (
            <div className={s.actions}>
              <button type="button" className={s.btnGo} onClick={make} disabled={!spec} data-go>
                {t.form.make}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/** The result card, with the finished picture itself as its preview. */
function ResultCardWithPreview({
  t,
  file,
  urls,
  onAgain,
  children,
}: {
  t: (typeof DOCS)["en"];
  file: File;
  urls: ReturnType<typeof useUrls>;
  onAgain: () => void;
  children: React.ReactNode;
}) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    const u = urls.make(file);
    setUrl(u);
    return () => urls.drop(u);
  }, [file, urls]);
  return <ResultCard t={t} file={file} preview={url} lines={children} onAgain={onAgain} />;
}
