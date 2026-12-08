import { NextResponse } from "next/server";
import { currentUser } from "@/lib/erp/auth";
import { isModerator, moderateChat, type ModAction } from "@/lib/erp/chat";

const ACTIONS: ModAction[] = ["show", "remove", "mute1", "mute7", "muteAll"];

/** What a moderator does to a message: { id, action }. Only an office sign-in that looks after the chat. */
export async function POST(req: Request) {
  const u = await currentUser();
  if (!isModerator(u)) return NextResponse.json({ ok: false }, { status: 403 });
  // from the chat page itself, never from another site
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return NextResponse.json({ ok: false }, { status: 403 });
  let b: { id?: unknown; action?: unknown } = {};
  try {
    b = await req.json();
  } catch {}
  const id = Number(b.id);
  const action = ACTIONS.find((a) => a === b.action);
  if (!Number.isInteger(id) || id < 1 || !action) return NextResponse.json({ ok: false }, { status: 400 });
  await moderateChat(u!, id, action);
  return NextResponse.json({ ok: true });
}
