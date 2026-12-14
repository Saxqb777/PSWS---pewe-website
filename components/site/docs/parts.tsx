"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { DocsText } from "@/lib/i18n/docs";
import { baseName, canShare, cleanName, download, renamed, shareFiles, sizeText } from "@/lib/docs/files";
import { zipFiles } from "@/lib/docs/zip";
import s from "./docs.module.css";

/** A message meant for the person (already in their language), not a crash. */
export class Say extends Error {}

/** What went wrong, in the person's words: their own message, "no internet" for a tool that could not load, else a plain "try again". */
export function sayError(e: unknown, t: DocsText): string {
  if (e instanceof Say) return e.message;
  const m = e instanceof Error ? `${e.name} ${e.message}` : "";
  if (/ChunkLoad|Loading chunk|dynamically imported module|Failed to fetch|NetworkError/i.test(m)) return t.err.offline;
  return t.err.failed;
}

/** Picture addresses a tool makes, all let go when the tool closes. */
export function useUrls() {
  const all = useRef(new Set<string>());
  useEffect(() => {
    const set = all.current;
    return () => {
      set.forEach((u) => URL.revokeObjectURL(u));
      set.clear();
    };
  }, []);
  const make = useCallback((b: Blob) => {
    const u = URL.createObjectURL(b);
    all.current.add(u);
    return u;
  }, []);
  const drop = useCallback((u?: string) => {
    if (u && all.current.delete(u)) URL.revokeObjectURL(u);
  }, []);
  return { make, drop };
}

/** False once the tool has closed, so slow work in the background stops touching it. */
export function useAlive() {
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  return alive;
}

let n = 0;
export const nextId = () => ++n;

/* ------------------------------------------------------------ small line pictures */

