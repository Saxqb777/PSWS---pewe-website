import { sendReminders } from "@/lib/erp/reminders";
import { checkCricketWithAI } from "@/lib/erp/cricket";
import { checkRatesWithAI, ensureRatesFresh } from "@/lib/erp/rates";
import { ensureMarketFresh } from "@/lib/erp/market";
import { ensurePropertyFresh } from "@/lib/erp/property";
import { ensureShippingFresh } from "@/lib/erp/shipping-check";

/**
 * Called by Vercel once each morning, about 9 am in India (vercel.json).
 * Every day: the committee's reminders, today's cricket, and petrol and
 * diesel (after the 6 am change; a short search). On the 2nd of each month,
 * after LPG prices change on the 1st: all fuel and gas prices and the gold
 * check instead. Market rates when due (fish, meat and groceries weekly,
 * Mumbai's cooking oil every three days), property rates when a month old,
 * and the shipping desk's published prices and berthing delays once a week.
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
    // on the 2nd, the full check; any other day petrol and diesel (the full one too when missing or old)
    dayOfMonth === 2 ? checkRatesWithAI(null) : ensureRatesFresh().then(() => null),
    ensureMarketFresh(),
    ensurePropertyFresh(),
    ensureShippingFresh(),
  ]);
  return Response.json({ ok: true, reminders, cricket: cricket.ok, rates: rates === null ? "daily" : rates.ok });
}
