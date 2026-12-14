import "server-only";

/**
 * Football on the Cricket & Football page: news only, no scores. The big
 * stories of the last three days from two international sports desks' own
 * feeds (no key needed), read every half hour, then put in order:
 *   1. national teams winning something (a World Cup, a final, a title),
 *   2. other national-team news (World Cup, Euros, qualifiers ...),
 *   3. the big clubs and their stars (Champions League, Real Madrid ...).
 * Anything else is left out: India's own league, small leagues, betting,
 * gossip, rumours and transfer talk, rankings and predictions, questions,
 * quizzes, podcasts and live blogs. The paper's name is
 * not shown; each headline opens the full story. Never throws.
 */

export interface FootballStory {
  title: string;
  url: string;
  /** when it was published, ms */
  at: number;
}

const FEEDS = [
  "https://www.espn.com/espn/rss/soccer/news",
  "https://www.espn.in/espn/rss/football/news",
  "https://feeds.bbci.co.uk/sport/football/rss.xml",
];

/** only stories on these sites are linked */
const SAFE_LINK = /^https:\/\/(www\.)?(espn\.com|espn\.in|espn\.co\.uk|bbc\.co\.uk|bbc\.com)\//;

const AGENT = { "User-Agent": "Mozilla/5.0 (compatible; PeweSite/1.0)" };

/** national teams: the World Cup, the Euros, qualifiers, friendlies, a country's squad or coach */
const NATIONAL =
  /world cup|fifa|uefa euro|euro 20\d\d|\beuros\b|nations league|copa am[eé]rica|afcon|africa cup|asian cup|gold cup|qualif|national team|internationals?\b|friendl(y|ies)\b|\b(england|brazil|argentina|france|germany|spain|portugal|italy|netherlands|belgium|croatia|morocco|japan|usa|usmnt|uswnt|saudi arabia|mexico|uruguay|colombia)('s)? (squad|coach|manager|boss|team|national|captain)/i;
/** a national team won or lost something big */
const BIG_RESULT = /\b(win|wins|won|beat|beats|crowned|champions?|title|final|trophy|lift|lifts)\b/i;
/** the big clubs, their competitions and their stars */
const CLUBS =
  /champions league|europa league|club world cup|premier league|la liga|serie a|bundesliga|ligue 1|ballon d.or|real madrid|barcelona|man(chester)? (city|utd|united)|liverpool|arsenal|chelsea|tottenham|spurs|bayern|psg|paris saint|juventus|inter milan|ac milan|atl[eé]tico|dortmund|newcastle|aston villa|napoli|mbapp[eé]|messi|ronaldo|\bkane\b|haaland|yamal|vin[ií]cius|salah|bellingham|neymar|guardiola|arteta|ancelotti|mourinho|klopp|slot\b|flick\b/i;
/** never shown */
const SKIP =
  /\bisl\b|indian super league|i-league|aiff|kerala blasters|chennaiyin|mohun bagan|east bengal|bengaluru fc|indian football|punjab fc|churchill brothers|odisha fc|goa fc|jamshedpur|\bbet(s|ting)?\b|\bodds\b|bookmaker|casino|gamble|gambling|gossip|rumou?rs?|^sources?:|transfer talk|quiz|podcast|\blive\b|as it happened|watch:|^video|women's super league|\bwsl\b|league one|league two|non-league|fa trophy|vote:|fantasy|predictor|\bespn\b|scoutcenter|power rankings?|predictions?\b|\branked\b|best xi|\btransfers?\b|linked with|\btargets?\b|\?\s*$/i;

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/\s+/g, " ")
    .trim();

const tag = (item: string, name: string) => decode(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] ?? "");

/** the words that make a story itself, to see that two desks have the same one */
const words = (t: string) =>
  new Set(
    t
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9 ]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 3),
  );
const same = (a: Set<string>, b: Set<string>) => {
  let both = 0;
  for (const w of a) if (b.has(w)) both++;
  return both / Math.max(1, Math.min(a.size, b.size)) >= 0.6;
};

async function readFeed(url: string): Promise<FootballStory[]> {
  try {
    const res = await fetch(url, { headers: AGENT, next: { revalidate: 1800 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) return [];
    const xml = await res.text();
    const out: FootballStory[] = [];
    for (const item of xml.match(/<item>[\s\S]*?<\/item>/g) ?? []) {
      // a feed sometimes starts a headline with an emoji: the words only
      const title = tag(item, "title").replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, "");
      const url = tag(item, "link").split("?")[0];
      const at = Date.parse(tag(item, "pubDate"));
      if (title.length < 16 || title.length > 200 || !SAFE_LINK.test(url) || !Number.isFinite(at)) continue;
      out.push({ title, url, at });
    }
    return out;
  } catch {
    return [];
  }
}

/** The big football stories now, most important first (at most n). */
export async function footballNews(n = 8, now = Date.now()): Promise<FootballStory[]> {
  const all = (await Promise.all(FEEDS.map(readFeed))).flat();
  const ranked: { s: FootballStory; tier: number; w: Set<string> }[] = [];
  for (const s of all.sort((a, b) => b.at - a.at)) {
    if (now - s.at > 3 * 24 * 3600 * 1000 || s.at - now > 3600 * 1000) continue;
    if (SKIP.test(s.title)) continue;
    const national = NATIONAL.test(s.title);
    const tier = national ? (BIG_RESULT.test(s.title) ? 0 : 1) : CLUBS.test(s.title) ? 2 : -1;
    if (tier < 0) continue;
    const w = words(s.title);
    if (ranked.some((x) => same(x.w, w))) continue;
    ranked.push({ s, tier, w });
  }
  return ranked
    .sort((a, b) => a.tier - b.tier || b.s.at - a.s.at)
    .slice(0, n)
    .map((x) => x.s);
}
