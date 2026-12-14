import { TOPICS, SECTION_TOPICS, COUNTRY_TOPICS, PAGE_TOPICS, type Topic } from "./topics";
import { OFFICIAL, LINK_GROUPS, type Official } from "./links";
import { MORE_TERMS } from "./glossary";
import { GLOSSARY } from "@/lib/i18n/shipping-more";
import { SECTIONS, COUNTRY_LIST, type SectionSlug, type CountrySlug } from "@/lib/i18n/logistics";

/**
 * Shipping & Clearance: where each of the guide's 250 topics lives (one place
 * each), the addresses, the official sites for each country, the short forms,
 * and the search.
 */

export const HUB = "/logistics";

export const BY_N: Map<number, Topic> = new Map(TOPICS.map((t) => [t.n, t]));

export const isSection = (s: string): s is SectionSlug => (SECTIONS as readonly string[]).includes(s);
export const isCountry = (s: string): s is CountrySlug => (COUNTRY_LIST as readonly string[]).includes(s);

/** The page a topic lives on, without the language. */
export function pageOf(n: number): string {
  const h = BY_N.get(n)?.h;
  if (!h) return HUB;
  if (isSection(h)) return `${HUB}/${h}`;
  if (isCountry(h)) return `${HUB}/countries/${h}`;
  return `${HUB}/${h}`;
}

/** A topic's own place on its page. */
export const topicHref = (n: number, q = "") => `${pageOf(n)}${q}#t${n}`;

export const sectionTopics = (s: SectionSlug): Topic[] => SECTION_TOPICS[s].map((n) => BY_N.get(n) as Topic);
export const countryTopics = (c: CountrySlug): Topic[] => COUNTRY_TOPICS[c].map((n) => BY_N.get(n) as Topic);
export const pageTopics = (p: keyof typeof PAGE_TOPICS): Topic[] => PAGE_TOPICS[p].map((n) => BY_N.get(n) as Topic);

/** All of a topic's words, as one line. */
export const textOf = (t: Topic) => t.b.map((b) => b[1]).join(" ");

/** The guide's own pointers to other topics: "see 201–205", "See glossary 248", "See 180/183". */
export const SEE_RE = /\b([Ss]ee (?:glossary |official directory )?)(\d{1,3})(?:([–/])(\d{1,3}))?/g;

const ALL: Official[] = [...LINK_GROUPS.flatMap((g) => OFFICIAL[g])];
const byHost = (host: string) => ALL.filter((x) => new URL(x.url).hostname.replace(/^www\./, "") === host);
const hosts = (...h: string[]) => h.flatMap(byHost);

/** Each country's own official sites, from the guide's Appendix E. */
export const COUNTRY_SITES: Record<CountrySlug, Official[]> = {
  uae: OFFICIAL.uae,
  saudi: hosts("zatca.gov.sa", "fasah.sa", "saber.sa", "saso.gov.sa", "sfda.gov.sa", "mawani.gov.sa"),
  oman: hosts("customs.gov.om"),
  qatar: hosts("customs.gov.qa"),
  kuwait: hosts("customs.gov.kw"),
  bahrain: hosts("bahrain.bh"),
  india: OFFICIAL.india,
  bangladesh: hosts("nbr.gov.bd", "bangladeshcustoms.gov.bd", "bsti.gov.bd"),
  pakistan: hosts("fbr.gov.pk", "psw.gov.pk", "sbp.org.pk"),
  eu: hosts("taxation-customs.ec.europa.eu", "trade.ec.europa.eu", "europa.eu"),
  turkiye: hosts("trade.gov.tr"),
  usa: hosts("cbp.gov", "hts.usitc.gov", "fda.gov", "aphis.usda.gov"),
  canada: hosts("cbsa-asfc.gc.ca", "inspection.canada.ca"),
  china: hosts("singlewindow.cn", "cifer.singlewindow.cn"),
  indonesia: OFFICIAL.indonesia,
  malaysia: hosts("customs.gov.my", "maqis.gov.my"),
  singapore: hosts("customs.gov.sg", "sfa.gov.sg"),
  australia: OFFICIAL.australia,
  egypt: hosts("nafeza.gov.eg", "customs.gov.eg", "goeic.gov.eg"),
  africa: hosts("kebs.org", "tbs.go.tz", "kra.go.ke", "tra.go.tz", "sars.gov.za"),
};

