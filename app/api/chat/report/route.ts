import { NextResponse } from "next/server";
import { reportChat } from "@/lib/erp/chat";
import { chatDevice } from "@/lib/erp/chat-device";

/** Report a message: { id }. Three reports from three phones hide it until a moderator looks. */
export async function POST(req: Request) {
  const device = await chatDevice();
  if (device.fresh) return NextResponse.json({ ok: false }, { status: 400 });
  let b: { id?: unknown } = {};
  try {
    b = await req.json();
  } catch {}
  const id = Number(b.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ ok: false }, { status: 400 });
  await reportChat(id, device.id);
  return NextResponse.json({ ok: true });
}
