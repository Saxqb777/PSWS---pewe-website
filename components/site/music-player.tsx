"use client";

import { useMemo, useState } from "react";
import { MUSIC_APPS, MUSIC_GROUPS, playerSrc, type MusicGroup, type Song } from "@/lib/music";
import type { MusicText } from "@/lib/i18n/media";
import m from "./media.module.css";

/**
 * The kind of songs, then the song, chosen like a currency on the Rates
 * page; it plays here. Next goes down the list. Anything else: a search on
 * YouTube, and the Jhankar albums on the other apps.
 */
export function MusicPlayer({ songs, t }: { songs: Song[]; t: MusicText }) {
  const groups = MUSIC_GROUPS.filter((g) => songs.some((s) => s.group === g));
  const [group, setGroup] = useState<MusicGroup>(groups[0] ?? "driver");
  const inGroup = useMemo(() => songs.filter((s) => s.group === group), [songs, group]);
  const [id, setId] = useState(inGroup[0]?.id ?? "");
  // nothing plays until a person chooses: then it starts by itself
  const [chosen, setChosen] = useState(false);
  const [q, setQ] = useState("");
  const now = songs.find((s) => s.id === id);
  const at = inGroup.findIndex((s) => s.id === id);

  const play = (next: string) => {
    setId(next);
    setChosen(true);
  };

  return (
    <>
      <div className={m.pick}>
        <label>
          {t.group}
          <select
            value={group}
            onChange={(e) => {
              const g = e.target.value as MusicGroup;
              setGroup(g);
              const first = songs.find((s) => s.group === g);
              if (first) play(first.id);
            }}
          >
            {groups.map((g) => (
              <option key={g} value={g}>
                {t.groups[g]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t.song}
          <select value={id} onChange={(e) => play(e.target.value)}>
            {inGroup.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      {id && (
        <div className={m.player}>
          <iframe
            key={id}
            src={playerSrc(id, chosen)}
            title={now?.title ?? "Music"}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      )}
      <div className={m.row}>
        {now && <p className={m.now}>♪ {now.title}</p>}
        {inGroup.length > 1 && (
          <button type="button" className={m.btn} onClick={() => play(inGroup[(at + 1) % inGroup.length].id)}>
            {t.next} ›
          </button>
        )}
      </div>

      <form
        className={m.find}
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(q.trim())}`, "_blank", "noopener");
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.findHint} aria-label={t.find} enterKeyHint="search" />
        <button type="submit" className={m.btn}>
          {t.search}
        </button>
      </form>
      <p className={m.apps}>
        <span>{t.more}:</span>
        {MUSIC_APPS.map((a) => (
          <a key={a.name} href={a.href} target="_blank" rel="noopener noreferrer">
            {a.name}
          </a>
        ))}
      </p>
    </>
  );
}
