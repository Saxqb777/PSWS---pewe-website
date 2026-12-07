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
  names: Record<Lang, string>;
}

const n = (en: string, hn: string, hi: string, mr: string, ur: string) => ({ en, hn, hi, mr, ur });

export const CITIES: City[] = [
  { id: "dubai", tz: "Asia/Dubai", names: n("Dubai", "Dubai", "दुबई", "दुबई", "دبئی") },
  { id: "abudhabi", tz: "Asia/Dubai", names: n("Abu Dhabi", "Abu Dhabi", "अबू धाबी", "अबू धाबी", "ابوظبی") },
  { id: "riyadh", tz: "Asia/Riyadh", names: n("Riyadh", "Riyadh", "रियाद", "रियाध", "ریاض") },
  { id: "jeddah", tz: "Asia/Riyadh", names: n("Jeddah", "Jeddah", "जद्दा", "जेद्दा", "جدہ") },
  { id: "makkah", tz: "Asia/Riyadh", names: n("Makkah", "Makkah", "मक्का", "मक्का", "مکہ") },
  { id: "doha", tz: "Asia/Qatar", names: n("Doha", "Doha", "दोहा", "दोहा", "دوحہ") },
  { id: "muscat", tz: "Asia/Muscat", names: n("Muscat", "Muscat", "मस्कट", "मस्कत", "مسقط") },
  { id: "kuwait", tz: "Asia/Kuwait", names: n("Kuwait", "Kuwait", "कुवैत", "कुवेत", "کویت") },
  { id: "bahrain", tz: "Asia/Bahrain", names: n("Bahrain", "Bahrain", "बहरीन", "बहरीन", "بحرین") },
  { id: "dar", tz: "Africa/Dar_es_Salaam", names: n("Dar es Salaam", "Dar es Salaam", "दार एस सलाम", "दार एस सलाम", "دار السلام") },
  { id: "kigali", tz: "Africa/Kigali", names: n("Kigali", "Kigali", "किगाली", "किगाली", "کیگالی") },
  { id: "london", tz: "Europe/London", names: n("London", "London", "लंदन", "लंडन", "لندن") },
  { id: "newyork", tz: "America/New_York", names: n("New York", "New York", "न्यूयॉर्क", "न्यूयॉर्क", "نیویارک") },
  { id: "toronto", tz: "America/Toronto", names: n("Toronto", "Toronto", "टोरंटो", "टोरंटो", "ٹورنٹو") },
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
