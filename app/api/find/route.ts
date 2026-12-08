import { NextResponse } from "next/server";
import { find } from "@/lib/erp/find";
import { isLang } from "@/lib/lang";

/** A few searches a minute from one phone is plenty; more is a machine. */
const seen = new Map<string, { n: number; until: number }>();
function tooMany(ip: string): boolean {
  const now = Date.now();
  const x = seen.get(ip);
  if (!x || x.until < now) {
    seen.set(ip, { n: 1, until: now + 10 * 60_000 });
    if (seen.size > 5000) seen.clear();
    return false;
  }
  x.n++;
  return x.n > 25;
}

/** The search box: { q, lang } in, the places to go and a short answer out. */
export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "?";
  if (tooMany(ip)) return NextResponse.json({ places: [], answer: null, busy: true }, { status: 429 });
  let body: { q?: unknown; lang?: unknown } = {};
  try {
    body = await req.json();
  } catch {}
  const q = typeof body.q === "string" ? body.q.trim().slice(0, 200) : "";
  const lang = isLang(body.lang) ? body.lang : "en";
  if (q.length < 2) return NextResponse.json({ places: [], answer: null });
  return NextResponse.json(await find(q, lang), { headers: { "Cache-Control": "no-store" } });
}
