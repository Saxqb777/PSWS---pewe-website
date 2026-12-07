"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { QURAN_CACHE, SURAHS, surahAudio, surahText, TRANSLATIONS, type Translation } from "@/lib/quran";
import type { QuranText } from "@/lib/i18n/media";
import type { Lang } from "@/lib/lang";
import m from "./media.module.css";

type Ayah = { n: number; ar: string; tr: string | null };
type Surah = { ayahs: Ayah[]; bismillah: string | null };

/** Al-Fatiha and the last ten surahs: small, and the ones read most in namaz. */
const SHORT = [1, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114];
const SHORT_WORDS: Record<Lang, string> = {
  en: "Save Al-Fatiha and the last ten surahs (about 7 MB)",
  hn: "Al-Fatiha aur aakhri das surah save kariye (lagbhag 7 MB)",
  hi: "अल-फ़ातिहा और आख़िरी दस सूरह सेव कीजिए (लगभग 7 MB)",
  mr: "अल-फातिहा आणि शेवटच्या दहा सूरा सेव्ह करा (सुमारे 7 MB)",
  ur: "الفاتحہ اور آخری دس سورتیں محفوظ کیجیے (تقریباً 7 MB)",
};

const DEFAULT_TR: Record<Lang, Translation> = { en: "en", hn: "hi", hi: "hi", mr: "hi", ur: "ur" };

async function box(): Promise<Cache | null> {
  try {
    return "caches" in window ? await caches.open(QURAN_CACHE) : null;
  } catch {
    return null;
  }
}

/** The text of a surah: from the phone if saved, else from the internet; any saved translation will do with no internet. */
async function loadText(n: number, tr: Translation): Promise<Surah> {
  const c = await box();
  const url = surahText(n, tr);
  let res = c ? await c.match(url) : undefined;
  if (!res) {
    try {
      res = await fetch(url);
    } catch {
      res = undefined;
    }
  }
  if (!res && c) {
    for (const t of Object.keys(TRANSLATIONS) as Translation[]) {
      res = await c.match(surahText(n, t));
      if (res) break;
    }
  }
  if (!res || !res.ok) throw new Error("no text");
  const j = (await res.json()) as { data: { ayahs: { numberInSurah: number; text: string }[] }[] };
  const [ar, trans] = j.data;
  // the bismillah (its first four words) stands on its own above the surah; it is the first ayah of Al-Fatiha, and At-Tawbah has none
  const words = ar.ayahs[0]?.text.split(" ") ?? [];
  const bismillah = n !== 1 && words.length > 4 && words[0].startsWith("بِسْمِ") ? words.slice(0, 4).join(" ") : null;
  return {
    bismillah,
    ayahs: ar.ayahs.map((a, i) => ({
      n: a.numberInSurah,
      ar: i === 0 && bismillah ? words.slice(4).join(" ") : a.text,
      tr: trans?.ayahs[i]?.text ?? null,
    })),
  };
}

/**
 * The Quran: pick a surah, listen to Mishary Rashid Alafasy and read the
 * Arabic with a translation. Save a surah on the phone and it plays and
 * reads with no internet (Cache Storage); saved ones are listed below.
 */
