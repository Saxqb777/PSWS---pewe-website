"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { WALK } from "@/lib/i18n/walk";
import type { Lang } from "@/lib/lang";
import w from "./walk.module.css";

const KEY = "psws-walk-1";
const GOALS = [4000, 6000, 8000, 10000];
const STRIDE_M = 0.75;
/** the weight, under its own key: the steps store is what walking groups read, the weight never leaves the phone */
const KG_KEY = "psws-walk-kg";
/** about 0.04 kcal a step for a 70 kg person, scaled by the walker's weight */
const KCAL_PER_STEP = 0.04;
const BASE_KG = 70;

/** A weight that makes sense (25 to 250 kg), or null. */
const kgOf = (s: string): number | null => {
  const n = Number(s.replace(",", "."));
  return s.trim() && Number.isFinite(n) && n >= 25 && n <= 250 ? n : null;
};

function loadKg(): string {
  try {
    const v = localStorage.getItem(KG_KEY);
    return v && kgOf(v) ? v : "";
  } catch {
    return "";
  }
}

function saveKg(v: string) {
  try {
    if (kgOf(v)) localStorage.setItem(KG_KEY, v.trim());
    else if (!v.trim()) localStorage.removeItem(KG_KEY);
  } catch {
    // used for this visit only
  }
}

interface Store {
  goal: number;
  /** steps on each day, by its date in Pewe (YYYY-MM-DD) */
  days: Record<string, number>;
}

const dayKey = (d = new Date()) => new Date(d.getTime() + 330 * 60000).toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

function load(): Store {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null") as Store | null;
    if (s && typeof s.goal === "number" && s.days) return s;
  } catch {
    // private window or storage off
  }
  return { goal: 6000, days: {} };
}

function save(s: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    // it still counts, it just will not be remembered
  }
  // walking groups (walk-groups.tsx) share the new steps
  window.dispatchEvent(new Event("psws:walk"));
}

