import { NextResponse } from "next/server";
import { tidyLetter } from "@/lib/letter-words";

/** A few tidies a quarter hour from one phone is plenty; more is a machine. */
const seen = new Map<string, { n: number; until: number }>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const x = seen.get(ip);
  if (!x || x.until < now) {
    seen.set(ip, { n: 1, until: now + 15 * 60_000 });
    if (seen.size > 5000) seen.clear();
    return false;
  }
  x.n++;
  return x.n > 12;
}

/** The letter maker's "Correct my words": { subject, detail, to } in, the same two parts tidied out. Nothing is kept. */
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "?";
  if (tooMany(ip)) return NextResponse.json({ error: "busy" }, { status: 429 });
  let body: { subject?: unknown; detail?: unknown; to?: unknown } = {};
  try {
    body = await req.json();
  } catch {}
  const subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 100) : "";
  const detail = typeof body.detail === "string" ? body.detail.trim().slice(0, 1200) : "";
  const to = body.to === "mr" ? "mr" : "en";
  if (!subject && !detail) return NextResponse.json({ error: "empty" }, { status: 400 });
  const out = await tidyLetter({ subject, detail, to });
  if (!out) return NextResponse.json({ error: "failed" }, { status: 503 });
  return NextResponse.json(out, { headers: { "Cache-Control": "no-store" } });
}
