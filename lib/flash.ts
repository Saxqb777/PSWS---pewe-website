import "server-only";
import { inTime } from "@/lib/in-time";
import { siteMessage, type SiteMessage } from "@/lib/erp/notices";
import { livePosts, type Post } from "@/lib/erp/board";
import { liveCricket, type LiveCricket } from "@/lib/erp/live-cricket";
import { deathWords, type DeathWords } from "@/lib/board";
import { minutesNowIST, minutesOf, namazTimes } from "@/lib/namaz";
import { janazaTime } from "@/lib/janaza-time";
import { liveFlashes, type OfficeFlash, type OfficeFlashKind } from "@/lib/erp/flash-office";
export { janazaTime };

/**
 * The flash: the few things on the front page that must be seen now, most
 * urgent first. Read only from what exists already: the office's urgent
 * message (erp_setting 'site_message'), deaths on the board in the last three
 * days (never the name: only that there is one, and the janaza time when the
 * notice gives it), India's live score while India is playing, the office's
 * ordinary message, and a Pewe news post from the last 24 hours.
 *
 * Each source is its own function with its own 1.5 seconds; a slow or broken
 * one is simply left out. The office's own flashes (pewe_flash, each with an
 * hour to end) sit at their rank: urgent ones after the urgent message,
 * notices after the ordinary message, news before the board's news post.
 */

export type FlashKind = "urgent" | "death" | "live" | "notice" | "news";

import type { AfterNamaz } from "@/lib/janaza-time";
export type { AfterNamaz };

export interface FlashItem {
  /** stable for the day, so "put away for today" remembers it */
  id: string;
  kind: FlashKind;
  /** where a tap goes; null when there is nowhere more to read */
  href: string | null;
  /** when it was put up (ISO), and whether that was today in Pewe */
  at: string | null;
  today: boolean;
  /** the words the office typed (urgent, notice) or the news headline; never set on a death */
  text?: string;
  /** a death: the words the family chose and the janaza time if the notice gives one for today. Never a name. */
  death?: { words: DeathWords; after: AfterNamaz | null; clock: string | null };
  /** India's live score: the match ("India vs South Africa"), the side batting now with its runs, wickets and overs, and the other side */
  score?: { title: string; batting: { team: string; r: number; w: number; o: number | null } | null; against: string | null };
}

/** At most this many at once. */
const MOST = 4;
const MOST_DEATHS = 2;
const WAIT_MS = 1500;

const IST_MS = 330 * 60000;
const istDay = (ms: number) => new Date(ms + IST_MS).toISOString().slice(0, 10);

/* ------------------------------------------------------------------ the janaza time (lib/janaza-time.ts) */

/** Is the janaza still to come (or just now)? An hour and a half after the namaz starts, or an hour after the clock time, it has passed. */
function stillToCome(t: { after: AfterNamaz | null; clock: string | null }, minute: number): boolean {
  if (t.clock) return minute <= minutesOf(t.clock) + 60;
  if (t.after) {
    const n = namazTimes();
    const start = { Fajr: n.fajr, Zuhr: n.zuhr, Asr: n.asr, Maghrib: n.maghrib, Isha: n.isha }[t.after];
    return minute <= minutesOf(start) + 90;
  }
  return false;
}

/* ------------------------------------------------------------------ the sources, in their order */

function fromMessage(m: SiteMessage | null, urgent: boolean): FlashItem[] {
  if (!m || m.urgent !== urgent) return [];
  const at = Date.parse(m.at);
  return [{ id: `msg-${m.at}`, kind: urgent ? "urgent" : "notice", href: null, at: Number.isFinite(at) ? m.at : null, today: Number.isFinite(at) && istDay(at) === istDay(Date.now()), text: m.text }];
}