const Svg = ({ children, size = 20 }: { children: React.ReactNode; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

export const Ic = {
  up: () => (
    <Svg>
      <path d="M12 19V5M6 11l6-6 6 6" />
    </Svg>
  ),
  down: () => (
    <Svg>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </Svg>
  ),
  turn: () => (
    <Svg>
      <path d="M20 11a8 8 0 1 1-2.6-5.9M20 4v5h-5" />
    </Svg>
  ),
  remove: () => (
    <Svg>
      <path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" />
    </Svg>
  ),
  restore: () => (
    <Svg>
      <path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v5h5" />
    </Svg>
  ),
  photo: () => (
    <Svg>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.8" />
      <path d="m4 18 5-5 4 4 3-3 4 4" />
    </Svg>
  ),
  camera: () => (
    <Svg>
      <path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4Z" />
      <circle cx="12" cy="13" r="3.5" />
    </Svg>
  ),
  file: () => (
    <Svg>
      <path d="M6 3h8l4 4v14H6Z" />
      <path d="M14 3v4h4" />
    </Svg>
  ),
  download: () => (
    <Svg>
      <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
    </Svg>
  ),
  send: () => (
    <Svg>
      <path d="M21 3 10 14M21 3l-7 18-4-7-7-4Z" />
    </Svg>
  ),
  lock: () => (
    <Svg>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
    </Svg>
  ),
  back: () => (
    <Svg>
      <path d="M20 12H5M11 6l-6 6 6 6" />
    </Svg>
  ),
  tick: () => (
    <Svg>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Svg>
  ),
};

/* ------------------------------------------------------------ choosing files */

/**
 * A big button that opens the phone's file chooser (or straight to the
 * camera). The real file box is hidden behind it; `pick` names it for tests.
 */
export function Picker({
  accept,
  multiple = false,
  camera = false,
  onFiles,
  children,
  quiet = false,
  pick,
}: {
  accept?: string;
  multiple?: boolean;
  camera?: boolean;
  onFiles: (f: File[]) => void;
  children: React.ReactNode;
  quiet?: boolean;
  pick?: string;
}) {
  const box = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className={quiet ? s.btn2 : s.btn} onClick={() => box.current?.click()}>
        {camera ? <Ic.camera /> : accept?.startsWith("image") ? <Ic.photo /> : <Ic.file />}
        <span>{children}</span>
      </button>
      <input
        ref={box}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        capture={camera ? "environment" : undefined}
        data-pick={pick}
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          // the same file can be chosen again later
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </>
  );
}

/* ------------------------------------------------------------ messages */

export function Problem({ children }: { children?: React.ReactNode }) {
  return children ? (
    <p className={s.err} role="alert">
      {children}
    </p>
  ) : null;
}

export function Note({ children, warn = false }: { children: React.ReactNode; warn?: boolean }) {
  return <p className={warn ? s.warn : s.note}>{children}</p>;
}

/** Work going on: what, and how far (a bar when the count is known). */
export function Busy({ label, done, all }: { label: string; done?: number; all?: number }) {
  return (
    <div className={s.busy} role="status" aria-live="polite">
      <span className={s.spin} aria-hidden="true" />
      <span>
        {label}
        {all ? ` · ${done ?? 0}/${all}` : ""}
      </span>
      {all ? <progress max={all} value={done ?? 0} /> : null}
    </div>
  );
}

/* ------------------------------------------------------------ choices */

/** A row of big choices, one chosen (radio buttons that look like tiles). */
export function Choices<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { v: T; label: string; line?: string }[];
  onChange: (v: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className={s.choices}>
      <legend>{label}</legend>
      <div className={s.choiceRow}>
        {options.map((o) => (
          <label key={o.v} className={value === o.v ? `${s.choice} ${s.choiceOn}` : s.choice}>
            <input type="radio" name={name} value={o.v} checked={value === o.v} onChange={() => onChange(o.v)} />
            <b>{o.label}</b>
            {o.line && <small>{o.line}</small>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Toggle({ label, on, onChange, line }: { label: string; on: boolean; onChange: (v: boolean) => void; line?: string }) {
  return (
    <label className={s.toggle}>
      <input type="checkbox" checked={on} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <b>{label}</b>
        {line && <small>{line}</small>}
      </span>
    </label>
  );
}

/* ------------------------------------------------------------ a list of files or pages */

export function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" className={s.icBtn} onClick={onClick} disabled={disabled} aria-label={label} title={label}>
      {children}
    </button>
  );
}

/** One file or page in a list: its picture and name, and the arrows, turn and remove beside it. */
export function Row({
  t,
  thumb,
  turn = 0,
  title,
  sub,
  first,
  last,
  onUp,
  onDown,
  onTurn,
  onRemove,
  off = false,
  onRestore,
  children,
}: {
  t: DocsText;
  thumb?: string;
  turn?: number;
  title: React.ReactNode;
  sub?: React.ReactNode;
  first?: boolean;
  last?: boolean;
  onUp?: () => void;
  onDown?: () => void;
  onTurn?: () => void;
  onRemove?: () => void;
  off?: boolean;
  onRestore?: () => void;
  children?: React.ReactNode;
}) {
  return (
    <li className={off ? `${s.row} ${s.rowOff}` : s.row}>
      <span className={s.thumb}>
        {thumb ? <img src={thumb} alt="" style={turn ? { transform: `rotate(${turn}deg)` } : undefined} /> : <Ic.file />}
      </span>
      <span className={s.rowText}>
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </span>
      <span className={s.rowBtns}>
        {off && onRestore ? (
          <button type="button" className={s.btn2} onClick={onRestore}>
            <Ic.restore />
            <span>{t.restore}</span>
          </button>
        ) : (
          <>
            {onUp && (
              <IconBtn label={t.up} onClick={onUp} disabled={first}>
                <Ic.up />
              </IconBtn>
            )}
            {onDown && (
              <IconBtn label={t.down} onClick={onDown} disabled={last}>
                <Ic.down />
              </IconBtn>
            )}
            {onTurn && (
              <IconBtn label={t.turn} onClick={onTurn}>
                <Ic.turn />
              </IconBtn>
            )}
            {onRemove && (
              <IconBtn label={t.remove} onClick={onRemove}>
                <Ic.remove />
              </IconBtn>
            )}
          </>
        )}
      </span>
      {children && <div className={s.rowMore}>{children}</div>}
    </li>
  );
}

/** Move one item of a list up (-1) or down (+1). */
export function moved<T>(list: T[], i: number, by: -1 | 1): T[] {
  const j = i + by;
  if (j < 0 || j >= list.length) return list;
  const out = list.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}

/* ------------------------------------------------------------ passwords */

export function PasswordField({
  t,
  label,
  value,
  onChange,
  fresh = false,
  autoFocus = false,
  name,
}: {
  t: DocsText;
  label: string;
  value: string;
  onChange: (v: string) => void;
  /** a new password (the phone may offer to keep it) rather than one to open a file */
  fresh?: boolean;
  autoFocus?: boolean;
  name?: string;
}) {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <div className={s.field}>
      <label htmlFor={id}>{label}</label>
      <span className={s.pwRow}>
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={fresh ? "new-password" : "off"}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          autoFocus={autoFocus}
          dir="ltr"
        />
        <button type="button" className={s.btn2} onClick={() => setShow(!show)} aria-pressed={show}>
          {show ? t.hide : t.show}
        </button>
      </span>
    </div>
  );
}

/** "This PDF has a password": a box to type it. The typed password is handed on and the box cleared at once. */
export function PasswordAsk({ t, wrong, onPassword, name }: { t: DocsText; wrong: boolean; onPassword: (pw: string) => void; name?: string }) {
  const [pw, setPw] = useState("");
  return (
    <form
      className={s.lockBox}
      onSubmit={(e) => {
        e.preventDefault();
        if (!pw) return;
        const v = pw;
        setPw("");
        onPassword(v);
      }}
    >
      <p className={s.lockTitle}>
        <Ic.lock />
        <b>{t.lockedTitle}</b>
      </p>
      {name && <p className={s.fileName}>{name}</p>}
      <p className={s.small}>{t.lockedLine}</p>
      <PasswordField t={t} label={t.password} value={pw} onChange={setPw} autoFocus name="open-password" />
      {wrong && <Problem>{t.wrongPassword}</Problem>}
      <div className={s.actions}>
        <button type="submit" className={s.btn} disabled={!pw}>
          <Ic.lock />
          <span>{t.openIt}</span>
        </button>
      </div>
    </form>
  );
}

/* ------------------------------------------------------------ the finished file */

function useCanShare(files: File[]) {
  const [ok, setOk] = useState<boolean | null>(null);
  useEffect(() => {
    setOk(canShare(files));
  }, [files]);
  return ok;
}

/**
 * Where every tool ends: the file's name (which can be changed), its size,
 * a small picture, then Download and Send. Send opens the phone's own
 * sharing sheet (WhatsApp, Gmail ...); a phone that cannot share files from
 * the browser gets Download alone and a line on how to send it from WhatsApp.
 */
export function ResultCard({
  t,
  file,
  preview,
  lines,
  onAgain,
  againLabel,
}: {
  t: DocsText;
  file: File;
  preview?: string;
  lines?: React.ReactNode;
  onAgain?: () => void;
  againLabel?: string;
}) {
  const ext = file.name.match(/\.[a-z0-9]{1,5}$/i)?.[0] ?? "";
  const [name, setName] = useState(baseName(file.name));
  const [saved, setSaved] = useState(false);
  const files = useFiles(file);
  const share = useCanShare(files);
  const out = () => renamed(file, cleanName(name) + ext);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);
  return (
    <section ref={box} className={s.result} aria-label={t.ready} data-result="one">
      <p className={s.resultK}>
        <Ic.tick />
        <b>{t.ready}</b>
      </p>
      <div className={s.resultMain}>
        <span className={s.preview}>{preview ? <img src={preview} alt="" /> : <DocGlyph ext={ext} />}</span>
        <div className={s.resultText}>
          <label className={s.field}>
            <span>{t.fileName}</span>
            <span className={s.nameRow}>
              <input value={name} onChange={(e) => setName(e.target.value)} dir="auto" autoCapitalize="none" spellCheck={false} data-name />
              <b dir="ltr">{ext}</b>
            </span>
          </label>
          <p className={s.size} data-size={file.size}>
            {sizeText(file.size)}
          </p>
          {lines}
        </div>
      </div>
      <div className={s.actions}>
        <button
          type="button"
          className={s.btn}
          onClick={() => {
            const f = out();
            download(f, f.name);
            setSaved(true);
          }}
        >
          <Ic.download />
          <span>{t.download}</span>
        </button>
        {share && (
          <button type="button" className={s.btnSend} onClick={() => shareFiles([out()], name)}>
            <Ic.send />
            <span>{t.send}</span>
          </button>
        )}
      </div>
      {share !== null && <p className={s.small}>{share ? t.sendHint : t.noShare}</p>}
      {saved && <p className={s.saved}>{t.saved}</p>}
      {onAgain && (
        <button type="button" className={s.link} onClick={onAgain}>
          {againLabel ?? t.edit}
        </button>
      )}
    </section>
  );
}

const useFiles = (f: File) => {
  const [list, setList] = useState<File[]>([f]);
  useEffect(() => setList([f]), [f]);
  return list;
};

/** Many finished files: each with its own Download and Send, and Send all (and one .zip) at the top. */
export function ResultList({
  t,
  items,
  zipName,
  onAgain,
  againLabel,
  note,
}: {
  t: DocsText;
  items: { file: File; preview?: string; label: string; turn?: number }[];
  zipName?: string;
  onAgain?: () => void;
  againLabel?: string;
  note?: React.ReactNode;
}) {
  const files = items.map((x) => x.file);
  const [all] = useState(files);
  const share = useCanShare(all);
  const [first] = useState(() => files.slice(0, 1));
  const one = useCanShare(first);
  const [saved, setSaved] = useState(false);
  const total = files.reduce((a, f) => a + f.size, 0);
  const box = useRef<HTMLElement>(null);
  useEffect(() => {
    box.current?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, []);
  return (
    <section ref={box} className={s.result} aria-label={t.ready} data-result="many">
      <p className={s.resultK}>
        <Ic.tick />
        <b>
          {t.ready}: {t.filesN(files.length)} · {sizeText(total)}
        </b>
      </p>
      {note}
      <div className={s.actions}>
        {share && (
          <button type="button" className={s.btnSend} onClick={() => shareFiles(files, zipName ?? files[0].name)}>
            <Ic.send />
            <span>{t.sendAll}</span>
          </button>
        )}
        {zipName && (
          <button
            type="button"
            className={s.btn2}
            onClick={async () => {
              const z = await zipFiles(files);
              download(z, zipName);
              setSaved(true);
            }}
          >
            <Ic.download />
            <span>{t.zipAll}</span>
          </button>
        )}
      </div>
      {share !== null && <p className={s.small}>{share ? t.sendHint : t.noShare}</p>}
      {saved && <p className={s.saved}>{t.saved}</p>}
      <ul className={s.outList}>
        {items.map((x) => (
          <li key={x.file.name} className={s.outRow}>
            <span className={s.thumb}>{x.preview ? <img src={x.preview} alt="" style={x.turn ? { transform: `rotate(${x.turn}deg)` } : undefined} /> : <Ic.file />}</span>
            <span className={s.rowText}>
              <b dir="ltr">{x.file.name}</b>
              <small>
                {x.label} · {sizeText(x.file.size)}
              </small>
            </span>
            <span className={s.rowBtns}>
              <IconBtn
                label={`${t.download}: ${x.file.name}`}
                onClick={() => {
                  download(x.file, x.file.name);
                  setSaved(true);
                }}
              >
                <Ic.download />
              </IconBtn>
              {one && (
                <IconBtn label={`${t.send}: ${x.file.name}`} onClick={() => shareFiles([x.file], x.file.name)}>
                  <Ic.send />
                </IconBtn>
              )}
            </span>
          </li>
        ))}
      </ul>
      {onAgain && (
        <button type="button" className={s.link} onClick={onAgain}>
          {againLabel ?? t.edit}
        </button>
      )}
    </section>
  );
}

/** A file's own picture when there is no cheap preview: a page with its kind written on it. */
export function DocGlyph({ ext }: { ext: string }) {
  return (
    <span className={s.glyph}>
      <Ic.file />
      <b>{ext.replace(".", "").toUpperCase() || "FILE"}</b>
    </span>
  );
}
