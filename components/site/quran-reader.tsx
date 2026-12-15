"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { JUZ_PAGE, JUZ_SURAH, QURAN_CACHE, SURAHS, ayahAudio, surahAudio, surahText, ayahUrduAudio, TRANSLATIONS, type Translation } from "@/lib/quran";
import type { QuranText } from "@/lib/i18n/media";
import { MUSHAF } from "@/lib/i18n/mushaf";
import type { Lang } from "@/lib/lang";
import { Mushaf, arNum, type MAyah } from "./mushaf";
import { ShareWA } from "./share-wa";
import m from "./media.module.css";
import k from "./mushaf.module.css";

type Surah = { ayahs: MAyah[]; bismillah: string | null; place: string | null };
type View = "book" | "meaning";
type Look = { night: boolean; size: number };

/** Al-Fatiha and the last ten surahs: small, and the ones read most in namaz. */
const SHORT = [1, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114];
const SHORT_WORDS: Record<Lang, string> = {
  en: "Save Al-Fatiha and the last ten surahs (about 7 MB)",
  hn: "Al-Fatiha aur aakhri das surah save kariye (lagbhag 7 MB)",
  hi: "अल-फ़ातिहा और आख़िरी दस सूरह सेव कीजिए (लगभग 7 MB)",
  mr: "अल-फातिहा आणि शेवटच्या दहा सूरा सेव्ह करा (सुमारे 7 MB)",
  ur: "الفاتحہ اور آخری دس سورتیں محفوظ کیجیے (تقریباً 7 MB)",
  ar: "احفظ الفاتحة والسور العشر الأخيرة (نحو 7 MB)",
};

const DEFAULT_TR: Record<Lang, Translation> = { en: "en", hn: "hi", hi: "hi", mr: "hi", ur: "ur", ar: "ar" };
const VIEW_KEY = "pewe_quran_view";
const LOOK_KEY = "pewe_quran_look";
const LAST_KEY = "pewe_quran_last";

const read = <T,>(key: string): T | null => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") as T | null;
  } catch {
    return null;
  }
};
const write = (key: string, v: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {}
};

async function box(): Promise<Cache | null> {
  try {
    return "caches" in window ? await caches.open(QURAN_CACHE) : null;
  } catch {
    return null;
  }
}

type ApiAyah = { number: number; numberInSurah: number; text: string; page: number; juz: number; hizbQuarter: number; sajda: boolean | object };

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
  const j = (await res.json()) as { data: { revelationType?: string; ayahs: ApiAyah[] }[] };
  const [ar, trans] = j.data;
  // the bismillah (its first four words) stands on its own above the surah; it is the first ayah of Al-Fatiha, and At-Tawbah has none
  const words = ar.ayahs[0]?.text.split(" ") ?? [];
  const bismillah = n !== 1 && words.length > 4 && words[0].startsWith("بِسْمِ") ? words.slice(0, 4).join(" ") : null;
  return {
    bismillah,
    place: ar.revelationType ?? null,
    ayahs: ar.ayahs.map((a, i) => ({
      n: a.numberInSurah,
      g: a.number,
      ar: i === 0 && bismillah ? words.slice(4).join(" ") : a.text,
      tr: trans?.ayahs[i]?.text ?? null,
      page: a.page ?? 1,
      juz: a.juz ?? 1,
      hq: a.hizbQuarter ?? 0,
      sajda: !!a.sajda,
    })),
  };
}

/**
 * The Quran: a surah as the pages of a book, or ayah by ayah with its
 * meaning. Tap an ayah and Mishary Rashid Alafasy recites from there, the
 * ayah lit as it is read and the page turning by itself. The phone keeps
 * the place one left off, the size of the Arabic and the night paper. Save
 * a surah and it plays and reads with no internet (Cache Storage).
 */
