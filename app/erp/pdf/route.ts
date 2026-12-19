import type { NextRequest } from "next/server";
import { ipHash } from "@/lib/erp/enquiry";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// starting the browser, drawing the page and making the PDF: a cold start alone can take ten seconds
export const maxDuration = 60;

/**
 * A page of this site as a real PDF, for phones whose browser will not
 * print: an iPhone's home-screen app, WhatsApp's browser. A headless
 * Chromium opens the page as the person who asked (their cookies go with
 * it), in print layout, and the PDF comes back.
 *
 * It opens this site's own pages only: the address is built from the
 * request's own host, which must be one of ours, and a path. A page that
 * sends the browser somewhere else (a sign-in, the gate) is refused, never
 * printed.
 */

/** The hosts this site is served from; a test server on this computer too. */
function ownOrigin(host: string | null): string | null {
  if (!host) return null;
  const h = host.toLowerCase();
  if (h === "pewe-psws.com" || h === "www.pewe-psws.com") return `https://${h}`;
  if (/^(localhost|127\.0\.0\.1):[0-9]{2,5}$/.test(h)) return `http://${h}`;
  return null;
}

/** The public pages that have a Print button. The office's pages (/erp) each check who is asking. */
const PUBLIC_PRINTS = [/^\/card\/[a-z0-9]{8}$/, /^\/logistics\/downloads\/sop\/[a-z0-9][a-z0-9-]{0,39}$/, /^\/logistics\/downloads\/emails$/, /^\/yojana\/poster$/];

const isOffice = (pathname: string) => pathname === "/erp" || pathname.startsWith("/erp/");

/** The page asked for, as an address on this site; null when it is not one this route prints. */
function pageUrl(path: string | null, origin: string): URL | null {
  if (!path || path.length > 600) return null;
  // one "/" at the start, nothing that could name another site
  if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\") || /[\u0000-\u001f]/.test(path) || /^\/*[a-z][a-z0-9+.-]*:/i.test(path)) return null;
  let u: URL;
  try {
    u = new URL(path, origin);
  } catch {
    return null;
  }
  if (u.origin !== origin || u.username || u.password) return null;
  const p = u.pathname;
  if (p.includes("//") || p === "/api" || p.startsWith("/api/") || p === "/erp/pdf" || p.startsWith("/erp/pdf/")) return null;
  if (!isOffice(p) && !PUBLIC_PRINTS.some((r) => r.test(p))) return null;
  // a page opened with print=1 opens the print window by itself: not here
  u.searchParams.delete("print");
  u.hash = "";
  return u;
}

/** A dozen PDFs in ten minutes from one connection is plenty; the office's own pages get more. Kept in memory, per instance. */
const seen = new Map<string, { n: number; until: number }>();
function tooMany(key: string, most: number): boolean {
  const now = Date.now();
  const x = seen.get(key);
  if (!x || x.until < now) {
    if (seen.size > 5000) seen.clear();
    seen.set(key, { n: 1, until: now + 10 * 60_000 });
    return false;
  }
  x.n++;
  return x.n > most;
}

/** A file name with nothing in it but letters, figures, "-" and "_". */
function safeName(name: string | null): string {
  const n = (name ?? "")
    .replace(/\.pdf$/i, "")
    .replace(/[^A-Za-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${n || "PSWS"}.pdf`;
}

/** The caller's cookies, one by one, to hand to the headless browser. */
function cookiesOf(header: string | null): { name: string; value: string }[] {
  if (!header) return [];
  const out: { name: string; value: string }[] = [];
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i < 1) continue;
    const name = part.slice(0, i).trim();
    const value = part.slice(i + 1).trim();
    if (name && /^[\w!#$%&'*+.^`|~-]+$/.test(name)) out.push({ name, value });
  }
  return out.slice(0, 40);
}

const say = (status: number, text: string) => new Response(text, { status, headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });

