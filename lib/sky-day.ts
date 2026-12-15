import { minutesOf, namazTimes, todaysFive, type Jamaat } from "@/lib/namaz";
import { PEWE_DEPARTURES, nextBuses } from "@/components/pewe/content";
import type { Lang } from "@/lib/lang";

/**
 * The day as the masjid board and the bus stand give it, shared by the sky
 * board and the new front page: the five with their jamaat, sunrise and
 * sunset, the next ST bus to Guhagar and to Chiplun, then tomorrow's Fajr;
 * and Pewe's sky at any minute of the day.
 */
export type Five = "Fajr" | "Zuhr" | "Asr" | "Maghrib" | "Isha";

export const W: Record<
  Lang,
  {
    title: string;
    time: string;
    pewe: string;
    begins: string;
    /** the masjid's azaan time, where the office gives one in place of the start */
    azaan: string;
    jamaat: string;
    nextJamaat: string;
    nextNamaz: string;
    sunset: string;
    busTo: (p: string) => string;
    leaves: string;
    via: string;
    timetable: string;
    now: string;
    earlier: (names: string) => string;
    hide: string;
    allNamaz: string;
    busTable: string;
  }
> = {
  en: { title: "Namaz and ST bus", time: "Time", pewe: "Time in Pewe", begins: "Begins", azaan: "Azaan", jamaat: "Jamaat", nextJamaat: "Next jamaat", nextNamaz: "Next namaz", sunset: "Sunset", busTo: (p) => `ST bus to ${p}`, leaves: "Leaves", via: "via Pangari", timetable: "by the timetable", now: "Now", earlier: (n) => `Earlier today: ${n}`, hide: "Hide earlier today", allNamaz: "All namaz times", busTable: "Bus timetable" },
  hn: { title: "Namaz aur ST bus", time: "Waqt", pewe: "Pewe ka waqt", begins: "Shuru", azaan: "Azaan", jamaat: "Jamaat", nextJamaat: "Agli jamaat", nextNamaz: "Agli namaz", sunset: "Sooraj doobna", busTo: (p) => `${p} ki ST bus`, leaves: "Chhootegi", via: "Pangari hote hue", timetable: "time-table ke hisaab se", now: "Abhi", earlier: (n) => `Aaj pehle: ${n}`, hide: "Pehle wale chhupaiye", allNamaz: "Namaz ke saare waqt", busTable: "Bus ka time-table" },
  hi: { title: "नमाज़ और एसटी बस", time: "समय", pewe: "पेवे का समय", begins: "शुरू", azaan: "अज़ान", jamaat: "जमात", nextJamaat: "अगली जमात", nextNamaz: "अगली नमाज़", sunset: "सूर्यास्त", busTo: (p) => `${p} की एसटी बस`, leaves: "छूटेगी", via: "पांगारी होकर", timetable: "टाइम-टेबल के अनुसार", now: "अभी", earlier: (n) => `आज पहले: ${n}`, hide: "पहले वाले छिपाएँ", allNamaz: "नमाज़ के सभी वक़्त", busTable: "बस टाइम-टेबल" },
  mr: { title: "नमाज आणि एसटी बस", time: "वेळ", pewe: "पेवेची वेळ", begins: "सुरू", azaan: "अजान", jamaat: "जमात", nextJamaat: "पुढची जमात", nextNamaz: "पुढची नमाज", sunset: "सूर्यास्त", busTo: (p) => `${p}साठी एसटी बस`, leaves: "सुटते", via: "पांगारीमार्गे", timetable: "वेळापत्रकानुसार", now: "आत्ता", earlier: (n) => `आज आधी: ${n}`, hide: "आधीचे लपवा", allNamaz: "नमाजच्या सर्व वेळा", busTable: "बसचे वेळापत्रक" },
  ur: { title: "نماز اور ایس ٹی بس", time: "وقت", pewe: "پیوے کا وقت", begins: "شروع", azaan: "اذان", jamaat: "جماعت", nextJamaat: "اگلی جماعت", nextNamaz: "اگلی نماز", sunset: "غروبِ آفتاب", busTo: (p) => `${p} کی ایس ٹی بس`, leaves: "روانگی", via: "پانگاری ہو کر", timetable: "ٹائم ٹیبل کے مطابق", now: "ابھی", earlier: (n) => `آج پہلے: ${n}`, hide: "پہلے والے چھپائیں", allNamaz: "نماز کے سب اوقات", busTable: "بس ٹائم ٹیبل" },
  ar: { title: "الصلاة وحافلة إس تي", time: "الوقت", pewe: "الوقت في بيوي", begins: "يبدأ", azaan: "الأذان", jamaat: "الجماعة", nextJamaat: "الجماعة القادمة", nextNamaz: "الصلاة القادمة", sunset: "الغروب", busTo: (p) => `حافلة إس تي إلى ${p}`, leaves: "تنطلق", via: "عبر بانغاري", timetable: "حسب جدول المواعيد", now: "الآن", earlier: (n) => `في وقت سابق اليوم: ${n}`, hide: "إخفاء ما سبق اليوم", allNamaz: "كل مواقيت الصلاة", busTable: "جدول مواعيد الحافلات" },
};

