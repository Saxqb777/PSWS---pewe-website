"use client";

import { useState } from "react";
import s from "@/components/site/social.module.css";

/** A YouTube video as a picture first: the player (and YouTube's weight) loads only when tapped. */
export function VideoCard({ id, title, play }: { id: string; title: string; play: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className={s.video}>
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" className={s.poster} onClick={() => setOn(true)} aria-label={`${play}: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" />
          <span className={s.play} aria-hidden="true">
            <svg viewBox="0 0 24 24" width="26" height="26">
              <path d="M8 5v14l11-7Z" fill="currentColor" />
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}