/** The sections most useful next to a country's own topics. */
export const COUNTRY_ALSO: SectionSlug[] = ["customs", "documents", "trade", "cargo"];

/** The Gulf countries: Live (the strait and the ports) matters to them. */
export const GULF_COUNTRIES: CountrySlug[] = ["uae", "saudi", "oman", "qatar", "kuwait", "bahrain"];

/* ---------- the short forms: the site's 73 with meanings in five languages, then the guide's own ---------- */

export interface Short {
  k: string;
  full: string;
  /** English meaning, when the short form is only the guide's */
  m: string;
  /** one of the 73 with its meaning in each language */
  local: boolean;
  /** the topics whose words use it */
  used: number[];
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** The topics that use a short form; "ATD / ATA" counts either half, and "ETD/ETA" in a topic counts for ETA. */
const used = (k: string): number[] => {
  const re = new RegExp(`(?<![\\w-])(${k.split(" / ").map(esc).join("|")})(?![\\w-])`);
  return TOPICS.filter((t) => re.test(t.t) || re.test(textOf(t))).map((t) => t.n);
};

let _shorts: Short[] | null = null;
/** Every short form once, A to Z; a key the site already explains keeps its five-language meaning. */
export function shorts(): Short[] {
  if (_shorts) return _shorts;
  const seen = new Map<string, Short>();
  for (const g of GLOSSARY) seen.set(g.k.toUpperCase(), { k: g.k, full: g.full, m: "", local: true, used: used(g.k) });
  for (const [k, full, m] of MORE_TERMS) {
    const key = k.toUpperCase();
    if (seen.has(key)) continue;
    seen.set(key, { k, full, m, local: false, used: used(k) });
  }
  _shorts = [...seen.values()].sort((a, b) => a.k.localeCompare(b.k, "en", { sensitivity: "base" }));
  return _shorts;
}

/** The first letter a short form is filed under: A to Z, then 0-9. */
export const letterOf = (k: string) => {
  const c = k[0].toUpperCase();
  return /[A-Z]/.test(c) ? c : "#";
};

/* ---------- search ---------- */

export interface Hit {
  t: Topic;
  /** a short piece of the topic around the first word found */
  bit: string;
  score: number;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^\p{L}\p{N}%/&+.-]+/gu, " ")
    .trim();

/** The topics that match, best first: a word in the title counts most, then a short form, then the text. */
export function searchTopics(q: string, max = 60): Hit[] {
  const words = norm(q)
    .split(" ")
    .filter((w) => w.length > 1 || /\d/.test(w));
  if (!words.length) return [];
  const hits: Hit[] = [];
  for (const t of TOPICS) {
    const title = norm(t.t);
    const body = norm(textOf(t));
    let score = 0;
    let all = true;
    for (const w of words) {
      const inTitle = title.includes(w);
      const inBody = body.includes(w);
      if (!inTitle && !inBody) all = false;
      if (inTitle) score += title.split(" ").includes(w) ? 12 : 8;
      if (inBody) score += new RegExp(`(^| )${esc(w)}( |$)`).test(body) ? 4 : 2;
    }
    if (!all) score = Math.floor(score / 3);
    if (score <= 0) continue;
    hits.push({ t, bit: bitOf(textOf(t), words), score });
  }
  return hits.sort((a, b) => b.score - a.score || a.t.n - b.t.n).slice(0, max);
}

function bitOf(text: string, words: string[]): string {
  const low = text.toLowerCase();
  const at = words.map((w) => low.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0;
  const from = Math.max(0, at - 70);
  const to = Math.min(text.length, from + 190);
  return `${from > 0 ? "…" : ""}${text.slice(from, to).trim()}${to < text.length ? "…" : ""}`;
}

/** The short forms that match a search: by the letters, or a word of the full name. */
export function searchShorts(q: string, max = 12): Short[] {
  const w = norm(q);
  if (!w) return [];
  const list = shorts();
  const exact = list.filter((s) => s.k.toLowerCase() === w);
  const rest = list.filter((s) => s.k.toLowerCase() !== w && (s.k.toLowerCase().startsWith(w) || (w.length > 3 && norm(s.full).includes(w))));
  return [...exact, ...rest].slice(0, max);
}
