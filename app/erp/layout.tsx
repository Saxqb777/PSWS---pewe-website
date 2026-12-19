import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import styles from "@/components/erp/erp.module.css";
import { VIEW_BOOT } from "@/components/erp/view-prefs";
import { OfficeLang } from "@/components/erp/office-lang";
// the website's own letters (Mukta for Marathi and Hindi, Teko for amounts), self-hosted
import "../live-fonts.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "PSWS Office", template: "%s · PSWS Office" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

/** Everything under /erp: the office, and the pages for signing in to it. */
export default function ErpLayout({ children }: { children: React.ReactNode }) {
  // data-office: the site-wide press look (app/globals.css) leaves the office as it is
  return (
    <div className={`${styles.erp} ${inter.variable}`} data-office="" suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: VIEW_BOOT }} />
      {children}
      <OfficeLang />
    </div>
  );
}