export function QuranReader({ t, lang }: { t: QuranText; lang: Lang }) {
  const w = MUSHAF[lang];
  const [n, setN] = useState(1);
  const [tr, setTr] = useState<Translation>(DEFAULT_TR[lang]);
  const [view, setView] = useState<View>("book");
  const [look, setLook] = useState<Look>({ night: false, size: 26 });
  const [surah, setSurah] = useState<Surah | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "failed">("loading");
  const [page, setPage] = useState(1);
  const [current, setCurrent] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [listenFailed, setListenFailed] = useState(false);
  const [friday, setFriday] = useState(false);
  const [saved, setSaved] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [size, setSize] = useState<string | null>(null);
  const [src, setSrc] = useState<string>("");
  const blobUrl = useRef<string | null>(null);
  const restore = useRef<{ n: number; page: number } | null>(null);
  /** "Listen" on the front page (#listen): go there once the surah is drawn, not before */
  const toListen = useRef(false);
  const player = useRef<HTMLAudioElement | null>(null);
  const ahead = useRef<HTMLAudioElement | null>(null);
  const live = useRef<{ surah: Surah | null; current: number | null; urdu: boolean; inUrdu: boolean }>({ surah: null, current: null, urdu: false, inUrdu: false });
  // listen with the Urdu tarjuma: each ayah in Arabic, then the same ayah in Urdu, kept on the phone
  const [withUrdu, setWithUrdu] = useState(false);
  const [inUrdu, setInUrdu] = useState(false);
  live.current.surah = surah;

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

  // a surah chosen from a link (#36) opens at once; otherwise the book opens where it was left
  useEffect(() => {
    const raw = window.location.hash.slice(1);
    const h = Number(raw);
    // a juz from the Khatam (#j12) opens at its first page
    const j = /^j(\d{1,2})$/.exec(raw);
    const juz = j ? Number(j[1]) : 0;
    if (raw === "listen") toListen.current = true;
    const last = read<{ n: number; page: number }>(LAST_KEY);
    if (juz >= 1 && juz <= 30) {
      restore.current = { n: JUZ_SURAH[juz - 1], page: JUZ_PAGE[juz - 1] };
      setN(JUZ_SURAH[juz - 1]);
    } else if (h >= 1 && h <= 114) setN(h);
    else if (last && last.n >= 1 && last.n <= 114) {
      restore.current = last;
      setN(last.n);
    }
    const v = read<View>(VIEW_KEY);
    if (v === "book" || v === "meaning") setView(v);
    const l = read<Look>(LOOK_KEY);
    if (l && typeof l.size === "number") setLook({ night: !!l.night, size: Math.min(40, Math.max(20, l.size)) });
    setFriday(new Date().getDay() === 5);
    refreshSaved();
  }, [refreshSaved]);

  // the browser jumps to #listen before the surah is drawn and lands short: go there again once it is
  useEffect(() => {
    if (state !== "ok" || !toListen.current) return;
    const id = requestAnimationFrame(() => {
      toListen.current = false;
      document.getElementById("listen")?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(id);
  }, [state]);

  /* ---------------------------------------------------------- listening, ayah by ayah */

  const stop = useCallback(() => {
    player.current?.pause();
    live.current.current = null;
    live.current.inUrdu = false;
    setCurrent(null);
    setInUrdu(false);
    setPaused(false);
  }, []);

  const playFrom = useCallback(
    (from: number) => {
      const list = live.current.surah?.ayahs ?? [];
      const a = list.find((x) => x.n === from);
      if (!a) return stop();
      if (!player.current) {
        const el = new Audio();
        el.addEventListener("ended", () => {
          const now = live.current.current;
          const all = live.current.surah?.ayahs ?? [];
          if (now && live.current.urdu && !live.current.inUrdu) return urduRef.current(now);
          if (now && now < all.length) playRef.current(now + 1);
          else stop();
        });
        el.addEventListener("error", () => {
          if (!live.current.current) return;
          setListenFailed(true);
          stop();
        });
        player.current = el;
      }
      live.current.current = from;
      live.current.inUrdu = false;
      setInUrdu(false);
      setCurrent(from);
      setChosen(from);
      setPaused(false);
      setListenFailed(false);
      player.current.src = ayahAudio(a.g);
      player.current.play().catch(() => {});
      // what comes next, fetched while this one is read, so there is no pause between them
      const next = list.find((x) => x.n === from + 1);
      const coming = live.current.urdu ? ayahUrduAudio(a.g) : next ? ayahAudio(next.g) : null;
      if (coming) {
        ahead.current ??= new Audio();
        ahead.current.preload = "auto";
        ahead.current.src = coming;
      }
      if ("mediaSession" in navigator && typeof MediaMetadata !== "undefined") {
        navigator.mediaSession.metadata = new MediaMetadata({ title: `${SURAHS[n - 1][0]} · ${from}`, artist: "Mishary Rashid Alafasy" });
      }
    },
    [stop, n],
  );
  const playRef = useRef(playFrom);
  playRef.current = playFrom;

  /** The Urdu tarjuma of the ayah just read; the next Arabic ayah is fetched meanwhile. */
  const playUrdu = useCallback((at: number) => {
    const list = live.current.surah?.ayahs ?? [];
    const a = list.find((x) => x.n === at);
    const el = player.current;
    if (!a || !el) return stop();
    live.current.inUrdu = true;
    setInUrdu(true);
    el.src = ayahUrduAudio(a.g);
    el.play().catch(() => {});
    const next = list.find((x) => x.n === at + 1);
    if (next) {
      ahead.current ??= new Audio();
      ahead.current.preload = "auto";
      ahead.current.src = ayahAudio(next.g);
    }
  }, [stop]);
  const urduRef = useRef(playUrdu);
  urduRef.current = playUrdu;
  const switchUrdu = (on: boolean) => {
    setWithUrdu(on);
    live.current.urdu = on;
    try {
      localStorage.setItem("pewe:quran-urdu", on ? "1" : "0");
    } catch {}
  };
  // the choice is kept on the phone
  useEffect(() => {
    try {
      const on = localStorage.getItem("pewe:quran-urdu") === "1";
      setWithUrdu(on);
      live.current.urdu = on;
    } catch {}
  }, []);

  const toggle = () => {
    const el = player.current;
    if (current && el) {
      if (paused) {
        el.play().catch(() => {});
        setPaused(false);
      } else {
        el.pause();
        setPaused(true);
      }
      return;
    }
    playFrom(chosen ?? 1);
  };

  useEffect(() => () => player.current?.pause(), []);

  // the ayah being read stays in sight (the book turns its own page)
  useEffect(() => {
    if (!current) return;
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-ayah="${current}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight - 150) el.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }, [current]);

  /* ---------------------------------------------------------- the text */

  useEffect(() => {
    let gone = false;
    setState("loading");
    stop();
    loadText(n, view === "book" ? "none" : tr)
      .then((a) => {
        if (gone) return;
        setSurah(a);
        setState("ok");
        const r = restore.current;
        restore.current = null;
        const first = a.ayahs[0]?.page ?? 1;
        const last = a.ayahs.at(-1)?.page ?? first;
        setPage((p) => (r && r.n === n && r.page >= first && r.page <= last ? r.page : p >= first && p <= last ? p : first));
      })
      .catch(() => {
        if (gone) return;
        setSurah(null);
        setState("failed");
      });
    return () => {
      gone = true;
    };
  }, [n, tr, view, stop]);

  // a new surah starts at its first ayah
  useEffect(() => setChosen(null), [n]);

  // the place one left off
  useEffect(() => {
    if (state === "ok") write(LAST_KEY, { n, page });
  }, [state, n, page]);

  const chooseView = (v: View) => {
    setView(v);
    write(VIEW_KEY, v);
  };
  const changeLook = (l: Look) => {
    setLook(l);
    write(LOOK_KEY, l);
  };

  /* ---------------------------------------------------------- the whole surah, and saving it */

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
      for (const x of which) {
        if (await c.match(surahAudio(x))) continue;
        const [audio, text] = await Promise.all([fetch(surahAudio(x)), fetch(surahText(x, tr))]);
        if (!audio.ok || !text.ok) throw new Error("not saved");
        await c.put(surahText(x, tr), text);
        await c.put(surahAudio(x), audio);
      }
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
      refreshSaved();
    }
  };

  const drop = async (x: number) => {
    const c = await box();
    if (!c) return;
    await c.delete(surahAudio(x));
    for (const y of Object.keys(TRANSLATIONS) as Translation[]) await c.delete(surahText(x, y));
    refreshSaved();
  };

  const isSaved = saved.includes(n);
  const [name, arabic, meaning, count] = SURAHS[n - 1];
  const nameOf = (x: number) => `${x}. ${SURAHS[x - 1][0]}`;
  /** An ayah for WhatsApp: the Arabic, its meaning when shown, and where it is. */
  const ayahText = (a: MAyah) => [a.ar, tr !== "none" && a.tr ? a.tr : null, `(${name} ${n}:${a.n})`].filter(Boolean).join("\n\n");
  const sendAyah = surah?.ayahs.find((a) => a.n === (current ?? chosen)) ?? null;
  const goSurah = (x: number) => {
    setN(x);
    window.history.replaceState(null, "", `#${x}`);
  };

  return (
    <div className={m.quranTwo}>
      {/* a wide or opened-out screen: every surah in a list at the side, the reading beside it */}
      <nav className={m.surahList} aria-label={t.surah}>
        {SURAHS.map(([en, ar], i) => (
          <button key={i} type="button" aria-current={n === i + 1 ? "true" : undefined} onClick={() => goSurah(i + 1)}>
            <span className={m.surahNo}>{i + 1}</span>
            <span className={m.surahEn}>
              {en}
              {saved.includes(i + 1) ? " ✓" : ""}
            </span>
            <span className={m.surahAr} lang="ar">
              {ar}
            </span>
          </button>
        ))}
      </nav>
      <div className={m.reading}>
        {/* the book first: one row to pick the surah and set the page, the switch under it, then the page itself */}
        <div className={k.top}>
          <label className={k.surahPick}>
            <span className={k.hide}>{t.surah}</span>
            <select value={n} onChange={(e) => goSurah(Number(e.target.value))}>
              {SURAHS.map(([en, ar], i) => (
                <option key={i} value={i + 1}>
                  {i + 1}. {en} · {ar}
                  {saved.includes(i + 1) ? " ✓" : ""}
                </option>
              ))}
            </select>
          </label>
          <div className={k.tools}>
            <button type="button" className={k.tool} aria-label={w.smaller} title={w.smaller} disabled={look.size <= 20} onClick={() => changeLook({ ...look, size: look.size - 2 })}>
              <span className={k.arSize} lang="ar">
                ع
              </span>
              −
            </button>
            <button type="button" className={k.tool} aria-label={w.bigger} title={w.bigger} disabled={look.size >= 40} onClick={() => changeLook({ ...look, size: look.size + 2 })}>
              <span className={k.arSize} lang="ar">
                ع
              </span>
              +
            </button>
            <button type="button" className={k.tool} aria-pressed={look.night} aria-label={look.night ? w.day : w.night} onClick={() => changeLook({ ...look, night: !look.night })}>
              {look.night ? "☀" : "☾"}
              <span className={k.toolText}> {look.night ? w.day : w.night}</span>
            </button>
          </div>
        </div>
        <div className={k.bar}>
          <div className={k.modes} role="group" aria-label={w.view}>
            <button type="button" aria-pressed={view === "book"} onClick={() => chooseView("book")}>
              {w.book}
            </button>
            <button type="button" aria-pressed={view === "meaning"} onClick={() => chooseView("meaning")}>
              {w.meaning}
            </button>
          </div>
          {view === "meaning" && (
            <label className={k.trPick}>
              <span className={k.hide}>{t.translation}</span>
              <select value={tr} onChange={(e) => setTr(e.target.value as Translation)}>
                {(Object.keys(TRANSLATIONS) as Translation[]).map((x) => (
                  <option key={x} value={x}>
                    {t.trNames[x]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className={k.look} data-tour="quran" data-look={look.night ? "night" : "day"} style={{ ["--ar" as string]: `${look.size}px`, marginTop: 12 }}>
          {friday && n !== 18 && (
            <div className={k.card}>
              <p>
                <b>{w.friday.title}</b>
                {w.friday.line}
              </p>
              <button type="button" onClick={() => goSurah(18)}>
                {w.friday.open}
              </button>
            </div>
          )}

          {/* the room the page of the Mushaf and the listen bar will take, kept while the surah comes, so nothing below jumps */}
          {state === "loading" && (
            <p className={m.status} style={{ minHeight: 696 }}>
              {t.loading}
            </p>
          )}
          {state === "failed" && (
            <p className={m.status} role="alert">
              {saved.length ? t.notSaved : t.failed}
            </p>
          )}
          {state === "ok" && surah && view === "book" && (
            <Mushaf
              w={w}
              n={n}
              arabicName={arabic}
              count={count}
              place={surah.place}
              ayahs={surah.ayahs}
              bismillah={surah.bismillah}
              page={page}
              setPage={setPage}
              current={current}
              chosen={chosen}
              onChoose={(a) => (current ? playFrom(a.n) : setChosen(a.n))}
              onNextSurah={n < 114 ? () => goSurah(n + 1) : null}
              onPrevSurah={n > 1 ? () => goSurah(n - 1) : null}
            />
          )}
          {state === "ok" && surah && view === "meaning" && (
            <ol className={k.meaningList} data-surah={n}>
              {surah.bismillah && (
                <li className={k.meaningOpen} lang="ar" dir="rtl">
                  {surah.bismillah}
                </li>
              )}
              {surah.ayahs.map((a) => (
                <li key={a.n} data-ayah={a.n} className={current === a.n ? k.now : chosen === a.n ? k.chosen : undefined} onClick={() => (current ? playFrom(a.n) : setChosen(a.n))}>
                  <p className={k.meaningAr} lang="ar" dir="rtl">
                    {a.ar}
                    <span className={`${k.end} ${current === a.n ? k.endNow : ""}`} aria-hidden="true">
                      {arNum(a.n)}
                    </span>
                  </p>
                  {tr !== "none" && a.tr && (
                    <p className={k.meaningTr} lang={tr} dir={tr === "ur" || tr === "ar" ? "rtl" : undefined}>
                      <b>{a.n}.</b> {a.tr}
                    </p>
                  )}
                  {/* sending an ayah does not move the recitation */}
                  <div className={k.ayahShare} onClick={(e) => e.stopPropagation()}>
                    <ShareWA lang={lang} text={ayahText(a)} path={`/quran#${n}`} label={`${name} ${n}:${a.n}`} />
                  </div>
                </li>
              ))}
            </ol>
          )}

          <p className={k.hint}>{w.tapHint}</p>

          {state === "ok" && surah && (
            <div className={k.listen} role="group" aria-label={w.listen}>
              <button type="button" onClick={toggle}>
                {current && !paused ? `❚❚ ${w.pause}` : `▶ ${w.listen}`}
              </button>
              {current ? (
                <>
                  <button type="button" className={k.quiet} onClick={stop}>
                    ■ {w.stop}
                  </button>
                  <span>
                    {w.ayah} {current} {w.of} {count}
                    {inUrdu && <> · {w.urduNow}</>}
                  </span>
                </>
              ) : (
                <span>
                  {w.fromAyah} {chosen ?? 1}
                </span>
              )}
              {view === "book" && sendAyah && (
                <ShareWA lang={lang} text={ayahText(sendAyah)} path={`/quran#${n}`} label={`${name} ${n}:${sendAyah.n}`} className={k.listenShare} />
              )}
              <label className={k.urduSwitch}>
                <input type="checkbox" checked={withUrdu} onChange={(e) => switchUrdu(e.target.checked)} />
                <span>{w.withUrdu}</span>
              </label>
              {listenFailed && <p className={k.listenNote}>{w.needsNet}</p>}
            </div>
          )}
        </div>

        {/* "Listen" on the front page lands here: the surah, then its full recitation */}
        <h2 id="listen" className={m.now} style={{ fontSize: 22, marginTop: 28 }}>
          {n}. {name} <span lang="ar" className={m.arabicName}>· {arabic}</span>
        </h2>
        <p className={m.status} style={{ marginTop: 2 }}>
          {meaning} · {count} {t.ayahs} · {t.reciter}
        </p>

        <h3 className={m.now} style={{ marginTop: 20, fontSize: 19 }}>
          {w.fullSurah}
        </h3>
        {src && <audio className={m.audio} controls preload="none" src={src} key={src} onPlay={stop} />}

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
          <button type="button" className={m.btnLight} disabled={n <= 1} onClick={() => goSurah(n - 1)}>
            ‹ {t.prev}
          </button>
          <button type="button" className={m.btnLight} disabled={n >= 114} onClick={() => goSurah(n + 1)}>
            {t.next} ›
          </button>
        </div>

        {saveFailed && (
          <p className={m.status} role="alert">
            {t.failed}
          </p>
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
            {saved.map((x) => (
              <li key={x}>
                <button type="button" onClick={() => goSurah(x)} aria-current={x === n ? "true" : undefined}>
                  {nameOf(x)}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={m.status}>{t.noneSaved}</p>
        )}
        {!SHORT.every((x) => saved.includes(x)) && (
          <div className={m.row}>
            <button type="button" className={m.btnLight} disabled={saving} onClick={() => keep(SHORT)}>
              {saving ? t.saving : SHORT_WORDS[lang]}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
