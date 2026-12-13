import { dayNumberIST, dayOfYearIST, hijriOf, minutesNowIST, minutesOf, namazTimes, ramadan } from "@/lib/namaz";

/**
 * Where the reader is in the Ramadan year, for the front page's countdown:
 * no server code, so a test can run it for any moment. All times are Pewe's (IST).
 *
 * before: counting down to Maghrib on the eve of the first roza (the first night)
 * eve:    that Maghrib has come: counting down to the end of the first Sehri
 * fast:   a day of Ramadan after Fajr: counting down to Iftar
 * night:  after Maghrib, or before Fajr, in Ramadan: counting down to the end of Sehri
 * eid:    the last evening of Ramadan: Eid is expected tomorrow
 * eidDay: the first of Shawwal
 */
export type RamadanNow =
  | { k: "before"; year: number; daysToGo: number; at: number; eveIso: string; firstIso: string }
  | { k: "eve"; year: number; n: 1; at: number; time: string }
  | { k: "fast"; year: number; n: number; at: number; time: string }
  | { k: "night"; year: number; n: number; at: number; time: string }
  | { k: "eid"; year: number }
  | { k: "eidDay"; year: number };

const IST_MS = 330 * 60000;
const DAY = 86400000;
/** The countdown shows from this many days before the first roza. */
export const RAMADAN_SHOW_FROM = 120;

/** The moment (ms) of a clock time like "6:04 pm" on a day number (days since 1970, IST). */
const momentOn = (day: number, t: string) => day * DAY - IST_MS + minutesOf(t) * 60000;
const timesOn = (day: number) => namazTimes(dayOfYearIST(new Date(day * DAY - IST_MS + 12 * 3600000)));
const isoOn = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);

export function ramadanNow(ms: number, shift = 0): RamadanNow | null {
  const now = new Date(ms);
  const today = dayNumberIST(now);
  const minute = minutesNowIST(now);
  const t = timesOn(today);
  const h = hijriOf(today, shift);

  if (h.month === 10 && h.day === 1) return { k: "eidDay", year: h.year };

  if (h.month === 9) {
    if (minute < minutesOf(t.fajr)) return { k: "night", year: h.year, n: h.day, at: momentOn(today, t.fajr), time: t.fajr };
    if (minute < minutesOf(t.maghrib)) return { k: "fast", year: h.year, n: h.day, at: momentOn(today, t.maghrib), time: t.maghrib };
    const next = hijriOf(today + 1, shift);
    if (next.month !== 9) return { k: "eid", year: h.year };
    const fajr = timesOn(today + 1).fajr;
    return { k: "night", year: h.year, n: next.day, at: momentOn(today + 1, fajr), time: fajr };
  }

  const r = ramadan(now, shift);
  if (!r.daysToGo || r.daysToGo > RAMADAN_SHOW_FROM) return null;
  const first = today + r.daysToGo;
  const year = hijriOf(first, shift).year;
  const eve = first - 1;
  const eveMaghrib = momentOn(eve, timesOn(eve).maghrib);
  if (ms >= eveMaghrib) {
    const fajr = timesOn(first).fajr;
    return { k: "eve", year, n: 1, at: momentOn(first, fajr), time: fajr };
  }
  return { k: "before", year, daysToGo: r.daysToGo, at: eveMaghrib, eveIso: isoOn(eve), firstIso: isoOn(first) };
}

/** The lit part of the moon on a night of the month (0 = the first night), as an SVG path in a 24 × 24 box. */
export function moonPath(night: number, r = 10): string {
  const p = (night + 0.6) / 29.53;
  const c = 12;
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const waxing = p < 0.5;
  const crescent = p < 0.25 || p > 0.75;
  // the outer edge on the lit side, top to bottom; then the line between light and dark back to the top
  const outer = waxing ? 1 : 0;
  const inner = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  return `M${c} ${c - r}A${r} ${r} 0 0 ${outer} ${c} ${c + r}A${rx.toFixed(2)} ${r} 0 0 ${inner} ${c} ${c - r}Z`;
}
