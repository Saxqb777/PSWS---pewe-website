"use client";

import { useRef, useState } from "react";
import { DOCS } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { MB, baseName, bytesOf, canvasBlob, cleanName, drawScaled, free, isPdf, pause } from "@/lib/docs/files";
import { DrawPassword, drawPage, openForDrawing } from "@/lib/docs/render";
import { Busy, Choices, Note, PasswordAsk, Picker, Problem, ResultList, sayError, useAlive, useUrls } from "./parts";
import s from "./docs.module.css";

const MAX_MB = 100;
/** photos of at most this many pages at once: more would fill a phone */
const MAX_PAGES = 60;
type Format = "jpg" | "png";
type Quality = "small" | "normal" | "high";
/** dots an inch, and the JPEG quality, for each choice */
const LEVEL: Record<Quality, { dpi: number; q: number }> = { small: { dpi: 100, q: 0.7 }, normal: { dpi: 150, q: 0.82 }, high: { dpi: 220, q: 0.9 } };

/** Each page of a PDF as a photo, to send one by one or all at once. */
export function ImagesTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const urls = useUrls();
  const alive = useAlive();
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState<Format>("jpg");
  const [quality, setQuality] = useState<Quality>("normal");
  const [locked, setLocked] = useState<{ wrong: boolean } | null>(null);
  const [busy, setBusy] = useState<{ done: number; all: number } | null>(null);
  const [err, setErr] = useState("");
  const [out, setOut] = useState<{ items: { file: File; preview?: string; label: string }[]; note?: string } | null>(null);
  const made = useRef<string[]>([]);

  const pick = (f: File) => {
    setOut(null);
    setLocked(null);
    if (!isPdf(f)) {
      setFile(null);
      return setErr(t.err.notPdf);
    }
    if (f.size > MAX_MB * MB) {
      setFile(null);
      return setErr(t.err.tooBig(MAX_MB));
    }
    setErr("");
    setFile(f);
  };

  const make = async (password?: string) => {
    if (!file) return;
    setErr("");
    made.current.forEach(urls.drop);
    made.current = [];
    setBusy({ done: 0, all: 0 });
    try {
      let doc;
      try {
        doc = await openForDrawing(await bytesOf(file), password);
      } catch (e) {
        if (e instanceof DrawPassword) {
          setLocked({ wrong: e.wrong });
          return;
        }
        setErr(t.err.badPdf);
        return;
      }
      setLocked(null);
      try {
        const total = doc.numPages;
        const n = Math.min(total, MAX_PAGES);
        const { dpi, q } = LEVEL[quality];
        const base = cleanName(baseName(file.name));
        const items: { file: File; preview?: string; label: string }[] = [];
        for (let i = 1; i <= n; i++) {
          if (!alive.current) return;
          const c = await drawPage(doc, i, dpi / 72, 8_000_000);
          const blob = format === "png" ? await canvasBlob(c, "image/png") : await canvasBlob(c, "image/jpeg", q);
          // a small picture for the list, so the phone does not hold every big one on screen
          const small = drawScaled(c, 160);
          const thumb = urls.make(await canvasBlob(small, "image/jpeg", 0.7));
          made.current.push(thumb);
          free(small);
          free(c);
          const name = `${base}-page-${i}.${format}`;
          items.push({ file: new File([blob], name, { type: blob.type }), preview: thumb, label: t.pageN(i) });
          setBusy({ done: i, all: n });
          await pause();
        }
        setOut({ items, note: total > n ? t.images.firstOnly(n, total) : undefined });
      } finally {
        await doc.loadingTask.destroy();
      }
    } catch (e) {
      setErr(sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  if (out) return <ResultList t={t} items={out.items} note={out.note ? <Note warn>{out.note}</Note> : undefined} onAgain={() => setOut(null)} />;

  return (
    <div className={s.tool}>
      <div className={s.actions}>
        <Picker accept="application/pdf,.pdf" onFiles={(f) => pick(f[0])} pick="pdf">
          {t.pickPdf}
        </Picker>
      </div>
      {file && (
        <p className={s.fileName} dir="auto">
          {file.name}
        </p>
      )}
      <Problem>{err}</Problem>
      {locked && <PasswordAsk t={t} wrong={locked.wrong} onPassword={(pw) => make(pw)} />}
      {file && !locked && (
        <>
          <Note>{t.images.tip}</Note>
          <Choices
            label={t.images.format}
            value={format}
            onChange={setFormat}
            options={[
              { v: "jpg", label: t.images.jpg, line: t.images.jpgLine },
              { v: "png", label: t.images.png, line: t.images.pngLine },
            ]}
          />
          <Choices
            label={t.images.quality}
            value={quality}
            onChange={setQuality}
            options={[
              { v: "small", label: t.images.small },
              { v: "normal", label: t.images.normal },
              { v: "high", label: t.images.high },
            ]}
          />
          {busy ? (
            <Busy label={t.working} done={busy.done} all={busy.all} />
          ) : (
            <div className={s.actions}>
              <button type="button" className={s.btnGo} onClick={() => make()} data-go>
                {t.images.make}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
