/** Counting a phone's requests for today (India time), kept in a small cookie: "2026-12-06.2". */

export const SENT_TODAY = "psws_rq_sent";

/** Today's date in India, as 2026-12-06. */
export const istDay = (now = new Date()) => new Date(now.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);

/** How many are counted for today in a cookie's value; a value from another day counts as none. */
export function todayCount(value: string | undefined): number {
  const [day, n] = (value ?? "").split(".");
  return day === istDay() ? Math.max(0, Number(n) || 0) : 0;
}
