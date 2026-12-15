/**
 * Namaz times for Pewe, worked out from the sun for any day: no table, no
 * service, so they are right every day of the year. The conventions are
 * the ones the village keeps (as the Deeniyat timetable for Pewe shows):
 * Fajr and Isha at 18° below the horizon, Zuhr at the sun's height, Asr by
 * the Hanafi shadow (twice the object) with the Shafi one (once) beside it,
 * Maghrib three minutes after sunset. Plain maths, safe in the browser.
 *
 * The Hijri date is the tabular calendar, set to the day the village keeps
 * (3 December 2026 was 22 Jumada al-Akhirah 1448 here); the moon decides the
 * real first of Ramadan, so that day is said to be expected, not fixed.
 */

const PEWE = { lat: 17.558976, lng: 73.242687 };
const IST = 5.5;

export interface NamazTimes {
  fajr: string;
  sunrise: string;
  zuhr: string;
  asr: string;
  asrShafi: string;
  maghrib: string;
  isha: string;
}

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** The sun's declination (degrees) and the equation of time (minutes) for a day, by NOAA's approximation. */
function sun(dayOfYear: number, hourUTC: number) {
  const g = rad((360 / 365) * (dayOfYear - 1 + (hourUTC - 12) / 24));
  const eqTime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl =
    0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  return { eqTime, decl };
}

/** Minutes after local midnight (IST) when the sun is at `alt` degrees, before (morning) or after (afternoon) noon. */
function timeAt(dayOfYear: number, alt: number, afternoon: boolean): number {
  // a first pass at noon, then once more with the hour found, for the sun's drift through the day
  let minutes = 720;
  for (let pass = 0; pass < 2; pass++) {
    const { eqTime, decl } = sun(dayOfYear, minutes / 60 - IST);
    const noon = 720 - 4 * PEWE.lng - eqTime + IST * 60;
    const cosH = (Math.sin(rad(alt)) - Math.sin(rad(PEWE.lat)) * Math.sin(decl)) / (Math.cos(rad(PEWE.lat)) * Math.cos(decl));
    const h = deg(Math.acos(Math.max(-1, Math.min(1, cosH))));
    minutes = noon + (afternoon ? 4 * h : -4 * h);
  }
  return minutes;
}

function solarNoon(dayOfYear: number): number {
  const { eqTime } = sun(dayOfYear, 12 - IST);
  return 720 - 4 * PEWE.lng - eqTime + IST * 60;
}

/** The sun's height (degrees) when a shadow is `n` times the object plus the noon shadow. */
function asrAltitude(dayOfYear: number, n: number): number {
  const { decl } = sun(dayOfYear, 15 - IST);
  const noonZenith = Math.abs(PEWE.lat - deg(decl));
  return deg(Math.atan(1 / (n + Math.tan(rad(noonZenith)))));
}

/** Minutes after midnight as "5:35 am". The timetable's own rounding: a time is cut to the minute, not rounded up. */
const clock = (minutes: number) => {
  const m = Math.floor(minutes + 1e-6);
  const h = Math.floor(m / 60) % 24;
  const mm = m % 60;
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(mm).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/** Day of the year, 1..366, for a date in IST. */
export function dayOfYearIST(now = new Date()): number {
  const ist = new Date(now.getTime() + IST * 3600 * 1000);
  const start = Date.UTC(ist.getUTCFullYear(), 0, 1);
  return Math.floor((ist.getTime() - start) / 86400000) + 1;
}

/** Today's times for Pewe, as "5:35 am". */
export function namazTimes(dayOfYear = dayOfYearIST()): NamazTimes {
  return {
    fajr: clock(timeAt(dayOfYear, -18, false)),
    sunrise: clock(timeAt(dayOfYear, -0.833, false)),
    // Zuhr once the sun has passed its height: the next whole minute after noon
    zuhr: clock(Math.ceil(solarNoon(dayOfYear) - 1e-6)),
    asr: clock(timeAt(dayOfYear, asrAltitude(dayOfYear, 2), true)),
    asrShafi: clock(timeAt(dayOfYear, asrAltitude(dayOfYear, 1), true)),
    maghrib: clock(timeAt(dayOfYear, -0.833, true) + 3),
    isha: clock(timeAt(dayOfYear, -18, true)),
  };
}

/* ------------------------------------------------------------------ the Hijri date and Ramadan */

export const HIJRI_MONTHS = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Akhir", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul Qa'dah", "Dhul Hijjah"];

/** Days since 1 January 1970, for the date in IST. */
export const dayNumberIST = (now: Date) => Math.floor((now.getTime() + IST * 3600 * 1000) / 86400000);

/**
 * Tabular Hijri date for a day number, shifted to the day the village keeps.
 * The office can move it a day either way when the moon is seen a day early
 * or late (erp_setting 'hijri_shift', read by lib/erp/hijri-shift.ts): every
 * page passes that shift in, as -1, 0 or +1.
 */
