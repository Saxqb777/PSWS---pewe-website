import "server-only";
import { setting, setSetting, todayIST } from "./web-check";

/**
 * Up or down since yesterday, for the dirham, the riyal, the dollar and
 * gold: the first rate seen each day is kept, with the day before's, so
 * the front page and the Rates page can say ▲ ₹0.12 or ▼ ₹320. Never
 * throws; nothing to compare with gives nulls.
 */

type Snap = { date: string; aed: number | null; sar: number | null; usd: number | null; gold24: number | null };
export type Moves = { aed: number | null; sar: number | null; usd: number | null; gold10: number | null };

const KEY = "rates_days";
const NONE: Moves = { aed: null, sar: null, usd: null, gold10: null };

const diff = (a: number | null | undefined, b: number | null | undefined, times = 1) =>
  a != null && b != null && Number.isFinite(a) && Number.isFinite(b) ? Math.round((a - b) * times * 100) / 100 : null;

export async function rateMoves(now: Omit<Snap, "date">): Promise<Moves> {
  try {
    const raw = await setting(KEY);
    const kept = raw ? (JSON.parse(raw) as { today: Snap; before: Snap | null }) : null;
    const date = todayIST();
    let before = kept?.before ?? null;
    // a new day: today's first rates become the day's mark, and the old day's become "before"
    if (!kept || kept.today.date !== date) {
      if (kept && kept.today.date < date) before = kept.today;
      if (now.aed != null || now.gold24 != null) await setSetting(KEY, JSON.stringify({ today: { date, ...now }, before }), null);
    }
    if (!before) return NONE;
    return {
      aed: diff(now.aed, before.aed),
      sar: diff(now.sar, before.sar),
      usd: diff(now.usd, before.usd),
      gold10: diff(now.gold24, before.gold24, 10),
    };
  } catch {
    return NONE;
  }
}
