import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { currentUser } from "@/lib/erp/auth";
import { isModerator, listChat, sendChat } from "@/lib/erp/chat";
import { chatDevice, keepDevice as keep } from "@/lib/erp/chat-device";

export const dynamic = "force-dynamic";

/** The room: the last messages, newest at the bottom; a moderator also sees what reports have hidden. */
export async function GET() {
  const device = await chatDevice();
  const mod = isModerator(await currentUser());
  const messages = await listChat(device.id, mod);
  return keep(NextResponse.json({ messages, mod }, { headers: { "Cache-Control": "no-store" } }), device);
}

/** A new message: { name, wadi, body }. */
export async function POST(req: Request) {
  const device = await chatDevice();
  let b: { name?: unknown; wadi?: unknown; body?: unknown } = {};
  try {
    b = await req.json();
  } catch {}
  const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : "");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const result = await sendChat({ device: device.id, name: str(b.name, 60), wadi: str(b.wadi, 60), body: str(b.body, 700), ip });
  return keep(NextResponse.json(result, { status: result.ok ? 200 : 400 }), device);
}
