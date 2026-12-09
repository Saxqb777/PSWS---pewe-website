"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Hls from "hls.js";
import { AKASHVANI_LIVE, STATIONS, type Station } from "@/lib/radio";
import type { Lang } from "@/lib/lang";
import type { MusicText } from "@/lib/i18n/media";
import r from "./radio.module.css";

type State = "idle" | "wait" | "playing" | "paused" | "failed" | "computer";

/** Tries before "not answering": 1, 2, 4, 8, 15, 15, 15, 15 seconds apart, about a minute and a quarter in all. */
const MOST_TRIES = 8;
/** Stuck "tuning in" this long: start the stream again. */
const STUCK_MS = 12000;

const ART = [
  { src: "/erp/icons/icon-192.png", sizes: "192x192", type: "image/png" },
  { src: "/erp/icons/icon-512.png", sizes: "512x512", type: "image/png" },
];

/**
 * Live radio: tap a station to listen, tap it again to stop. Phones play the
 * live streams themselves; a computer browser plays the newer ones through
 * hls.js and is sent to Akashvani's own page for the older ones.
 *
 * It keeps playing with the screen off, with play, pause, stop and the next
 * station on the lock screen. When the signal drops it tunes in again by
 * itself, and again when the phone comes back online.
 */
export function RadioPlayer({ lang, t }: { lang: Lang; t: MusicText["radio"] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const hls = useRef<Hls | null>(null);
  const [on, setOn] = useState<string | null>(null);
  const [state, setState] = useState<State>("idle");
  // the station the listener wants on: null once they stop it
  const want = useRef<Station | null>(null);
  // paused from the lock screen: not a drop to tune in again from
  const held = useRef(false);
  const tries = useRef(0);
  const again = useRef<number | null>(null);
  const stuck = useRef<number | null>(null);

  const session = (s: MediaSessionPlaybackState) => {
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = s;
  };

  const clearTimers = () => {
    if (again.current) window.clearTimeout(again.current);
    if (stuck.current) window.clearTimeout(stuck.current);
    again.current = stuck.current = null;
  };

  /** Let go of the stream, keeping what the listener wants. */
  const letGo = useCallback(() => {
    hls.current?.destroy();
    hls.current = null;
    const a = audio.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
  }, []);

  const stop = useCallback(() => {
    want.current = null;
    held.current = false;
    clearTimers();
    letGo();
    setOn(null);
    setState("idle");
    session("none");
  }, [letGo]);

  useEffect(() => stop, [stop]);

  // Papa's note: on some phones the radio stopped when the screen went dark by
  // itself. While a station plays, the screen is kept on (the phone's own Wake
  // Lock); it is let go the moment the radio pauses or stops, and taken again
  // when the page comes back to the front.
  useEffect(() => {
    if (state !== "playing" || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let gone = false;
    const take = () => {
      if (gone || document.visibilityState !== "visible") return;
      navigator.wakeLock
        .request("screen")
        .then((l) => {
          if (gone) l.release().catch(() => {});
          else lock = l;
        })
        .catch(() => {});
    };
    take();
    document.addEventListener("visibilitychange", take);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", take);
      lock?.release().catch(() => {});
    };
  }, [state]);

  /** Tune in to the station, from the live edge. */
  const tune = useCallback(
    async (s: Station) => {
      letGo();
      const a = audio.current;
      if (!a || want.current !== s) return;
      setState("wait");
      const native = a.canPlayType("application/vnd.apple.mpegurl") !== "";
      try {
        if (native) {
          a.src = s.url;
        } else if (s.everywhere) {
          const { default: HlsJs } = await import("hls.js");
          if (!HlsJs.isSupported()) throw new Error("no hls");
          if (want.current !== s) return;
          const h = new HlsJs({ lowLatencyMode: false, manifestLoadingMaxRetry: 4, levelLoadingMaxRetry: 4, fragLoadingMaxRetry: 6 });
          hls.current = h;
          h.on(HlsJs.Events.ERROR, (_e, d) => {
            if (d.fatal && hls.current === h) {
              h.destroy();
              hls.current = null;
              retryRef.current();
            }
          });
          h.loadSource(s.url);
          h.attachMedia(a);
        } else {
          setState("computer");
          return;
        }
        if ("mediaSession" in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({ title: s.name, artist: "Akashvani", album: "PSWS radio", artwork: ART });
        }
        await a.play();
      } catch (e) {
        // the browser would not start sound without a tap (a lock-screen resume can hit this): wait for the next tap
        if (e instanceof DOMException && e.name === "NotAllowedError") {
          held.current = true;
          setState("paused");
          session("paused");
          return;
        }
        retryRef.current();
      }
    },
    [letGo],
  );

  /** The signal dropped: tune in again, waiting a little longer each time. */
  const retry = useCallback(() => {
    const s = want.current;
    if (!s || held.current) return;
    clearTimers();
    if (tries.current >= MOST_TRIES) {
      letGo();
      setState("failed");
      session("none");
      return;
    }
    const wait = Math.min(1000 * 2 ** tries.current, 15000);
    tries.current += 1;
    setState("wait");
    again.current = window.setTimeout(() => {
      if (want.current === s) tune(s);
    }, wait);
  }, [letGo, tune]);
  const retryRef = useRef(retry);
  useEffect(() => {
    retryRef.current = retry;
  }, [retry]);

  const start = useCallback(
    (s: Station) => {
      clearTimers();
      want.current = s;
      held.current = false;
      tries.current = 0;
      setOn(s.id);
      tune(s);
    },
    [tune],
  );

  const pause = useCallback(() => {
    if (!want.current) return;
    held.current = true;
    clearTimers();
    audio.current?.pause();
    setState("paused");
    session("paused");
  }, []);

  // the lock screen and headphones: play, pause, stop, and the next or last station
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const ms = navigator.mediaSession;
    const step = (by: number) => {
      const i = STATIONS.findIndex((x) => x.id === want.current?.id);
      start(STATIONS[(i + by + STATIONS.length) % STATIONS.length]);
    };
    const set = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(a, h);
      } catch {
        // this phone has no such button
      }
    };
    set("play", () => want.current && start(want.current));
    set("pause", pause);
    set("stop", stop);
    set("nexttrack", () => step(1));
    set("previoustrack", () => step(-1));
    return () => {
      for (const a of ["play", "pause", "stop", "nexttrack", "previoustrack"] as MediaSessionAction[]) set(a, null);
    };
  }, [start, pause, stop]);

  // back online, or back to the page after the phone stopped the sound: tune in again
  useEffect(() => {
    const back = () => {
      const s = want.current;
      const a = audio.current;
      if (!s || held.current || !a || !a.paused) return;
      tries.current = 0;
      clearTimers();
      tune(s);
    };
    const seen = () => document.visibilityState === "visible" && back();
    window.addEventListener("online", back);
    document.addEventListener("visibilitychange", seen);
    return () => {
      window.removeEventListener("online", back);
      document.removeEventListener("visibilitychange", seen);
    };
  }, [tune]);

  return (
    <section className={r.radio} aria-label={t.title}>
      <div className={r.head}>
        <h2 className={r.title}>
          <span className={r.dot} aria-hidden="true" /> {t.title}
        </h2>
        <p className={r.line}>{t.line}</p>
      </div>
      <ul className={r.stations}>
        {STATIONS.map((s) => {
          const mine = on === s.id;
          return (
            <li key={s.id}>
              <button
                type="button"
                className={`${r.station} ${mine ? r.on : ""}`}
                aria-pressed={mine && state !== "paused"}
                onClick={() => (mine && state !== "paused" && state !== "failed" ? stop() : start(s))}
              >
                <span className={r.name}>{s.name}</span>
                <span className={r.what}>{s.line[lang]}</span>
                <span className={r.act}>
                  {mine && state === "playing" ? (
                    <>
                      <span className={r.bars} aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                      <b className={r.live}>● {t.live}</b>
                      <span className={r.stop}>■ {t.stop}</span>
                    </>
                  ) : mine && state === "wait" ? (
                    <span className={r.wait}>{t.wait}</span>
                  ) : (
                    <span className={r.play}>▶ {t.play}</span>
                  )}
                </span>
              </button>
              {mine && state === "failed" && <p className={r.problem}>{t.failed}</p>}
              {mine && state === "computer" && (
                <p className={r.problem}>
                  {t.computer}{" "}
                  <a href={AKASHVANI_LIVE} target="_blank" rel="noopener noreferrer">
                    Akashvani ↗
                  </a>
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <p className={r.from}>{t.from}</p>
      <audio
        ref={audio}
        preload="none"
        onPlaying={() => {
          clearTimers();
          tries.current = 0;
          held.current = false;
          setState("playing");
          session("playing");
        }}
        onWaiting={() => {
          setState((x) => (x === "playing" ? "wait" : x));
          if (stuck.current) window.clearTimeout(stuck.current);
          stuck.current = window.setTimeout(() => retryRef.current(), STUCK_MS);
        }}
        onStalled={() => {
          if (stuck.current) return;
          stuck.current = window.setTimeout(() => retryRef.current(), STUCK_MS);
        }}
        onEnded={() => retryRef.current()}
        onError={() => {
          // an error after letting go of the stream on purpose is not a drop
          if (want.current && audio.current?.getAttribute("src") !== null) retryRef.current();
          else if (want.current && hls.current) retryRef.current();
        }}
      />
    </section>
  );
}
