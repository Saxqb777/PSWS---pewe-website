"use client";

import { useRef, useState } from "react";
import { DOCS } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { MB, baseName, bytesOf, canvasBlob, cleanName, free, isPdf, pause } from "@/lib/docs/files";
import { BadPdf, NeedsPassword, buildPdf, loadPdf, splitPdf } from "@/lib/docs/pdf";
import { drawPage, openForDrawing } from "@/lib/docs/render";
import { Busy, IconBtn, Ic, Note, PasswordAsk, Picker, Problem, ResultCard, ResultList, moved, sayError, useAlive, useUrls } from "./parts";
import s from "./docs.module.css";

const MAX_MB = 100;
/** more pages than this and the small pictures alone would tire a phone */
const MAX_PAGES = 300;

type Page = { index: number; turn: number; del: boolean; pick: boolean; thumb?: string };
type Done = { kind: "one"; file: File; pages: number } | { kind: "many"; items: { file: File; preview?: string; label: string }[]; zip: string };

/** One PDF's pages: move, turn, delete; then save, take the chosen pages out, or make every page its own PDF. */
export function PagesTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const urls = useUrls();
  const alive = useAlive();
  const [file, setFile] = useState<File | null>(null);
  const bytes = useRef<Uint8Array | null>(null);
  const password = useRef<string | undefined>(undefined);
  const round = useRef(0);
  const [locked, setLocked] = useState<{ wrong: boolean } | null>(null);
  const [pages, setPages] = useState<Page[]>([]);
  const [drawing, setDrawing] = useState(false);
  const [busy, setBusy] = useState<{ label: string; done?: number; all?: number } | null>(null);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<Done | null>(null);

  const reset = () => {
    round.current++;
    pages.forEach((p) => urls.drop(p.thumb));
    setPages([]);
    setDone(null);
    setLocked(null);
    setErr("");
    bytes.current = null;
    password.current = undefined;
  };

  /** small pictures of every page, a few at a time, while the person can already work */
  const drawThumbs = async (n: number) => {
    const my = round.current;
    setDrawing(true);
    try {
      const doc = await openForDrawing(bytes.current!, password.current);
      const ready = new Map<number, string>();
      const flush = () => {
        if (!ready.size) return;
        const got = new Map(ready);
        ready.clear();
        setPages((cur) => cur.map((p) => (got.has(p.index) ? { ...p, thumb: got.get(p.index) } : p)));
      };
      for (let i = 0; i < n; i++) {
        if (!alive.current || my !== round.current) break;
        const c = await drawPage(doc, i + 1, 0.25, 60_000);
        const url = urls.make(await canvasBlob(c, "image/jpeg", 0.7));
        free(c);
        ready.set(i, url);
        if (ready.size >= 6 || i === n - 1) flush();
        await pause();
      }
      flush();
      await doc.loadingTask.destroy();
    } catch {
      // the pages still work without their small pictures
    } finally {
      if (my === round.current) setDrawing(false);
    }
  };

  const start = (n: number) => {
    if (n > MAX_PAGES) {
      setErr(t.err.tooManyPages(MAX_PAGES));
      return;
    }
    setPages(Array.from({ length: n }, (_, index) => ({ index, turn: 0, del: false, pick: false })));
    drawThumbs(n);
  };

  const open = async (f: File) => {
    reset();
    setFile(f);
    if (!isPdf(f)) return setErr(t.err.notPdf);
    if (f.size > MAX_MB * MB) return setErr(t.err.tooBig(MAX_MB));
    setBusy({ label: t.checking });
    try {
      bytes.current = await bytesOf(f);
      const d = await loadPdf(bytes.current);
      start(d.getPageCount());
    } catch (e) {
      if (e instanceof NeedsPassword) setLocked({ wrong: false });
      else setErr(e instanceof BadPdf ? t.err.badPdf : sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  const unlock = async (pw: string) => {
    setBusy({ label: t.checking });
    try {
      const d = await loadPdf(bytes.current!, pw);
      password.current = pw;
      setLocked(null);
      start(d.getPageCount());
    } catch (e) {
      if (e instanceof NeedsPassword) setLocked({ wrong: true });
      else setErr(sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  const set = (i: number, p: Partial<Page>) => setPages((cur) => cur.map((x, k) => (k === i ? { ...x, ...p } : x)));
  const kept = pages.filter((p) => !p.del);
  const chosen = kept.filter((p) => p.pick);
  const base = cleanName(baseName(file?.name ?? "file"));
  const asPdf = (b: Uint8Array, name: string) => new File([b as BlobPart], name, { type: "application/pdf" });

  const save = async (list: Page[], name: string) => {
    if (!list.length) return setErr(t.pages.keepOne);
    setErr("");
    setBusy({ label: t.working });
    try {
      const out = await buildPdf([{ kind: "pdf", bytes: bytes.current!, password: password.current, pages: list.map((p) => ({ index: p.index, turn: p.turn })) }]);
      setDone({ kind: "one", file: asPdf(out, name), pages: list.length });
    } catch (e) {
      setErr(sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  const each = async () => {
    if (!kept.length) return setErr(t.pages.keepOne);
    setErr("");
    setBusy({ label: t.working, done: 0, all: kept.length });
    try {
      const outs = await splitPdf(bytes.current!, password.current, kept, (d, a) => setBusy({ label: t.working, done: d, all: a }));
      setDone({
        kind: "many",
        zip: `${base}-pages.zip`,
        items: outs.map((b, k) => ({ file: asPdf(b, `${base}-page-${kept[k].index + 1}.pdf`), preview: kept[k].thumb, turn: kept[k].turn, label: t.pageN(kept[k].index + 1) })),
      });
    } catch (e) {
      setErr(sayError(e, t));
    } finally {
      setBusy(null);
    }
  };

  if (done?.kind === "one") return <ResultCard t={t} file={done.file} lines={<p className={s.small}>{t.pagesN(done.pages)}</p>} onAgain={() => setDone(null)} />;
  if (done?.kind === "many") return <ResultList t={t} items={done.items} zipName={done.zip} onAgain={() => setDone(null)} />;

  const nums = chosen.map((p) => p.index + 1);
  return (
    <div className={s.tool}>
      <div className={s.actions}>
        <Picker accept="application/pdf,.pdf" onFiles={(f) => open(f[0])} pick="pdf">
          {t.pickPdf}
        </Picker>
      </div>
      {file && (
        <p className={s.fileName} dir="auto">
          {file.name}
        </p>
      )}
      <Problem>{err}</Problem>
      {locked && <PasswordAsk t={t} wrong={locked.wrong} onPassword={unlock} />}
      {busy && !pages.length && <Busy label={busy.label} />}

      {pages.length > 0 && (
        <>
          <Note>{t.pages.tip}</Note>
          <div className={s.actions}>
            <span className={s.count} aria-live="polite">
              {t.pages.chosen(chosen.length)}
            </span>
            <button type="button" className={s.btn2} onClick={() => setPages((cur) => cur.map((p) => ({ ...p, pick: !p.del })))}>
              {t.pages.all}
            </button>
            <button type="button" className={s.btn2} onClick={() => setPages((cur) => cur.map((p) => ({ ...p, pick: false })))}>
              {t.pages.none}
            </button>
          </div>
          {drawing && <Busy label={t.working} />}
          <ol className={s.pageGrid}>
            {pages.map((p, i) => (
              <li key={p.index} className={p.del ? `${s.pg} ${s.pgOff}` : p.pick ? `${s.pg} ${s.pgOn}` : s.pg}>
                <button
                  type="button"
                  className={s.pgPic}
                  onClick={() => !p.del && set(i, { pick: !p.pick })}
                  aria-pressed={p.pick}
                  aria-label={`${t.pageN(p.index + 1)}: ${t.pages.tapToChoose}`}
                  data-page={p.index + 1}
                >
                  {p.thumb ? <img src={p.thumb} alt="" style={p.turn ? { transform: `rotate(${p.turn}deg)` } : undefined} /> : <span className={s.pgWait} />}
                  {p.pick && (
                    <span className={s.pgTick}>
                      <Ic.tick />
                    </span>
                  )}
                </button>
                <b className={s.pgNum}>{p.del ? t.pages.willGo : t.pageN(p.index + 1)}</b>
                <span className={s.pgBtns}>
                  {p.del ? (
                    <IconBtn label={t.restore} onClick={() => set(i, { del: false })}>
                      <Ic.restore />
                    </IconBtn>
                  ) : (
                    <>
                      <IconBtn label={t.up} onClick={() => setPages((cur) => moved(cur, i, -1))} disabled={i === 0}>
                        <Ic.up />
                      </IconBtn>
                      <IconBtn label={t.down} onClick={() => setPages((cur) => moved(cur, i, 1))} disabled={i === pages.length - 1}>
                        <Ic.down />
                      </IconBtn>
                      <IconBtn label={t.turn} onClick={() => set(i, { turn: (p.turn + 90) % 360 })}>
                        <Ic.turn />
                      </IconBtn>
                      <IconBtn label={t.remove} onClick={() => set(i, { del: true, pick: false })}>
                        <Ic.remove />
                      </IconBtn>
                    </>
                  )}
                </span>
              </li>
            ))}
          </ol>
          {busy ? (
            <Busy label={busy.label} done={busy.done} all={busy.all} />
          ) : (
            <div className={s.stack}>
              <button type="button" className={s.btnGo} onClick={() => save(kept, `${base}-new.pdf`)} data-go="save">
                {t.pages.save} · {t.pagesN(kept.length)}
              </button>
              <button
                type="button"
                className={s.btn}
                onClick={() => (chosen.length ? save(chosen, `${base}-${nums.length <= 4 ? `p${nums.join("-")}` : "part"}.pdf`) : setErr(t.pages.pickSome))}
                data-go="extract"
              >
                {t.pages.extract}
                {chosen.length ? ` · ${t.pagesN(chosen.length)}` : ""}
              </button>
              <button type="button" className={s.btn2} onClick={each} data-go="each">
                {t.pages.each}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
