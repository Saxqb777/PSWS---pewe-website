"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { EXERCISES, FITNESS, type ExId } from "@/lib/i18n/fitness";
import { durationIn, type Lang } from "@/lib/lang";
import f from "./fitness.module.css";

const KEY = "psws-fit-1";
/** seconds to get into place before an exercise starts */
const READY = 5;
/** seconds of rest between two exercises */
const REST = 15;
/** days kept on the phone: enough for any streak */
const KEEP_DAYS = 800;

interface Store {
  /** the exercises done on each day, by its date in Pewe (YYYY-MM-DD) */
  days: Record<string, ExId[]>;
  /** a beep and a buzz at the end of each part */
  beep: boolean;
}

const dayKey = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const IDS = new Set<string>(EXERCISES.map((e) => e.id));

function load(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as { days?: unknown; beep?: unknown } | null;
    if (s && typeof s === "object" && s.days && typeof s.days === "object") {
      const days: Record<string, ExId[]> = {};
      for (const [d, v] of Object.entries(s.days as Record<string, unknown>)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(d) && Array.isArray(v)) days[d] = v.filter((x): x is ExId => typeof x === "string" && IDS.has(x));
      }
      return { days, beep: s.beep !== false };
    }
  } catch {
    // private window or storage off
  }
  return { days: {}, beep: true };
}

function save(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // it still works, it just will not be remembered
  }
}

type Kind = "ready" | "work" | "rest";

/** One part of the timer: getting ready, an exercise, or a rest before the next one. */
interface Run {
  mode: "all" | "one";
  /** the exercise being done, or the one coming next while getting ready or resting */
  i: number;
  kind: Kind;
  /** how long this part is, in ms */
  ms: number;
  /** when it ends; null while paused */
  endAt: number | null;
  /** ms left at the pause */
  left: number;
}

const lengthOf = (kind: Kind, i: number) => 1000 * (kind === "ready" ? READY : kind === "rest" ? REST : EXERCISES[i].secs);

function part(mode: Run["mode"], i: number, kind: Kind): Run {
  const ms = lengthOf(kind, i);
  return { mode, i, kind, ms, endAt: Date.now() + ms, left: ms };
}

const ROUTINE_MIN = Math.round((EXERCISES.reduce((a, e) => a + e.secs, 0) + (EXERCISES.length - 1) * REST + READY) / 60);

type ScreenLock = { release: () => Promise<void> };

