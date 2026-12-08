import type { Sky } from "@/lib/erp/weather";

/** The sky in a few strokes, in the same line as the site's other small pictures: no coloured emoji. */
export function SkyIcon({ sky, size = 24 }: { sky: Sky; size?: number }) {
  const sun = (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
    </>
  );
  const cloud = <path d="M7 18.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 18.5Z" />;
  const parts: Record<Sky, React.ReactNode> = {
    clear: sun,
    partly: (
      <>
        <circle cx="8.5" cy="8.5" r="3" />
        <path d="M8.5 2.5v1.4M2.5 8.5h1.4M4.3 4.3l1 1M12.7 4.3l-1 1" />
        <path d="M9 19.5h8.5a3.4 3.4 0 0 0 .3-6.8 4.6 4.6 0 0 0-8.9 1.3A2.8 2.8 0 0 0 9 19.5Z" />
      </>
    ),
    cloudy: cloud,
    mist: <path d="M4 8h16M2.5 12h14M6 16h15M4 20h12" />,
    drizzle: (
      <>
        <path d="M7 15h10a3.6 3.6 0 0 0 .3-7.2A5 5 0 0 0 7.7 9.3 2.9 2.9 0 0 0 7 15Z" />
        <path d="M8.5 18.5v.5M12 18.5v.5M15.5 18.5v.5M10.2 21v.5M13.8 21v.5" />
      </>
    ),
    rain: (
      <>
        <path d="M7 14.5h10a3.6 3.6 0 0 0 .3-7.2A5 5 0 0 0 7.7 8.8 2.9 2.9 0 0 0 7 14.5Z" />
        <path d="m8.5 17-1 3M12 17l-1 3M15.5 17l-1 3" />
      </>
    ),
    storm: (
      <>
        <path d="M7 14.5h10a3.6 3.6 0 0 0 .3-7.2A5 5 0 0 0 7.7 8.8 2.9 2.9 0 0 0 7 14.5Z" />
        <path d="m12.5 14.5-2 3.5h3l-2 3.5" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {parts[sky]}
    </svg>
  );
}
