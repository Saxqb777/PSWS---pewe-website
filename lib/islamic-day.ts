import { dayNumberIST, dayOfYearIST, hijriOf, minutesNowIST, minutesOf, namazTimes } from "@/lib/namaz";

/**
 * The Islamic day as the front page shows it, worked out for a moment in
 * Pewe: the Hijri date (which turns at Maghrib, as an Islamic day does), and
 * what tonight or today is when there is something to say. No server code,
 * so a test can run it for any hour of any day.
 */

/** What tonight or today is, when there is something to say. */
export type DayNote =
  /** before Maghrib: a new month begins tonight */
  | { kind: "tonight"; day: number; month: number; maghrib: string }
  /** after Maghrib: this is the first night of the month */
  | { kind: "firstNight"; day: number; month: number; maghrib: string }
  /** a day of Ramadan, before Maghrib: Iftar at Maghrib */
  | { kind: "fastToday"; n: number; maghrib: string }
  /** after Maghrib in Ramadan: tomorrow's fast, Sehri until Fajr */
  | { kind: "fastTomorrow"; n: number; fajr: string }
  /** Ramadan within about three months: how many days, and the day it is expected (YYYY-MM-DD) */
  | { kind: "ramadanIn"; n: number; startsOn: string };

export interface IslamicDayNow {
  /** the Hijri date shown: today's, or from Maghrib the next one */
  hijri: { year: number; month: number; day: number };
  /** after Maghrib (until midnight) */
  evening: boolean;
  /** the time for Surah Al-Kahf: from Thursday's Maghrib until Friday's */
  friday: boolean;
  note: DayNote | null;
}

/** Ramadan is said to be coming from this many days before. */
const RAMADAN_AHEAD = 90;

export function islamicDayNow(now = new Date(), shift = 0): IslamicDayNow {
  const today = dayNumberIST(now);
  const t = namazTimes(dayOfYearIST(now));
  const evening = minutesNowIST(now) >= minutesOf(t.maghrib);
  const shown = today + (evening ? 1 : 0);
  const d = hijriOf(shown, shift);
  const next = hijriOf(shown + 1, shift);
  const weekday = new Date(today * 86400000).getUTCDay();
  const friday = (weekday === 5 && !evening) || (weekday === 4 && evening);
  const hijri = { year: d.year, month: d.month, day: d.day };

  let note: DayNote | null = null;
  if (!evening && next.day === 1) note = { kind: "tonight", day: next.day, month: next.month, maghrib: t.maghrib };
  else if (evening && d.day === 1) note = { kind: "firstNight", day: d.day, month: d.month, maghrib: t.maghrib };
  else if (d.month === 9) note = evening ? { kind: "fastTomorrow", n: d.day, fajr: namazTimes(dayOfYearIST(now) + 1).fajr } : { kind: "fastToday", n: d.day, maghrib: t.maghrib };
  else {
    for (let n = 1; n <= RAMADAN_AHEAD; n++) {
      const x = hijriOf(shown + n, shift);
      if (x.month === 9 && x.day === 1) {
        // counted from today's date, as the Calendar page counts them
        note = { kind: "ramadanIn", n: shown + n - today, startsOn: new Date((shown + n) * 86400000).toISOString().slice(0, 10) };
        break;
      }
    }
  }
  return { hijri, evening, friday, note };
}
