import { sendReminders } from "@/lib/erp/reminders";
import { checkCricketWithAI } from "@/lib/erp/cricket";
import { checkRatesWithAI, ensureRatesFresh } from "@/lib/erp/rates";
import { ensureMarketFresh } from "@/lib/erp/market";
import { ensurePropertyFresh } from "@/lib/erp/property";
import { ensureDmartFresh } from "@/lib/erp/dmart";

/**
 * Called by Vercel once each morning, about 9 am in India (vercel.json).
 * Every day: the committee's reminders, and today's cricket. On the 2nd of
 * each month, after LPG prices change on the 1st: fuel prices and the gold
 * check. Market rates when a week old, property rates when a month old,
 * DMart's prices every three days.
 * Vercel sends the project's CRON_SECRET; anything else is turned away.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 300;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Not found", { status: 404 });
  const dayOfMonth = Number(new Date(Date.now() + 330 * 60000).toISOString().slice(8, 10));
  const reminders = await sendReminders().catch(() => null);
  const [cricket, rates] = await Promise.all([
    checkCricketWithAI(null),
    // on the 2nd, always; any other day only when the prices are missing or old
    dayOfMonth === 2 ? checkRatesWithAI(null) : ensureRatesFresh().then(() => null),
    ensureMarketFresh(),
    ensurePropertyFresh(),
    ensureDmartFresh(),
  ]);
  return Response.json({ ok: true, reminders, cricket: cricket.ok, rates: rates === null ? "not today" : rates.ok });
}
