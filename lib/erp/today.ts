import "server-only";
import { inTime } from "@/lib/in-time";
import { inquilabHeadlines, kokanHeadlines, toiHeadlines, type Headline } from "./papers";
import { livePosts, type Post } from "./board";
import { isOpenKind } from "@/lib/board";
import { takeTurns } from "@/lib/business-first";
import { jamaatTimes } from "./jamaat";
import { fuelPrices, market } from "./rates";
import { liveCricket } from "./live-cricket";
import { cricket } from "./cricket";
import { rupees } from "@/lib/rates";
import { minutesNowIST, namazTimes, nextOfFive, ramadan, type Jamaat } from "@/lib/namaz";
import { nextHolidays, todayInPewe } from "@/lib/holidays";
import { nextBuses } from "@/components/pewe/content";
import { peweWeather, type PeweWeather } from "./weather";
import { vegPrices } from "./veg-prices";
import { rateMoves, type Moves } from "./rate-moves";
import { bandText } from "@/lib/market";
import { pickMatches } from "./cricket-pick";
import { nextFestival, type PanchangDay } from "@/lib/panchang";
import { hijriShift, type HijriShift } from "./hijri-shift";

/**
 * Today in Pewe, for the front page's tiles: each one the answer itself
 * (the next namaz, the next bus, the dirham, the next holiday, India's next
 * match, the newest posts). Every part is allowed to fail on its own: a tile
 * with nothing to say just says where to look.
 */
export interface TodayFacts {
  date: string;
  hijri: string;
  /** the office's Hijri switch (-1, 0 or +1 day), for the parts of the page that work the Hijri date out themselves */
  hijriShift: HijriShift;
  namaz: { name: string; at: string };
  buses: { to: string; time: string; tomorrow: boolean }[];
  boardUp: number;
  /** what to show under "On the board now": today's and tomorrow's first, then the newest */
  boardNow: Post[];
  /** the same for anyone not signed in as a member: only the open ones (a business, blood, a yojana) */
  boardOpen: Post[];
  /** how many members' notices are up, for anyone not signed in */
  boardHidden: number;
  numbers: number;
  dirham: string | null;
  riyal: string | null;
  /** up or down since yesterday */
  moves: Moves;
  /** the raw numbers, for "since you last came" on the phone */
  raw: { aed: number | null; gold10: number | null; posts: string[] };
  dollar: string | null;
  euro: string | null;
  gold10: string | null;
  petrol: string | null;
  diesel: string | null;
  cng: string | null;
  /** today's headlines: the Times of India and Inquilab */
  papers: { toi: Headline[]; inquilab: Headline[]; kokan: Headline[] };
  lpg: string | null;
  /** onion and tomato in Ratnagiri's shops today, a kg */
  onion: string | null;
  tomato: string | null;
  /** the next day banks are shut (a 2nd or 4th Saturday counts), and the next public holiday */
  bankShut: { date: string; name: string; saturday: boolean } | null;
  holiday: { date: string; name: string } | null;
  /** the next festival in the office's Marathi panchang */
  festival: PanchangDay | null;
  /** the weather in Pewe: now and the next days */
  weather: PeweWeather | null;
  /** a big match open for "Who will win?" guesses */
  guessOpen: boolean;
  cricket: { teams: string; date: string; today: boolean; score?: string } | null;
  /** deaths put up in the last three days, newest first */
  deaths: Post[];
  /** the local transport numbers (Khalid's first), then the driving school, for the front page */
  transport: Post[];
  /** Pewe business: the businesses up on the board, taking turns at the top (2 hours each) */
  business: Post[];
  news: string | null;
  /** the masjid board's jamaat times, for the countdown on the phone */
  jamaat?: Jamaat;
}

// each part of the front page gets 2.5 seconds; one that is slower is left out this time
const soft = <T,>(p: Promise<T>, none: T) => inTime(p, 2500, none);

