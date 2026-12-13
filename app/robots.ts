import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pewe-psws.com";

/**
 * Everything is open to crawlers except the old minutes link, the Pewe
 * board, whose posts name families, the office, which is for the
 * committee alone, and the meeting pages, which list who is coming.
 * The sitemap (app/sitemap.ts) lists the public pages.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/minutes", "/og-preview", "/preview", "/erp", "/board", "/meet"] },
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
