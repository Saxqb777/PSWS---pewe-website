import "server-only";
import { youtubeId } from "@/lib/social";

/**
 * YouTube channels' newest videos, from YouTube's own public feed (no key, no
 * account). A video link leads to its channel through YouTube's oEmbed; a
 * channel link (/@name or /channel/UC…) is read for its id. The id is kept a
 * week, the feed an hour. Never throws: what cannot be read is left out.
 */

const UA = { "User-Agent": "Mozilla/5.0 (compatible; PeweSite/1.0)" };

export interface Video {
  id: string;
  title: string;
  published: string;
  channel: string;
  channelUrl: string;
}

async function text(url: string, revalidate: number): Promise<string | null> {
  try {
    const res = await fetch(url, { headers: UA, next: { revalidate }, signal: AbortSignal.timeout(8000) });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

/** The channel's own page for a link: a video's maker, or the channel itself. */
async function channelPage(url: string): Promise<string | null> {
  const v = youtubeId(url);
  if (v) {
    const o = await text(`https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${v}`)}&format=json`, 7 * 86400);
    try {
      return o ? ((JSON.parse(o) as { author_url?: string }).author_url ?? null) : null;
    } catch {
      return null;
    }
  }
  try {
    const u = new URL(url);
    if (/(^|\.)youtube\.com$/.test(u.hostname) && /^\/(@[\w.-]+|channel\/UC[\w-]{20,}|c\/[\w.-]+|user\/[\w.-]+)/.test(u.pathname)) return `https://www.youtube.com${u.pathname.split("/").slice(0, u.pathname.startsWith("/@") ? 2 : 3).join("/")}`;
  } catch {
    // not a link
  }
  return null;
}

/**
 * A channel page is over 2 MB, too big for the fetch cache, so the id read
 * from it is kept here (a week; a miss an hour) and the page is not fetched
 * on every visit.
 */
const ids = new Map<string, { id: string | null; until: number }>();

/** The channel's UC… id, for its feed. */
export async function channelId(url: string): Promise<string | null> {
  const kept = ids.get(url);
  if (kept && kept.until > Date.now()) return kept.id;
  const id = await readChannelId(url);
  ids.set(url, { id, until: Date.now() + (id ? 7 * 86400_000 : 3600_000) });
  return id;
}

async function readChannelId(url: string): Promise<string | null> {
  const page = await channelPage(url);
  if (!page) return null;
  const direct = page.match(/\/channel\/(UC[\w-]{20,})/);
  if (direct) return direct[1];
  const html = await text(page, 7 * 86400);
  return html?.match(/"externalId":"(UC[\w-]{20,})"/)?.[1] ?? html?.match(/<link rel="canonical" href="https:\/\/www\.youtube\.com\/channel\/(UC[\w-]{20,})"/)?.[1] ?? null;
}

const unescape = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

/** The newest videos of a channel, newest first. */
export async function channelVideos(id: string, n = 3): Promise<Video[]> {
  const xml = await text(`https://www.youtube.com/feeds/videos.xml?channel_id=${id}`, 3600);
  if (!xml) return [];
  const channel = unescape(xml.match(/<author>\s*<name>([^<]*)<\/name>/)?.[1] ?? "");
  const channelUrl = xml.match(/<author>[\s\S]*?<uri>([^<]*)<\/uri>/)?.[1] ?? `https://www.youtube.com/channel/${id}`;
  const out: Video[] = [];
  for (const entry of xml.split("<entry>").slice(1)) {
    const vid = entry.match(/<yt:videoId>([\w-]{6,})<\/yt:videoId>/)?.[1];
    const title = entry.match(/<title>([^<]*)<\/title>/)?.[1];
    const published = entry.match(/<published>([^<]*)<\/published>/)?.[1];
    // Shorts are vertical and look odd in a row of videos: leave them out
    const link = entry.match(/<link rel="alternate" href="([^"]+)"/)?.[1] ?? "";
    if (!vid || !title || !published || /\/shorts\//.test(link)) continue;
    out.push({ id: vid, title: unescape(title), published, channel, channelUrl });
    if (out.length >= n) break;
  }
  return out;
}

/**
 * The newest videos from every channel followed: each link's channel, its
 * newest few, all together newest first. A link whose channel cannot be read
 * gives its own video, so nothing the office put up goes missing.
 */
export async function followedVideos(links: { url: string; title: string }[], perChannel = 2, most = 9): Promise<Video[]> {
  const seen = new Set<string>();
  const lists = await Promise.all(
    links.map(async (l) => {
      const id = await channelId(l.url);
      if (id) {
        if (seen.has(id)) return [];
        seen.add(id);
        const v = await channelVideos(id, perChannel);
        if (v.length) return v;
      }
      const own = youtubeId(l.url);
      return own ? [{ id: own, title: l.title, published: "", channel: "", channelUrl: "" }] : [];
    }),
  );
  const all = lists.flat();
  const unique = all.filter((v, i) => all.findIndex((x) => x.id === v.id) === i);
  return unique.sort((a, b) => b.published.localeCompare(a.published)).slice(0, most);
}
