"use client";

import { useMemo, useState } from "react";
import { WADIS } from "@/lib/wadis";
import type { PanchayatMore } from "@/lib/i18n/panchayat-more";
import type { LetterKind } from "@/lib/i18n/panchayat";
import { openLetter } from "./letter-maker";
import s from "./panchayat.module.css";

/** letters only, and the usual spellings of "wadi" made one, so "sheri wadi", "Sheri-Vadi" and "शेरी" all find it */
const fold = (x: string) =>
  x
    .toLowerCase()
    .replace(/[\s\-.]/g, "")
    .replace(/vadi|wady|waadi|wadee/g, "wadi")
    .replace(/mohal+a/g, "mohalla")
    .replace(/oo/g, "u")
    .replace(/ee/g, "i");

/** Find your wadi: every wadi and mohalla of Pewe, its Panchayat, and a letter from it. */
export function WadiFinder({ t, mr }: { t: PanchayatMore; mr: boolean }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const list = useMemo(() => {
    const f = fold(q.trim());
    return f ? WADIS.filter((w) => fold(w.en).includes(f) || fold(w.mr).includes(f) || fold(w.id).includes(f)) : WADIS;
  }, [q]);
  const w = WADIS.find((x) => x.id === picked) ?? (list.length === 1 ? list[0] : null);

  return (
    <div>
      <label className={s.wadiFind}>
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPicked(null);
          }}
          placeholder={t.wadiFind}
          aria-label={t.wadiTitle}
          autoComplete="off"
          enterKeyHint="search"
        />
      </label>
      <p className={s.wadiCount} aria-live="polite">
        {list.length ? t.wadiCount.replace("{n}", String(list.length)) : t.wadiNone}
      </p>
      <ul className={s.wadis}>
        {list.map((x) => (
          <li key={x.id}>
            <button type="button" className={s.wadiPick} aria-pressed={w?.id === x.id} onClick={() => setPicked(x.id)}>
              <b lang={mr ? "mr" : "en"}>{mr ? x.mr : x.en}</b>
              <small lang={mr ? "en" : "mr"}>{mr ? x.en : x.mr}</small>
            </button>
          </li>
        ))}
      </ul>
      {w && (
        <div className={s.wadiCard} aria-live="polite">
          <h3>
            <span lang="mr">{w.mr}</span>
            <small>{w.en}</small>
          </h3>
          <dl>
            <dt>{t.wadiGp}</dt>
            <dd>{t.wadiGpName}</dd>
            <dt>{t.wadiWard}</dt>
            <dd>
              <i>{t.wadiWaiting}</i>
            </dd>
          </dl>
          <button type="button" className={s.wadiWrite} onClick={() => openLetter({ place: mr ? w.mr : w.en })}>
            {t.wadiWrite}
          </button>
        </div>
      )}
    </div>
  );
}

/** The RTI steps' three buttons: each opens that letter in the letter maker below. */
export function RtiButtons({ t }: { t: PanchayatMore["rtiWrite"] }) {
  const go = (kind: LetterKind) => () => openLetter({ kind });
  return (
    <div className={s.rtiBtns}>
      <button type="button" className={`${s.rtiBtn} ${s.first}`} onClick={go("rti")}>
        {t.rti}
      </button>
      <button type="button" className={s.rtiBtn} onClick={go("appeal1")}>
        {t.appeal1}
      </button>
      <button type="button" className={s.rtiBtn} onClick={go("appeal2")}>
        {t.appeal2}
      </button>
    </div>
  );
}
