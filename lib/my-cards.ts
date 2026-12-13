import type { IconName } from "@/components/site/place-icon";
import type { PlaceKey } from "@/lib/nav";

/**
 * My cards: each person's own row of cards near the top of the front page,
 * chosen and put in order by them, kept on their own phone (nothing is sent
 * anywhere). Live cards show today's number; page cards are a door to a page.
 */
export const MY_CARDS_KEY = "pewe:my-cards";

export const LIVE_CARDS = [
  "namaz", "bus", "weather", "air", "dirham", "riyal", "gold", "petrol", "cricket",
  "board", "holiday", "hijri", "quran", "news", "business", "transport", "numbers", "food",
] as const;
export type LiveCard = (typeof LIVE_CARDS)[number];

/** The pages that can be a card too, with no live number: a door straight in. */
export const PAGE_CARDS = [
  "travel", "gulf", "world", "music", "learn", "walk", "chat", "history", "zakat", "property", "social", "marriages", "give", "request", "card", "village",
] as const satisfies readonly PlaceKey[];
export type PageCard = (typeof PAGE_CARDS)[number];

export type CardKey = LiveCard | PageCard;
export const ALL_CARDS: CardKey[] = [...LIVE_CARDS, ...PAGE_CARDS];

/** What everyone sees until they choose their own. */
export const DEFAULT_CARDS: CardKey[] = ["namaz", "bus", "weather", "dirham", "gold", "cricket", "food"];

export const LIVE_CARD_AT: Record<LiveCard, { icon: IconName; href: string }> = {
  namaz: { icon: "namaz", href: "/namaz" },
  bus: { icon: "bus", href: "/bus" },
  weather: { icon: "weather", href: "/weather" },
  air: { icon: "air", href: "/air" },
  dirham: { icon: "rates", href: "/rates" },
  riyal: { icon: "rates", href: "/rates" },
  gold: { icon: "rates", href: "/rates" },
  petrol: { icon: "ride", href: "/rates" },
  cricket: { icon: "cricket", href: "/cricket" },
  board: { icon: "board", href: "/board" },
  holiday: { icon: "holidays", href: "/calendar" },
  hijri: { icon: "holidays", href: "/calendar" },
  quran: { icon: "quran", href: "/quran#khatam" },
  news: { icon: "news", href: "/news" },
  business: { icon: "business", href: "/business" },
  transport: { icon: "transport", href: "/transport" },
  numbers: { icon: "numbers", href: "/numbers" },
  food: { icon: "food", href: "/food" },
};

/** A saved list, checked: only known cards, each once. */
export const cleanCards = (x: unknown): CardKey[] | null => {
  if (!Array.isArray(x)) return null;
  const known = new Set<string>(ALL_CARDS);
  return [...new Set(x.filter((k): k is CardKey => typeof k === "string" && known.has(k)))];
};
