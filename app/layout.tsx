import type { Metadata, Viewport } from "next";
import { Newsreader, IBM_Plex_Sans, IBM_Plex_Mono, Teko, Tiro_Devanagari_Marathi, Noto_Naskh_Arabic } from "next/font/google";
import { SOCIETY } from "@/lib/site";
import { GreetingPicker } from "@/components/site/greeting";
import { DualScreen } from "@/components/site/dual-screen";
import { WhatsNew } from "@/components/site/whats-new";
import { NavFeel } from "@/components/site/nav-feel";
import { PrintIfAsked } from "@/components/print-if-asked";
import { TEXT_SIZE_BOOT } from "@/lib/text-size";
import { HTML_LANG, RTL } from "@/lib/lang";
import { pageLang } from "@/lib/lang-server";
import { THEME_COLOR } from "@/lib/palette";
import "./globals.css";
import "./tokens.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
  // not fetched ahead: the front page has its own letters (app/live-fonts.css); the other pages load these as they draw
  preload: false,
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-sans",
  display: "swap",
  // not fetched ahead: the front page has its own letters (app/live-fonts.css); the other pages load these as they draw
  preload: false,
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
  // not fetched ahead: the front page has its own letters (app/live-fonts.css); the other pages load these as they draw
  preload: false,
});

/** The numbers of the village's own boards: the namaz board, the date, the clock, the bus. */
const teko = Teko({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-teko",
  display: "swap",
  // not fetched ahead: the front page has its own letters (app/live-fonts.css); the other pages load these as they draw
  preload: false,
});

const tiroMarathi = Tiro_Devanagari_Marathi({
  subsets: ["devanagari", "latin"],
  weight: ["400"],
  variable: "--font-tiro-marathi",
  display: "swap",
  // not fetched ahead: the front page has its own letters (app/live-fonts.css); the other pages load these as they draw
  preload: false,
});

// Arabic, the sixth language: a plain Naskh for reading (the Quran keeps its own face)
const naskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600"],
  variable: "--font-naskh",
  display: "swap",
  preload: false,
  // Arabic letters only: Latin and numbers on an Arabic page fall through to the site's own face
  adjustFontFallback: false,
});

/**
 * The site's own address, pewe-psws.com. Link previews need absolute URLs,
 * so this has to be right; NEXT_PUBLIC_SITE_URL overrides it. Any vercel.app
 * address sends the reader here (middleware.ts).
 */
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pewe-psws.com";

const DESCRIPTION =
  "Pewe Social Welfare Society — a registered welfare society of the village of Pewe, Taluka Guhagar, District Ratnagiri. Village projects, Zakat and welfare, and a published account of every rupee.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SOCIETY.name} — Pewe, Guhagar, Ratnagiri`,
    template: `%s · ${SOCIETY.shortName}`,
  },
  description: DESCRIPTION,
  applicationName: SOCIETY.name,
  // Google Search Console's ownership check: the code it gives is set as GOOGLE_SITE_VERIFICATION on Vercel
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION } } : {}),
  keywords: [
    "Pewe", "Pewe Social Welfare Society", "PSWS", "Guhagar", "Ratnagiri",
    "Konkan", "village welfare society", "Zakat", "Maharashtra",
  ],
  openGraph: {
    type: "website",
    siteName: SOCIETY.name,
    title: `${SOCIETY.name} — Pewe, Guhagar, Ratnagiri`,
    description: DESCRIPTION,
    locale: "en_IN",
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: `${SOCIETY.name}, Pewe, Taluka Guhagar, District Ratnagiri`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SOCIETY.name} — Pewe, Guhagar, Ratnagiri`,
    description: DESCRIPTION,
    images: ["/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // the whole page is told its language and direction, so Urdu reads right to left from the bar down
  const lang = await pageLang();
  return (
    <html
      lang={HTML_LANG[lang]}
      dir={RTL[lang] ? "rtl" : "ltr"}
      // a new page opens at its top at once (the smooth scroll is kept for jumps within a page)
      data-scroll-behavior="smooth"
      className={`${newsreader.variable} ${plexSans.variable} ${plexMono.variable} ${teko.variable} ${tiroMarathi.variable} ${naskh.variable}`}
    >
      <head>
        {/* the reader's text size, before the page is drawn */}
        <script dangerouslySetInnerHTML={{ __html: TEXT_SIZE_BOOT }} />
      </head>
      <body>
        {children}
        <GreetingPicker />
        <DualScreen />
        <WhatsNew />
        <NavFeel />
        <PrintIfAsked />
      </body>
    </html>
  );
}