export const PLACE: Record<string, Record<Lang, string>> = {
  Guhagar: { en: "Guhagar", hn: "Guhagar", hi: "गुहागर", mr: "गुहागर", ur: "گوہاگر", ar: "غوهاغار" },
  Chiplun: { en: "Chiplun", hn: "Chiplun", hi: "चिपलून", mr: "चिपळूण", ur: "چپلون", ar: "تشيبلون" },
};

/** The five as the board in the masjid writes them, in Arabic beside the village's own words. */
export const ARABIC: Record<string, string> = { Fajr: "الفجر", Zuhr: "الظهر", Jumuah: "الجمعة", Asr: "العصر", Maghrib: "المغرب", Isha: "العشاء" };

/** Each language's own day names, the digits kept as 1 2 3. */
export const LOCALE: Record<Lang, string> = { en: "en-GB", hn: "en-GB", hi: "hi-IN-u-nu-latn", mr: "mr-IN-u-nu-latn", ur: "ur-IN-u-nu-latn", ar: "ar-u-nu-latn" };

/*
 * Pewe's sky on a clear day, hour by hour: a drawing, like the sun-line's
 * wash, not a colour of the site. Each row of the board is painted with the
 * sky at its own time, so the column reads from night to dawn to noon to
 * dusk. Minutes after midnight, then the colour.
 */
export const SKY: [number, string][] = [
  [0, "#151c2c"], [300, "#1c2541"], [342, "#33416b"], [385, "#8a6f88"], [416, "#e2a965"], [470, "#dcdcc6"],
  [540, "#bfd7de"], [660, "#a8cde0"], [780, "#9dc5dc"], [930, "#b8d3d4"], [1000, "#e3c98f"], [1055, "#e0935a"],
  [1082, "#c25533"], [1105, "#6f4a66"], [1160, "#2f3655"], [1260, "#1c2434"], [1440, "#151c2c"],
];
export type RGB = [number, number, number];
export const rgbOf = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export function skyAt(minute: number): RGB {
  const m = ((minute % 1440) + 1440) % 1440;
  for (let i = 1; i < SKY.length; i++) {
    if (m <= SKY[i][0]) {
      const [a, ca] = SKY[i - 1];
      const [b, cb] = SKY[i];
      const f = (m - a) / (b - a);
      const x = rgbOf(ca);
      const y = rgbOf(cb);
      return [0, 1, 2].map((j) => Math.round(x[j] + (y[j] - x[j]) * f)) as RGB;
    }
  }
  return rgbOf(SKY[0][1]);
}
export const cssOf = (c: RGB) => `rgb(${c.join(",")})`;
export const lum = (c: RGB) => {
  const f = (v: number) => {
    const x = v / 255;
    return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
export const INK = lum(rgbOf("#141b29"));
/** Text straight on the sky: ink or white, whichever reads better; on a middling sky that gives neither 4.5:1, a pale chip under it. */
export function textOn(c: RGB): "ink" | "light" | "chip" {
  const l = lum(c);
  const ink = (l + 0.05) / (INK + 0.05);
  const white = 1.05 / (l + 0.05);
  if (Math.max(ink, white) < 4.5) return "chip";
  return ink >= white ? "ink" : "light";
}

export const hm = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440;
  const hr = Math.floor(x / 60);
  return { t: `${hr % 12 || 12}:${String(x % 60).padStart(2, "0")}`, ap: hr < 12 ? "am" : "pm" };
};
export const split = (at: string) => {
  const [t, ap] = at.split(" ");
  return { t, ap: ap ?? "" };
};
export const dayOf = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 86400000) + 1;
};
export const isoIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