export async function todayFacts(): Promise<TodayFacts> {
  const date = todayInPewe();
  const [posts, jamaat, m, day, fuel, live, weather, guessable, toi, inquilab, kokan, veg, shift] = await Promise.all([
    soft(livePosts(), [] as Post[]),
    soft(jamaatTimes(), undefined),
    soft(market(), null),
    soft(cricket(), null),
    soft(fuelPrices(), null),
    soft(liveCricket(), null),
    soft(peweWeather(), null),
    soft(pickMatches(), []),
    soft(toiHeadlines(), [] as Headline[]),
    soft(inquilabHeadlines(), [] as Headline[]),
    soft(kokanHeadlines(), [] as Headline[]),
    soft(vegPrices(), null),
    hijriShift(),
  ]);
  const minute = minutesNowIST();
  const next = nextOfFive(namazTimes(), jamaat, minute);

  const onBoard = posts.filter((p) => p.kind !== "directory");
  const tomorrow = new Date(Date.parse(`${date}T00:00:00Z`) + 86400000).toISOString().slice(0, 10);
  const soon = (p: Post) =>
    (p.kind === "death" && (p.decided_at ?? "").slice(0, 10) >= new Date(Date.now() - 2 * 86400000).toISOString().slice(0, 10)) ||
    (["marriage", "function", "tournament"].includes(p.kind) && !!p.event_on && p.event_on >= date && p.event_on <= tomorrow);
  const newest = [...onBoard].sort((a, b) => (b.decided_at ?? "").localeCompare(a.decided_at ?? ""));
  const boardNow = [...newest.filter(soon), ...newest.filter((p) => !soon(p))].slice(0, 3);
  const boardOpen = newest.filter((p) => isOpenKind(p.kind)).slice(0, 3);
  const boardHidden = onBoard.filter((p) => !isOpenKind(p.kind)).length;

  const { bank, holiday } = nextHolidays(date);
  let match: TodayFacts["cricket"] = null;
  if (day) {
    const indiaToday = day.date === date ? day.today.find((x) => /\bIndia\b/.test(x.teams) && !/women/i.test(x.kind)) : undefined;
    if (indiaToday) match = { teams: indiaToday.teams, date, today: true };
    else if (day.next_india && day.next_india.date >= date) match = { teams: day.next_india.teams, date: day.next_india.date, today: false };
  }

  // India playing right now: the score itself
  // India's own first, else India A, else India Women (the list is in that order)
  const playing = live?.matches.find((x) => x.india);
  if (playing) {
    const last = playing.scores[playing.scores.length - 1];
    match = { teams: playing.name.split(",")[0], date, today: true, score: last ? `${last.team} ${last.r}/${last.w}${last.o != null ? ` (${last.o} ov)` : ""}` : playing.status };
  }
  const recent = new Date(Date.now() - 3 * 86400000).toISOString().slice(0, 10);

  return {
    date,
    hijri: ramadan(new Date(), shift).hijri,
    hijriShift: shift,
    namaz: next,
    buses: nextBuses(minute),
    boardUp: onBoard.length,
    boardNow,
    boardOpen,
    boardHidden,
    numbers: posts.filter((p) => p.kind === "directory").length,
    dirham: m?.inr.AED ? rupees(m.inr.AED, true) : null,
    riyal: m?.inr.SAR ? rupees(m.inr.SAR, true) : null,
    moves: await rateMoves({ aed: m?.inr.AED ?? null, sar: m?.inr.SAR ?? null, usd: m?.inr.USD ?? null, gold24: m?.gold24 ?? null }),
    raw: { aed: m?.inr.AED ?? null, gold10: m?.gold24 ? Math.round(m.gold24 * 10) : null, posts: onBoard.map((p) => p.decided_at ?? "").filter(Boolean).slice(0, 40) },
    dollar: m?.inr.USD ? rupees(m.inr.USD, true) : null,
    euro: m?.inr.EUR ? rupees(m.inr.EUR, true) : null,
    gold10: m?.gold24 ? rupees(m.gold24 * 10) : null,
    petrol: fuel?.prices.petrol ? rupees(fuel.prices.petrol, true) : null,
    diesel: fuel?.prices.diesel ? rupees(fuel.prices.diesel, true) : null,
    cng: fuel?.prices.cng ? rupees(fuel.prices.cng, true) : null,
    lpg: fuel?.prices.lpg_domestic ? rupees(fuel.prices.lpg_domestic, true) : null,
    onion: veg?.rows.onion?.konkan ? bandText(veg.rows.onion.konkan) : null,
    tomato: veg?.rows.tomato?.konkan ? bandText(veg.rows.tomato.konkan) : null,
    bankShut: bank ? { date: bank.date, name: bank.name, saturday: !!bank.saturday } : null,
    holiday: holiday ? { date: holiday.date, name: holiday.name } : null,
    festival: nextFestival(date),
    weather,
    papers: { toi, inquilab, kokan },
    guessOpen: guessable.some((x) => x.open),
    deaths: newest.filter((p) => p.kind === "death" && (p.decided_at ?? "").slice(0, 10) >= recent),
    transport: [
      ...takeTurns(posts.filter((p) => p.kind === "directory" && p.field === "transport" && p.contact)),
      ...posts.filter((p) => p.kind === "directory" && p.field === "rto" && p.contact),
    ],
    business: takeTurns(posts.filter((p) => p.kind === "business")),
    cricket: match,
    news: newest.find((p) => p.kind === "news")?.title ?? null,
    jamaat,
  };
}

/** India men's match today, if the morning's check found one (the 3D village's strip). */
export async function indiaToday(): Promise<string | null> {
  const day = await cricket().catch(() => null);
  const today = todayInPewe();
  if (!day || day.date !== today) return null;
  return day.today.find((m) => /\bIndia\b/.test(m.teams) && !/women/i.test(m.kind))?.teams ?? null;
}
