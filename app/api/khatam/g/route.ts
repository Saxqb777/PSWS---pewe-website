import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { chatDevice, keepDevice as keep } from "@/lib/erp/chat-device";
import { cleanName, makeGroup, myGroups } from "@/lib/erp/khatam-group";

export const dynamic = "force-dynamic";

/** The khatam groups this phone made or reads in. */
export async function GET() {
  const device = await chatDevice();
  const groups = device.fresh ? [] : await myGroups(device.id);
  return keep(NextResponse.json({ groups }, { headers: { "Cache-Control": "no-store" } }), device);
}

/** { name }: makes a new khatam group; answers with its code, for its link. */
export async function POST(req: Request) {
  // from the site itself, never from another site
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return NextResponse.json({ ok: false }, { status: 403 });
  const device = await chatDevice();
  let b: { name?: unknown } = {};
  try {
    b = await req.json();
  } catch {}
  const name = cleanName(b.name);
  if (!name) return keep(NextResponse.json({ ok: false, why: "bad" }, { status: 400 }), device);
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const made = await makeGroup(device.id, ip, name);
  return keep(NextResponse.json(made, { status: made.ok ? 200 : 429 }), device);
}
