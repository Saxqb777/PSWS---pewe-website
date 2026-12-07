"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type Hls from "hls.js";
import { AKASHVANI_LIVE, STATIONS, type Station } from "@/lib/radio";
import type { Lang } from "@/lib/lang";
import type { MusicText } from "@/lib/i18n/media";
import r from "./radio.module.css";

type State = "idle" | "wait" | "playing" | "failed" | "computer";

/**
 * Live radio: tap a station to listen, tap it again to stop. Phones play the
 * live streams themselves; a computer browser plays the newer ones through
 * hls.js and is sent to Akashvani's own page for the older ones.
 */
export function RadioPlayer({ lang, t }: { lang: Lang; t: MusicText["radio"] }) {
  const audio = useRef<HTMLAudioElement>(null);
  const hls = useRef<Hls | null>(null);
  const [on, setOn] = useState<string | null>(null);
  const [state, setState] = useState<State>("idle");

  const stop = useCallback(() => {
    hls.current?.destroy();
    hls.current = null;
    const a = audio.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    setOn(null);
    setState("idle");
  }, []);

  useEffect(() => stop, [stop]);

  const start = useCallback(
    async (s: Station) => {
      stop();
      const a = audio.current;
      if (!a) return;
      setOn(s.id);
      setState("wait");
      const native = a.canPlayType("application/vnd.apple.mpegurl") !== "";
      try {
        if (native) {
          a.src = s.url;
        } else if (s.everywhere) {
          const { default: HlsJs } = await import("hls.js");
          if (!HlsJs.isSupported()) throw new Error("no hls");
          const h = new HlsJs({ lowLatencyMode: false });
          hls.current = h;
          h.on(HlsJs.Events.ERROR, (_e, d) => {
            if (d.fatal) {
              h.destroy();
              hls.current = null;
              setState("failed");
            }
          });
          h.loadSource(s.url);
          h.attachMedia(a);
        } else {
          setState("computer");
          return;
        }
        if ("mediaSession" in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({ title: s.name, artist: "Akashvani · Pewe" });
        }
        await a.play();
      } catch {
        setState("failed");
      }
    },
    [stop],
  );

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
                aria-pressed={mine}
                onClick={() => (mine ? stop() : start(s))}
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
        onPlaying={() => setState("playing")}
        onWaiting={() => setState((x) => (x === "playing" ? "wait" : x))}
        onError={() => setState((x) => (x === "idle" ? x : "failed"))}
      />
    </section>
  );
}