export type Ev =
  | { k: "namaz"; t: number; name: string; at: string; starts: string; jamaat: boolean; azaan: boolean; tomorrow: boolean }
  | { k: "sun"; t: number; name: "Sunrise" | "Sunset"; at: string }
  | { k: "bus"; t: number; to: string; at: string; via: boolean; tomorrow: boolean }
  | { k: "break"; t: number };

/** The day in order: the five (Jumu'ah on a Friday), sunrise and sunset, the next bus to each town, then tomorrow's Fajr. */
export function dayEvents(iso: string, minute: number, jamaat: Jamaat | undefined): Ev[] {
  const doy = dayOf(iso);
  const friday = new Date(`${iso.slice(0, 10)}T00:00:00Z`).getUTCDay() === 5;
  const t = namazTimes(doy);
  const list: Ev[] = todaysFive(t, jamaat).map((f) => {
    const jum = friday && f.name === "Zuhr";
    const own = jum ? jamaat?.jumuah ?? null : null;
    const at = own ?? f.at;
    // on a Friday the office's Jumu'ah azaan, where it gives one, stands in for Zuhr's
    const ownAzaan = jum ? jamaat?.azaan?.jumuah ?? null : null;
    return { k: "namaz" as const, t: minutesOf(at), name: jum ? "Jumuah" : f.name, at, starts: ownAzaan ?? f.starts, jamaat: own ? true : f.jamaat, azaan: ownAzaan ? true : f.azaan, tomorrow: false };
  });
  list.push({ k: "sun", t: minutesOf(t.sunrise), name: "Sunrise", at: t.sunrise });
  // Maghrib is worked out as sunset and three minutes
  const sunset = minutesOf(t.maghrib) - 3;
  const ss = hm(sunset);
  list.push({ k: "sun", t: sunset, name: "Sunset", at: `${ss.t} ${ss.ap}` });
  for (const b of nextBuses(minute)) {
    const run = PEWE_DEPARTURES.find((d) => d.time === b.time && d.to.startsWith(b.to));
    list.push({ k: "bus", t: minutesOf(b.time) + (b.tomorrow ? 1440 : 0), to: b.to, at: b.time, via: !!run?.to.includes("Pangari"), tomorrow: b.tomorrow });
  }
  list.push({ k: "break", t: 1440 });
  const fajr = todaysFive(namazTimes(doy + 1), jamaat)[0];
  list.push({ k: "namaz", t: minutesOf(fajr.at) + 1440, name: "Fajr", at: fajr.at, starts: fajr.starts, jamaat: fajr.jamaat, azaan: fajr.azaan, tomorrow: true });
  // the break sits before tomorrow's first; same-minute rows keep their order
  return list.map((e, i) => ({ e, i })).sort((a, b) => a.e.t - b.e.t || (a.e.k === "break" ? -1 : b.e.k === "break" ? 1 : a.i - b.i)).map((x) => x.e);
}