/** Metres between two points on the earth. */
function metres(a: GeolocationCoordinates, b: GeolocationCoordinates): number {
  const R = 6371000;
  const toR = (x: number) => (x * Math.PI) / 180;
  const dLat = toR(b.latitude - a.latitude);
  const dLon = toR(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.latitude)) * Math.cos(toR(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

type MotionPermission = { requestPermission?: () => Promise<"granted" | "denied"> };

/**
 * A walk: steps from the phone's motion sensor (a peak above the moving
 * average, no faster than a step every 0.3 s), distance from GPS (points
 * closer than 25 m, no jumps), the screen kept awake. Today's steps, the
 * goal and the streak stay on this phone.
 */
export function WalkTracker({ lang }: { lang: Lang }) {
  const t = WALK[lang];
  const [store, setStore] = useState<Store>({ goal: 6000, days: {} });
  const [ready, setReady] = useState(false);
  const [walking, setWalking] = useState(false);
  const [steps, setSteps] = useState(0);
  const [dist, setDist] = useState(0);
  const [secs, setSecs] = useState(0);
  const [mode, setMode] = useState<"sensor" | "distance" | null>(null);
  const [noGps, setNoGps] = useState(false);
  const [kg, setKg] = useState("");

  const stepsRef = useRef(0);
  const distRef = useRef(0);
  const savedRef = useRef(0);
  const sensorSeen = useRef(false);
  const avg = useRef(9.8);
  const smooth = useRef(9.8);
  const below = useRef(true);
  const lastStep = useRef(0);
  const lastSample = useRef(0);
  const lastPos = useRef<GeolocationCoordinates | null>(null);
  const watchId = useRef<number | null>(null);
  const lock = useRef<{ release: () => Promise<void> } | null>(null);
  const started = useRef(0);

  useEffect(() => {
    setStore(load());
    setKg(loadKg());
    setReady(true);
  }, []);

  /** Calories for some steps: a plain estimate, by the weight if one is typed. */
  const kcalOf = (n: number) => Math.round(n * KCAL_PER_STEP * ((kgOf(kg) ?? BASE_KG) / BASE_KG));

  const today = dayKey();
  const todaySteps = (store.days[today] ?? 0) + (walking ? steps - savedRef.current : 0);

  /** Put this walk's new steps into today's total. */
  const flush = useCallback(() => {
    const add = stepsRef.current - savedRef.current;
    if (add <= 0) return;
    savedRef.current = stepsRef.current;
    setStore((s) => {
      const k = dayKey();
      const next = { ...s, days: { ...s.days, [k]: (s.days[k] ?? 0) + add } };
      save(next);
      return next;
    });
  }, []);

  const onMotion = useCallback((e: DeviceMotionEvent) => {
    const a = e.accelerationIncludingGravity;
    if (!a || a.x == null || a.y == null || a.z == null) return;
    sensorSeen.current = true;
    const m = Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
    // smoothing by time, not by sample, so phones that report 15 or 60 times a second count alike
    const now = performance.now();
    const dt = Math.min(250, Math.max(5, now - (lastSample.current || now - 16)));
    lastSample.current = now;
    smooth.current += (m - smooth.current) * (1 - Math.exp(-dt / 80));
    avg.current += (m - avg.current) * (1 - Math.exp(-dt / 2000));
    // a shake far beyond a footfall is not a step
    if (m - avg.current > 15) return;
    if (below.current && smooth.current > avg.current + 0.9) {
      below.current = false;
      if (now - lastStep.current > 300) {
        lastStep.current = now;
        stepsRef.current += 1;
        setSteps(stepsRef.current);
      }
    } else if (smooth.current < avg.current) below.current = true;
  }, []);

  const onPos = useCallback((p: GeolocationPosition) => {
    if (p.coords.accuracy > 25) return;
    const prev = lastPos.current;
    if (prev) {
      const d = metres(prev, p.coords);
      if (d < 3) return;
      // a jump faster than a brisk run is the GPS, not the walker
      if (d > 60) {
        lastPos.current = p.coords;
        return;
      }
      distRef.current += d;
      setDist(distRef.current);
      if (!sensorSeen.current) {
        stepsRef.current = Math.round(distRef.current / STRIDE_M);
        setSteps(stepsRef.current);
      }
    }
    lastPos.current = p.coords;
  }, []);

  const keepAwake = useCallback(async () => {
    try {
      const nav = navigator as Navigator & { wakeLock?: { request: (k: "screen") => Promise<{ release: () => Promise<void> }> } };
      if (nav.wakeLock && document.visibilityState === "visible") lock.current = await nav.wakeLock.request("screen");
    } catch {
      // not allowed here: the walk still counts while the screen is on
    }
  }, []);

  const start = async () => {
    // iPhones ask before giving motion to a page; it must be asked from the tap itself
    const DM = (typeof DeviceMotionEvent !== "undefined" ? DeviceMotionEvent : null) as unknown as MotionPermission | null;
    if (DM?.requestPermission) {
      try {
        await DM.requestPermission();
      } catch {
        // refused: distance will count the steps
      }
    }
    stepsRef.current = 0;
    distRef.current = 0;
    savedRef.current = 0;
    sensorSeen.current = false;
    lastPos.current = null;
    setSteps(0);
    setDist(0);
    setSecs(0);
    setNoGps(false);
    setMode(null);
    started.current = Date.now();
    window.addEventListener("devicemotion", onMotion);
    if ("geolocation" in navigator) {
      watchId.current = navigator.geolocation.watchPosition(onPos, () => setNoGps(true), { enableHighAccuracy: true, maximumAge: 0, timeout: 20000 });
    } else setNoGps(true);
    await keepAwake();
    setWalking(true);
    // a few seconds in: is there a step sensor at all?
    setTimeout(() => setMode(sensorSeen.current ? "sensor" : "distance"), 4000);
  };

  const stop = useCallback(() => {
    window.removeEventListener("devicemotion", onMotion);
    if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    lock.current?.release().catch(() => {});
    lock.current = null;
    flush();
    setWalking(false);
  }, [flush, onMotion]);

  // the clock, a save every so often, and the screen lock again after the phone comes back
  useEffect(() => {
    if (!walking) return;
    const id = setInterval(() => {
      setSecs(Math.floor((Date.now() - started.current) / 1000));
      if (stepsRef.current - savedRef.current >= 20) flush();
    }, 1000);
    const back = () => document.visibilityState === "visible" && keepAwake();
    document.addEventListener("visibilitychange", back);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", back);
    };
  }, [walking, flush, keepAwake]);

  // leaving the page ends the walk, keeping its steps
  useEffect(() => () => stop(), [stop]);

  const setGoal = (g: number) =>
    setStore((s) => {
      const next = { ...s, goal: g };
      save(next);
      return next;
    });

  // the streak: days in a row at the goal, counting today only once it is reached
  let streak = 0;
  for (let d = todaySteps >= store.goal ? today : addDays(today, -1); ; d = addDays(d, -1)) {
    const n = d === today ? todaySteps : (store.days[d] ?? 0);
    if (n >= store.goal) streak++;
    else break;
    if (streak > 3650) break;
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(today, i - 6);
    return { d, n: d === today ? todaySteps : (store.days[d] ?? 0), wd: new Date(`${d}T00:00:00Z`).getUTCDay() };
  });
  const weekMax = Math.max(store.goal, ...week.map((x) => x.n), 1);
  const weekSteps = week.reduce((a, x) => a + x.n, 0);

  const pct = Math.min(1, todaySteps / store.goal);
  const R = 92;
  const C = 2 * Math.PI * R;
  const mmss = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`;

  if (!ready) return <div className={w.loading} aria-hidden="true" />;

  return (
    <div className={w.wrap}>
      <section className={w.main}>
        <div className={w.ring}>
          <svg viewBox="0 0 220 220" aria-hidden="true">
            <circle cx="110" cy="110" r={R} className={w.track} />
            <circle cx="110" cy="110" r={R} className={`${w.done} ${pct >= 1 ? w.full : ""}`} strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 110 110)" />
          </svg>
          <div className={w.count} aria-live="polite">
            <small>{t.today}</small>
            <b>{todaySteps.toLocaleString("en-IN")}</b>
            <small>
              {t.steps} · {t.ofGoal(store.goal.toLocaleString("en-IN"))}
            </small>
          </div>
        </div>
        <p className={w.burn}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 21c-3.9 0-6.5-2.6-6.5-6.1 0-3.3 2.4-5.4 3.6-8.4.4 2 1.4 3.2 2.6 3.9.3-2.8 1.6-5.3 3.8-7.4-.2 3.4 3 6.1 3 10.6 0 4.2-2.8 7.4-6.5 7.4Z" />
          </svg>
          <span>{t.burnt(kcalOf(todaySteps).toLocaleString("en-IN"))}</span>
          <small className={w.est}>{t.estimate}</small>
        </p>
        {pct >= 1 && <p className={w.hurray}>{t.done}</p>}
        {streak > 0 && <p className={w.streak}>🔥 {t.streak(streak)}</p>}

        {walking ? (
          <>
            <p className={w.walking}>
              <span className={w.dot} aria-hidden="true" /> {t.walking}
            </p>
            <dl className={w.stats}>
              <div>
                <dt>{t.steps}</dt>
                <dd>{steps.toLocaleString("en-IN")}</dd>
              </div>
              <div>
                <dt>{t.km}</dt>
                <dd>{(dist / 1000).toFixed(2)}</dd>
              </div>
              <div>
                <dt>{t.time}</dt>
                <dd>{mmss}</dd>
              </div>
              <div>
                <dt>{t.kcal}</dt>
                <dd>{kcalOf(steps)}</dd>
              </div>
            </dl>
            {mode === "distance" && <p className={w.small}>{t.noSensor}</p>}
            {noGps && <p className={w.small}>{t.denied}</p>}
            <button type="button" className={w.stop} onClick={stop}>
              {t.stop}
            </button>
          </>
        ) : (
          <button type="button" className={w.start} onClick={start}>
            {t.start}
          </button>
        )}
      </section>

      <section className={w.side}>
        <h2 className={w.h2}>{t.goal}</h2>
        <div className={w.goals} role="group" aria-label={t.goal}>
          {GOALS.map((g) => (
            <button key={g} type="button" aria-pressed={store.goal === g} onClick={() => setGoal(g)}>
              {g.toLocaleString("en-IN")}
            </button>
          ))}
        </div>

        <label className={w.weight}>
          <span className={w.weightName}>
            {t.weight} <small>{t.weightHint}</small>
          </span>
          <span className={w.kgRow}>
            <input
              type="text"
              inputMode="decimal"
              autoComplete="off"
              maxLength={5}
              placeholder={String(BASE_KG)}
              value={kg}
              aria-invalid={kg.trim() !== "" && !kgOf(kg)}
              onChange={(e) => {
                const v = e.target.value.replace(/[^\d.,]/g, "");
                setKg(v);
                saveKg(v);
              }}
            />
            <span>{t.kg}</span>
          </span>
        </label>

        <h2 className={w.h2} style={{ marginTop: 22 }}>
          {t.week}
        </h2>
        <div className={w.week}>
          <div className={w.plot}>
            {week.map((x) => (
              <div key={x.d} className={`${w.bar} ${x.n >= store.goal ? w.barDone : ""} ${x.d === today ? w.barToday : ""}`}>
                <span style={{ height: `${(x.n / weekMax) * 100}%` }} title={`${x.n.toLocaleString("en-IN")} ${t.steps}`} />
              </div>
            ))}
            <i className={w.goalLine} style={{ bottom: `${(store.goal / weekMax) * 100}%` }} aria-hidden="true" />
          </div>
          <div className={w.labels}>
            {week.map((x) => (
              <small key={x.d} className={x.d === today ? w.labelToday : ""}>
                {t.days[x.wd]}
              </small>
            ))}
          </div>
        </div>
        <p className={w.weekSum}>
          {t.weekTotal(weekSteps.toLocaleString("en-IN"), kcalOf(weekSteps).toLocaleString("en-IN"))} <small className={w.est}>{t.estimate}</small>
        </p>
        <p className={w.note}>{t.note}</p>
        <p className={w.kcalNote}>{t.kcalNote}</p>
      </section>
    </div>
  );
}