function deaths(posts: Post[]): FlashItem[] {
  const since = Date.now() - 3 * 86400000;
  const today = istDay(Date.now());
  const minute = minutesNowIST();
  return posts
    .filter((p) => p.kind === "death" && p.decided_at && Date.parse(p.decided_at) >= since)
    .sort((a, b) => (b.decided_at ?? "").localeCompare(a.decided_at ?? ""))
    .slice(0, MOST_DEATHS)
    .map((p) => {
      const up = Date.parse(p.decided_at!);
      // the time is said only for a janaza today that has not yet passed
      const forToday = p.event_on ? p.event_on === today : istDay(up) === today;
      const t = janazaTime(p.field);
      const say = forToday && stillToCome(t, minute) ? t : { after: null, clock: null };
      return { id: `death-${p.id}`, kind: "death" as const, href: `/board#post-${p.id}`, at: p.decided_at, today: istDay(up) === today, death: { words: deathWords(p.words), ...say } };
    });
}

function live(c: LiveCricket | null): FlashItem[] {
  // India's own match first (the list is in that order), and only while it is being played
  const m = c?.matches.find((x) => x.india);
  if (!m) return [];
  const title = m.name.split(",")[0].trim();
  const now = m.scores[m.scores.length - 1];
  const sides = title.split(/\s+vs?\.?\s+/i).map((x) => x.trim());
  const against = now ? (sides.find((x) => x && x.toLowerCase() !== now.team.toLowerCase()) ?? null) : null;
  return [
    {
      id: `live-${m.id}`,
      kind: "live",
      href: "/cricket",
      // when the score was read: the feed is kept for up to 45 minutes, so the strip says "Updated 4:39 pm", not just "Live"
      at: c?.at ?? null,
      today: true,
      score: { title, batting: now ? { team: now.team, r: now.r, w: now.w, o: now.o } : null, against },
    },
  ];
}

function news(posts: Post[]): FlashItem[] {
  const since = Date.now() - 86400000;
  const p = posts
    .filter((x) => x.kind === "news" && x.decided_at && Date.parse(x.decided_at) >= since)
    .sort((a, b) => (b.decided_at ?? "").localeCompare(a.decided_at ?? ""))[0];
  if (!p) return [];
  return [{ id: `news-${p.id}`, kind: "news", href: `/board#post-${p.id}`, at: p.decided_at, today: istDay(Date.parse(p.decided_at!)) === istDay(Date.now()), text: p.title }];
}

/** The office's own flashes of one kind (pewe_flash), newest first. */
function office(rows: OfficeFlash[], kind: OfficeFlashKind): FlashItem[] {
  const today = istDay(Date.now());
  return rows
    .filter((f) => f.kind === kind)
    .map((f) => ({ id: `flash-${f.id}`, kind, href: f.href, at: f.starts_at, today: istDay(Date.parse(f.starts_at)) === today, text: f.text }));
}

/** What is read once and shared by the sources. */
interface Read {
  message: Promise<SiteMessage | null>;
  flashes: Promise<OfficeFlash[]>;
  posts: Promise<Post[]>;
  cricket: Promise<LiveCricket | null>;
}

/** The sources, most urgent first. */
const SOURCES: ((r: Read) => Promise<FlashItem[]>)[] = [
  async (r) => fromMessage(await r.message, true),
  async (r) => office(await r.flashes, "urgent"),
  async (r) => deaths(await r.posts),
  async (r) => live(await r.cricket),
  async (r) => fromMessage(await r.message, false),
  async (r) => office(await r.flashes, "notice"),
  async (r) => office(await r.flashes, "news"),
  async (r) => news(await r.posts),
];

/** The flashes for the front page now, most urgent first, four at most. Never fails a page. */
export async function flashNow(): Promise<FlashItem[]> {
  const read: Read = {
    message: inTime(siteMessage(), WAIT_MS, null),
    flashes: inTime(liveFlashes(), WAIT_MS, [] as OfficeFlash[]),
    posts: inTime(livePosts(), WAIT_MS, [] as Post[]),
    cricket: inTime(liveCricket(), WAIT_MS, null),
  };
  const lists = await Promise.all(SOURCES.map((s) => inTime(s(read), WAIT_MS, [] as FlashItem[])));
  return lists.flat().slice(0, MOST);
}
