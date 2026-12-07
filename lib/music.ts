/**
 * Music on the website: YouTube jukeboxes the office keeps in a list, played
 * on the Music page (youtube-nocookie). The list starts with these, all from
 * the labels' own channels (Saregama, T-Series, Zee, Sony, Tips, YRF) and all
 * allowed to play on other sites. No server code here: the page's player uses it too.
 */

export const MUSIC_GROUPS = ["driver", "old", "new", "other"] as const;
export type MusicGroup = (typeof MUSIC_GROUPS)[number];
export const isMusicGroup = (g: unknown): g is MusicGroup => typeof g === "string" && (MUSIC_GROUPS as readonly string[]).includes(g);

export interface Song {
  /** the YouTube video id */
  id: string;
  title: string;
  group: MusicGroup;
}

export const DEFAULT_MUSIC: Song[] = [
  { id: "uCmjg_G26d0", title: "Truck Driver Special: non-stop jukebox", group: "driver" },
  { id: "WhsXXZ-YT1k", title: "90s songs played in the truck", group: "driver" },
  { id: "KSEsU1C65b0", title: "Top 20 Jhankar Beats songs", group: "driver" },
  { id: "sCIiVN0zIGE", title: "Old is Gold: Lag Ja Gale, O Mere Dil Ke Chain", group: "old" },
  { id: "yO-DJywU-l4", title: "80s golden hits", group: "old" },
  { id: "jhLZhNlfmxQ", title: "90s golden hits", group: "old" },
  { id: "Re12WqdhQ6U", title: "90s superhit love songs", group: "old" },
  { id: "v9GqSMg1tj0", title: "Mohammed Rafi: top 100 songs", group: "old" },
  { id: "nSUh1159vu4", title: "Kishore Kumar: top 75 songs", group: "old" },
  { id: "aS_NfWJzPN8", title: "Lata Mangeshkar songs", group: "old" },
  { id: "wRIB2pzNyNg", title: "Udit Narayan hits", group: "old" },
  { id: "1M2gC86Q_9o", title: "Best of Arijit Singh", group: "new" },
  { id: "zeVWTY31Vn8", title: "Top 30 romantic songs", group: "new" },
  { id: "3-buUW3gmtU", title: "Romantic songs: 3 hours non-stop", group: "new" },
  { id: "uJ9RieEMtxU", title: "Top 20 romantic songs", group: "new" },
];

/** The id out of any YouTube link: watch?v=, youtu.be/, /embed/, /shorts/, /live/; or a bare id. */
export function youtubeId(raw: unknown): string | null {
  const s = String(raw ?? "").trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  let u: URL;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (!/(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|^youtu\.be$/.test(u.hostname)) return null;
  const v = u.searchParams.get("v");
  if (v && /^[\w-]{11}$/.test(v)) return v;
  const m = u.pathname.match(/^\/(?:embed\/|shorts\/|live\/)?([\w-]{11})(?:\/|$)/);
  return m ? m[1] : null;
}

/** The player: no cookies until it plays, no other channels' videos after. */
export const playerSrc = (id: string, autoplay: boolean) =>
  `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1${autoplay ? "&autoplay=1" : ""}`;

/** The Jhankar albums on the other apps, as papa sent them. */
export const MUSIC_APPS = [
  { name: "Gaana", href: "https://gaana.com/album/jhankar-beat-hits" },
  { name: "Apple Music", href: "https://music.apple.com/in/album/jhankar-beat-songs/1584651382" },
  { name: "YouTube Music", href: "https://music.youtube.com/" },
];
