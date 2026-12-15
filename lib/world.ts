import type { Lang } from "@/lib/lang";

/**
 * The world clock: where Pewe's people are. The Gulf first (most of the
 * village's families have someone there), then Makkah, Africa (Tanzania and
 * Rwanda, as on the Rates page), Britain and North America. Times come from
 * the phone's own time-zone rules, so summer time is right without us.
 */

export interface City {
  id: string;
  tz: string;
  /** where the city is, for its weather */
  lat: number;
  lng: number;
  names: Record<Lang, string>;
}

const n = (en: string, hn: string, hi: string, mr: string, ur: string, ar: string) => ({ en, hn, hi, mr, ur, ar });

export const CITIES: City[] = [
  { id: "dubai", tz: "Asia/Dubai", lat: 25.2048, lng: 55.2708, names: n("Dubai", "Dubai", "दुबई", "दुबई", "دبئی", "دبي") },
  { id: "abudhabi", tz: "Asia/Dubai", lat: 24.4539, lng: 54.3773, names: n("Abu Dhabi", "Abu Dhabi", "अबू धाबी", "अबू धाबी", "ابوظبی", "أبوظبي") },
  { id: "riyadh", tz: "Asia/Riyadh", lat: 24.7136, lng: 46.6753, names: n("Riyadh", "Riyadh", "रियाद", "रियाध", "ریاض", "الرياض") },
  { id: "jeddah", tz: "Asia/Riyadh", lat: 21.4858, lng: 39.1925, names: n("Jeddah", "Jeddah", "जद्दा", "जेद्दा", "جدہ", "جدة") },
  { id: "makkah", tz: "Asia/Riyadh", lat: 21.3891, lng: 39.8579, names: n("Makkah", "Makkah", "मक्का", "मक्का", "مکہ", "مكة") },
  { id: "doha", tz: "Asia/Qatar", lat: 25.2854, lng: 51.531, names: n("Doha", "Doha", "दोहा", "दोहा", "دوحہ", "الدوحة") },
  { id: "muscat", tz: "Asia/Muscat", lat: 23.588, lng: 58.3829, names: n("Muscat", "Muscat", "मस्कट", "मस्कत", "مسقط", "مسقط") },
  { id: "kuwait", tz: "Asia/Kuwait", lat: 29.3759, lng: 47.9774, names: n("Kuwait", "Kuwait", "कुवैत", "कुवेत", "کویت", "الكويت") },
  { id: "bahrain", tz: "Asia/Bahrain", lat: 26.2285, lng: 50.586, names: n("Bahrain", "Bahrain", "बहरीन", "बहरीन", "بحرین", "البحرين") },
  { id: "dar", tz: "Africa/Dar_es_Salaam", lat: -6.7924, lng: 39.2083, names: n("Dar es Salaam", "Dar es Salaam", "दार एस सलाम", "दार एस सलाम", "دار السلام", "دار السلام") },
  { id: "kigali", tz: "Africa/Kigali", lat: -1.9441, lng: 30.0619, names: n("Kigali", "Kigali", "किगाली", "किगाली", "کیگالی", "كيغالي") },
  { id: "london", tz: "Europe/London", lat: 51.5074, lng: -0.1278, names: n("London", "London", "लंदन", "लंडन", "لندن", "لندن") },
  { id: "newyork", tz: "America/New_York", lat: 40.7128, lng: -74.006, names: n("New York", "New York", "न्यूयॉर्क", "न्यूयॉर्क", "نیویارک", "نيويورك") },
  { id: "toronto", tz: "America/Toronto", lat: 43.6532, lng: -79.3832, names: n("Toronto", "Toronto", "टोरंटो", "टोरंटो", "ٹورنٹو", "تورونتو") },
];

export const PEWE_TZ = "Asia/Kolkata";

/** Minutes ahead of UTC for a zone at a moment (negative behind). */
export function offsetMinutes(tz: string, at: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour") % 24, get("minute"));
  return Math.round((asUtc - Math.floor(at.getTime() / 60000) * 60000) / 60000);
}

/** The wall clock in a zone: minutes after its midnight, and its date (YYYY-MM-DD). */
export function wallClock(tz: string, at: Date): { minutes: number; date: string } {
  const local = new Date(at.getTime() + offsetMinutes(tz, at) * 60000);
  return { minutes: local.getUTCHours() * 60 + local.getUTCMinutes(), date: local.toISOString().slice(0, 10) };
}

export type Awake = "good" | "edge" | "asleep";

/** Is it a good hour to ring someone there: 8 am to 10 pm yes, the hour either side so-so, else asleep. */
export function awake(minutes: number): Awake {
  const h = minutes / 60;
  if (h >= 8 && h < 22) return "good";
  if ((h >= 6.5 && h < 8) || (h >= 22 && h < 23)) return "edge";
  return "asleep";
}
