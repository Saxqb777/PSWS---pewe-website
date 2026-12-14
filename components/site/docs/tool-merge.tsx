"use client";

import { useState } from "react";
import { DOCS } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { MB, bytesOf, canvasBlob, drawScaled, free, isImage, isPdf, loadBitmap, pause, smallPic } from "@/lib/docs/files";
import { BadPdf, NeedsPassword, buildPdf, inspectPdf, loadPdf, type Part } from "@/lib/docs/pdf";
import { Busy, Note, PasswordAsk, Picker, Problem, ResultCard, Row, Say, moved, nextId, sayError, useUrls } from "./parts";
import s from "./docs.module.css";

const MAX_FILES = 30;
const MAX_MB = 60;
const MAX_PAGES = 500;

type Item = {
  id: number;
  file: File;
  kind: "pdf" | "photo";
  url?: string;
  pages?: number;
  locked?: boolean;
  wrong?: boolean;
  /** the password the person typed for a locked PDF: kept only until the file is made */
  password?: string;
};

/** Several PDFs and photos into one PDF, in the order chosen. A locked PDF asks for its password in its own row. */
export function MergeTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const urls = useUrls();
  const [items, setItems] = useState<Item[]>([]);
  const [checking, setChecking] = useState(false);
  const [busy, setBusy] = useState<{ done: number; all: number } | null>(null);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ file: File; pages: number } | null>(null);

  const patch = (id: number, p: Partial<Item>) => setItems((cur) => cur.map((x) => (x.id === id ? { ...x, ...p } : x)));

  const add = async (files: File[]) => {
    setResult(null);
    const ok = files.filter((f) => isPdf(f) || isImage(f));
    const fine = ok.filter((f) => f.size <= MAX_MB * MB);
    const room = Math.max(0, MAX_FILES - items.length);
    setErr(ok.length < files.length ? t.err.notPdfOrPhoto : fine.length < ok.length ? t.err.tooBig(MAX_MB) : fine.length > room ? t.err.tooMany(MAX_FILES) : "");
    const fresh: Item[] = fine.slice(0, room).map((file) => (isPdf(file) ? { id: nextId(), file, kind: "pdf" } : { id: nextId(), file, kind: "photo", url: "" }));
    setItems((cur) => [...cur, ...fresh]);
    // count each PDF's pages, and see which need a password
    setChecking(true);
    try {
      for (const it of fresh) {
        if (it.kind !== "pdf") {
          const b = await smallPic(it.file);
          if (b) patch(it.id, { url: urls.make(b) });
          continue;
        }
        try {
          const info = await inspectPdf(await bytesOf(it.file));
          patch(it.id, info.locked ? { locked: true } : { pages: info.pages });
        } catch {
          setErr(`${t.err.badPdf} (${it.file.name})`);
          setItems((cur) => cur.filter((x) => x.id !== it.id));
        }
        await pause();
      }
    } catch (e) {
      setErr(sayError(e, t));
    } finally {
      setChecking(false);
    }
  };

  const unlock = async (it: Item, password: string) => {
    try {
      const d = await loadPdf(await bytesOf(it.file), password);
      patch(it.id, { locked: false, wrong: false, password, pages: d.getPageCount() });
    } catch (e) {
      if (e instanceof NeedsPassword) patch(it.id, { wrong: true });
      else setErr(sayError(e, t));
    }
  };

  const pages = items.reduce((a, x) => a + (x.kind === "photo" ? 1 : (x.pages ?? 0)), 0);
  const ready = items.length >= 2 && !checking && items.every((x) => !x.locked);

  const make = async () => {
    setErr("");
    if (pages > MAX_PAGES) return setErr(t.err.tooManyPages(MAX_PAGES));
    setBusy({ done: 0, all: items.length });
    try {
      const parts: Part[] = [];
      for (const [k, it] of items.entries()) {
        if (it.kind === "pdf") parts.push({ kind: "pdf", bytes: await bytesOf(it.file), password: it.password });
        else {
          let bmp: ImageBitmap;
          try {
            bmp = await loadBitmap(it.file);
          } catch {
            throw new Say(t.err.badPhoto(it.file.name));
          }
          const c = drawScaled(bmp, 2000);
          bmp.close();
          const jpg = await canvasBlob(c, "image/jpeg", 0.82);
          parts.push({ kind: "jpeg", bytes: await bytesOf(jpg), w: c.width, h: c.height, fit: "a4" });
          free(c);
        }
        setBusy({ done: k + 1, all: items.length * 2 });
        await pause();
      }
      const pdf = await buildPdf(parts, (d, a) => setBusy({ done: items.length + d, all: items.length + a }));
      // the passwords have done their work: forget them
      setItems((cur) => cur.map((x) => ({ ...x, password: undefined })));
      setResult({ file: new File([pdf as BlobPart], "joined.pdf", { type: "application/pdf" }), pages });
    } catch (e) {
      setErr(e instanceof BadPdf ? t.err.badPdf : sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  if (result) return <ResultCard t={t} file={result.file} lines={<p className={s.small}>{t.pagesN(result.pages)}</p>} onAgain={() => setResult(null)} />;

  return (
    <div className={s.tool}>
      <div className={s.actions}>
        <Picker accept="application/pdf,.pdf,image/*" multiple onFiles={add} pick="files">
          {items.length ? t.addMore : t.pickFiles}
        </Picker>
        <Picker accept="image/*" camera onFiles={add} quiet pick="camera">
          {t.takePhoto}
        </Picker>
      </div>
      <Note>{t.merge.tip}</Note>
      <Problem>{err}</Problem>
      {items.length > 0 && (
        <ol className={s.list}>
          {items.map((it, i) => (
            <Row
              key={it.id}
              t={t}
              thumb={it.url}
              title={<span dir="auto">{it.file.name}</span>}
              sub={it.kind === "photo" ? t.photo : it.locked ? t.hasPassword : it.pages ? t.pagesN(it.pages) : t.checking}
              first={i === 0}
              last={i === items.length - 1}
              onUp={() => setItems((cur) => moved(cur, i, -1))}
              onDown={() => setItems((cur) => moved(cur, i, 1))}
              onRemove={() => {
                urls.drop(it.url);
                setItems((cur) => cur.filter((x) => x.id !== it.id));
              }}
            >
              {it.locked && <PasswordAsk t={t} wrong={!!it.wrong} onPassword={(pw) => unlock(it, pw)} />}
            </Row>
          ))}
        </ol>
      )}
      {items.length > 0 &&
        (busy ? (
          <Busy label={t.working} done={busy.done} all={busy.all} />
        ) : checking ? (
          <Busy label={t.checking} />
        ) : (
          <>
            {items.length < 2 && <p className={s.small}>{t.merge.needTwo}</p>}
            <div className={s.actions}>
              <button type="button" className={s.btnGo} onClick={make} disabled={!ready} data-go>
                {t.merge.make}
              </button>
              <span className={s.small}>{t.pagesN(pages)}</span>
            </div>
          </>
        ))}
    </div>
  );
}
