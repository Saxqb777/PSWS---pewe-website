import type { MetadataRoute } from "next";
import { SECTIONS, COUNTRY_LIST } from "@/lib/i18n/logistics";
import { CALCS } from "@/lib/logistics/calc";
import { SOPS } from "@/lib/logistics/res/sops";
import { LEVELS } from "@/lib/logistics/res/academy";

/**
 * The public pages Google may list, at pewe-psws.com/sitemap.xml.
 *
 * Only pages anyone can open and that ask to be indexed: never the office,
 * the board (it names families), the numbers, the meeting pages or a
 * shared link. robots.ts points search engines here.
 */
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pewe-psws.com";

type F = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

const PAGES: [path: string, priority: number, often: F][] = [
  ["/", 1, "hourly"],
  ["/namaz", 0.9, "daily"],
  ["/bus", 0.8, "weekly"],
  ["/business", 0.8, "weekly"],
  ["/about", 0.8, "monthly"],
  ["/give", 0.7, "monthly"],
  ["/zakat", 0.7, "monthly"],
  ["/card", 0.7, "monthly"],
  ["/history", 0.7, "yearly"],
  ["/food", 0.6, "daily"],
  ["/yojana", 0.8, "weekly"],
  ["/panchayat", 0.7, "monthly"],
  ["/docs", 0.7, "monthly"],
  ["/village", 0.6, "monthly"],
  ["/works", 0.6, "monthly"],
  ["/accounts", 0.6, "monthly"],
  ["/news", 0.6, "hourly"],
  ["/rates", 0.6, "daily"],
  ["/weather", 0.6, "hourly"],
  ["/air", 0.5, "hourly"],
  ["/calendar", 0.5, "monthly"],
  ["/quran", 0.6, "monthly"],
  ["/cricket", 0.5, "daily"],
  ["/travel", 0.5, "monthly"],
  ["/property", 0.5, "monthly"],
  ["/learn", 0.4, "monthly"],
  ["/music", 0.4, "monthly"],
  ["/social", 0.4, "monthly"],
  ["/world", 0.4, "monthly"],
  ["/walk", 0.4, "monthly"],
  ["/privacy", 0.3, "yearly"],
  ["/logistics", 0.6, "weekly"],
  ["/logistics/live", 0.4, "daily"],
  ["/logistics/countries", 0.5, "monthly"],
  ["/logistics/tools", 0.5, "monthly"],
  ["/logistics/tools/gulf", 0.4, "weekly"],
  ...CALCS.map((c): [string, number, "monthly"] => [`/logistics/tools/${c.slug}`, 0.4, "monthly"]),
  ["/logistics/downloads", 0.5, "monthly"],
  ["/logistics/downloads/emails", 0.4, "monthly"],
  ...SOPS.map((x): [string, number, "monthly"] => [`/logistics/downloads/sop/${x.slug}`, 0.4, "monthly"]),
  ["/logistics/academy", 0.5, "monthly"],
  ...LEVELS.map((x): [string, number, "monthly"] => [`/logistics/academy/${x.slug}`, 0.4, "monthly"]),
  ["/logistics/academy/cases", 0.4, "monthly"],
  ["/logistics/academy/interview", 0.4, "monthly"],
  ["/logistics/glossary", 0.5, "monthly"],
  ["/logistics/links", 0.4, "monthly"],
  ...SECTIONS.map((k): [string, number, "monthly"] => [`/logistics/${k}`, 0.5, "monthly"]),
  ...COUNTRY_LIST.map((c): [string, number, "monthly"] => [`/logistics/countries/${c}`, 0.5, "monthly"]),
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PAGES.map(([path, priority, changeFrequency]) => ({
    url: SITE + (path === "/" ? "" : path),
    lastModified: now,
    changeFrequency,
    priority,
  }));
}
