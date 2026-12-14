"use client";

import { useState } from "react";
import { DOCS } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { MB, bytesOf, canvasBlob, drawScaled, free, isImage, loadBitmap, nextTurn, pause, smallPic, type Turn } from "@/lib/docs/files";
import { packBits, clearUp, type Clear } from "@/lib/docs/scan";
import { buildPdf, type Part } from "@/lib/docs/pdf";
import { Busy, Choices, Note, Picker, Problem, ResultCard, Row, Say, moved, nextId, sayError, useAlive, useUrls } from "./parts";
import s from "./docs.module.css";

/** At most this many photos in one PDF, each at most this big: a phone runs out of memory past it. */
const MAX = 40;
const MAX_MB = 40;
/** The long side of each page's picture: about 170 dots an inch on A4, clear to read and print. */
const SIDE = 2000;

type Item = { id: number; file: File; url: string; turn: Turn };

/** Photos (or the camera) to one PDF: reorder, turn, make clear like a scanner, A4 or the photo's own size. */
export function PhotosTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const urls = useUrls();
  const [items, setItems] = useState<Item[]>([]);
  const [clear, setClear] = useState<Clear>("none");
  const [fit, setFit] = useState<"a4" | "same">("a4");
  const [busy, setBusy] = useState<{ done: number; all: number } | null>(null);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ file: File; preview?: string; pages: number } | null>(null);

  const add = (files: File[]) => {
    const pics = files.filter(isImage);
    const fine = pics.filter((f) => f.size <= MAX_MB * MB);
    const room = Math.max(0, MAX - items.length);
    setErr(pics.length < files.length ? t.err.notImage : fine.length < pics.length ? t.err.tooBig(MAX_MB) : fine.length > room ? t.err.tooMany(MAX) : "");
    const next = fine.slice(0, room).map((file) => ({ id: nextId(), file, url: "", turn: 0 as Turn }));
    setItems((cur) => [...cur, ...next]);
    setResult(null);
    void pictures(next);
  };

  // small pictures for the list, one photo at a time
  const alive = useAlive();
  const pictures = async (list: Item[]) => {
    for (const it of list) {
      const b = await smallPic(it.file);
      if (!alive.current) return;
      if (b) {
        const url = urls.make(b);
        setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, url } : x)));
      }
    }
  };

  const drop = (it: Item) => {
    urls.drop(it.url);
    setItems((cur) => cur.filter((x) => x.id !== it.id));
  };

  const make = async () => {
    setErr("");
    setResult(null);
    setBusy({ done: 0, all: items.length });
    try {
      const parts: Part[] = [];
      let preview: string | undefined;
      for (const [k, it] of items.entries()) {
        let bmp: ImageBitmap;
        try {
          bmp = await loadBitmap(it.file);
        } catch {
          throw new Say(t.err.badPhoto(it.file.name));
        }
        const c = drawScaled(bmp, SIDE, it.turn);
        bmp.close();
        if (clear !== "none") clearUp(c, clear);
        if (clear === "bw") {
          // black and white goes in as one bit a dot, like a scanner's: far smaller than a photo
          if (k === 0) preview = urls.make(await canvasBlob(c, "image/jpeg", 0.6));
          parts.push({ kind: "bits", bits: packBits(c), w: c.width, h: c.height, fit });
        } else {
          const jpg = await canvasBlob(c, "image/jpeg", 0.82);
          if (k === 0) preview = urls.make(jpg);
          parts.push({ kind: "jpeg", bytes: await bytesOf(jpg), w: c.width, h: c.height, fit });
        }
        free(c);
        setBusy({ done: k + 1, all: items.length });
        await pause();
      }
      const pdf = await buildPdf(parts);
      setResult({ file: new File([pdf as BlobPart], "photos.pdf", { type: "application/pdf" }), preview, pages: parts.length });
    } catch (e) {
      setErr(sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  if (result)
    return <ResultCard t={t} file={result.file} preview={result.preview} lines={<p className={s.small}>{t.pagesN(result.pages)}</p>} onAgain={() => setResult(null)} />;

  return (
    <div className={s.tool}>
      <div className={s.actions}>
        <Picker accept="image/*" multiple onFiles={add} pick="photos">
          {items.length ? t.addMore : t.pickPhotos}
        </Picker>
        <Picker accept="image/*" camera onFiles={add} quiet pick="camera">
          {t.takePhoto}
        </Picker>
      </div>
      {!items.length && <Note>{t.photos.tip}</Note>}
      <Problem>{err}</Problem>

      {items.length > 0 && (
        <>
          <p className={s.small}>{t.photos.order}</p>
          <ol className={s.list}>
            {items.map((it, i) => (
              <Row
                key={it.id}
                t={t}
                thumb={it.url}
                turn={it.turn}
                title={t.photoN(i + 1)}
                sub={<span dir="auto">{it.file.name}</span>}
                first={i === 0}
                last={i === items.length - 1}
                onUp={() => setItems((cur) => moved(cur, i, -1))}
                onDown={() => setItems((cur) => moved(cur, i, 1))}
                onTurn={() => setItems((cur) => cur.map((x) => (x.id === it.id ? { ...x, turn: nextTurn(x.turn) } : x)))}
                onRemove={() => drop(it)}
              />
            ))}
          </ol>
          <Choices
            label={t.photos.clear}
            value={clear}
            onChange={setClear}
            options={[
              { v: "none", label: t.photos.clearNone },
              { v: "grey", label: t.photos.clearGrey },
              { v: "bw", label: t.photos.clearBw },
            ]}
          />
          <p className={s.small}>{t.photos.clearLine}</p>
          <Choices
            label={t.photos.size}
            value={fit}
            onChange={setFit}
            options={[
              { v: "a4", label: t.photos.a4 },
              { v: "same", label: t.photos.same },
            ]}
          />
          {busy ? (
            <Busy label={t.working} done={busy.done} all={busy.all} />
          ) : (
            <div className={s.actions}>
              <button type="button" className={s.btnGo} onClick={make} data-go>
                {t.photos.make}
              </button>
              <button
                type="button"
                className={s.link}
                onClick={() => {
                  items.forEach((x) => urls.drop(x.url));
                  setItems([]);
                }}
              >
                {t.clearAll}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
