/**
 * The members' gate.
 *
 * The site's front page is open to anyone. Everything behind it is still
 * being built, so it is held behind one shared password that the committee
 * passes around.
 *
 * THE PASSWORD IS NEVER STORED IN THIS REPOSITORY. This repository is
 * public, so a password written here would be readable by anyone and the
 * gate would protect nothing. The password lives only in SITE_PASSWORD in
 * the Vercel project settings; when it is not set, the gate stays shut.
 * It can be changed at any time without a commit.
 */

export const GATE_COOKIE = "psws_gate";

/** Hex SHA-256. Web Crypto, so this runs in middleware and in a route alike. */
export async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** What a valid cookie must equal. From the environment when it is set. */
export async function expectedDigest(): Promise<string> {
  const fromEnv = process.env.SITE_PASSWORD;
  // no password set: nothing opens the gate (a digest of a password can never be empty)
  return fromEnv ? sha256(fromEnv) : "";
}

/** Length-independent, constant-time-ish comparison of two hex digests. */
export function digestsMatch(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Paths anyone may open without the password: the front page (which decides
 * for itself what to show), the gate itself, and the public pages.
 */
export function isOpenPath(pathname: string): boolean {
  if (pathname === "/") return true;
  // preview only: the v3 office prototype (sample data, one static page)
  if (pathname === "/office-v3.html") return true;
  // the public website
  if (["/about", "/works", "/projects", "/give", "/accounts", "/members", "/request", "/news", "/board", "/board/send", "/board/marriages", "/business", "/numbers", "/namaz", "/bus", "/village", "/calendar", "/rates", "/cricket", "/music", "/quran", "/learn", "/history", "/social", "/zakat", "/property", "/world", "/travel", "/transport", "/walk", "/food", "/yojana", "/yojana/poster", "/panchayat", "/docs", "/gulf", "/card", "/weather", "/air", "/privacy"].includes(pathname)) return true;
  // Shipping & Clearance: the hub, its rooms, a section or a country, a topic's short link, a calculator, an SOP,
  // a download (.xlsx, .docx) and the academy; each page checks its own address
  if (pathname === "/logistics" || /^\/logistics(\/[a-z0-9][a-z0-9-]{0,39}){1,3}(\.xlsx|\.docx)?$/.test(pathname)) return true;
  // one business's own page, and its photos; the page and the route check the business is up
  if (/^\/business\/(photo\/)?[0-9]{1,9}$/.test(pathname)) return true;
  // a driver's visiting card on Transport, and its picture; the page and the route check the listing is up
  if (/^\/transport\/card\/[0-9]{1,9}(\/image)?$/.test(pathname)) return true;
  // a PSWS business card, opened by its own link; the page checks the card was made
  if (/^\/card\/[a-z0-9]{8}(\/vcf)?$/.test(pathname)) return true;
  // a collection link shared on WhatsApp, and a giver's own link back to it; the page checks the collection
  if (/^\/c\/[a-z0-9]{6}(\/[a-z0-9]{12})?$/.test(pathname)) return true;
  // the helper that keeps pages for no internet
  if (pathname === "/sw.js") return true;
  // the panchang PDFs on the Calendar page, and the Board's exam timetables
  if (pathname.startsWith("/calendars/") || pathname.startsWith("/exams/")) return true;
  // what a phone needs to keep Pewe on its home screen
  if (pathname === "/manifest.webmanifest" || pathname.startsWith("/erp/icons/")) return true;
  // a photo or a PDF on a post that is up on the board; the route itself checks the post is up
  if (pathname.startsWith("/board/file/")) return true;
  if (pathname === "/enter" || pathname === "/api/enter") return true;
  // the search box, the Pewe chat and the Community Khatam, used from the public pages; each route limits itself
  if (pathname === "/api/find" || pathname === "/api/letter" || pathname === "/chat" || pathname.startsWith("/api/chat") || pathname === "/api/khatam") return true;
  // a khatam group, opened by its own link, and its list of juz; the page and the route check the group
  if (/^\/quran\/g\/[a-z0-9]{8}$/.test(pathname) || /^\/api\/khatam\/g(\/[a-z0-9]{8})?$/.test(pathname)) return true;
  // the morning job (reminders, cricket, monthly rates): Vercel calls it with the project's secret, which the route checks itself
  if (pathname === "/api/cron/daily") return true;
  // the morning note to phones that asked for it: the same secret, checked by the route
  if (pathname === "/api/cron/morning") return true;
  // an old link to the minutes, shared on WhatsApp: the page only sends it on to the office sign-in
  if (pathname === "/minutes") return true;
  // The details form is opened from a WhatsApp link, so members are not sent
  // hunting for a password to fill it. Its report is held, like everything else.
  if (pathname === "/kyc" || pathname === "/api/kyc") return true;
  // The private preview link for the new front page checks its own key.
  if (pathname === "/preview") return true;
  // The office has its own sign-in: everyone there has a login of their own.
  if (pathname === "/erp" || pathname.startsWith("/erp/")) return true;
  // A vote is shared by link with the members who vote on it.
  if (pathname.startsWith("/vote/")) return true;
  // A meeting is shared by link with the members it calls; its pages check the meeting, the organiser's its own key.
  if (pathname.startsWith("/meet/")) return true;
  return false;
}
