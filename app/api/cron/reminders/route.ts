import { sendReminders } from "@/lib/erp/reminders";

/**
 * Called by Vercel once each morning (vercel.json). Vercel sends the
 * project's CRON_SECRET; anything else is turned away.
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not found", { status: 404 });
  const w = await sendReminders();
  return Response.json({ ok: true, ...w });
}
