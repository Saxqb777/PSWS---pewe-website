/** The office icons: one line weight, drawn on a 24 grid, coloured by the text round them. */

const PATHS = {
  home: <><path d="M3.5 10.5 12 3.5l8.5 7V20a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" /></>,
  rupee: <><path d="M6.5 4h11M6.5 8.5h11M9.5 4c3.4 0 5.5 1.6 5.5 4.5S12.9 13 9.5 13h-3l8 7.5" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  heart: <><path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z" /></>,
  grid: <><rect x="4" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" /></>,
  in: <><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" /></>,
  out: <><path d="M12 15.5V4.5M7 9l5-5 5 5M5 20h14" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.4-4.4" /></>,
  mega: <><path d="M4 10v4h3l8.5 4.5v-13L7 10z" /><path d="M18.5 9.2a4 4 0 0 1 0 5.6" /></>,
  pen: <><path d="M4 20h4L19 9l-4-4L4 16z" /><path d="m13.5 6.5 4 4" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6.3 6.5-6.3s6.5 2.7 6.5 6.3M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20c0-2.6-1.5-4.8-3.8-5.8" /></>,
  useradd: <><circle cx="10" cy="8" r="3.6" /><path d="M3.5 20c0-3.6 2.9-6.4 6.5-6.4 1.3 0 2.5.3 3.5.9M18.5 14v6M15.5 17h6" /></>,
  cal: <><rect x="4" y="5.5" width="16" height="14.5" rx="2.2" /><path d="M4 10.5h16M9 3.5v4M15 3.5v4" /></>,
  bank: <><path d="M3.5 9.5 12 4l8.5 5.5M5.5 10v7.5M9.8 10v7.5M14.2 10v7.5M18.5 10v7.5M3.5 20h17" /></>,
  swap: <><path d="M4 8h14l-3.5-3.5M20 16H6l3.5 3.5" /></>,
  check: <><path d="m5 12.5 4.5 4.5L19 7.5" /></>,
  chev: <><path d="m9.5 6 6 6-6 6" /></>,
  back: <><path d="m14.5 6-6 6 6 6" /></>,
  wa: <><path d="M4 20.5 5.3 16.6A8.3 8.3 0 1 1 8.4 19.5z" /><path d="M9 9.2c0 3 2.6 5.8 5.8 5.8l1.2-1.6-1.9-.9-.9.9a4 4 0 0 1-2.6-2.6l.9-.9-.9-1.9z" /></>,
  undo: <><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></>,
  bell: <><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.7 1.8H4.3z" /><path d="M10 21h4" /></>,
  gear: <><circle cx="12" cy="12" r="3.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></>,
  receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
  globe: <><circle cx="12" cy="12" r="8.8" /><path d="M3.2 12h17.6M12 3.2c2.8 3 2.8 14.6 0 17.6M12 3.2c-2.8 3-2.8 14.6 0 17.6" /></>,
  letter: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4 7 8 6 8-6" /></>,
  book: <><path d="M5 4.5h10.5a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z" /><path d="M5 17a3 3 0 0 1 3-3h10.5M9 8.5h6" /></>,
  chart: <><path d="M4 20V4M4 20h16M8.5 16v-4M12.5 16V8M16.5 16v-6" /></>,
  family: <><path d="M3.5 11 12 4l8.5 7" /><path d="M5.5 9.5V20h13V9.5" /><circle cx="12" cy="13" r="2" /><path d="M9 20c0-1.8 1.3-3.3 3-3.3s3 1.5 3 3.3" /></>,
  tools: <><path d="M14.5 6.5a4 4 0 0 0 5 5L12 19a2.1 2.1 0 0 1-3-3z" /><path d="m5 5 4 4M4 8l4-4" /></>,
  month: <><rect x="4" y="5.5" width="16" height="14.5" rx="2.2" /><path d="M4 10.5h16M9 3.5v4M15 3.5v4M8.5 14.5h3" /></>,
  hand: <><path d="M7 11V6.5a1.5 1.5 0 0 1 3 0V11M10 10V5a1.5 1.5 0 0 1 3 0v5M13 10V6a1.5 1.5 0 0 1 3 0v6" /><path d="M16 9.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5a6 6 0 0 1-5-2.7L4 14.6a1.5 1.5 0 0 1 2.4-1.8L7 13.6" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  info: <><circle cx="12" cy="12" r="8.8" /><path d="M12 11v5.5M12 7.6v.2" /></>,
  shield: <><path d="M12 3.5 19 6v6c0 4.4-3 7.4-7 8.5-4-1.1-7-4.1-7-8.5V6z" /><path d="m9 12 2.2 2.2L15.5 10" /></>,
  history: <><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.7" /><path d="M4 4v4.7h4.7M12 8v4.5l3 2" /></>,
  user: <><circle cx="12" cy="8.5" r="4" /><path d="M4.5 20.5c0-4 3.4-7 7.5-7s7.5 3 7.5 7" /></>,
  x: <><path d="M6 6l12 12M18 6 6 18" /></>,
  ticket: <><path d="M3.5 8a2 2 0 0 0 0 8v2.5h17V16a2 2 0 0 1 0-8V5.5h-17z" /><path d="M14 6v12" strokeDasharray="2 2.5" /></>,
  cash: <><rect x="2.5" y="6" width="19" height="12" rx="2" /><circle cx="12" cy="12" r="2.6" /><path d="M6 9.5v5M18 9.5v5" /></>,
  clock: <><circle cx="12" cy="12" r="8.8" /><path d="M12 7.5V12l3 2" /></>,
  moon: <><path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z" /></>,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {PATHS[name]}
    </svg>
  );
}