/** Chromium: the one packed for Vercel, or this computer's own when PDF_CHROME_PATH names it. */
async function launch() {
  const { default: puppeteer } = await import("puppeteer-core");
  const local = process.env.PDF_CHROME_PATH;
  if (local) {
    return puppeteer.launch({ executablePath: local, headless: "shell", args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none"] });
  }
  const { default: chromium } = await import("@sparticuz/chromium");
  const executablePath = await chromium.executablePath();
  // the packed browser has Latin letters only: Devanagari and Arabic go beside its own fonts
  try {
    const { copyFile, mkdir, readdir } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const { tmpdir } = await import("node:os");
    const from = join(process.cwd(), "assets", "pdf-fonts");
    const to = join(tmpdir(), "fonts");
    await mkdir(to, { recursive: true });
    for (const f of await readdir(from)) await copyFile(join(from, f), join(to, f));
  } catch (e) {
    console.error("pdf fonts:", e instanceof Error ? e.message : e);
  }
  return puppeteer.launch({
    args: await puppeteer.defaultArgs({ args: chromium.args, headless: "shell" }),
    executablePath,
    headless: "shell",
  });
}

export async function GET(req: NextRequest) {
  const origin = ownOrigin(req.headers.get("host"));
  if (!origin) return say(400, "Not this site.");
  const q = req.nextUrl.searchParams;
  const target = pageUrl(q.get("path"), origin);
  if (!target) return say(400, "This page cannot be made into a PDF.");

  const ip = ipHash((req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || null) ?? "?";
  const office = isOffice(target.pathname);
  if (tooMany(`${office ? "o" : "p"}:${ip}`, office ? 60 : 12)) return say(429, "Too many PDFs just now. Try again in a few minutes.");

  const lang = q.get("lang");
  const cookies = cookiesOf(req.headers.get("cookie"));
  const host = new URL(origin).hostname;

  let browser: Awaited<ReturnType<typeof launch>> | null = null;
  try {
    browser = await launch();
    if (cookies.length) {
      await browser.setCookie(...cookies.map((c) => ({ ...c, domain: host, path: "/", secure: origin.startsWith("https:"), httpOnly: true, sameSite: "Lax" as const })));
    }
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123 });
    // the office's language switch lives on the phone: tell the page before its scripts run
    if (lang === "en" || lang === "hn" || lang === "hi" || lang === "mr") {
      await page.evaluateOnNewDocument((view: string) => {
        try {
          localStorage.setItem("psws-office-view", view);
        } catch {}
      }, JSON.stringify({ lang }));
    }
    // nothing is printed by the page itself in here
    await page.evaluateOnNewDocument(() => {
      window.print = () => undefined;
    });
    await page.emulateMediaType("print");
    const res = await page.goto(target.toString(), { waitUntil: "networkidle0", timeout: 40_000 });
    const at = new URL(page.url());
    // sent to a sign-in or to the gate: that page is never handed out as the PDF
    if (at.origin !== origin || at.pathname !== target.pathname) return say(403, "Sign in first, then make the PDF again.");
    const status = res?.status() ?? 0;
    if (status === 401 || status === 403) return say(403, "Sign in first, then make the PDF again.");
    if (status === 404) return say(404, "No such page.");
    if (status >= 400 || status === 0) return say(502, "The page did not open. Try again.");
    // a pop-up that opened by itself (what is new, the tour, join in) is never part of the paper
    await page.addStyleTag({ content: 'dialog,[role="dialog"],[aria-modal="true"],div:has(> [aria-modal="true"]){display:none!important}' });
    await page.evaluate(async () => {
      await document.fonts?.ready;
      // one more frame: labels put into the chosen language, pictures decoded
      await new Promise((done) => setTimeout(done, 150));
    });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: "10mm", right: "10mm", bottom: "10mm", left: "10mm" },
      timeout: 30_000,
    });
    // sent in pieces: the host caps a whole-body answer at 4.5 MB, and a long page is bigger
    const bytes = Buffer.from(pdf);
    const body = new ReadableStream<Uint8Array>({
      start(c) {
        for (let i = 0; i < bytes.length; i += 262144) c.enqueue(bytes.subarray(i, i + 262144));
        c.close();
      },
    });
    return new Response(body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${safeName(q.get("name"))}"`,
        "Cache-Control": "private, no-store",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (e) {
    console.error("pdf:", e instanceof Error ? e.message : e);
    return say(500, "The PDF could not be made. Try again.");
  } finally {
    await browser?.close().catch(() => undefined);
  }
}
