import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { reportChat } from "@/lib/erp/chat";
import { chatDevice } from "@/lib/erp/chat-device";

/** Report a message: { id }. Three reports from three phones hide it until a moderator looks (at /erp/chat). */
export async function POST(req: Request) {
  const device = await chatDevice();
  if (device.fresh) return NextResponse.json({ ok: false }, { status: 400 });
  let b: { id?: unknown } = {};
  try {
    b = await req.json();
  } catch {}
  const id = Number(b.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ ok: false }, { status: 400 });
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  await reportChat(id, device.id, ip);
  return NextResponse.json({ ok: true });
}
