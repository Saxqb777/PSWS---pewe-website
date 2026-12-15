import type { Lang } from "@/lib/lang";

/**
 * The namaz table's words in the five languages: the names of the five
 * namaz (and sunrise and Jumu'ah), and the small words around the times.
 */

const N = (en: string, hn: string, hi: string, mr: string, ur: string, ar: string): Record<Lang, string> => ({ en, hn, hi, mr, ur, ar });

export const NAMAZ_NAME: Record<string, Record<Lang, string>> = {
  Fajr: N("Fajr", "Fajr", "फ़ज्र", "फजर", "فجر", "الفجر"),
  Sunrise: N("Sunrise", "Sooraj nikalna", "सूर्योदय", "सूर्योदय", "طلوعِ آفتاب", "الشروق"),
  Zuhr: N("Zuhr", "Zuhr", "ज़ुहर", "जोहर", "ظہر", "الظهر"),
  Asr: N("Asr", "Asr", "अस्र", "असर", "عصر", "العصر"),
  Maghrib: N("Maghrib", "Maghrib", "मग़रिब", "मगरिब", "مغرب", "المغرب"),
  Isha: N("Isha", "Isha", "इशा", "ईशा", "عشاء", "العشاء"),
  Jumuah: N("Jumu’ah", "Jumma", "जुमा", "जुम्मा", "جمعہ", "الجمعة"),
};

/** A namaz name in the reader's language; any other word is returned as it is. */
export const namazName = (lang: Lang, name: string) => NAMAZ_NAME[name]?.[lang] ?? name;

export const NAMAZ_WORDS: Record<
  Lang,
  {
    today: string;
    boardSays: string;
    next: string;
    starts: string;
    /** the masjid's azaan time, where the office gives one */
    azaan: string;
    /** Friday's khutba time, where the office gives one */
    khutba: string;
    shafi: string;
    ramadan: string;
    day: (n: number) => string;
    sehri: string;
    iftar: string;
    in: (left: string) => string;
    tomorrow: string;
    inDays: (n: number) => string;
    byMoon: (date: string) => string;
    /**
     * The small line under namaz times, so a reader in the Gulf (or anywhere)
     * knows whose clock they are: Pewe's, in India. The times are never
     * turned into another country's: a namaz time belongs to its place.
     */
    where: string;
  }
> = {
  en: {
    today: "Namaz today in Pewe",
    boardSays: "jamaat as the board says, start as the sun says",
    next: "next",
    starts: "starts",
    azaan: "azaan",
    khutba: "khutba",
    shafi: "Shafi",
    ramadan: "Ramadan",
    day: (n) => `Day ${n}`,
    sehri: "Sehri ends",
    iftar: "Iftar",
    in: (l) => `in ${l}`,
    tomorrow: "Tomorrow",
    inDays: (n) => `In ${n} days`,
    byMoon: (d) => `about ${d}, by the moon`,
    where: "Times for Pewe, India (IST)",
  },
  hn: {
    today: "Pewe mein aaj ki namaz",
    boardSays: "jamaat board ke hisaab se, shuru suraj ke hisaab se",
    next: "agli",
    starts: "shuru",
    azaan: "Azaan",
    khutba: "Khutba",
    shafi: "Shafai",
    ramadan: "Ramzan",
    day: (n) => `${n}va roza`,
    sehri: "Sehri khatam",
    iftar: "Iftar",
    in: (l) => `${l} mein`,
    tomorrow: "Kal",
    inDays: (n) => `${n} din mein`,
    byMoon: (d) => `takreeban ${d}, chaand ke hisaab se`,
    where: "Pewe, India ka waqt (IST)",
  },
  hi: {
    today: "पेवे में आज की नमाज़",
    boardSays: "जमात बोर्ड के अनुसार, शुरू सूरज के अनुसार",
    next: "अगली",
    starts: "शुरू",
    azaan: "अज़ान",
    khutba: "ख़ुत्बा",
    shafi: "शाफ़ई",
    ramadan: "रमज़ान",
    day: (n) => `${n}वाँ रोज़ा`,
    sehri: "सेहरी ख़त्म",
    iftar: "इफ़्तार",
    in: (l) => `${l} में`,
    tomorrow: "कल",
    inDays: (n) => `${n} दिन में`,
    byMoon: (d) => `लगभग ${d}, चाँद के अनुसार`,
    where: "पेवे, भारत का समय (IST)",
  },
  mr: {
    today: "पेवेमधील आजची नमाज",
    boardSays: "जमात फलकानुसार, सुरुवात सूर्यानुसार",
    next: "पुढची",
    starts: "सुरुवात",
    azaan: "अजान",
    khutba: "खुतबा",
    shafi: "शाफई",
    ramadan: "रमजान",
    day: (n) => `${n}वा रोजा`,
    sehri: "सेहरी संपते",
    iftar: "इफ्तार",
    in: (l) => `${l} मध्ये`,
    tomorrow: "उद्या",
    inDays: (n) => `${n} दिवसांत`,
    byMoon: (d) => `सुमारे ${d}, चंद्रानुसार`,
    where: "पेवे, भारत येथील वेळ (IST)",
  },
  ur: {
    today: "پیوے میں آج کی نماز",
    boardSays: "جماعت بورڈ کے مطابق، آغاز سورج کے مطابق",
    next: "اگلی",
    starts: "آغاز",
    azaan: "اذان",
    khutba: "خطبہ",
    shafi: "شافعی",
    ramadan: "رمضان",
    day: (n) => `${n}واں روزہ`,
    sehri: "سحری ختم",
    iftar: "افطار",
    in: (l) => `${l} میں`,
    tomorrow: "کل",
    inDays: (n) => `${n} دن میں`,
    byMoon: (d) => `تقریباً ${d}، چاند کے مطابق`,
    where: "پیوے، بھارت کا وقت (IST)",
  },
  ar: {
    today: "الصلاة اليوم في بيوي",
    boardSays: "الجماعة حسب اللوحة، والبداية حسب الشمس",
    next: "القادمة",
    starts: "البداية",
    azaan: "الأذان",
    khutba: "الخطبة",
    shafi: "الشافعي",
    ramadan: "رمضان",
    day: (n) => `يوم ${n}`,
    sehri: "انتهاء السحور",
    iftar: "الإفطار",
    in: (l) => `بعد ${l}`,
    tomorrow: "غدًا",
    inDays: (n) => (n === 1 ? "بعد يوم" : n === 2 ? "بعد يومين" : n >= 3 && n <= 10 ? `بعد ${n} أيام` : `بعد ${n} يومًا`),
    byMoon: (d) => `نحو ${d}، حسب رؤية الهلال`,
    where: "مواقيت بيوي، الهند (IST)",
  },
};
