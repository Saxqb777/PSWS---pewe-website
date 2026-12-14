import { NextResponse } from "next/server";
import { BOX, draftLetter, isKind, lettersOn, tidyLetter } from "@/lib/letter-words";

/**
 * Tries from one phone a quarter hour. The letter maker writes from the
 * one-line box, tidies the words when a box is left, and rewrites them when
 * the letter's language changes, each only once for the same words: a few
 * letters' worth is about 30. More is a machine.
 */
const LIMIT = 30;
const seen = new Map<string, { n: number; until: number }>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const x = seen.get(ip);
  if (!x || x.until < now) {
    if (seen.size > 5000) seen.clear();
    seen.set(ip, { n: 1, until: now + 15 * 60_000 });
    return false;
  }
  x.n++;
  return x.n > LIMIT;
}

/** typed text, one line or many, without control characters, cut to its box */
function clean(v: unknown, max: number, oneLine = false): string {
  if (typeof v !== "string") return "";
  let s = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  s = oneLine ? s.replace(/\s+/g, " ") : s.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n");
  return s.trim().slice(0, max);
}

const no = (error: string, status: number) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/**
 * The letter maker's words. Nothing is kept.
 * - { ask, to, kind? }: one line in any language in; { kind, subject, detail, period, earlier } out.
 * - { subject, detail, to, kind? }: the two parts in; the same two, tidied, in the letter's language, out.
 * Errors: 400 { error: "empty" }, 422 { error: "unclear" }, 429 { error: "busy" }, 503 { error: "off" | "failed" }.
 */
export async function POST(req: Request) {
  if (!lettersOn()) return no("off", 503);
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "?";
  if (tooMany(ip)) return no("busy", 429);
  let body: { ask?: unknown; subject?: unknown; detail?: unknown; to?: unknown; kind?: unknown } = {};
  try {
    const raw: unknown = await req.json();
    if (raw && typeof raw === "object") body = raw;
  } catch {}
  const to = body.to === "mr" ? "mr" : "en";
  const kind = isKind(body.kind) ? body.kind : null;

  if (body.ask !== undefined) {
    const ask = clean(body.ask, BOX.ask, true);
    if (ask.length < 4) return no("empty", 400);
    const out = await draftLetter({ ask, to, kind }, req.signal);
    if (out === "unclear") return no("unclear", 422);
    if (!out) return no("failed", 503);
    return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
  }

  const subject = clean(body.subject, BOX.subject, true);
  const detail = clean(body.detail, BOX.detail);
  if (!subject && !detail) return no("empty", 400);
  const out = await tidyLetter({ subject, detail, to, kind }, req.signal);
  if (!out) return no("failed", 503);
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}
