"use client";

import { useState } from "react";
import { DOCS } from "@/lib/i18n/docs";
import type { Lang } from "@/lib/lang";
import { MB, baseName, bytesOf, cleanName, isPdf } from "@/lib/docs/files";
import { BadPdf, NeedsPassword, hasLock, inspectPdf, lockPdf, unlockPdf } from "@/lib/docs/pdf";
import { Busy, Ic, Note, PasswordField, Picker, Problem, ResultCard, sayError } from "./parts";
import s from "./docs.module.css";

const MAX_MB = 100;
type Mode = "add" | "take";
/** passwords in plain letters, numbers and marks: every PDF reader on every phone can type them back */
const PLAIN = /^[\x21-\x7e]+$/;

/**
 * Put an open password on a PDF, or take off one the person knows. The
 * password is used on the phone and then dropped: the boxes are emptied as
 * soon as the file is made, and it is never sent or kept anywhere.
 */
export function LockTool({ lang }: { lang: Lang }) {
  const t = DOCS[lang];
  const [mode, setMode] = useState<Mode>("add");
  const [file, setFile] = useState<File | null>(null);
  const [state, setState] = useState<"open" | "locked" | "limits" | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ file: File; lines: string[] } | null>(null);

  const forget = () => {
    setPw("");
    setPw2("");
  };

  const pick = async (f: File) => {
    setResult(null);
    setErr("");
    setState(null);
    forget();
    if (!isPdf(f)) {
      setFile(null);
      return setErr(t.err.notPdf);
    }
    if (f.size > MAX_MB * MB) {
      setFile(null);
      return setErr(t.err.tooBig(MAX_MB));
    }
    setFile(f);
    setBusy(true);
    try {
      const bytes = await bytesOf(f);
      const info = await inspectPdf(bytes);
      if (info.locked) {
        setState("locked");
        setMode("take");
      } else setState((await hasLock(bytes)) ? "limits" : "open");
    } catch (e) {
      setFile(null);
      setErr(e instanceof BadPdf ? t.err.badPdf : sayError(e, t));
    } finally {
      setBusy(false);
    }
  };

  const base = file ? cleanName(baseName(file.name)) : "file";
  const asPdf = (b: Uint8Array, name: string) => new File([b as BlobPart], name, { type: "application/pdf" });

  const lock = async () => {
    if (!file) return;
    if (pw.length < 4) return setErr(t.lock.short);
    if (!PLAIN.test(pw)) return setErr(t.lock.latin);
    if (pw !== pw2) return setErr(t.lock.mismatch);
    setErr("");
    setBusy(true);
    const secret = pw;
    forget();
    try {
      const out = await lockPdf(await bytesOf(file), secret);
      setResult({ file: asPdf(out, `${base}-locked.pdf`), lines: [t.lock.remember, t.lock.cleared] });
    } catch (e) {
      setErr(sayError(e, t));
    } finally {
      setBusy(false);
    }
  };

  const unlock = async () => {
    if (!file) return;
    setErr("");
    setBusy(true);
    const secret = pw;
    forget();
    try {
      // a PDF locked only against printing or copying opens without a password
      const out = await unlockPdf(await bytesOf(file), state === "locked" ? secret : "");
      setResult({ file: asPdf(out, `${base}-open.pdf`), lines: state === "limits" ? [t.lock.restricted] : [t.lock.cleared] });
    } catch (e) {
      setErr(e instanceof NeedsPassword ? t.wrongPassword : sayError(e, t));
    } finally {
      setBusy(false);
    }
  };

  if (result)
    return (
      <ResultCard
        t={t}
        file={result.file}
        lines={result.lines.map((l) => (
          <p key={l} className={s.small}>
            {l}
          </p>
        ))}
        onAgain={() => {
          setResult(null);
          setFile(null);
          setState(null);
        }}
        againLabel={t.again}
      />
    );

  return (
    <div className={s.tool}>
      <div className={s.tabs} role="tablist">
        {(["add", "take"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className={mode === m ? `${s.tab} ${s.tabOn}` : s.tab}
            onClick={() => {
              setMode(m);
              setErr("");
              forget();
            }}
            data-mode={m}
          >
            {m === "add" ? t.lock.add : t.lock.take}
          </button>
        ))}
      </div>
      <p className={s.small}>{mode === "add" ? t.lock.addLine : t.lock.takeLine}</p>
      <div className={s.actions}>
        <Picker accept="application/pdf,.pdf" onFiles={(f) => pick(f[0])} pick="pdf">
          {t.pickPdf}
        </Picker>
      </div>
      {file && (
        <p className={s.fileName}>
          {state === "locked" && <Ic.lock />}
          <span dir="auto">{file.name}</span>
          {state === "locked" && <span> · {t.hasPassword}</span>}
        </p>
      )}
      <Problem>{err}</Problem>
      {busy && <Busy label={t.working} />}

      {file && state && !busy && mode === "add" &&
        (state === "locked" ? (
          <Note warn>{t.lock.alreadyLocked}</Note>
        ) : (
          <form
            className={s.stack}
            onSubmit={(e) => {
              e.preventDefault();
              lock();
            }}
          >
            <PasswordField t={t} label={t.lock.newPw} value={pw} onChange={setPw} fresh name="new-password" />
            <PasswordField t={t} label={t.lock.again} value={pw2} onChange={setPw2} fresh name="new-password-again" />
            <p className={s.small}>{t.lock.latin}</p>
            <div className={s.actions}>
              <button type="submit" className={s.btnGo} disabled={!pw || !pw2} data-go="lock">
                <Ic.lock />
                <span>{t.lock.makeLock}</span>
              </button>
            </div>
          </form>
        ))}

      {file && state && !busy && mode === "take" &&
        (state === "open" ? (
          <Note>{t.lock.notLocked}</Note>
        ) : state === "limits" ? (
          <div className={s.actions}>
            <button type="button" className={s.btnGo} onClick={unlock} data-go="unlock">
              {t.lock.makeOpen}
            </button>
          </div>
        ) : (
          <form
            className={s.stack}
            onSubmit={(e) => {
              e.preventDefault();
              unlock();
            }}
          >
            <PasswordField t={t} label={t.password} value={pw} onChange={setPw} autoFocus name="open-password" />
            <div className={s.actions}>
              <button type="submit" className={s.btnGo} disabled={!pw} data-go="unlock">
                {t.lock.makeOpen}
              </button>
            </div>
          </form>
        ))}
    </div>
  );
}