/** Small line drawings, one for each exercise. */
function ExIcon({ id }: { id: ExId }) {
  const art: Record<ExId, React.ReactNode> = {
    neck: (
      <>
        <circle cx="16" cy="11" r="5" />
        <path d="M16 16v3M7 28c0-4.6 4-7.5 9-7.5s9 2.9 9 7.5" />
        <path d="M5.5 7.5a12 12 0 0 0 0 9M3.4 14.6l2.1 2.1 2.2-2" />
        <path d="M26.5 7.5a12 12 0 0 1 0 9M28.6 14.6l-2.1 2.1-2.2-2" />
      </>
    ),
    shoulders: (
      <>
        <circle cx="16" cy="9" r="4" />
        <path d="M7 28v-6a9 7 0 0 1 18 0v6" />
        <path d="M5 16a4.5 4.5 0 0 1 4-5M7.3 9.6 9 11l-1.6 1.7" />
        <path d="M27 16a4.5 4.5 0 0 0-4-5M24.7 9.6 23 11l1.6 1.7" />
      </>
    ),
    ankles: (
      <>
        <path d="M9 4v15.5c0 2.2 1.3 3.5 3.5 3.5H22c1.9 0 3-1 3-2.4 0-1.5-1.3-2.5-3.3-2.8L15 16.6V4" />
        <ellipse cx="23" cy="21" rx="6.5" ry="5.2" strokeDasharray="2.4 2.4" />
      </>
    ),
    legs: (
      <>
        <path d="M6 5v22M6 19h12M16 19v8" />
        <circle cx="10.5" cy="6" r="2.5" />
        <path d="M10.5 8.5V17h16.5v-2.5M10.5 11l3.5 5" />
        <path d="M19 18v7" strokeDasharray="2 2" />
        <path d="M20.5 25.5a8 8 0 0 0 6.3-6.5M25.2 20.6l1.6-1.6 1.3 1.9" />
      </>
    ),
    wallpush: (
      <>
        <path d="M27 3v26M3 28h24" />
        <circle cx="18.6" cy="8" r="2.5" />
        <path d="M11 28l6.5-17M17.2 12.5l4.8 3 5-4" />
      </>
    ),
    sitstand: (
      <>
        <path d="M5 8v20M5 19h9M13 19v9" />
        <circle cx="20" cy="6" r="2.5" />
        <path d="M20 8.5v10M20 18.5l-2.5 9.5M20 18.5l2.5 9.5M20 11l-3 5M20 11l3 5" />
        <path d="M28 20V8M25.5 10.5 28 8l2.5 2.5" />
      </>
    ),
    heels: (
      <>
        <path d="M5 11h8M6 11v17M12 11v17M6 19h6" />
        <circle cx="20" cy="6" r="2.5" />
        <path d="M20 8.5V19M20 12l-7.5-.5M20 19l-1 6.5M20 19l1 6.5M18.5 25.5l.6 2.5M21.5 25.5l-.6 2.5" />
        <path d="M27 22V12M24.5 14.5 27 12l2.5 2.5" />
      </>
    ),
    breath: (
      <>
        <circle cx="11" cy="12" r="5" />
        <path d="M2 28c0-4.4 4-7.5 9-7.5s9 3.1 9 7.5" />
        <path d="M18 10.5c1.7-1.4 3.3 1.4 5 0s3.3 1.4 5 0M18 14.5c1.7-1.4 3.3 1.4 5 0s3.3 1.4 5 0" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {art[id]}
    </svg>
  );
}

const Tick = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

/**
 * Daily exercises: eight gentle ones with no equipment, each with a how-to
 * and a time. "Start the routine" goes through them all with a short rest
 * between; Start on one does only that one. A big countdown, Pause, Next and
 * Stop; a beep and a buzz at the end of each part where the phone allows it;
 * the screen kept awake while the timer runs. What was done today and the
 * streak stay on this phone.
 */
export function FitnessRoutine({ lang }: { lang: Lang }) {
  const t = FITNESS[lang];
  const [store, setStore] = useState<Store>({ days: {}, beep: true });
  const [ready, setReady] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [left, setLeft] = useState(0);
  const [finished, setFinished] = useState<"all" | ExId | null>(null);
  const [opened, setOpened] = useState(0);

  const audio = useRef<AudioContext | null>(null);
  const lock = useRef<ScreenLock | null>(null);
  const wantAwake = useRef(false);
  const beepOn = useRef(true);
  const ended = useRef<Run | null>(null);
  const backToStart = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLParagraphElement>(null);
  const startBtn = useRef<HTMLButtonElement>(null);
  const doneMsg = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    setStore(load());
    setReady(true);
  }, []);

  useEffect(() => {
    beepOn.current = store.beep;
  }, [store.beep]);

  /** The screen stays on while the timer runs, where the phone allows it. */
  const keepAwake = useCallback(async () => {
    wantAwake.current = true;
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (k: "screen") => Promise<ScreenLock> } };
      if (!nav.wakeLock || document.visibilityState !== "visible") return;
      const next = await nav.wakeLock.request("screen");
      const old = lock.current;
      lock.current = next;
      old?.release().catch(() => {});
      // stopped while the phone was still answering
      if (!wantAwake.current) {
        next.release().catch(() => {});
        lock.current = null;
      }
    } catch {
      // not allowed here: the timer still runs while the screen is on
    }
  }, []);

  const letSleep = useCallback(() => {
    wantAwake.current = false;
    lock.current?.release().catch(() => {});
    lock.current = null;
  }, []);

  /** Sound has to be allowed from a tap: this is called from one. */
  const wakeAudio = useCallback(() => {
    if (!beepOn.current) return;
    try {
      if (!audio.current) {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AC) audio.current = new AC();
      }
      if (audio.current?.state === "suspended") audio.current.resume().catch(() => {});
    } catch {
      audio.current = null;
    }
  }, []);

  /** A soft beep (and a buzz): one low tone when an exercise ends, two short high ones when the next begins. */
  const signal = useCallback((kind: "go" | "end") => {
    if (!beepOn.current) return;
    try {
      const ctx = audio.current;
      if (ctx && ctx.state !== "closed") {
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        const tones: [number, number, number][] = kind === "end" ? [[523, 0, 0.5]] : [[784, 0, 0.15], [784, 0.25, 0.15]];
        for (const [hz, at, len] of tones) {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          const t0 = ctx.currentTime + 0.02 + at;
          o.type = "sine";
          o.frequency.value = hz;
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + len);
          o.connect(g);
          g.connect(ctx.destination);
          o.start(t0);
          o.stop(t0 + len + 0.05);
        }
      }
    } catch {
      // no sound here
    }
    try {
      if (typeof navigator.vibrate === "function") navigator.vibrate(kind === "end" ? 300 : [120, 90, 120]);
    } catch {
      // no buzz here
    }
  }, []);

  const markDone = useCallback((id: ExId) => {
    setStore((s) => {
      const k = dayKey();
      const have = s.days[k] ?? [];
      if (have.includes(id)) return s;
      const oldest = addDays(k, -KEEP_DAYS);
      const days = Object.fromEntries(Object.entries({ ...s.days, [k]: [...have, id] }).filter(([d]) => d >= oldest));
      const next = { ...s, days };
      save(next);
      return next;
    });
  }, []);

  const finish = useCallback(
    (what: "all" | ExId) => {
      setRun(null);
      setFinished(what);
      letSleep();
    },
    [letSleep],
  );

  /** The end of a part, by the clock or by a tap on Next: an exercise counts as done, and the next part begins. */
  const end = useCallback(
    (r: Run, byHand: boolean) => {
      if (ended.current === r) return;
      ended.current = r;
      if (!byHand) signal(r.kind === "work" ? "end" : "go");
      let next: Run;
      if (r.kind === "work") {
        markDone(EXERCISES[r.i].id);
        if (r.mode === "one" || r.i === EXERCISES.length - 1) {
          finish(r.mode === "all" ? "all" : EXERCISES[r.i].id);
          return;
        }
        next = part("all", r.i + 1, "rest");
      } else {
        next = part(r.mode, r.i, "work");
      }
      setRun(next);
      setLeft(next.left);
    },
    [markDone, signal, finish],
  );

  // the countdown: worked out from the clock, so a slow phone or a hidden tab never drifts
  useEffect(() => {
    if (!run || run.endAt == null) return;
    const endAt = run.endAt;
    const id = setInterval(() => {
      const rest = endAt - Date.now();
      if (rest <= 0) end(run, false);
      else setLeft(rest);
    }, 200);
    return () => clearInterval(id);
  }, [run, end]);

  // the screen lock again after the phone comes back
  const running = !!run && run.endAt != null;
  useEffect(() => {
    if (!running) return;
    const back = () => {
      if (document.visibilityState === "visible") void keepAwake();
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [running, keepAwake]);

  // a timer just opened: bring it into view and put the focus on it
  useEffect(() => {
    if (!opened || !panel.current) return;
    let smooth = true;
    try {
      smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch {
      // keep the default
    }
    panel.current.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    heading.current?.focus({ preventScroll: true });
  }, [opened]);

  useEffect(() => {
    if (finished) doneMsg.current?.focus();
  }, [finished]);

  useEffect(() => {
    if (!run && backToStart.current) {
      backToStart.current = false;
      startBtn.current?.focus();
    }
  }, [run]);

  // leaving the page: the screen may sleep, the sound is let go
  useEffect(
    () => () => {
      wantAwake.current = false;
      lock.current?.release().catch(() => {});
      lock.current = null;
      audio.current?.close().catch(() => {});
      audio.current = null;
    },
    [],
  );

  const begin = (mode: Run["mode"], i: number) => {
    wakeAudio();
    void keepAwake();
    ended.current = null;
    setFinished(null);
    const r = part(mode, i, "ready");
    setRun(r);
    setLeft(r.left);
    setOpened((n) => n + 1);
  };

  const pause = () => {
    if (!run || run.endAt == null) return;
    const l = Math.max(0, run.endAt - Date.now());
    setRun({ ...run, endAt: null, left: l });
    setLeft(l);
    letSleep();
  };

  const resume = () => {
    if (!run || run.endAt != null) return;
    wakeAudio();
    void keepAwake();
    setRun({ ...run, endAt: Date.now() + run.left });
  };

  const next = () => {
    if (!run) return;
    void keepAwake();
    end(run, true);
  };

  const stop = () => {
    backToStart.current = true;
    setRun(null);
    letSleep();
  };

  const toggleBeep = () => {
    const on = !store.beep;
    setStore((s) => {
      const nx = { ...s, beep: on };
      save(nx);
      return nx;
    });
    beepOn.current = on;
    // turning it on is a tap: the sound may be allowed from here
    if (on) wakeAudio();
  };

  if (!ready) return <div className={f.loading} aria-hidden="true" />;

  const today = dayKey();
  const doneToday = new Set(store.days[today] ?? []);
  const doneCount = EXERCISES.filter((e) => doneToday.has(e.id)).length;
  const full = (d: string) => EXERCISES.every((e) => store.days[d]?.includes(e.id));
  // the streak: days in a row with every exercise done, today counting once it is
  let streak = 0;
  for (let d = full(today) ? today : addDays(today, -1); full(d) && streak < 3650; d = addDays(d, -1)) streak++;

  const cur = run ? EXERCISES[run.i] : null;
  const words = cur ? t.ex[cur.id] : null;
  const secsLeft = Math.max(0, Math.ceil(left / 1000));
  const frac = run ? Math.max(0, Math.min(1, left / run.ms)) : 0;
  const R = 52;
  const C = 2 * Math.PI * R;
  const paused = !!run && run.endAt == null;

  return (
    <section className={f.fit} aria-labelledby="fit-title">
      <h2 id="fit-title" className={f.title}>
        {t.title}
      </h2>
      <p className={f.line}>{t.line}</p>
      <div className={f.safety} role="note">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" />
          <path d="M12 11v6M12 7.5v.3" />
        </svg>
        <p>
          <b>{t.safetyTitle}.</b> {t.safety}
        </p>
      </div>

      <div className={f.today}>
        <p>
          {doneCount === EXERCISES.length ? t.allDone : t.today(doneCount, EXERCISES.length)}
          {streak > 0 && <span className={f.streak}> · {t.streak(streak)}</span>}
        </p>
        <span className={f.meter} aria-hidden="true">
          <i style={{ width: `${(doneCount / EXERCISES.length) * 100}%` }} />
        </span>
      </div>

      {run && cur && words ? (
        <div ref={panel} className={`${f.panel} ${paused ? f.paused : ""}`} role="region" aria-label={t.timer}>
          <div className={f.panelTop}>
            <p ref={heading} tabIndex={-1} className={f.phase} aria-live="polite">
              {run.kind === "ready" ? t.ready : run.kind === "rest" ? t.rest : words.name}
            </p>
            {run.mode === "all" && <p className={f.stepOf}>{t.step(run.i + 1, EXERCISES.length)}</p>}
          </div>
          <div className={f.clock}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r={R} className={f.track} />
              <circle
                cx="60"
                cy="60"
                r={R}
                className={`${f.arc} ${run.kind === "work" ? "" : f.arcRest}`}
                strokeDasharray={C}
                strokeDashoffset={C * (1 - frac)}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className={f.num} role="timer" aria-atomic="true">
              <b>{secsLeft}</b>
              <small>{t.seconds}</small>
            </div>
          </div>
          {run.kind !== "work" && (
            <p className={f.nextUp}>
              {t.nextUp} <b>{words.name}</b>
            </p>
          )}
          <div className={f.now}>
            <span className={`${f.icon} ${f.iconBig}`} aria-hidden="true">
              <ExIcon id={cur.id} />
            </span>
            <div className={f.body}>
              <p className={f.how}>{words.how}</p>
              <p className={f.meta}>
                {t[cur.pose]} · {t.secsCount(cur.secs, words.count)}
              </p>
            </div>
          </div>
          <div className={f.controls}>
            <button type="button" className={f.primary} onClick={paused ? resume : pause}>
              {paused ? t.resume : t.pause}
            </button>
            <button type="button" className={f.quiet} onClick={next}>
              {run.mode === "one" && run.kind === "work" ? t.done : t.next}
            </button>
            <button type="button" className={f.quiet} onClick={stop}>
              {t.stop}
            </button>
          </div>
        </div>
      ) : (
        <>
          {finished && (
            <p ref={doneMsg} tabIndex={-1} className={f.finished} role="status">
              <Tick /> {finished === "all" ? t.finishedAll : t.finishedOne(t.ex[finished].name)}
            </p>
          )}
          <div className={f.row}>
            <button ref={startBtn} type="button" className={f.big} onClick={() => begin("all", 0)}>
              {t.startAll}
              <small>{t.about(durationIn(lang, ROUTINE_MIN))}</small>
            </button>
          </div>
        </>
      )}

      <div className={f.row}>
        <button type="button" role="switch" aria-checked={store.beep} className={f.toggle} onClick={toggleBeep}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4Z" />
            {store.beep ? <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5M18 7a7 7 0 0 1 0 10" /> : <path d="M16 9.5l5 5M21 9.5l-5 5" />}
          </svg>
          {t.sound}
          <b aria-hidden="true">{store.beep ? t.on : t.off}</b>
        </button>
      </div>

      <h3 className={f.h3}>{t.list}</h3>
      <ol className={f.list}>
        {EXERCISES.map((e, i) => {
          const x = t.ex[e.id];
          const isNow = !!run && run.i === i;
          return (
            <li key={e.id} className={f.card} aria-current={isNow ? "step" : undefined}>
              <span className={f.icon} aria-hidden="true">
                <ExIcon id={e.id} />
              </span>
              <div className={f.body}>
                <h4 className={f.name}>
                  {x.name}
                  {doneToday.has(e.id) && (
                    <span className={f.tick}>
                      <Tick /> {t.doneTick}
                    </span>
                  )}
                </h4>
                <p className={f.how}>{x.how}</p>
                <p className={f.meta}>
                  {t[e.pose]} · {t.secsCount(e.secs, x.count)}
                </p>
                <button type="button" className={f.go} onClick={() => begin("one", i)} aria-label={`${t.start}: ${x.name}`}>
                  {t.start}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      <p className={f.small}>{t.kept}</p>
    </section>
  );
}
