/**
 * Small line pictures for the things inside the pages (not the places,
 * which have PlaceIcon): the five namaz, the calendar and the clock, the
 * book, and each kind of post on the board. The same thin stroke as the
 * rest of the site, so every row has its own little mark.
 */

export type ThingName =
  | "fajr" | "zuhr" | "asr" | "maghrib" | "isha"
  | "calendar" | "clock" | "plane" | "book" | "bookmark" | "khatam" | "dua"
  | "rings" | "briefcase" | "cap" | "tag" | "hand" | "phone" | "lost" | "scheme" | "drop" | "trophy" | "wrench"
  | "sack" | "idcard" | "shop" | "paper" | "people" | "society";

const sunUp = <path d="M3 18h18M7 18a5 5 0 0 1 10 0" />;

const PATHS: Record<ThingName, React.ReactNode> = {
  // dawn: the sun not yet over the hill, a light line above
  fajr: (
    <>
      {sunUp}
      <path d="M12 6v3M5.6 9.6l1.6 1.6M18.4 9.6l-1.6 1.6M9 21h6" />
    </>
  ),
  // noon: the sun high, all its rays
  zuhr: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
  // afternoon: the sun lower, a long shadow
  asr: (
    <>
      <circle cx="15" cy="9" r="3.5" />
      <path d="M15 3v1.5M20.5 9H22M19 5l1-1M3 20h18M6 20l4-6" />
    </>
  ),
  // sunset: half the sun on the hill, going down
  maghrib: (
    <>
      {sunUp}
      <path d="M12 7v4m0 0-2-2m2 2 2-2M9 21h6" />
    </>
  ),
  // night: the crescent
  isha: <path d="M19 15.5A8 8 0 0 1 8.5 5a8 8 0 1 0 10.5 10.5Z" />,
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1" />
      <path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  plane: <path d="M21 15.5 13.5 11V5a1.5 1.5 0 0 0-3 0v6L3 15.5V17l7.5-2.2v4.4L8.5 20.6V22l3.5-1 3.5 1v-1.4l-2-1.4v-4.4L21 17Z" />,
  // an open book
  book: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  bookmark: <path d="M6.5 3.5h11v17l-5.5-4-5.5 4Z" />,
  // the thirty: a ring cut in pieces
  khatam: (
    <>
      <circle cx="12" cy="12" r="8" strokeDasharray="3 1.6" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  // two hands raised in dua
  dua: (
    <>
      <path d="M8 21v-4.5L5 12V7a1 1 0 0 1 2 0v4M8 16.5 10.5 13V5a1 1 0 0 1 2 0v8" />
      <path d="M16 21v-4.5l3-4.5V7a1 1 0 0 0-2 0v4M16 16.5 13.5 13" />
    </>
  ),
  rings: (
    <>
      <circle cx="9" cy="14" r="5" />
      <circle cx="15" cy="14" r="5" />
      <path d="m8 5 1-2h0l1 2" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="1" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12.5h18" />
    </>
  ),
  cap: (
    <>
      <path d="m2.5 9 9.5-4.5L21.5 9 12 13.5Z" />
      <path d="M6.5 11v4.5c1.5 1.5 3.5 2 5.5 2s4-.5 5.5-2V11M21.5 9v5" />
    </>
  ),
  tag: (
    <>
      <path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9Z" />
      <circle cx="8" cy="8" r="1.4" />
    </>
  ),
  hand: (
    <>
      <path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14" />
      <path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" />
      <path d="m2 13 6 6" />
    </>
  ),
  phone: <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z" />,
  lost: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5M9 8.5a1.6 1.6 0 1 1 2.2 1.5c-.5.2-.7.6-.7 1.1M10.5 13.2v.1" />
    </>
  ),
  scheme: (
    <>
      <path d="M6 3.5h8l4 4v13H6Z" />
      <path d="M14 3.5v4h4M9 14l2 2 4-4.5" />
    </>
  ),
  drop: <path d="M12 3.5s6 6.6 6 11a6 6 0 0 1-12 0c0-4.4 6-11 6-11Z" />,
  trophy: (
    <>
      <path d="M8 4h8v5a4 4 0 0 1-8 0Z" />
      <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7M9.5 17h5v3" />
    </>
  ),
  wrench: <path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 1-2-2Zm0 0L17 4" />,
  // a sack of grain, tied at the top
  sack: (
    <>
      <path d="M9 6.5c-3 2.5-5 6-5 9 0 3 2.5 4.5 8 4.5s8-1.5 8-4.5c0-3-2-6.5-5-9" />
      <path d="M8.5 4h7l-1.5 2.5h-4ZM9 6.5h6" />
    </>
  ),
  idcard: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="1" />
      <circle cx="8.5" cy="11" r="2" />
      <path d="M5.5 16c.5-1.5 1.6-2.3 3-2.3s2.5.8 3 2.3M14 10h4M14 13.5h3" />
    </>
  ),
  // a shop front with its awning
  shop: (
    <>
      <path d="M3.5 9.5 5 4.5h14l1.5 5M3.5 9.5c0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5c0 1.4 1.1 2.5 2.5 2.5h2c1.4 0 2.5-1.1 2.5-2.5 0 1.4 1.1 2.5 2.5 2.5s2.5-1.1 2.5-2.5" />
      <path d="M5 12v8h14v-8M10 20v-4.5h4V20" />
    </>
  ),
  paper: (
    <>
      <path d="M5 4.5h11l3 3v12H5Z" />
      <path d="M8 9h8M8 12.5h8M8 16h5" />
    </>
  ),
  people: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19.5c.5-3 2.7-5 5.5-5s5 2 5.5 5" />
      <circle cx="17" cy="9" r="2.3" />
      <path d="M16 14.6c2.6-.2 4.2 1.6 4.6 4.4" />
    </>
  ),
  // the Society: a building with its arches
  society: (
    <>
      <path d="M3 20h18M4.5 20V10L12 5l7.5 5v10" />
      <path d="M8.5 20v-4a1.5 1.5 0 0 1 3 0v4M12.5 20v-4a1.5 1.5 0 0 1 3 0v4M10.5 10.5h3" />
    </>
  ),
};

export function ThingIcon({ name, size = 18, className }: { name: ThingName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {PATHS[name]}
    </svg>
  );
}

/** Each kind of post on the board, by its mark. */
export const KIND_ICON: Record<string, ThingName> = {
  marriage: "rings",
  death: "dua",
  function: "people",
  news: "paper",
  vacancy: "briefcase",
  seeking: "briefcase",
  graduate: "cap",
  sale: "tag",
  wanted: "hand",
  directory: "phone",
  lost: "lost",
  scheme: "scheme",
  blood: "drop",
  tournament: "trophy",
  work: "wrench",
  ration: "sack",
  licence: "idcard",
  business: "shop",
};