export function QuranReader({ t, lang }: { t: QuranText; lang: Lang }) {
  const [n, setN] = useState(1);
  const [tr, setTr] = useState<Translation>(DEFAULT_TR[lang]);
  const [surah, setSurah] = useState<Surah | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  const [saved, setSaved] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [size, setSize] = useState<string | null>(null);
  const [src, setSrc] = useState<string>("");
  const blobUrl = useRef<string | null>(null);

  const refreshSaved = useCallback(async () => {
    const c = await box();
    if (!c) return;
    const keys = await c.keys();
    const nums = keys
      .map((r) => r.url.match(/mishaari_raashid_al_3afaasee\/(\d{3})\.mp3$/)?.[1])
      .filter(Boolean)
      .map(Number)
      .sort((a, b) => a - b);
    setSaved(nums);
  }, []);

  // a surah chosen from a link (#36) opens at once
  useEffect(() => {
    const h = Number(window.location.hash.slice(1));
    if (h >= 1 && h <= 114) setN(h);
    refreshSaved();
  }, [refreshSaved]);

  // the text
  useEffect(() => {
    let gone = false;
    setState("loading");
    loadText(n, tr)
      .then((a) => {
        if (gone) return;
        setSurah(a);
        setState("ok");
      })
      .catch(() => {
        if (gone) return;
        setSurah(null);
        setState("failed");
      });
    return () => {
      gone = true;
    };
  }, [n, tr]);

  // the recitation: from the phone if saved, else from the internet; and its size, for the Save button
  useEffect(() => {
    let gone = false;
    setSize(null);
    (async () => {
      const c = await box();
      const hit = c ? await c.match(surahAudio(n)) : undefined;
      if (blobUrl.current) URL.revokeObjectURL(blobUrl.current);
      blobUrl.current = null;
      if (hit) {
        const url = URL.createObjectURL(await hit.blob());
        if (gone) return URL.revokeObjectURL(url);
        blobUrl.current = url;
        setSrc(url);
        return;
      }
      setSrc(surahAudio(n));
      try {
        const h = await fetch(surahAudio(n), { method: "HEAD" });
        const bytes = Number(h.headers.get("content-length"));
        if (!gone && bytes) setSize(`${Math.max(1, Math.round(bytes / 1048576))} MB`);
      } catch {
        // no internet: no size
      }
    })();
    return () => {
      gone = true;
    };
  }, [n, saved]);

  useEffect(
    () => () => {
      if (blobUrl.current) URL.revokeObjectURL(blobUrl.current);
    },
    [],
  );

  const keep = async (which: number[]) => {
    const c = await box();
    if (!c) return;
    setSaving(true);
    setSaveFailed(false);
    try {
      for (const k of which) {
        if (await c.match(surahAudio(k))) continue;
        const [audio, text] = await Promise.all([fetch(surahAudio(k)), fetch(surahText(k, tr))]);
        if (!audio.ok || !text.ok) throw new Error("not saved");
        await c.put(surahText(k, tr), text);
        await c.put(surahAudio(k), audio);
      }
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
      refreshSaved();
    }
  };

  const drop = async (k: number) => {
    const c = await box();
    if (!c) return;
    await c.delete(surahAudio(k));
    for (const x of Object.keys(TRANSLATIONS) as Translation[]) await c.delete(surahText(k, x));
    refreshSaved();
  };

  const isSaved = saved.includes(n);
  const [name, arabic, meaning, count] = SURAHS[n - 1];
  const nameOf = (k: number) => `${k}. ${SURAHS[k - 1][0]}`;

  return (
    <>
      <div className={m.pick}>
        <label>
          {t.translation}
          <select value={tr} onChange={(e) => setTr(e.target.value as Translation)}>
            {(Object.keys(TRANSLATIONS) as Translation[]).map((k) => (
              <option key={k} value={k}>
                {t.trNames[k]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t.surah}
          <select value={n} onChange={(e) => setN(Number(e.target.value))}>
            {SURAHS.map(([en, ar], i) => (
              <option key={i} value={i + 1}>
                {i + 1}. {en} · {ar}
                {saved.includes(i + 1) ? " ✓" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>

      <h2 className={m.now} style={{ fontSize: 22, marginTop: 20 }}>
        {n}. {name} <span lang="ar" className={m.arabicName}>· {arabic}</span>
      </h2>
      <p className={m.status} style={{ marginTop: 2 }}>
        {meaning} · {count} {t.ayahs} · {t.reciter}
      </p>

      {src && <audio className={m.audio} controls preload="none" src={src} key={src} />}

      <div className={m.row}>
        {isSaved ? (
          <>
            <span className={m.statusOk}>✓ {t.saved}</span>
            <button type="button" className={m.btnLight} onClick={() => drop(n)}>
              {t.remove}
            </button>
          </>
        ) : (
          <button type="button" className={m.btn} disabled={saving} onClick={() => keep([n])}>
            {saving ? (
              t.saving
            ) : (
              <>
                {t.save}
                {size && (
                  <>
                    {" "}
                    <bdi dir="ltr">({size})</bdi>
                  </>
                )}
              </>
            )}
          </button>
        )}
        <button type="button" className={m.btnLight} disabled={n <= 1} onClick={() => setN(n - 1)}>
          ‹ {t.prev}
        </button>
        <button type="button" className={m.btnLight} disabled={n >= 114} onClick={() => setN(n + 1)}>
          {t.next} ›
        </button>
      </div>

      {saveFailed && (
        <p className={m.status} role="alert">
          {t.failed}
        </p>
      )}
      {state === "loading" && <p className={m.status}>{t.loading}</p>}
      {state === "failed" && (
        <p className={m.status} role="alert">
          {saved.length ? t.notSaved : t.failed}
        </p>
      )}
      {state === "ok" && surah && (
        <ol className={m.ayahs} data-surah={n}>
          {surah.bismillah && (
            <li className={m.bismillah}>
              <p className={m.arabic} lang="ar">
                {surah.bismillah}
              </p>
            </li>
          )}
          {surah.ayahs.map((a) => (
            <li key={a.n}>
              <p className={m.arabic} lang="ar">
                {a.ar} <small>{a.n}</small>
              </p>
              {tr !== "none" && a.tr && (
                <p className={m.meaning} lang={tr} dir={tr === "ur" ? "rtl" : undefined}>
                  {a.tr}
                </p>
              )}
            </li>
          ))}
        </ol>
      )}
      <p className={m.apps}>
        <a href={`https://quran.com/${n}`} target="_blank" rel="noopener noreferrer">
          {t.readOn}
        </a>
      </p>

      <h2 className={m.now} style={{ marginTop: 28 }}>
        {t.savedList}
      </h2>
      {saved.length ? (
        <ul className={m.savedList}>
          {saved.map((k) => (
            <li key={k}>
              <button type="button" onClick={() => setN(k)} aria-current={k === n ? "true" : undefined}>
                {nameOf(k)}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={m.status}>{t.noneSaved}</p>
      )}
      {!SHORT.every((k) => saved.includes(k)) && (
        <div className={m.row}>
          <button type="button" className={m.btnLight} disabled={saving} onClick={() => keep(SHORT)}>
            {saving ? t.saving : SHORT_WORDS[lang]}
          </button>
        </div>
      )}
    </>
  );
}
