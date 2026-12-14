"use client";

import { useState } from "react";
import { DOCS } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { MB, baseName, bytesOf, cleanName, isImage, isPdf, loadBitmap, sizeText, underKb } from "@/lib/docs/files";
import { photoUnder } from "@/lib/docs/jpeg";
import { BadPdf, NeedsPassword, loadPdf } from "@/lib/docs/pdf";
import { Busy, Choices, Note, PasswordAsk, Picker, Problem, ResultCard, Say, sayError, useUrls } from "./parts";
import s from "./docs.module.css";

const MAX_MB = 100;
/** more pages than this would take a phone too long to redraw */
const MAX_PAGES = 60;
type Target = "100" | "200" | "500" | "1000" | "other";

/** A PDF or a photo made smaller than a size a form asks for. */
export function CompressTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const urls = useUrls();
  const [file, setFile] = useState<File | null>(null);
  const [target, setTarget] = useState<Target>("200");
  const [other, setOther] = useState("");
  const [locked, setLocked] = useState<{ wrong: boolean } | null>(null);
  const [busy, setBusy] = useState<{ done?: number; all?: number } | null>(null);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ file: File; preview?: string; lines: string[]; warn?: string } | null>(null);

  const pick = (f: File) => {
    setResult(null);
    setLocked(null);
    if (!isPdf(f) && !isImage(f)) {
      setFile(null);
      return setErr(t.err.notPdfOrPhoto);
    }
    if (f.size > MAX_MB * MB) {
      setFile(null);
      return setErr(t.err.tooBig(MAX_MB));
    }
    setErr("");
    setFile(f);
  };

  const kb = target === "other" ? Number(other.replace(/[^0-9.]/g, "")) : Number(target);
  const kbOk = Number.isFinite(kb) && kb >= 10 && kb <= 50_000;

  const make = async (password?: string) => {
    if (!file) return;
    if (!kbOk) return setErr(t.compress.badTarget);
    setErr("");
    const max = underKb(kb);
    const base = cleanName(baseName(file.name));
    // already small enough: nothing to do
    if (file.size <= max) {
      setResult({ file, preview: isImage(file) ? urls.make(file) : undefined, lines: [t.compress.already(sizeText(file.size))] });
      return;
    }
    setBusy({});
    try {
      if (isImage(file)) {
        let bmp: ImageBitmap;
        try {
          bmp = await loadBitmap(file);
        } catch {
          throw new Say(t.err.badPhoto(file.name));
        }
        const r = await photoUnder(bmp, max);
        bmp.close();
        const out = new File([r.blob], `${base}-small.jpg`, { type: "image/jpeg" });
        setResult({
          file: out,
          preview: urls.make(out),
          lines: [t.compress.done(sizeText(file.size), sizeText(out.size)), `\u2066${r.w} × ${r.h} px\u2069`],
          warn: r.fits ? undefined : t.compress.couldNot(sizeText(out.size)),
        });
        return;
      }
      const bytes = await bytesOf(file);
      // a PDF with a password: ask for it first
      let pages: number;
      try {
        pages = (await loadPdf(bytes, password)).getPageCount();
      } catch (e) {
        if (e instanceof NeedsPassword) {
          setLocked({ wrong: e.wrong });
          return;
        }
        throw e;
      }
      setLocked(null);
      if (pages > MAX_PAGES) throw new Say(t.err.tooManyPages(MAX_PAGES));
      const { shrinkPdf } = await import("@/lib/docs/shrink");
      const r = await shrinkPdf(bytes, password, max, (done, all) => setBusy({ done, all }));
      const out = new File([r.bytes as BlobPart], `${base}-small.pdf`, { type: "application/pdf" });
      setResult({
        file: out,
        preview: r.preview ? urls.make(r.preview) : undefined,
        lines: [t.compress.done(sizeText(file.size), sizeText(out.size)), t.pagesN(pages), ...(r.asText ? [t.compress.keptText] : [])],
        warn: r.fits ? undefined : t.compress.couldNot(sizeText(out.size)),
      });
    } catch (e) {
      setErr(e instanceof BadPdf ? t.err.badPdf : sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  if (result)
    return (
      <ResultCard
        t={t}
        file={result.file}
        preview={result.preview}
        lines={
          <>
            {result.lines.map((l) => (
              <p key={l} className={s.small}>
                {l}
              </p>
            ))}
            {result.warn && <Note warn>{result.warn}</Note>}
          </>
        }
        onAgain={() => setResult(null)}
      />
    );

  return (
    <div className={s.tool}>
      <div className={s.actions}>
        <Picker accept="application/pdf,.pdf,image/*" onFiles={(f) => pick(f[0])} pick="file">
          {t.pickPdfOrPhoto}
        </Picker>
      </div>
      {file && (
        <p className={s.fileName}>
          <span dir="auto">{file.name}</span> · <span dir="ltr">{sizeText(file.size)}</span>
        </p>
      )}
      <Problem>{err}</Problem>
      {locked && <PasswordAsk t={t} wrong={locked.wrong} onPassword={(pw) => make(pw)} />}
      {file && !locked && (
        <>
          <Choices
            label={t.compress.target}
            value={target}
            onChange={setTarget}
            options={[
              { v: "100", label: "100 KB" },
              { v: "200", label: "200 KB" },
              { v: "500", label: "500 KB" },
              { v: "1000", label: "1 MB" },
              { v: "other", label: t.compress.other },
            ]}
          />
          {target === "other" && (
            <label className={s.field}>
              <span>
                {t.compress.other} ({t.compress.kb})
              </span>
              <input inputMode="numeric" value={other} onChange={(e) => setOther(e.target.value)} placeholder="300" dir="ltr" data-kb />
            </label>
          )}
          {isPdf(file) && <Note warn>{t.compress.warnText}</Note>}
          {busy ? (
            <Busy label={t.working} done={busy.done} all={busy.all} />
          ) : (
            <div className={s.actions}>
              <button type="button" className={s.btnGo} onClick={() => make()} data-go>
                {t.compress.make}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