const HIJRI_SHIFT = 0; // 3 December 2026 = 22 Jumada al-Akhirah 1448 with no shift
export function hijriOf(dayNumber: number, shift = HIJRI_SHIFT): { year: number; month: number; day: number; monthName: string } {
  const jd = dayNumber + 2440588 + shift; // Julian day number at noon
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return { year, month, day, monthName: HIJRI_MONTHS[month - 1] };
}

export interface Ramadan {
  /** the Hijri date now, as "22 Jumada al-Akhirah 1448": from Maghrib the next one, as on the front page (hijriLine) */
  hijri: string;
  /** in Ramadan: which day */
  day: number | null;
  /** not in Ramadan: days until the first, and that day's date */
  daysToGo: number | null;
  startsOn: Date | null;
}

/**
 * The Hijri date as every page shows it, "29 Jumada al-Akhirah 1448": an
 * Islamic day begins at Maghrib, so from Maghrib until midnight it is the
 * next day's date (lib/islamic-day.ts turns it the same way).
 */
export function hijriLine(now = new Date(), shift = HIJRI_SHIFT): string {
  const evening = minutesNowIST(now) >= minutesOf(namazTimes(dayOfYearIST(now)).maghrib);
  const h = hijriOf(dayNumberIST(now) + (evening ? 1 : 0), shift);
  return `${h.day} ${h.monthName} ${h.year}`;
}

/**
 * Where today stands against Ramadan, by the tabular calendar, moved by the
 * office's Hijri shift (-1, 0 or +1 day). The day of Ramadan and the count
 * are by the day's fast (the civil day); the date line turns at Maghrib.
 */
export function ramadan(now = new Date(), shift = HIJRI_SHIFT): Ramadan {
  const today = dayNumberIST(now);
  const h = hijriOf(today, shift);
  const hijri = hijriLine(now, shift);
  if (h.month === 9) return { hijri, day: h.day, daysToGo: null, startsOn: null };
  for (let d = 1; d < 400; d++) {
    const x = hijriOf(today + d, shift);
    if (x.month === 9 && x.day === 1) return { hijri, day: null, daysToGo: d, startsOn: new Date((today + d) * 86400000) };
  }
  return { hijri, day: null, daysToGo: null, startsOn: null };
}

/** Minutes after IST midnight, now. */
export const minutesNowIST = (now = new Date()) => (Math.floor(now.getTime() / 60000) + IST * 60) % 1440;

/** The minute (after IST midnight) a time like "6:04 pm" stands for. */
export function minutesOf(t: string): number {
  const m = /^(\d+):(\d+) (am|pm)$/.exec(t);
  if (!m) return 0;
  const h = (Number(m[1]) % 12) + (m[3] === "pm" ? 12 : 0);
  return h * 60 + Number(m[2]);
}

/* ------------------------------------------------------------------ the jamaat, as the board says */

export const JAMAAT_NAMES = ["fajr", "zuhr", "asr", "maghrib", "isha", "jumuah"] as const;
export type JamaatName = (typeof JAMAAT_NAMES)[number];
/** The azaan times the office keeps beside the jamaat, "5:55 am"; a missing one means "when the sun says it starts". */
export type Azaan = Partial<Record<JamaatName, string | null>>;
/** The jamaat times the office keeps, "5:55 am"; null means "as the sun says". The azaan times ride along. */
export type Jamaat = Record<JamaatName, string | null> & { azaan?: Azaan; /** Friday's khutba time, "1:15 pm", where the office gives one */ khutba?: string | null };
export const NO_JAMAAT: Jamaat = { fajr: null, zuhr: null, asr: null, maghrib: null, isha: null, jumuah: null };

/**
 * The five of the day with the time the village actually stands: the jamaat where the board gives one, else the start.
 * `starts` is the masjid's azaan where the office gives one (`azaan` true), else the time the sun gives.
 */
export function todaysFive(t: NamazTimes, j: Jamaat = NO_JAMAAT): { name: string; at: string; starts: string; jamaat: boolean; azaan: boolean }[] {
  const five = [
    ["Fajr", "fajr", t.fajr],
    ["Zuhr", "zuhr", t.zuhr],
    ["Asr", "asr", t.asr],
    ["Maghrib", "maghrib", t.maghrib],
    ["Isha", "isha", t.isha],
  ] as const;
  return five.map(([name, key, sun]) => {
    const azaan = j.azaan?.[key] ?? null;
    const starts = azaan ?? sun;
    return { name, at: j[key] ?? starts, starts, jamaat: !!j[key], azaan: !!azaan };
  });
}

/** The next of the five after this minute, or Fajr for tomorrow. */
export function nextOfFive(t: NamazTimes, j: Jamaat = NO_JAMAAT, minute = minutesNowIST()): { name: string; at: string } {
  const five = todaysFive(t, j);
  return five.find((x) => minutesOf(x.at) > minute) ?? five[0];
}
