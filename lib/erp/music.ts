import "server-only";
import { db, logChange } from "./db";
import type { User } from "./auth";
import { DEFAULT_MUSIC, isMusicGroup, type Song } from "@/lib/music";

/** The Music page's list, kept by the office in a setting; the starting list until the office changes it. */
export async function musicList(): Promise<Song[]> {
  try {
    const rows = await db()`SELECT value FROM erp_setting WHERE key = 'music_list'`;
    if (!rows[0]?.value) return DEFAULT_MUSIC;
    const list = JSON.parse(String(rows[0].value)) as Song[];
    return Array.isArray(list) ? list.filter((s) => s && /^[\w-]{11}$/.test(s.id) && isMusicGroup(s.group) && s.title) : DEFAULT_MUSIC;
  } catch {
    return DEFAULT_MUSIC;
  }
}

export async function saveMusicList(u: User, list: Song[], what: string): Promise<void> {
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES ('music_list', ${JSON.stringify(list)}, now(), ${u.id})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  await logChange(u.id, "changed", "music_list", null, what);
}

/** A video's title from YouTube, and whether it may play on other sites: YouTube says no (401) for one that may not. */
export async function youtubeLookup(id: string): Promise<{ title: string } | { error: string }> {
  try {
    const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}&format=json`, {
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    if (r.status === 401 || r.status === 403) return { error: "This video's owner does not let it play on other websites. Pick another." };
    if (!r.ok) return { error: "YouTube does not know this video. Check the link." };
    const j = (await r.json()) as { title?: string };
    return { title: String(j.title ?? "").slice(0, 100) };
  } catch {
    return { error: "Could not reach YouTube just now. Try again in a minute." };
  }
}
