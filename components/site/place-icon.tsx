/**
 * A small line picture for each place on the site: on the front page's
 * titles and on the menu's tiles. The same thin stroke as the bottom bar.
 */

export type IconName =
  | "home" | "board" | "numbers" | "request" | "give" | "namaz" | "bus" | "rates" | "holidays" | "cricket" | "news"
  | "marriages" | "send" | "about" | "works" | "accounts" | "members" | "quran" | "music" | "learn" | "work" | "village"
  | "weather" | "papers" | "facebook" | "history" | "social";

const PATHS: Record<IconName, React.ReactNode> = {
  home: <path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5" />,
  board: (
    <>
      <rect x="3.5" y="5" width="17" height="14" />
      <path d="M12 2.5V5M7 10h10M7 14h6" />
    </>
  ),
  numbers: <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z" />,
  request: (
    <>
      <path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14" />
      <path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" />
      <path d="m2 13 6 6" />
    </>
  ),
  give: (
    <>
      <path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16" />
      <path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" />
      <path d="m2 15 6 6" />
      <path d="M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z" />
    </>
  ),
  // the crescent and a star: the time to pray
  namaz: (
    <>
      <path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5 7 7 0 0 1-6-14.5Z" />
      <path d="m18 5 .7 1.6 1.7.2-1.3 1.1.4 1.7-1.5-.9-1.5.9.4-1.7-1.3-1.1 1.7-.2Z" />
    </>
  ),
  bus: (
    <>
      <rect x="5" y="3.5" width="14" height="15" rx="2" />
      <path d="M5 11h14M8 18.5V21M16 18.5V21M8.5 15h.01M15.5 15h.01M8 6.5h8" />
    </>
  ),
  rates: <path d="M7 5h10M7 9h10M9 5c3.5 0 5.5 1.5 5.5 4s-2 4-5.5 4H7.5L15 20" />,
  holidays: (
    <>
      <rect x="3.5" y="5" width="17" height="15" />
      <path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2" />
    </>
  ),
  cricket: (
    <>
      <path d="m14 3 7 7-9.5 9.5a2.5 2.5 0 0 1-3.5 0L4.5 16a2.5 2.5 0 0 1 0-3.5Z" />
      <path d="M17.5 6.5 21 3" />
      <circle cx="5.5" cy="5.5" r="2.5" />
    </>
  ),
  news: (
    <>
      <path d="M4 5h13v14H6a2 2 0 0 1-2-2Z" />
      <path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4" />
    </>
  ),
  papers: (
    <>
      <path d="M4 5h13v14H6a2 2 0 0 1-2-2Z" />
      <path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 12.5h7M7 16h4" />
    </>
  ),
  marriages: (
    <>
      <circle cx="9" cy="14" r="5.5" />
      <circle cx="15" cy="14" r="5.5" />
      <path d="m10.5 4 1.5-1.5L13.5 4 12 6Z" />
    </>
  ),
  send: (
    <>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16Z" />
      <path d="m13.5 6.5 4 4" />
    </>
  ),
  about: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </>
  ),
  works: (
    <>
      <path d="M12 3 3 8l9 5 9-5Z" />
      <path d="m3 12.5 9 5 9-5M3 16.5l9 5 9-5" />
    </>
  ),
  accounts: <path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6M20 16v-9" />,
  members: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" />
    </>
  ),
  quran: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  music: (
    <>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </>
  ),
  learn: (
    <>
      <path d="m12 4 10 5-10 5L2 9Z" />
      <path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v5" />
    </>
  ),
  work: <path d="M14.5 6.5a4 4 0 0 0 5 5l-9 9a2.1 2.1 0 0 1-3-3l9-9a4 4 0 0 1-2-2Zm0 0L17 4" />,
  village: (
    <>
      <path d="M2.5 20h19M4.5 20v-7l5-4 5 4v7M8 20v-4h3v4" />
      <path d="M18 20v-8M18 12c-2-.5-3.5-2-3.5-3.5M18 12c2-.5 3.5-2 3.5-3.5M18 12V8.5" />
    </>
  ),
  weather: (
    <>
      <circle cx="9" cy="9" r="3.5" />
      <path d="M9 2.5v1.5M2.5 9H4M4.4 4.4l1 1M13.6 4.4l-1 1M8 20h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.5 2A2.5 2.5 0 0 0 8 20Z" />
    </>
  ),
  facebook: <path d="M14 21v-8h3l.5-3.5H14V7.5c0-1 .4-1.8 1.8-1.8H18V2.6a24 24 0 0 0-2.7-.1C12.6 2.5 11 4 11 7v2.5H8V13h3v8Z" />,
  // three dots joined: pages and groups
  social: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="m8.2 10.8 7.6-4.1M8.2 13.2l7.6 4.1" />
    </>
  ),
  // a scroll: the village's history
  history: (
    <>
      <path d="M6 4h11a2 2 0 0 1 2 2v12a2.5 2.5 0 0 1-2.5 2.5H6.5A2.5 2.5 0 0 1 4 18v-1h11v1a2.5 2.5 0 0 0 2.5 2.5" />
      <path d="M6 4a2 2 0 0 0-2 2v1h2M8.5 9h6.5M8.5 12.5h6.5" />
    </>
  ),
};

export function PlaceIcon({ name, size = 16, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
