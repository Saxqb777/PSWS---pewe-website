import { NextResponse, type NextRequest } from "next/server";
import { GATE_COOKIE, expectedDigest, digestsMatch, isOpenPath } from "@/lib/gate";
import { LANG_COOKIE, isLang } from "@/lib/lang";

/** Pages that exist but are only for the committee: these still ask for the shared password. */
const PRIVATE = /^\/(login|kyc|og-preview|preview|api)(\/|$)/;

/** The office, the gate and the votes are in English; every other page follows the reader's language. */
const ENGLISH_ONLY = /^\/(erp|enter|vote|minutes|api|kyc)(\/|$)/;

/**
 * Holds everything but the front page behind the committee's shared
 * password while the rest of the site is being built.
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  // The site lives only at pewe-psws.com. Any vercel.app address (the old one, or a build's own)
  // sends the reader to the same page there. /api stays, so the daily jobs keep running.
  const host = (req.headers.get("host") ?? "").toLowerCase();
  // A preview build (a new design being tried) keeps its own address, so it can be tested there.
  if (host.endsWith(".vercel.app") && !pathname.startsWith("/api/") && process.env.VERCEL_ENV !== "preview") {
    return NextResponse.redirect(new URL(pathname + search, "https://pewe-psws.com"), 308);
  }

  // A site set up for one vote (VOTE_ONLY=water) shows that vote and nothing else.
  const only = process.env.VOTE_ONLY;
  if (only && !pathname.startsWith("/vote/")) {
    const to = req.nextUrl.clone();
    to.pathname = `/vote/${only}`;
    to.search = "";
    return NextResponse.redirect(to);
  }

  // The page's language, told to the whole page (its <html>, the bars, the menu, the footer):
  // ?lang= in a link first, and it is kept for the next pages; then the reader's last choice.
  const fromLink = req.nextUrl.searchParams.get("lang");
  const kept = req.cookies.get(LANG_COOKIE)?.value;
  const english = ENGLISH_ONLY.test(pathname);
  const lang = english ? "en" : isLang(fromLink) ? fromLink : isLang(kept) ? kept : "en";
  const go = (extra?: Record<string, string>) => {
    const h = new Headers(req.headers);
    h.set("x-pewe-lang", lang);
    for (const [k, v] of Object.entries(extra ?? {})) h.set(k, v);
    const res = NextResponse.next({ request: { headers: h } });
    if (!english && isLang(fromLink) && fromLink !== kept) {
      res.cookies.set(LANG_COOKIE, fromLink, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    }
    return res;
  };

  if (isOpenPath(pathname)) {
    // the office and the portal sign people in themselves; they need to know where the person was going
    if (pathname.startsWith("/erp")) return go({ "x-erp-path": pathname + search });
    return go();
  }

  const cookie = req.cookies.get(GATE_COOKIE)?.value ?? "";
  if (cookie && digestsMatch(cookie, await expectedDigest())) {
    return go();
  }

  // An address no public page has (a typo, an old link): Pewe's own "page not found",
  // never the password box. Sent to an address that has no page, so nothing private can show.
  if (!PRIVATE.test(pathname)) {
    const h = new Headers(req.headers);
    h.set("x-pewe-lang", lang);
    const to = req.nextUrl.clone();
    to.pathname = "/__no-such-page";
    to.search = "";
    return NextResponse.rewrite(to, { request: { headers: h } });
  }

  const gate = req.nextUrl.clone();
  gate.pathname = "/enter";
  gate.search = "";
  // Remember where they were headed, so the password takes them there.
  gate.searchParams.set("next", pathname + search);
  return NextResponse.redirect(gate);
}

export const config = {
  // Everything except Next's own assets, the image, map-data and village-list folders, the site icons and the share picture.
  matcher: [
    "/((?!_next/static|_next/image|images/|map/|villages/|fonts/|favicon|icon|apple-icon|og.jpg|robots.txt|sitemap.xml).*)",
  ],
};
