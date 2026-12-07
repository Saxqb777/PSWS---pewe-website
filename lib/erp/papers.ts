import "server-only";

/**
 * Today's headlines from three papers for the front page: the Times of India
 * and Kokan Katta News from their own headline feeds (every half hour), and
 * Inquilab, which has no feed, from the top of its home page (every hour). Three each, each opening
 * the paper. Never throws: a paper that cannot be read shows its button.
 */

export interface Headline {
  title: string;
  url: string;
}

const AGENT = { "User-Agent": "Mozilla/5.0 (compatible; PeweSite/1.0)" };

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ")
    .trim();

export const TOI_HOME = "https://timesofindia.indiatimes.com/";
export const INQUILAB_HOME = "https://www.inquilab.com/";
/** Kokan Katta News, its Konkan pages: Ratnagiri, Chiplun, Guhagar news in Marathi */
export const KOKAN_HOME = "https://kokankattanews.com/category/kokan/%e0%a4%95%e0%a5%8b%e0%a4%95%e0%a4%a3/";

/** The Times of India's top stories, from its feed. */
export async function toiHeadlines(n = 3): Promise<Headline[]> {
  try {
    const res = await fetch("https://timesofindia.indiatimes.com/rssfeedstopstories.cms", { headers: AGENT, next: { revalidate: 1800 } });
    if (!res.ok) return [];
    const xml = await res.text();
    const out: Headline[] = [];
    for (const item of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
      const title = decode(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
      const url = decode(item.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "");
      if (title.length < 12 || !/^https:\/\/timesofindia\.indiatimes\.com\//.test(url)) continue;
      out.push({ title: title.slice(0, 160), url });
      if (out.length >= n) break;
    }
    return out;
  } catch {
    return [];
  }
}

/** Inquilab's top news, in Urdu, from the top of its home page. */
export async function inquilabHeadlines(n = 3): Promise<Headline[]> {
  try {
    const res = await fetch(INQUILAB_HOME, { headers: AGENT, next: { revalidate: 3600 } });
    if (!res.ok) return [];
    const html = await res.text();
    const out: Headline[] = [];
    const seen = new Set<string>();
    for (const m of html.matchAll(/<a[^>]+href="((?:https:\/\/www\.inquilab\.com\/)?\/?news\/articles\/[a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const url = new URL(m[1], INQUILAB_HOME).toString();
      if (seen.has(url)) continue;
      // the headline: the link's heading, else its short title line (never the longer summary), else the picture's caption
      const head =
        m[2].match(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/)?.[1] ??
        m[2].match(/<p[^>]*class="[^"]*(?:sub-desc|horizontal)[^"]*"[^>]*>([\s\S]*?)<\/p>/)?.[1] ??
        m[2].match(/<img[^>]*\balt="([^"]+)"/)?.[1];
      if (!head) continue;
      const title = decode(head);
      if (title.length < 8 || !/[؀-ۿ]/.test(title)) continue;
      seen.add(url);
      out.push({ title: title.slice(0, 160), url });
      if (out.length >= n) break;
    }
    return out;
  } catch {
    return [];
  }
}

/** Kokan Katta News's Konkan headlines, in Marathi, from its feed. */
export async function kokanHeadlines(n = 3): Promise<Headline[]> {
  try {
    const res = await fetch(`${KOKAN_HOME}feed/`, { headers: AGENT, next: { revalidate: 1800 } });
    if (!res.ok) return [];
    const xml = await res.text();
    const out: Headline[] = [];
    for (const item of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
      const title = decode(item.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
      const url = decode(item.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "");
      if (title.length < 8 || !/^https:\/\/kokankattanews\.com\//.test(url)) continue;
      out.push({ title: title.slice(0, 160), url });
      if (out.length >= n) break;
    }
    return out;
  } catch {
    return [];
  }
}
