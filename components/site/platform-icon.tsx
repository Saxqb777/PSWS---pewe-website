import type { Platform } from "@/lib/social";

/** A small mark for each platform, in the same thin line as the site's other icons. */
const MARKS: Record<Platform, React.ReactNode> = {
  facebook: <path d="M14 21v-8h3l.5-3.5H14V7.5c0-1 .4-1.8 1.8-1.8H18V2.6a24 24 0 0 0-2.7-.1C12.6 2.5 11 4 11 7v2.5H8V13h3v8Z" />,
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9 5 3-5 3Z" fill="currentColor" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M4 20.5 5.3 16A8.5 8.5 0 1 1 8.4 19.2Z" />
      <path d="M9 8.5c0 3.5 2.8 6.5 6.5 6.5l.8-1.6-2-1-1 1a4 4 0 0 1-2.7-2.7l1-1-1-2Z" />
    </>
  ),
  x: <path d="M4 4l16 16M20 4 4 20" />,
  other: (
    <>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
      <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </>
  ),
};

export function PlatformIcon({ platform, size = 18 }: { platform: Platform; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {MARKS[platform]}
    </svg>
  );
}
