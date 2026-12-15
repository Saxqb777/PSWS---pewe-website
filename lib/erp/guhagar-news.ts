import "server-only";
import { z } from "zod";
import { searchTheWeb, setSetting, setting, todayIST, whenOld } from "./web-check";
import type { Lang } from "@/lib/lang";
import { paperName, readsAsNews } from "@/lib/news-clean";

/**
 * Guhagar and Ratnagiri in the papers: each morning, the few stories that
 * matter to Pewe from the leading papers and news sites (Lokmat, Sakal,
 * Pudhari, Tarun Bharat, Kokan Katta, Times of India...), each in a line, in
 * the six languages, with the paper and its link. Gathered by a search of
 * the web (searchTheWeb); only stories with a real link are kept.
 */

export interface NewsItem {
  headline: Record<Lang, string>;
  line: Record<Lang, string>;
  paper: string;
  url: string;
  date: string;
}
export interface GuhagarNews {
  checked_on: string;
  items: NewsItem[];
}

const KEY = "guhagar_news";
const Five = z.object({ en: z.string(), hn: z.string().describe("Hinglish: Hindi in Roman letters"), hi: z.string(), mr: z.string(), ur: z.string(), ar: z.string().describe("simple Modern Standard Arabic") });
const Found = z.object({
  items: z
    .array(
      z.object({
        headline: Five.describe("the story's headline, short, in each language"),
        line: Five.describe("one plain sentence on what happened and why it matters, in each language"),
        paper: z.string().describe("only the paper or news site's name, like Lokmat or MahaBharti.in; nothing else"),
        url: z.string().describe("the article's full https:// address, from your search results"),
        date: z.string().describe("the article's date, YYYY-MM-DD"),
      }),
    )
    .describe("up to 6 stories, the most local and important first"),
});

const ASK = () => `Find the most important news of the last three days from Guhagar taluka and Ratnagiri district in Maharashtra, India (places like Guhagar, Pewe, Chiplun, Dabhol, Anjanvel, Velneshwar, Hedvi, Tavsal, Ratnagiri, Khed, Dapoli).
Look at the leading newspapers and news sites: Lokmat, Sakal, Pudhari, Tarun Bharat, Maharashtra Times, Loksatta, Kokan Katta News, Ratnagiri Times, Times of India, Hindustan Times, Free Press Journal.
Give up to 6 stories, the most local and the most useful to families first: roads and transport, water, power, weather and the sea, health, schools, jobs, government schemes, crime and safety, fishing and farming. Leave out politics slanging and celebrity news.
For each: a short headline and one plain sentence, written in English, Hinglish (Hindi in Roman letters), Hindi, Marathi, Urdu and Arabic (simple Modern Standard Arabic); the paper's name; the article's real address; its date.
Only stories you found with a real article address. Never invent a story or an address. Write only the news itself: no notes about the search, the sources or these instructions. Today is ${todayIST()}.`;

export async function guhagarNews(): Promise<GuhagarNews | null> {
  try {
    const raw = await setting(KEY);
    return raw ? (JSON.parse(raw) as GuhagarNews) : null;
  } catch {
    return null;
  }
}

/** Gather the day's stories and keep those with a proper link. */
export async function checkGuhagarNews(): Promise<boolean> {
  const got = await searchTheWeb(ASK(), Found, 8);
  if (!got.ok) return false;
  const items = got.found.items
    .filter((x) => /^https:\/\/[^\s]+$/.test(x.url) && x.headline.en.trim() && readsAsNews(x))
    .map((x) => ({ ...x, paper: paperName(x.paper) }))
    .slice(0, 6);
  if (!items.length) return false;
  await setSetting(KEY, JSON.stringify({ checked_on: todayIST(), items } satisfies GuhagarNews), null);
  return true;
}

/** Older than a day: gather again (at most every six hours, so a failed try mends itself later). */
export async function ensureGuhagarNews(): Promise<void> {
  const now = await guhagarNews();
  await whenOld("guhagar_news_tried", now?.checked_on, 1, checkGuhagarNews);
}
