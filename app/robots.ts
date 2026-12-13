import type { MetadataRoute } from "next";

/**
 * Everything is open to crawlers except the pages that name members of
 * the committee, which are shared by link, not found by search, the Pewe
 * board, whose posts name families, the office, which is for the
 * committee alone, and the meeting pages, which list who is coming.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/minutes", "/mom", "/og-preview", "/preview", "/erp", "/board", "/meet"] },
  };
}
