import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { chatDevice, keepDevice as keep } from "@/lib/erp/chat-device";
import { doneGroupJuz, giveBackGroupJuz, groupByCode, groupState, takeGroupJuz } from "@/lib/erp/khatam-group";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ code: string }> };

/** Where the group's khatam stands, and this phone's juz in it. */
export async function GET(_: Request, { params }: Ctx) {
  const g = await groupByCode((await params).code);
  if (!g) return NextResponse.json({ ok: false }, { status: 404 });
  const device = await chatDevice();
  return keep(NextResponse.json(await groupState(g, device.id), { headers: { "Cache-Control": "no-store" } }), device);
}

/** { action: "take" | "done" | "back", juz? }, as for the village Khatam, in this group. */
export async function POST(req: Request, { params }: Ctx) {
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) return NextResponse.json({ ok: false }, { status: 403 });
  const g = await groupByCode((await params).code);
  if (!g) return NextResponse.json({ ok: false }, { status: 404 });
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
      ? await takeGroupJuz(g, device.id, ip, juz)
      : b.action === "done" && juz
        ? await doneGroupJuz(g, device.id, juz)
        : b.action === "back" && juz
          ? await giveBackGroupJuz(g, device.id, juz)
          : null;
  if (!result) return NextResponse.json({ ok: false }, { status: 400 });
  // after the thirtieth the group has moved on to its next round: read it afresh
  const now = result.ok && result.finished ? ((await groupByCode(g.code)) ?? g) : g;
  const { round: _r, ...answer } = result;
  return keep(NextResponse.json({ ...answer, state: await groupState(now, device.id) }, { status: result.ok ? 200 : 409 }), device);
}
