import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { chatDevice, keepDevice as keep } from "@/lib/erp/chat-device";
import { doneJuz, giveBackJuz, khatamState, takeJuz } from "@/lib/erp/khatam";

export const dynamic = "force-dynamic";

/** Where the Community Khatam stands, and this phone's juz. */
export async function GET() {
  const device = await chatDevice();
  const state = await khatamState(device.id);
  return keep(NextResponse.json(state, { headers: { "Cache-Control": "no-store" } }), device);
}

/** { action: "take" | "done" | "back", juz? }: take a juz (one asked for or the next free one), mark it read, or give it back. */
export async function POST(req: Request) {
  // from the site itself, never from another site
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return NextResponse.json({ ok: false }, { status: 403 });
  const device = await chatDevice();
  let b: { action?: unknown; juz?: unknown } = {};
  try {
    b = await req.json();
  } catch {}
  const juz = b.juz === undefined || b.juz === null ? undefined : Number(b.juz);
  if (juz !== undefined && !(Number.isInteger(juz) && juz >= 1 && juz <= 30)) return NextResponse.json({ ok: false }, { status: 400 });
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const result =
    b.action === "take"
      ? await takeJuz(device.id, ip, juz)
      : b.action === "done" && juz
        ? await doneJuz(device.id, juz)
        : b.action === "back" && juz
          ? await giveBackJuz(device.id, juz)
          : null;
  if (!result) return NextResponse.json({ ok: false }, { status: 400 });
  const { round, ...answer } = result;
  const state = await khatamState(device.id, round);
  return keep(NextResponse.json({ ...answer, state }, { status: result.ok ? 200 : 409 }), device);
}
