import { dateIn, type Lang } from "@/lib/lang";
import { rupees } from "@/lib/rates";
import { namazName } from "@/lib/i18n/namaz-words";
import { HOME2 } from "@/lib/i18n/home2";
import { AIR, AIR_SHORT } from "@/lib/i18n/air";
import { DIRECTORY, NUMBER_GROUPS, type DirectoryKind } from "@/lib/board";
import { DIRECTORY_IN } from "@/lib/i18n/directory";
import { FIND_PLACES } from "@/lib/find-places";
import type { AirLevel, Sky } from "@/lib/erp/weather";

/**
 * The search box's instant answers: the everyday live questions ("gold
 * rate", "agli bus", "Isha jamaat", "aaj barish?") are understood here, on
 * the words alone, in English, Hinglish, Hindi, Marathi and Urdu, and
 * answered with today's own numbers from the site. No model, no cost, and
 * it works with no key at all. Questions that must stay private (a death,
 * someone's phone number) are also caught here and sent to the right page,
 * so they never leave the site.
 *
 * No server code in this file: the facts come in from lib/erp/find-facts.ts,
 * and a test can import it as it is.
 */

/* ------------------------------------------------------------------ what the search answers with */

export type FactRow = { label: string; value: string };

export interface FindResult {
  places: { id: string; href: string; name: string }[];
  answer: string | null;
  busy?: boolean;
  /** big numbers for the answer card, at most 4 */
  facts?: FactRow[];
  /** the page to open for the whole story */
  open?: { href: string; name: string };
  /** live: today's figures, answered here; local: sent to the right page here; guide: a short general answer */
  kind?: "live" | "local" | "guide";
  /** the language the answer and its facts are in (the script the question was typed in), when it is not the site's */
  lang?: Lang;
  /** the facts are namaz, Sehri or Iftar times: the card says, small under them, that they are Pewe's (India, IST) */
  namazTimes?: boolean;
}

export const CURRENCIES = ["AED", "SAR", "QAR", "KWD", "OMR", "BHD", "USD", "EUR", "GBP"] as const;
export type Cur = (typeof CURRENCIES)[number];
export const SALAH = ["fajr", "zuhr", "asr", "maghrib", "isha"] as const;
export type Salah = (typeof SALAH)[number];
/** The outside or stored sources a fact needs; the rest (namaz start times, bus, holidays, dates) is worked out with no I/O. */
export type FactSource = "market" | "fuel" | "jamaat" | "weather" | "cricket";

type Day = { sky: Sky; max: number; min: number; rain: number };

/** Today's public facts in Pewe: rates, namaz, bus, holidays, weather, cricket. Never anything from the board or the numbers. */
export interface FindFacts {
  /** YYYY-MM-DD in Pewe */
  date: string;
  /** minutes after midnight, IST */
  minute: number;
  /** "22 Jumada al-Akhirah 1448" */
  hijri: string;
  ramadan: { day: number | null; daysToGo: number | null; startsOn: string | null };
  namaz: {
    starts: Record<Salah | "sunrise", string>;
    /** the masjid's jamaat times; null when they could not be read just now */
    jamaat: Record<Salah | "jumuah", string | null> | null;
    /** the masjid's azaan times, where the office gives them */
    azaan: Partial<Record<Salah | "jumuah", string | null>> | null;
    next: { key: Salah; at: string; jamaat: boolean; tomorrow: boolean };
  };
  buses: { to: "Guhagar" | "Chiplun"; time: string; tomorrow: boolean }[];
  /** every bus out of Pewe in a day, in order */
  departures: { time: string; to: string }[];
  /** the buses back to Pewe */
  back: { from: "Guhagar" | "Chiplun"; times: string[] }[];
  bank: { date: string; name: string; saturday: boolean } | null;
  holiday: { date: string; name: string } | null;
  eids: { date: string; name: string; moon: boolean }[];
  festival: { date: string; en: string; mr: string } | null;
  metals: { date: string; gold24: number | null; gold22: number | null; silverKg: number | null; dubaiGold24Aed: number | null } | null;
  money: { date: string; inr: Partial<Record<Cur, number>> } | null;
  fuel: { date: string; place: string; petrol: number | null; diesel: number | null; lpg: number | null; cng: number | null } | null;
  weather: { temp: number; sky: Sky; today: Day | null; tomorrow: Day | null } | null;
  air: { aqi: number; level: AirLevel } | null;
  cricket: { today: { teams: string; kind: string; time: string }[] | null; nextIndia: { teams: string; kind: string; date: string; time: string } | null } | null;
}

/* ------------------------------------------------------------------ privacy: what may leave the site */

/** Devanagari (०-९), Arabic-Indic (٠-٩) and Urdu/Persian (۰-۹) digits as 0-9, so a number typed in any script is seen. */
export const asciiDigits = (s: string) =>
  s.replace(/[०-९٠-٩۰-۹]/g, (d) => {
    const c = d.charCodeAt(0);
    return String(c >= 0x966 ? c - 0x966 : c >= 0x6f0 ? c - 0x6f0 : c - 0x660);
  });

/** Every digit as 0-9: fullwidth ９ (by NFKC) as well as the Indian and Arabic scripts. */
const digitsOf = (s: string) => asciiDigits(s.normalize("NFKC"));

/** A run of 7 or more digits, with spaces, dashes, dots, slashes, underscores or brackets between: a phone number, as far as anyone can tell. */
const PHONE = /\+?\(?\d(?:[\s\-./_()]*\d){6,}/g;
/** …unless it is plainly a date with a real month and day: 2026-12-10, 10-12-2026, 10.12.2026, 10/12/2026. */
const DATE = /^(?:(?:19|20)\d{2}([-./])(?:0?[1-9]|1[0-2])\1(?:0?[1-9]|[12]\d|3[01])|(?:0?[1-9]|[12]\d|3[01])([-./])(?:0?[1-9]|1[0-2])\2(?:19|20)\d{2})$/;
const isDate = (m: string) => DATE.test(m);
/** A phone number written anywhere in the text, in any script or layout. */
const hasPhone = (s: string) => (digitsOf(s).match(PHONE) ?? []).some((m) => !isDate(m));

/**
 * The question as it may leave the site: no phone numbers (7 or more digits,
 * in any script or layout), emails, web addresses, or people's names as far
 * as they can be told (see scrubNames below).
 */
export const scrub = (q: string) =>
  scrubNames(
    digitsOf(q)
      .replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, "[email]")
      .replace(/\b(?:https?:\/\/|www\.)\S+/gi, "[link]")
      .replace(/\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|in|org|net|co|io|me|info|app|link|ly|ae|sa|qa|pk|uk)\b\S*/gi, "[link]")
      .replace(PHONE, (m) => (isDate(m) ? m : "[number]")),
  ).slice(0, 200);

/** Words that tie a weather or air answer to a data source's name. */
const WEATHER_TALK = /weather|rain|temperature|forecast|humidity|\baqi\b|air quality|pollution|mausam|barish|baarish|°|मौसम|बारिश|पाऊस|पावस|तापमान|हवामान|हवा|प्रदूषण|موسم|بارش|درجہ حرارت|ہوا|آلودگی/i;

/**
 * A short answer must never speak of itself, name a weather source or say
 * words the site never says; it must never carry a long number either (the
 * only numbers it may give are the day's facts). Such an answer is dropped;
 * the places stay.
 */
export function unfitAnswer(a: string): boolean {
  return (
    /\b(?:AI|Claude|Anthropic|chat-?bots?|language models?|assistants?|artificial intelligence|ChatGPT|GPT)\b/i.test(a) ||
    /\bA\.\s?I\b/i.test(a) ||
    /एआई|ए\.आई|ए आई|एआय|ए\.आय|ए आय|आर्टिफ़िशियल|आर्टिफिशियल|कृत्रिम बुद्धि|क्लॉड|असिस्टेंट|असिस्टंट|अस्सिस्टेंट|भाषा मॉडे?ल|लैंग्वेज मॉडे?ल|लँग्वेज मॉडे?ल|चैटबॉट|चॅटबॉट|एंथ्रोपिक|ऐन्थ्रोपिक|एन्थ्रोपिक|اے\s?آئی|مصنوعی ذہانت|کلاڈ|کلاؤڈ|چیٹ\s?بوٹ|اسسٹنٹ|لینگویج ماڈل|زبان کا ماڈل|اینتھروپک/.test(a) ||
    // "I am a helper / your helper", in Hindi, Marathi and Urdu
    /(?:मैं|मी)\s+(?:एक\s+|आपका\s+|आपकी\s+|तुमचा\s+|तुमची\s+|आपला\s+)?(?:सहायक|सहाय्यक)|میں\s+(?:ایک\s+|آپ\s+کا\s+|آپ\s+کی\s+)?معاون/.test(a) ||
    /ha+l+a+l|हलाल|حلال|\bd[\s.-]?mart\b|डी[\s.-]?मार्ट|ڈی[\s.-]?مارٹ/i.test(a) ||
    /open[\s_-]?meteo|copernicus|\bcams\b|accu[\s-]?weather|ओपन[\s-]?(?:मेटिओ|मेटियो|मीटियो|मेटीओ)|कोपर्निकस|اوپن[\s-]?میٹیو|کوپرنیکس/i.test(a) ||
    // Google is fine for Google Pay or Maps; never as the source of a weather or air figure
    (/\bgoogle\b|गूगल|गुगल|گوگل/i.test(a) && WEATHER_TALK.test(a)) ||
    hasPhone(a) ||
    /[★☆⭐✩✪✫✬✭✮✯]/.test(a) ||
    // a star rating in words: "4.5 stars", "rated 4 out of 5", "4 स्टार", "4 ستارے"
    /\b[0-5](?:[.,]\d)?\s*\/\s*5\b|\d(?:[.,]\d)?\s*(?:out of 5\b|stars?\b)|\brat(?:ed|ing)\s+\d|\d(?:[.,]\d)?\s*(?:स्टार|तारे|سٹار|اسٹار|ستارے)/i.test(a)
  );
}

/**
 * True when a short answer gives a rupee amount, a clock time, a temperature
 * or a percentage that today's facts do not hold: a made-up number, shown as
 * if live, so the answer is dropped (the places stay). The emergency numbers
 * 108, 112 and 101, and zakat's 2.5%, are always allowed.
 */
export function numbersNotIn(answer: string, facts: string): boolean {
  const flat = (s: string) =>
    digitsOf(s)
      .replace(/(\d)[,٬](?=\d)/g, "$1")
      .replace(/(\d)٫(?=\d)/g, "$1.")
      .replace(/٪/g, "%");
  const f = flat(facts);
  let a = flat(answer);
  const esc = (n: string) => n.replace(/[.]/g, "\\.");
  // the emergency numbers, and zakat's fixed 2.5%, are not the day's figures
  const held = (n: string) => n === "108" || n === "112" || n === "101" || n === "2.5%" || new RegExp(`(?:^|[^\\d.])${esc(n)}(?!\\d)`).test(f);
  const asked: string[] = [];
  const take = (re: RegExp, out: (m: RegExpMatchArray) => string) => {
    a = a.replace(re, (...m) => {
      asked.push(out(m as unknown as RegExpMatchArray));
      return " ";
    });
  };
  // rupees: ₹13050, Rs. 24.55, 105.21 rupees, रु. 862, 862 روپے
  take(/(?:₹|\brs\b\.?|\binr\b|रु\.?|रू\.?)\s*(\d+(?:\.\d+)?)/gi, (m) => m[1]);
  take(/(\d+(?:\.\d+)?)\s*(?:rupees?|rupaye|rupaiye|rupay|rupiya|रुपये|रुपए|रुपया|रुपयांत|रुपयात|روپے|روپیہ|روپئے)/gi, (m) => m[1]);
  // clock times as the facts write them (7:45), whether typed 7:45, 07:45 or 7.45 pm
  take(/(\d{1,2})[:.](\d{2})(?=\s*(?:am|pm|a\.m|p\.m|baje|बजे|वाजता|वाजे|بجے))/gi, (m) => `${Number(m[1])}:${m[2]}`);
  take(/(\d{1,2}):(\d{2})/g, (m) => `${Number(m[1])}:${m[2]}`);
  take(/(-?\d+(?:\.\d+)?)\s*°/g, (m) => `${m[1]}°`);
  take(/(\d+(?:\.\d+)?)\s*%/g, (m) => `${m[1]}%`);
  return asked.some((n) => !held(n));
}

/* ------------------------------------------------------------------ reading the question */

/** One spelling for matching: digits as 0-9, lower case, no nukta, no Urdu vowel marks, no punctuation. */
export function norm(s: string): string {
  return asciiDigits(s)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/(\d)[,٬](?=\d)/g, "$1")
    .replace(/[़]/g, "") // nukta: ज़ is ज
    .replace(/ँ/g, "ं") // chandrabindu as anusvara: चाँदी is चांदी
    .replace(/[ً-ٰٟ]/g, "") // Urdu vowel marks
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[هة]/g, "ہ")
    .replace(/ۃ/g, "ہ")
    .replace(/[أإآ]/g, "ا")
    .replace(/['’‘`ʼ]/g, "")
    // a dot between digits is a decimal point ("1.5 gram", "0.5 tola", "500.50 dirham"); any other dot is punctuation
    .replace(/(?<!\d)\.|\.(?!\d)/g, " ")
    .replace(/[?!,;:"()[\]{}|/\\+*_=<>~@#$%^&\-–—…«»“”।॥؟،۔؛]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

type Kw = { w: string; prefix: boolean; fuzzy: boolean; phrase: boolean };
/** Words as written in the lists: a trailing * also matches longer words (Marathi's सोन्याचा), a trailing ~ also one slip of the finger. */
const kws = (list: string[]): Kw[] =>
  list.map((raw) => {
    const prefix = raw.endsWith("*");
    const fuzzy = raw.endsWith("~");
    const w = norm(raw.replace(/[*~]$/, ""));
    return { w, prefix, fuzzy, phrase: w.includes(" ") };
  });

/** One slip: a letter more, less, changed, or two swapped. */
function near(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;
    return a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2);
  }
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}

interface Text {
  n: string;
  padded: string;
  tokens: string[];
}
const textOf = (q: string): Text => {
  const n = norm(q);
  return { n, padded: ` ${n} `, tokens: n ? n.split(" ") : [] };
};

function has(t: Text, list: Kw[]): boolean {
  for (const k of list) {
    if (!k.w) continue;
    if (k.phrase) {
      if (t.padded.includes(` ${k.w} `) || (k.prefix && t.padded.includes(` ${k.w}`))) return true;
      continue;
    }
    for (const tok of t.tokens) {
      if (tok === k.w) return true;
      if (k.prefix && tok.startsWith(k.w)) return true;
      if (k.fuzzy && tok.length >= 5 && /^[a-z]+$/.test(tok) && near(tok, k.w)) return true;
    }
  }
  return false;
}

/* ------------------------------------------------------------------ the words, in every script and spelling */

const W = {
  death: kws(["inna lillahi", "innalillahi", "inna lillah", "इन्ना लिल्लाह", "انا للہ", "اناللہ", "death", "deaths", "died", "dead", "passed away", "janaza~", "janaaza", "janaja", "janazah", "jnaza", "janaze", "janazay", "funeral~", "funerals", "mayyat", "mayat", "maiyat", "mayyit", "inteqal", "intekal", "intiqal", "inteqaal", "intaqal", "intkal", "intikal", "wafat", "wafaat", "maut", "mout", "mrityu", "nidhan", "dafan", "dafn", "जनाजा", "जनाजे", "जनाज्या*", "मय्यत", "मैयत", "मय्यित", "इंतकाल", "इन्तकाल", "इंतेकाल", "निधन", "मृत्यु", "देहांत", "वफात", "मौत", "दफन", "अंत्यसंस्कार", "अंत्ययात्रा", "جنازہ", "جنازے", "میت", "انتقال", "وفات", "موت", "تدفین", "دفن",
    // "guzar gaye", "faut", RIP, Marathi मयत and देवाज्ञा, condolences, the graveyard, burial, the teeja and chehlum
    // (guzar and gujar as whole words only: not Gujarat, guzarish or guzara)
    "guzar", "guzre", "guzare", "guzra", "guzri", "gujre", "gujare", "gujar gaye", "gujar gae", "gujar gayi", "gujar gai", "gujar gaya", "गुजर", "गुजरे", "गुजरी", "गुजरा", "گزر گئے", "گزر گیا", "گزر گئی", "گزر گئیں",
    "faut", "fout", "फौत", "فوت", "rip", "r i p", "मयत", "देवाज्ञा", "स्वर्गवास*", "श्रद्धांजली", "श्रद्धांजलि", "shraddhanjali", "shradhanjali", "condolence*", "taziyat", "tazeeyat", "تعزیت", "رحلت",
    "qabrastan", "kabrastan", "kabristan", "qabristan", "qabrastaan", "kabrastaan", "कब्रस्तान", "कब्रिस्तान", "قبرستان", "dafna*", "dafan*", "दफना*", "teeja", "teejah", "chehlum", "chahlum", "chehllum", "چہلم"]),
  // "expire" is a death only when no document is named: not "licence expire", "passport expired"
  deathSoft: kws(["expire", "expired", "expiry"]),
  notDeath: kws(["licence", "license", "lisence", "passport", "visa", "card", "policy", "insurance", "bima", "recharge", "plan", "validity", "offer", "coupon", "membership", "subscription", "aadhar", "aadhaar", "pan", "document", "certificate", "permit", "medicine", "dawa", "date", "product", "food", "milk", "doodh", "battery", "warranty", "guarantee", "otp", "link", "password", "account", "ticket", "लायसन्स", "लाइसेंस", "पासपोर्ट", "कार्ड", "پاسپورٹ", "کارڈ"]),
  emergency: kws(["ambulance~", "ambulence", "embulance", "accident~", "hadsa", "hadasa", "haadsa", "aag", "fire", "fire brigade", "firebrigade", "agnishamak", "एम्बुलेंस", "एंबुलेंस", "ऐम्बुलेंस", "रुग्णवाहिका", "दुर्घटना", "अपघात", "हादसा", "आग", "अग्निशमन", "ایمبولینس", "حادثہ", "اگ", "فائر بریگیڈ"]),
  emergencySoft: kws(["emergency~", "emergancy", "imergency", "इमरजेंसी", "आपात", "आपातकाल", "आणीबाणी", "ایمرجنسی"]),
  moneyHelp: kws(["fees", "fee", "bill", "loan", "paisa", "paise", "madad", "madat", "help", "zakat", "ilaaj", "ilaj", "treatment", "kharcha", "फीस", "बिल", "मदद", "मदत", "इलाज", "पैसे", "پیسے", "مدد", "علاج", "فیس", "بل"]),
  // a phone, mobile, contact or WhatsApp is always about reaching someone: no "account" or "ticket" word cancels it
  phoneCue: kws(["mobile", "mob", "mobail", "phone", "fone", "phon", "contact", "contacts", "kontakt", "sampark", "cell", "whatsapp number", "मोबाइल", "मोबाईल", "मो", "फोन", "संपर्क", "فون", "موبائل", "رابطہ"]),
  // …but not the phone itself: "mobile recharge", "phone pe", "mobile banking app"
  notPhoneStrong: kws(["recharge", "banking", "app", "apps", "charger", "cover", "screen", "repair", "battery", "game", "games", "data", "sim", "pay", "pe", "phonepe", "wallet", "hotspot", "camera", "setting", "settings", "update", "otp", "रिचार्ज", "चार्जर", "ऐप", "ॲप", "ریچارج", "چارجر", "ایپ"]),
  // a bare "number" may be an account, ticket or PAN number
  numberCue: kws(["number", "numbers", "nambar", "numbar", "nomber", "namber", "numbr", "nmbr", "num", "नंबर*", "नम्बर*", "क्रमांक*", "نمبر"]),
  // WhatsApp: someone's number, unless it is the PSWS group or channel (the social page)
  whatsapp: kws(["whatsapp~", "watsapp", "whatsap", "watsap", "whatsaap", "watsaap", "व्हाट्सएप", "व्हाट्सऐप", "व्हॉट्सॲप", "व्हॉट्सअप", "व्हाट्सअप", "واٹس ایپ", "واٹس اپ", "واٹساپ"]),
  waGroup: kws(["group", "groups", "grup", "groop", "channel", "community", "join", "status", "dp", "web", "ग्रुप", "समूह", "चैनल", "चॅनल", "گروپ", "چینل"]),
  notPhone: kws(["account", "acount", "accont", "ifsc", "pnr", "upi", "aadhar", "aadhaar", "adhar", "pan", "seat", "ticket", "bank", "receipt", "raseed", "registration", "roll", "khata", "khaata", "खाता", "खाते", "अकाउंट", "रसीद", "پی این آر", "اکاؤنٹ", "کھاتہ", "رسید"]),
  office: kws(["office", "psws", "society", "sanstha", "committee", "president", "secretary", "daftar", "karyalay", "trust", "दफ्तर", "कार्यालय", "ऑफिस", "सोसाइटी", "संस्था", "समिती", "दफ़्तर", "دفتر", "سوسائٹی", "افس", "کمیٹی"]),
  explain: kws(["how to", "kaise kare", "kaise karen", "kaise karein", "kaise rakhe", "kaise rakhen", "kaise rakhte", "kaise kharide", "kaise bheje", "kaise bhejen", "kaise karte", "kaise padhe", "kaise padhen", "kaise padhte", "tarika", "tareeka", "tariqa", "tarieqa", "method", "niyat", "niyyat", "dua", "rakat", "rakaat", "why", "kyon", "kyun", "kyu", "meaning", "matlab", "history", "itihas", "कैसे पढ़*", "कैसे पढे", "तरीका", "क्यों", "क्यूं", "मतलब", "नियत", "दुआ", "रकात", "का अर्थ", "का कारण", "कसे करावे", "طریقہ", "کیوں", "مطلب", "نیت", "دعا", "رکعت"]),
  zakat: kws(["zakat", "zakaat", "zakath", "nisab", "jakat", "जकात", "ज़कात", "नसाब", "निसाब", "زکوۃ", "زکوٰۃ", "زکات", "نصاب"]),
  gold: kws(["gold~", "gould", "glod", "goald", "sona", "sone", "sonay", "sonaa", "sonu", "tola", "tole", "carat", "karat", "caret", "22k", "24k", "22kt", "24kt", "सोना", "सोने", "सोन्या*", "सोनं", "तोला", "तोळा", "कैरेट", "कॅरेट", "سونا", "سونے", "تولہ", "تولے", "قیراط"]),
  silver: kws(["silver~", "silvar", "chandi", "chaandi", "chandee", "chaandee", "chandhi", "चांदी", "चांदी*", "چاندی"]),
  dubai: kws(["dubai", "uae", "dubai mein", "दुबई", "دبئی"]),
  rateCue: kws(["rate", "rates", "ret", "bhav", "bhaav", "bhaw", "bhao", "price", "prices", "rupee", "rupees", "rupaye", "rupaya", "rupay", "rs", "inr", "exchange", "convert", "भाव", "दर", "रेट", "रुपये", "रुपया", "रुपयांत", "بھاؤ", "ریٹ", "روپے", "روپیہ", "کتنے"]),
  money: kws(["exchange rate", "currency", "forex", "rupee rate", "currency rate", "mudra", "मुद्रा", "करेंसी", "विनिमय", "کرنسی", "ایکسچینج ریٹ"]),
  fuelAll: kws(["fuel", "indhan", "eendhan", "ईंधन", "इंधन", "ایندھن"]),
  petrol: kws(["petrol~", "petrole", "patrol", "petral", "pertol", "petroll", "पेट्रोल*", "پیٹرول", "پٹرول"]),
  diesel: kws(["diesel~", "disel", "deisel", "dizel", "deezal", "dijel", "deezel", "dieasel", "डीजल", "डिजल", "डिझेल", "ڈیزل"]),
  lpg: kws(["lpg", "gas", "gas cylinder", "cylinder~", "silinder", "cilinder", "silender", "sylinder", "cylender", "gas tank", "गैस", "गॅस", "सिलेंडर", "सिलिंडर", "گیس", "سلنڈر", "سیلنڈر"]),
  cng: kws(["cng", "सीएनजी", "سی این جی"]),
  stomach: kws(["pet", "stomach", "acidity", "pait", "dawa", "dawai", "medicine", "पेट", "पोट", "दवा", "پیٹ", "دوا"]),
  bus: kws(["bus", "buses", "st", "s t", "lal pari", "laal pari", "lalpari", "msrtc", "st bus", "बस", "बसची", "बसचा", "बसने", "बसेस", "एसटी", "लाल परी", "लालपरी", "لال پری", "بس", "ایس ٹی"]),
  guhagar: kws(["guhagar~", "guhaghar", "gohagar", "guhager", "guhagr", "गुहागर*", "گوہاگر", "گہاگر", "گھاگر"]),
  chiplun: kws(["chiplun~", "chiploon", "chiplon", "chipalun", "chiplun*", "चिपलून*", "चिपळूण*", "चिपळुण*", "چپلون*", "چپلن"]),
  pangari: kws(["pangari", "पांगारी*", "پانگاری"]),
  busTime: kws(["time", "timing", "timings", "timetable", "kab", "when", "next", "agli", "agla", "pudhchi", "pudhil", "kitne baje", "gaadi", "gadi", "jaane", "jana", "jaana", "jaaye", "jayen", "vel", "waqt", "वेळ", "कधी", "कब", "गाडी", "पुढची", "अगली", "वक्त", "जाना", "जाने", "कब है", "کب", "وقت", "گاڑی", "اگلی", "جانا"]),
  // other buses and towns the Pewe ST timetable does not serve: those go to the travel page or the short answer
  travel: kws(["mumbai", "bombay", "borivali", "dadar", "thane", "pune", "panvel", "private", "sleeper", "ac", "travels", "redbus", "booking", "ticket", "train", "railway", "flight", "मुंबई", "मुम्बई", "ट्रेन", "रेल्वे", "ممبئی", "ٹرین",
    "ratnagiri", "ratnagiri~", "ratnagri", "रत्नागिरी", "رتناگری", "رتناگیری", "dapoli", "दापोली", "داپولی", "khed", "खेड", "کھیڑ", "kolhapur", "कोल्हापूर", "कोल्हापुर", "کولہاپور", "goa", "गोवा", "گوا",
    "school", "schools", "skool", "college", "स्कूल", "शाळा", "शाळेची", "कॉलेज", "اسکول", "کالج", "xavier"]),
  // Hindi "बस करो" is "stop it", not a bus
  notBus: kws(["बस करो", "बस कर", "बस करा", "बस हो गया", "बस हुआ", "bas karo", "bas kar", "bas ho gaya", "bus karo", "bus kar", "بس کرو", "بس کر"]),
  last: kws(["last", "aakhri", "akhri", "aakhari", "antim", "shevatchi", "shevti", "आखिरी", "अंतिम", "शेवटची", "शेवटची*", "اخری"]),
  next: kws(["next", "agli", "agla", "agle", "aglee", "upcoming", "abhi", "ab", "pudhchi", "pudhil", "pudhcha", "अगली", "अगला", "अभी", "पुढची", "पुढील", "पुढचा", "اگلی", "اگلا", "ابھی"]),
  backTo: kws(["to pewe", "for pewe", "pewe ke liye", "pewe aane", "pewe ane", "pewe la", "pewe ko", "पेवे के लिए", "पेवेला", "पेवे को", "پیوے کے لیے", "پیوے کو"]),
  sehri: kws(["sehri", "sehari", "sahri", "sehr", "suhoor", "suhur", "sahur", "sehry", "sahari", "सेहरी", "सहरी", "سحری"]),
  iftar: kws(["iftar~", "iftaar", "aftari", "iftari", "aftar", "iftaari", "इफ्तार", "इफतार", "افطار", "افطاری"]),
  ramadan: kws(["ramadan~", "ramzan~", "ramazan", "ramdan", "ramjan", "ramadhan", "roza", "roze", "rozah", "rozay", "rozey", "roja", "रमजान", "रमदान", "रमजान*", "रोजा", "रोजे", "روزہ", "روزے", "رمضان", "روزوں"]),
  eid: kws(["eid", "id ul fitr", "idul fitr", "eid ul fitr", "eid ul adha", "eidul adha", "eid ul azha", "bakri id", "bakrid", "bakra eid", "bakri eid", "ramzan id", "ईद", "बकरीद", "बकरी ईद", "عید", "بقرعید", "عیدالفطر", "عید الاضحی"]),
  fitr: kws(["fitr", "ramzan id", "ramzan eid", "ramadan eid", "choti eid", "meethi eid", "फित्र", "رمضان", "فطر"]),
  adha: kws(["adha", "azha", "zuha", "bakri", "bakrid", "bakra", "badi eid", "बकरी*", "बकरीद", "اضحی", "بقر*"]),
  namaz: kws(["namaz~", "namaaz", "nmaz", "namaj", "nimaz", "namz", "salah", "salat", "salaat", "prayer", "prayers", "azan", "azaan", "ajan", "adhan", "azzan", "aazan", "jamaat~", "jamat", "jamaath", "jammat", "jamaatt", "jumaat", "नमाज*", "अजान", "जमात*", "जमाअत", "نماز", "اذان", "جماعت", "صلات"]),
  jamaatWord: kws(["jamaat~", "jamat", "jamaath", "jammat", "jamaatt", "जमात*", "जमाअत", "جماعت"]),
  fajr: kws(["fajr", "fajar", "fazr", "fazar", "fajir", "fujr", "fajer", "फज्र", "फजर*", "فجر"]),
  zuhr: kws(["zuhr", "zohar", "zohr", "zuhar", "johar", "johr", "dhuhr", "duhr", "zuhur", "zohor", "zuhar", "जुहर", "जोहर*", "ظہر"]),
  asr: kws(["asr", "अस्र", "عصر"]),
  asrSoft: kws(["asar", "asir", "असर*"]),
  maghrib: kws(["maghrib~", "magrib", "magreb", "maghreb", "magrib", "maghrb", "magrhib", "मगरिब*", "मगरीब*", "مغرب"]),
  isha: kws(["taraweeh", "taravih", "tarawih", "taraweh", "तरावीह", "تراویح", "isha", "esha", "ishaa", "eisha", "isha'a", "इशा", "ईशा", "ईशाची", "इशाची", "ईशाचा", "इशा की", "عشاء", "عشا"]),
  jumuah: kws(["jumma", "juma", "jummah", "jumah", "jumuah", "jumua", "jummaa", "jumu", "friday namaz", "friday prayer", "जुमा", "जुम्मा*", "جمعہ"]),
  sunrise: kws(["sunrise", "suryoday", "sooryoday", "tulu", "सूर्योदय", "طلوع"]),
  holiday: kws(["holiday~", "holidays", "holliday", "hollidays", "holyday", "chutti*", "chhutti*", "chuti", "chhuti", "sutti", "suttee", "bank holiday", "public holiday", "छुट्टी*", "छुट्टियां", "सुट्टी*", "सुट्ट्या", "चھٹی", "چھٹی", "چھٹیاں", "تعطیل"]),
  bank: kws(["bank", "banks", "बैंक*", "बँक*", "بینک", "بنک"]),
  closed: kws(["band", "bandh", "closed", "close", "shut", "khula", "khule", "open", "off", "बंद", "खुला", "खुले", "उघडे", "بند", "کھلا", "کھلے"]),
  festival: kws(["festival~", "festivals", "tyohar", "tyohaar", "tehwar", "tehvar", "tyohar*", "त्योहार", "त्यौहार", "सण*", "تہوار"]),
  cricket: kws(["cricket~", "criket", "cricet", "kriket", "crickat", "krikat", "match", "matches", "mach", "score", "scor", "skor", "ipl", "t20", "odi", "test match", "world cup", "royal challengers", "rcb", "क्रिकेट", "मैच", "मॅच", "सामना", "स्कोर", "स्कोअर", "کرکٹ", "میچ", "اسکور", "سکور"]),
  score: kws(["score", "scor", "skor", "live", "स्कोर", "स्कोअर", "اسکور", "سکور"]),
  weather: kws(["weather~", "wether", "wheather", "weathr", "mausam", "mosam", "mousam", "mausum", "mosum", "mausm", "barish", "baarish", "barsaat", "barsat", "baarishe", "rain", "raining", "rainy", "paus", "paaus", "paoos", "temperature~", "temprature", "tempreture", "temp", "garmi", "thand", "thandi", "sardi", "dhoop", "forecast~", "humidity", "umas", "toofan", "tufan", "storm", "cyclone", "मौसम", "बारिश", "बरसात", "पाऊस", "पावस", "पावसा*", "तापमान", "गर्मी", "ठंड", "ठंडी", "थंडी", "हवामान", "उकाडा", "तूफान", "वादळ", "موسم", "بارش", "برسات", "درجہ حرارت", "گرمی", "سردی", "ٹھنڈ", "طوفان"]),
  rain: kws(["barish", "baarish", "barsaat", "barsat", "rain", "raining", "rainy", "paus", "paaus", "बारिश", "बरसात", "पाऊस", "पावस", "पावसा*", "بارش", "برسات"]),
  fever: kws(["bukhar", "bukhaar", "fever", "body", "बुखार", "ताप", "بخار"]),
  abroad: kws(["dubai", "riyadh", "jeddah", "makkah", "mecca", "madina", "doha", "muscat", "kuwait", "bahrain", "london", "abu dhabi", "toronto", "new york", "dar es salaam", "kigali", "saudi", "qatar", "oman", "दुबई", "सऊदी", "دبئی", "ریاض", "جدہ", "مکہ"]),
  tomorrow: kws(["tomorrow", "tomorow", "tmrw", "kal", "kaal", "udya", "उद्या", "कल", "کل"]),
  air: kws(["aqi", "a q i", "air quality", "air pollution", "pollution~", "polution", "pradushan", "pradooshan", "dhool", "dhul", "dust", "smog", "hawa", "प्रदूषण", "धूल", "धूळ", "धुरळा", "हवेची", "हवेचा", "एक्यूआई", "آلودگی", "دھول", "اے کیو ائی"]),
  // "hava" in Roman Marathi is also "want" ("mala paani hava"), like हवा: air only with "kaisi", "kharab" or alone
  airSoft: kws(["air", "हवा", "ہوا", "hava", "havaa"]),
  airCue: kws(["kaisi", "kesi", "kaisa", "kashi", "kasa", "quality", "kharab", "saaf", "clean", "कैसी", "कैसा", "कशी", "कसा", "गुणवत्ता", "खराब", "साफ", "स्वच्छ", "کیسی", "معیار", "خراب", "صاف"]),
  airTravel: kws(["india", "ticket", "flight", "booking", "fare", "arabia", "airport", "plane", "indigo", "port", "line", "lines", "hostess", "force"]),
  todayCue: kws(["aaj", "aj", "today", "todays", "abhi", "आज", "اج"]),
  dateWord: kws(["date", "tarikh*", "tareekh*", "tarik", "taarikh", "taareekh", "din", "day", "vaar", "तारीख*", "तारीख", "दिनांक", "दिन", "वार", "तिथी", "तिथि", "تاریخ", "دن"]),
  hijri: kws(["hijri", "hijari", "hijree", "islamic date", "islamic month", "islami tarikh", "islami tareekh", "islami mahina", "chand ki tarikh", "chand ki tareekh", "chand", "chaand", "हिजरी", "इस्लामी", "चांद", "ہجری", "اسلامی", "چاند"]),
  marriage: kws(["shaadi", "shadi", "shaadee", "shadee", "nikah", "nikaah", "nikkah", "walima", "valima", "waleema", "marriage", "wedding", "mehndi", "mehendi", "haldi", "sagai", "mangni", "engagement", "baraat", "barat", "lagn", "lagna", "lagin", "शादी", "निकाह", "वलीमा", "सगाई", "मंगनी", "बारात", "मेहंदी", "हल्दी", "लग्न*", "साखरपुडा", "شادی", "نکاح", "ولیمہ", "منگنی", "بارات", "مہندی"]),
  function: kws(["function", "functions", "jalsa", "ijtema", "ijtima", "programme", "program", "karyakram", "dawat", "daawat", "aqiqa", "aqeeqa", "aqiqah", "फंक्शन", "जलसा", "कार्यक्रम", "दावत", "अकीका", "جلسہ", "اجتماع", "فنکشن", "دعوت", "عقیقہ"]),
};

/* people's names: an honorific beside a word is a name ("Shaikh saheb", "Rashid bhai", "Haji Imran") */
const HONOR_AFTER = new Set(["saheb", "sahab", "saab", "sahib", "bhai", "bhaijaan", "bhau", "seth", "sheth", "chacha", "kaka", "mama", "mamu", "miya", "miyan", "mian", "ji", "jee", "bhabhi", "baji", "aapa", "tai", "साहब", "साहेब", "साब", "भाई", "भाईजान", "भाऊ", "शेठ", "सेठ", "चाचा", "काका", "मामा", "मामू", "मियां", "जी", "भाभी", "ताई", "صاحب", "بھائی", "بھائیجان", "چچا", "ماموں", "میاں", "جی", "سیٹھ", "بھابھی", "باجی", "اپا"].map(norm));
const HONOR_BEFORE = new Set(["mr", "mrs", "shri", "shree", "smt", "janab", "haji", "maulana", "molana", "maulvi", "moulvi", "mufti", "श्री", "श्रीमती", "जनाब", "हाजी", "मौलाना", "मुफ्ती", "جناب", "حاجی", "مولانا", "مولوی", "مفتی"].map(norm));
/** Words beside an honorific that are not a name: "haan ji", "mere bhai", "maulana kaun hai". */
const NOT_A_NAME = new Set(["mere", "meri", "mera", "mujhe", "hamare", "hamara", "apne", "aap", "aapke", "aapka", "aapki", "tum", "tumhare", "unke", "uske", "iske", "hello", "hi", "hey", "salam", "salaam", "haan", "han", "ha", "ok", "okay", "please", "plz", "pls", "arre", "are", "o", "oh", "ae", "ye", "yeh", "wo", "woh", "ek", "sab", "sabhi", "my", "our", "your", "dear", "the", "a", "an", "is", "of", "ka", "ki", "ke", "ko", "se", "ne", "aur", "ya", "and", "or", "thank", "thanks", "shukriya", "kaun", "kya", "kaise", "kab", "kahan", "who", "what", "how", "when", "where", "hai", "hain", "he", "h", "मेरे", "मेरा", "मेरी", "माझे", "माझा", "माझी", "आप", "आपके", "हां", "अरे", "ओ", "एक", "सब", "हमारे", "का", "की", "के", "को", "से", "ने", "और", "या", "आणि", "कौन", "क्या", "कैसे", "कोण", "है", "میرے", "میرا", "میری", "اپ", "ہاں", "ارے", "ایک", "سب", "ہمارے", "کا", "کی", "کے", "کو", "سے", "نے", "اور", "یا", "کون", "کیا", "کیسے", "ہے"].map(norm));

/** Marathi joins the honorific to the ending: भाऊंची, साहेबांचा, भाईंना; "bhaunchi", "sahebancha". */
const HONOR_JOINED = /^(?:भाऊ|भाई|साहेब|साहब|शेठ|सेठ|काका|मामा|ताई|भाभी)(?:ं|ां)?(?:चा|ची|चे|च्या|ना|ला|नी|कडे)$|^(?:bhau|bhai|saheb|sahab|seth|sheth|kaka|mama|tai)(?:n|an)?(?:cha|chi|che|chya|na|la|ni|kade)$/;

/** A person named by an honorific: a word before "saheb", "bhai", "भाऊ", "صاحب", or after "Haji", "Janab", "श्री". */
function nameBy(t: Text): boolean {
  const k = t.tokens;
  for (let i = 0; i < k.length; i++) {
    if ((HONOR_AFTER.has(k[i]) || HONOR_JOINED.test(k[i])) && i > 0 && !NOT_A_NAME.has(k[i - 1]) && !/^\d/.test(k[i - 1])) return true;
    if (HONOR_BEFORE.has(k[i]) && i + 1 < k.length && !NOT_A_NAME.has(k[i + 1]) && !/^\d/.test(k[i + 1])) return true;
  }
  return false;
}
/** "Who", "whose", "kaun", "कौन", "कोण", "کون": a question about a person, whose answer is a name. */
const WHO = /(^| )(who|whom|whose|kaun|kon|koun|kaon|kisne|kisnay|kiska|kiski|kiske|kisko|कौन|किसने|किसका|किसकी|किसके|किसको|कोण|कोणी|कोणाचा|कोणाची|कोणाचे|कोणाला|کون|کس)( |$)/;
/**
 * True when the question names someone with an honorific, or asks who someone is: such a question never goes
 * to the short-answer model (a name typed in lower case or in Hindi or Urdu script has no honorific to catch).
 */
export const namesSomeone = (q: string) => {
  const t = textOf(q);
  return nameBy(t) || WHO.test(t.n);
};

/* the numbers: the kind of number asked for, from the page's own names in five languages and the village's words */
const SERVICE_STRONG: [DirectoryKind, string[]][] = [
  ["doctor", ["doctor~", "docter", "doctar", "dactor", "daktar", "dr", "डॉक्टर", "डाक्टर", "डॉ", "ڈاکٹر"]],
  ["hospital", ["hospital~", "hospitals", "clinic", "dawakhana", "davakhana", "aspatal", "haspatal", "अस्पताल", "हॉस्पिटल", "रुग्णालय", "दवाखाना", "اسپتال", "ہسپتال", "کلینک"]],
  ["electricity", ["bijli", "bijlee", "msedcl", "mahavitaran", "electricity", "lineman", "बिजली", "वीज", "महावितरण", "بجلی"]],
  ["electrician", ["electrician~", "electricain", "wireman", "electrishan", "इलेक्ट्रीशियन", "इलेक्ट्रिशियन", "الیکٹریشن"]],
  ["plumber", ["plumber~", "plumbar", "plumer", "nal fitter", "प्लंबर", "پلمبر"]],
  ["carpenter", ["carpenter~", "carpentar", "sutar", "suthar", "badhai", "barhai", "सुतार", "बढई", "بڑھئی"]],
  ["mason", ["mason", "gavandi", "gawandi", "gavundi", "mistri", "mistry", "raj mistri", "rajmistri", "गवंडी", "मिस्त्री", "राजमिस्त्री", "مستری"]],
  ["mechanic", ["mechanic~", "mekanik", "mecanic", "garage", "puncture", "मैकेनिक", "मेकॅनिक", "गॅरेज", "مکینک"]],
  ["transport", ["rickshaw~", "riksha", "rikshaw", "rickshow", "riksha", "autorickshaw", "tempo", "रिक्शा", "रिक्षा", "टेम्पो", "रिक्शा", "رکشہ", "رکشا", "ٹیمپو"]],
  ["police", ["police", "polis", "police patil", "पुलिस", "पोलीस", "پولیس"]],
  ["panchayat", ["panchayat", "gram panchayat", "grampanchayat", "sarpanch", "gramsevak", "gram sevak", "पंचायत", "ग्रामपंचायत", "सरपंच", "ग्रामसेवक", "پنچایت", "سرپنچ"]],
  ["post", ["post office", "postoffice", "dak ghar", "daak ghar", "डाकघर", "पोस्ट ऑफिस", "ڈاک خانہ", "پوسٹ افس"]],
  ["government", ["talathi", "tehsil", "tahsil", "tehsildar", "तलाठी", "तहसील", "तहसीलदार"]],
];
const SERVICE_WEAK: [DirectoryKind, string[]][] = [
  ["electricity", ["light", "lite", "लाइट", "लाईट", "لائٹ"]],
  ["transport", ["taxi", "auto", "jeep", "gaadi", "टॅक्सी", "टैक्सी", "ऑटो", "ٹیکسی"]],
  ["ration", ["ration", "rashan", "राशन", "रेशन", "راشن"]],
  ["bus", ["depot", "aagar", "st depot", "bus", "आगार", "डिपो", "बस", "ڈپو", "بس"]],
  ["konkanbus", ["mumbai bus", "konkan bus", "travels", "private bus"]],
  ["rto", ["rto", "driving school", "driving", "licence", "license", "लायसन्स", "लाइसेंस", "لائسنس"]],
  ["internet", ["wifi", "wi fi", "cable", "internet", "broadband", "net", "वाईफाई", "केबल", "इंटरनेट", "کیبل", "انٹرنیٹ"]],
  ["business", ["shop", "dukan", "dukaan", "store", "दुकान", "دکان"]],
];
const strongService = SERVICE_STRONG.map(([k, w]) => [k, kws(w)] as const);
// every name the numbers page gives a kind, in every language, also counts once a number is asked for
const weakService = [
  ...SERVICE_WEAK.map(([k, w]) => [k, kws(w)] as const),
  ...(Object.keys(DIRECTORY) as DirectoryKind[]).filter((k) => k !== "other" && k !== "service").map(
    (k) =>
      [
        k,
        kws([
          k,
          DIRECTORY[k].replace(/\(.*?\)/g, ""),
          ...Object.values(DIRECTORY_IN).map((l) => l[k].replace(/\(.*?\)/g, "")),
        ].filter((x) => norm(x).length >= 3)),
      ] as const,
  ),
];

const CUR_WORDS: [Cur, Kw[]][] = [
  ["QAR", kws(["qatar riyal", "qatari riyal", "qatar rial", "qatari rial", "qar", "qatari", "कतर रियाल", "कतार रियाल", "قطری ریال", "قطری"])],
  ["OMR", kws(["oman rial", "omani rial", "oman riyal", "omani riyal", "omr", "omani", "ओमानी", "عمانی"])],
  ["BHD", kws(["bahrain dinar", "bahraini dinar", "bhd", "bahraini", "बहरीनी", "بحرینی"])],
  ["KWD", kws(["dinar", "dinaar", "deenar", "dinars", "kwd", "kuwaiti", "kuwait dinar", "दीनार", "दिनार", "کویتی", "دینار"])],
  // no one-slip match for riyal: "royal" and "rival" are one slip away
  ["SAR", kws(["riyal", "riyals", "riyaal", "riyall", "riyl", "reyal", "reyaal", "ryal", "riyel", "rial", "riyal*", "saudi riyal", "रियाल*", "ریال"])],
  ["AED", kws(["dirham~", "dirhams", "dirhum", "derham", "dhiram", "diram", "dirhem", "dhirham", "aed", "दिरहम*", "दिरम", "درہم", "درھم"])],
  ["USD", kws(["dollar~", "dollars", "dolar", "dollor", "dalar", "doller", "usd", "डॉलर", "डालर", "ڈالر"])],
  ["EUR", kws(["euro", "euros", "eur", "यूरो", "युरो", "یورو"])],
  ["GBP", kws(["pound", "pounds", "gbp", "sterling", "पाउंड", "पौंड", "پاؤنڈ"])],
];
/** A country alone, with "rate" beside it: "dubai rate", "saudi ka bhav". */
const COUNTRY_CUR: [Cur, Kw[]][] = [
  ["AED", kws(["uae", "dubai", "abu dhabi", "sharjah", "emirates", "दुबई", "دبئی"])],
  ["SAR", kws(["saudi", "riyadh", "jeddah", "sar", "सऊदी", "सौदी", "سعودی"])],
  ["QAR", kws(["qatar", "doha", "कतर", "قطر"])],
  ["KWD", kws(["kuwait", "कुवैत", "کویت"])],
  ["OMR", kws(["oman", "muscat", "ओमान", "عمان"])],
  ["BHD", kws(["bahrain", "बहरीन", "بحرین"])],
  ["USD", kws(["america", "usa", "अमेरिका", "امریکہ"])],
];

/* ------------------------------------------------------------------ names out of the question */

/** Everyday words that are often typed with a capital, so are never taken for a name. */
const COMMON = `i im ive id me my mine we us our you your he him his she her it its they them their this that these those there here
a an the and or but if so not no yes of in on at to for from by with about into over under after before up down out off as than then
is am are was were be been being do does did done have has had can could will would shall should may might must
what which who whom whose when where why how much many more most some any all each every other another such only own same very
tell me please give show find need want know get make help say ask call send open check search explain write
today tomorrow yesterday now next last first new old good best near nearby free time date day week month year morning evening night
kya kaise kaisa kaisi kab kahan kaha kaun kon kitna kitne kitni kyun kyon kyu mujhe mera meri mere hum hamara hamare aap aapka aapki aapke
apna apne tum tumhara ye yeh wo woh vo is us iska uska unka hai hain tha thi the ho hoga hogi hoti hota ka ki ke ko se me mein par aur ya bhi
nahi nahin na haan han ji batao bataiye bataye bata chahiye karna karo kare karen hona hota kal aaj abhi please plz pls sir madam bhai
mala mi tumhi aahe ahe ka kay kasa kashi kuthe kevha kon konta
salam salaam assalamualaikum assalamu alaikum walaikum inshallah insha mashallah alhamdulillah subhanallah bismillah allah ameen amin jazakallah
hello hi hey dear thanks thank shukriya ok okay sorry
pewe peve guhagar chiplun ratnagiri konkan kokan maharashtra india bharat mumbai bombay pune delhi goa dapoli khed kolhapur panvel thane
dubai sharjah abudhabi saudi riyadh jeddah makkah mecca madina medina qatar doha oman muscat kuwait bahrain gulf arab arabia uae
america usa england uk britain london europe asia africa china japan pakistan bangladesh nepal iran iraq turkey egypt france germany russia
australia canada singapore malaysia indonesia
islam islamic muslim muslims quran koran hadith hadees prophet nabi rasool rasul muhammad mohammad mohammed mohd eid hajj haj umrah zakat
sadaqah sadqa ramadan ramzan shab barat miraj muharram ashura jumma juma friday hindu christian christmas diwali holi ganesh ganpati shivaji
monday tuesday wednesday thursday saturday sunday january february march april may june july august september october november december
english hindi marathi urdu arabic hinglish
google whatsapp facebook youtube instagram gmail aadhaar aadhar paytm phonepe gpay upi android iphone covid corona god lord mr mrs dr
gram panchayat sarpanch talathi tehsil police post office bank sbi society psws committee masjid mosque madrasa school college hospital`
  .split(/\s+/)
  .filter(Boolean);
const KNOWN = new Set<string>(
  [
    ...COMMON,
    ...Object.values(W).flatMap((list) => list.flatMap((k) => k.w.split(" "))),
    ...[...SERVICE_STRONG, ...SERVICE_WEAK].flatMap(([k, words]) => [k, ...words.flatMap((x) => norm(x.replace(/[*~]$/, "")).split(" "))]),
    ...[...CUR_WORDS, ...COUNTRY_CUR].flatMap(([c, list]) => [c.toLowerCase(), ...list.flatMap((k) => k.w.split(" "))]),
    ...FIND_PLACES.flatMap((p) => [...p.words, p.name.en, p.name.hn, p.id].flatMap((x) => norm(x).split(" "))),
    ...Object.values(DIRECTORY).flatMap((x) => norm(x).split(" ")),
  ].filter((x) => x.length > 1),
);
/** Hinglish and Marathi words that follow a name: "Rashid ka", "Imran ko", "Salim cha". */
const AFTER_NAME = new Set(["ka", "ki", "ke", "ko", "se", "ne", "cha", "chi", "che", "la", "kadun", "kade", "s"]);

/**
 * People's names out of a question that goes to the short-answer model, as
 * far as they can be told: a capitalised word that is none of the site's or
 * everyday words ("Who is Abdul Rashid Shaikh" → "Who is [name]"). The first
 * word of a sentence counts only when a name plainly follows or a
 * "ka/ki/ko" comes after it. Names typed in small letters or in Devanagari
 * or Urdu cannot be told this way; a question that names someone with an
 * honorific (saheb, bhai, भाऊ, صاحب) does not go to the model at all.
 */
function scrubNames(q: string): string {
  const words = [...q.matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)?/g)].map((m) => ({ w: m[0], at: m.index ?? 0 }));
  const capital = (w: string) => /^[A-Z][a-z]/.test(w) && !KNOWN.has(w.replace(/['’]s$/i, "").toLowerCase());
  const isName = words.map((x, i) => {
    if (!capital(x.w)) return false;
    const before = i === 0 ? q.slice(0, x.at) : q.slice(words[i - 1].at + words[i - 1].w.length, x.at);
    const starts = i === 0 || /[.?!।؟\n]/.test(before);
    if (!starts) return true;
    const next = words[i + 1];
    return /['’]s$/i.test(x.w) || (!!next && (capital(next.w) || AFTER_NAME.has(next.w.toLowerCase())));
  });
  let out = q;
  for (let i = words.length - 1; i >= 0; i--) {
    if (isName[i]) out = out.slice(0, words[i].at) + "[name]" + out.slice(words[i].at + words[i].w.length);
  }
  return out.replace(/\[name\](?:\s+\[name\])+/g, "[name]");
}

/* ------------------------------------------------------------------ the intents */

export type Intent =
  | { kind: "death" }
  | { kind: "board"; f: "marriage" | "function" }
  | { kind: "emergency" }
  | { kind: "numbers"; dir: DirectoryKind | null; office: boolean }
  | { kind: "metal"; gold: boolean; silver: boolean; grams: number | null; dubai: boolean }
  | { kind: "money"; code: Cur | null; amount: number | null }
  | { kind: "fuel"; fuel: "petrol" | "diesel" | "lpg" | "cng" | null }
  | { kind: "bus"; to: "Guhagar" | "Chiplun" | null; back: boolean; last: boolean }
  | { kind: "ramadan"; which: "sehri" | "iftar" | null }
  | { kind: "namaz"; which: Salah | "jumuah" | "sunrise" | "next" | "all"; jamaat: boolean }
  | { kind: "holiday"; which: "bank" | "holiday" | "festival" | "eid" | null; eid: "fitr" | "adha" | null }
  | { kind: "cricket"; score: boolean }
  | { kind: "weather"; tomorrow: boolean; rain: boolean }
  | { kind: "air" }
  | { kind: "date"; hijri: boolean };

export type IntentKind = Intent["kind"];

/** Weight asked for, in grams: "10 gram", "2 tola", "५ ग्राम". */
function gramsIn(n: string): number | null {
  const g = /(\d+(?:\.\d+)?)\s*(?:g|gm|gms|gram|grams|graam|ग्राम|ग्रॅम|گرام)(?![a-z])/.exec(n);
  if (g) return Number(g[1]) || null;
  const t = /(\d+(?:\.\d+)?)\s*(?:tola|tole|तोला|तोळा|تولہ|تولے)(?![a-z])/.exec(n);
  if (t) return Number(t[1]) * 11.6638 || null;
  return null;
}

/** "1000 dirham", "५०० रियाल": the number just before the currency's word. */
function amountIn(t: Text, words: Kw[]): number | null {
  for (let i = 0; i + 1 < t.tokens.length; i++) {
    if (!/^\d+(?:\.\d+)?$/.test(t.tokens[i])) continue;
    const rest = textOf(t.tokens.slice(i + 1, i + 3).join(" "));
    if (has({ ...rest, tokens: rest.tokens.slice(0, 1), padded: ` ${rest.n} ` }, words)) {
      const v = Number(t.tokens[i]);
      return v > 1 && v < 1e8 ? v : null;
    }
  }
  return null;
}

/**
 * What a question is, when it is one of the everyday live questions or one
 * that must be answered here for privacy; null for anything else (that goes
 * on to the place match and, if need be, the short general answer).
 */
export function matchIntent(q: string): Intent | null {
  const t = textOf(q);
  if (t.n.length < 2) return null;
  const words = t.tokens.length;

  // private first: a death, a number, an emergency never go further
  if (has(t, W.death) || (has(t, W.deathSoft) && !has(t, W.notDeath))) return { kind: "death" };
  if (has(t, W.emergency) || /^(108|112|101)$/.test(t.n) || (has(t, W.emergencySoft) && !has(t, W.moneyHelp))) return { kind: "emergency" };
  // a phone number typed into the question (in any script or layout): it is about a number, so it stays here
  const typedPhone = hasPhone(q);
  // reaching someone: "phone", "mobile", "WhatsApp" (not the group); "Rashid ka no.", "का नं.";
  // "call karna hai", "kaise baat karu"; a bare "number" only when it is not an account, ticket or PAN number
  const reach =
    (has(t, W.phoneCue) && !has(t, W.notPhoneStrong)) ||
    (has(t, W.whatsapp) && !has(t, W.waGroup)) ||
    /(^| )(ka|ki|ke|cha|chi|che|का|की|के|चा|ची|चे|کا|کی|کے) (no|nm|nmbr|नं|नं0)( |$)/.test(t.n) ||
    /(^| )wa (no|nm|nmbr|number|nambar)( |$)/.test(t.n) ||
    /(^| )(call|phone|fone) (karna|karni|karu|karoon|karun|karo|kar|kare|karen|karein|lagana|lagao|lagau)( |$)/.test(t.n) ||
    /(^| )baat (karni|karna|karu|karoon|karun|kare|karen|karein|ho sakti|kar sakta|kar sakte)( |$)/.test(t.n) ||
    /(कॉल|कोल) (करना|करनी|करूं|करू|करा|करो|करायचा|करायचे)|बात (करनी|करना|करूं|करूँ)|بات (کرنی|کرنا|کروں)|کال (کرنی|کرنا|کروں)/.test(t.n);
  const numberAsked = typedPhone || reach || (has(t, W.numberCue) && !has(t, W.notPhone));
  const strong = strongService.find(([, w]) => has(t, w))?.[0] ?? null;
  if (numberAsked) {
    // a named service first: "post office ka contact", "panchayat office number" are the service's, not the Society's
    if (strong) return { kind: "numbers", dir: strong, office: false };
    if (has(t, W.office)) return { kind: "numbers", dir: null, office: true };
    const weak = weakService.find(([, w]) => has(t, w))?.[0] ?? null;
    return { kind: "numbers", dir: weak, office: false };
  }
  if (strong && words <= 5 && !has(t, W.moneyHelp) && !has(t, W.explain)) return { kind: "numbers", dir: strong, office: false };

  // a marriage or function ("Shaikh saheb ki shaadi kab hai", "rashid ki shaadi kab hai"): the notice board, never
  // the model, with or without an honorific; only "how is a nikah done" goes on, and only when no one is named
  if ((has(t, W.marriage) || has(t, W.function)) && (nameBy(t) || !has(t, W.explain))) {
    return { kind: "board", f: has(t, W.marriage) ? "marriage" : "function" };
  }

  // "how to", "why", "what does it mean": a question for the short answer, not a number
  if (has(t, W.explain)) return null;

  const gold = has(t, W.gold);
  const silver = has(t, W.silver);
  if ((gold || silver) && !has(t, W.zakat)) return { kind: "metal", gold: gold || !silver, silver, grams: gramsIn(t.n), dubai: has(t, W.dubai) };

  let code: Cur | null = null;
  let codeWords: Kw[] = [];
  for (const [c, w] of CUR_WORDS) {
    if (has(t, w)) {
      code = c;
      codeWords = w;
      break;
    }
  }
  if (code === "SAR") {
    if (has(t, COUNTRY_CUR[2][1])) code = "QAR";
    else if (has(t, COUNTRY_CUR[4][1])) code = "OMR";
  }
  if (code === "KWD" && has(t, COUNTRY_CUR[5][1])) code = "BHD";
  if (!code && has(t, W.rateCue) && !has(t, W.weather)) {
    for (const [c, w] of COUNTRY_CUR) {
      if (has(t, w)) {
        code = c;
        break;
      }
    }
  }
  if (code) return { kind: "money", code, amount: codeWords.length ? amountIn(t, codeWords) : null };
  if (has(t, W.money)) return { kind: "money", code: null, amount: null };

  if (has(t, W.petrol)) return { kind: "fuel", fuel: "petrol" };
  if (has(t, W.diesel)) return { kind: "fuel", fuel: "diesel" };
  if (has(t, W.cng)) return { kind: "fuel", fuel: "cng" };
  if (has(t, W.lpg) && !has(t, W.stomach)) return { kind: "fuel", fuel: "lpg" };
  if (has(t, W.fuelAll)) return { kind: "fuel", fuel: null };

  const guhagar = has(t, W.guhagar);
  const chiplun = has(t, W.chiplun);
  const busWord = has(t, W.bus) || has(t, W.pangari);
  if ((busWord || ((guhagar || chiplun) && has(t, W.busTime))) && !has(t, W.travel) && !has(t, W.notBus)) {
    const to = guhagar && !chiplun ? "Guhagar" : chiplun && !guhagar ? "Chiplun" : null;
    // "Guhagar se", "Chiplun hun", "from Guhagar", "to Pewe": the bus back home
    const back =
      has(t, W.backTo) ||
      /(guhagar|chiplun|गुहागर|चिपलून|चिपळूण|گوہاگر|چپلون)\s*(se|from|hun|hoon|से|سے)(\s|$)/.test(t.n) ||
      /(गुहागर|चिपळूण|चिपलून)हून/.test(t.n) ||
      /from (guhagar|chiplun)/.test(t.n);
    return { kind: "bus", to, back, last: has(t, W.last) };
  }

  if (has(t, W.sehri)) return { kind: "ramadan", which: "sehri" };
  if (has(t, W.iftar)) return { kind: "ramadan", which: "iftar" };
  if (has(t, W.eid)) return { kind: "holiday", which: "eid", eid: has(t, W.adha) ? "adha" : has(t, W.fitr) ? "fitr" : null };

  const jamaat = has(t, W.jamaatWord);
  const salahNamed: Salah | "jumuah" | "sunrise" | null = has(t, W.jumuah)
    ? "jumuah"
    : has(t, W.fajr)
      ? "fajr"
      : has(t, W.zuhr)
        ? "zuhr"
        : has(t, W.maghrib)
          ? "maghrib"
          : has(t, W.isha)
            ? "isha"
            : has(t, W.asr) || (has(t, W.asrSoft) && (has(t, W.namaz) || has(t, W.busTime)))
              ? "asr"
              : has(t, W.sunrise)
                ? "sunrise"
                : null;
  if (salahNamed) return { kind: "namaz", which: salahNamed, jamaat };
  if (has(t, W.namaz)) return { kind: "namaz", which: has(t, W.next) ? "next" : "all", jamaat };
  if (has(t, W.ramadan)) return { kind: "ramadan", which: null };

  const bankShut = has(t, W.bank) && (has(t, W.closed) || has(t, W.holiday));
  if (bankShut) return { kind: "holiday", which: "bank", eid: null };
  if (has(t, W.festival)) return { kind: "holiday", which: "festival", eid: null };
  if (has(t, W.holiday)) return { kind: "holiday", which: null, eid: null };

  if (has(t, W.cricket)) return { kind: "cricket", score: has(t, W.score) };

  if (has(t, W.weather) && !has(t, W.fever) && !has(t, W.abroad)) return { kind: "weather", tomorrow: has(t, W.tomorrow), rain: has(t, W.rain) };

  const airSoft = has(t, W.airSoft);
  if (
    has(t, W.air) ||
    (airSoft && /(^| )air( |$)/.test(t.n) && !has(t, W.airTravel) && words <= 4) ||
    // "हवा", "ہوا", "hava" alone or with "kaisi", "kharab": not "کیا ہوا" (what happened) or Marathi "हवा", "hava" (want)
    (airSoft && /(^| )(हवा|ہوا|hava|havaa)( |$)/.test(t.n) && (has(t, W.airCue) || words === 1))
  )
    return { kind: "air" };

  if (has(t, W.hijri)) return { kind: "date", hijri: true };
  if (has(t, W.todayCue) && has(t, W.dateWord)) return { kind: "date", hijri: false };
  return null;
}

/** Which live sources an answer needs; null when it needs none at all (the private routes). */
export function factsNeeded(i: Intent): FactSource[] | null {
  switch (i.kind) {
    case "death":
    case "board":
    case "emergency":
    case "numbers":
      return null;
    case "metal":
    case "money":
      return ["market"];
    case "fuel":
      return ["fuel"];
    case "namaz":
      return ["jamaat"];
    case "weather":
    case "air":
      return ["weather"];
    case "cricket":
      return ["cricket"];
    default:
      return [];
  }
}

/** Answer in the script the question was typed in: Urdu letters get Urdu (Arabic, for an Arabic reader), Devanagari gets Hindi (or Marathi, for a Marathi reader). */
export function answerLang(q: string, lang: Lang): Lang {
  const arabic = (q.match(/[؀-ۿ]/g) ?? []).length;
  const deva = (q.match(/[ऀ-ॿ]/g) ?? []).length;
  const latin = (q.match(/[a-z]/gi) ?? []).length;
  if (arabic > deva && arabic > latin) return lang === "ar" ? "ar" : "ur";
  if (deva > arabic && deva > latin) return lang === "mr" || lang === "hi" || lang === "hn" ? lang : "hi";
  return lang;
}

/* ------------------------------------------------------------------ the words of the answers */

const TOWN: Record<string, Record<Lang, string>> = {
  Guhagar: { en: "Guhagar", hn: "Guhagar", hi: "गुहागर", mr: "गुहागर", ur: "گوہاگر", ar: "غوهاغار" },
  Chiplun: { en: "Chiplun", hn: "Chiplun", hi: "चिपलून", mr: "चिपळूण", ur: "چپلون", ar: "تشيبلون" },
  Pangari: { en: "Pangari", hn: "Pangari", hi: "पांगारी", mr: "पांगारी", ur: "پانگاری", ar: "بانغاري" },
  Ratnagiri: { en: "Ratnagiri", hn: "Ratnagiri", hi: "रत्नागिरी", mr: "रत्नागिरी", ur: "رتناگری", ar: "راتناغيري" },
  Mumbai: { en: "Mumbai", hn: "Mumbai", hi: "मुंबई", mr: "मुंबई", ur: "ممبئی", ar: "مومباي" },
};
const town = (lang: Lang, name: string) => {
  const key = Object.keys(TOWN).find((k) => name.startsWith(k) || name.includes(k));
  return key ? TOWN[key][lang] : name;
};

const HIJRI_EN = ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Akhir", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul Qa'dah", "Dhul Hijjah"];
const HIJRI_IN: Record<Lang, string[]> = {
  en: HIJRI_EN,
  hn: ["Muharram", "Safar", "Rabi ul Awwal", "Rabi ul Aakhir", "Jamadil Awwal", "Jamadil Aakhir", "Rajab", "Shabaan", "Ramzan", "Shawwal", "Zil Qaada", "Zil Hijja"],
  hi: ["मुहर्रम", "सफ़र", "रबीउल अव्वल", "रबीउल आख़िर", "जमादिल अव्वल", "जमादिल आख़िर", "रजब", "शाबान", "रमज़ान", "शव्वाल", "ज़िलक़ादा", "ज़िलहिज्जा"],
  mr: ["मोहरम", "सफर", "रबीउल अव्वल", "रबीउल आखिर", "जमादिल अव्वल", "जमादिल आखिर", "रजब", "शाबान", "रमजान", "शव्वाल", "जिलकाद", "जिलहिज्जा"],
  ur: ["محرم", "صفر", "ربیع الاول", "ربیع الآخر", "جمادی الاول", "جمادی الآخر", "رجب", "شعبان", "رمضان", "شوال", "ذوالقعدہ", "ذوالحجہ"],
  ar: ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"],
};
/** "22 Jumada al-Akhirah 1448" in the reader's language. */
export function hijriIn(lang: Lang, hijri: string): string {
  const m = /^(\d+) (.+) (\d+)$/.exec(hijri);
  const i = m ? HIJRI_EN.indexOf(m[2]) : -1;
  return m && i >= 0 ? `${m[1]} ${HIJRI_IN[lang][i]} ${m[3]}` : hijri;
}

/** The few holiday names worth saying in the reader's language; the rest are names, kept as the list gives them. */
const HOLIDAY_IN: Record<string, Record<Lang, string>> = {
  "2nd Saturday": { en: "2nd Saturday", hn: "Doosra Shanivaar", hi: "दूसरा शनिवार", mr: "दुसरा शनिवार", ur: "دوسرا ہفتہ", ar: "السبت الثاني" },
  "4th Saturday": { en: "4th Saturday", hn: "Chautha Shanivaar", hi: "चौथा शनिवार", mr: "चौथा शनिवार", ur: "چوتھا ہفتہ", ar: "السبت الرابع" },
  "Ramzan Id (Id-ul-Fitr)": { en: "Ramzan Id (Id-ul-Fitr)", hn: "Ramzan Eid (Eid ul Fitr)", hi: "रमज़ान ईद (ईद-उल-फ़ित्र)", mr: "रमजान ईद (ईद-उल-फित्र)", ur: "عید الفطر", ar: "عيد الفطر" },
  "Bakri Id (Id-uz-Zuha)": { en: "Bakri Id (Id-uz-Zuha)", hn: "Bakri Eid (Eid ul Adha)", hi: "बकरीद (ईद-उल-अज़हा)", mr: "बकरी ईद (ईद-उल-अजहा)", ur: "عید الاضحیٰ", ar: "عيد الأضحى" },
  Christmas: { en: "Christmas", hn: "Christmas", hi: "क्रिसमस", mr: "नाताळ (ख्रिसमस)", ur: "کرسمس", ar: "عيد الميلاد" },
  "Republic Day": { en: "Republic Day", hn: "Republic Day (Gantantra Diwas)", hi: "गणतंत्र दिवस", mr: "प्रजासत्ताक दिन", ur: "یومِ جمہوریہ", ar: "يوم الجمهورية" },
};
const holidayName = (lang: Lang, name: string) => HOLIDAY_IN[name]?.[lang] ?? name;

type FuelKind = "petrol" | "diesel" | "lpg" | "cng";

interface Say {
  today: string;
  tomorrow: string;
  gold: (d: string, a: string, b: string) => string;
  silver: (d: string, s: string) => string;
  andSilver: (s: string) => string;
  goldNote: string;
  k24: string;
  k22: string;
  kWeight: (w: string) => string;
  gram: string;
  silverKg: string;
  dubai: string;
  money: (d: string, name: string, r: string) => string;
  moneyAmt: (d: string, amt: string, name: string, total: string) => string;
  moneyAll: (d: string) => string;
  moneyNote: string;
  cur: Record<Cur, string>;
  fuel: (d: string, place: string, name: string, price: string, per: string) => string;
  fuelAll: (d: string, place: string) => string;
  fuelName: Record<FuelKind, string>;
  per: Record<FuelKind, string>;
  fuelLabel: Record<FuelKind, string>;
  starts: string;
  jamaat: string;
  salahBoth: (n: string, st: string, j: string) => string;
  salahStart: (n: string, st: string) => string;
  noJamaat: string;
  jamaatOnPage: string;
  jumuah: (fd: string, j: string, st: string) => string;
  jumuahNoJ: (fd: string, st: string) => string;
  next: (n: string, at: string, isJ: boolean, tom: boolean) => string;
  nextLabel: string;
  sunrise: (t: string) => string;
  ramDay: (n: number, s: string, i: string) => string;
  sehriIftar: (s: string, i: string) => string;
  ramSoon: (n: number, date: string) => string;
  ramDayLabel: string;
  sehri: string;
  iftar: string;
  daysToGo: string;
  expected: string;
  hijri: string;
  busNext: (list: string) => string;
  busItem: (t: string, time: string, tom: boolean) => string;
  busTo: (t: string, tom: boolean) => string;
  busThen: string;
  busBack: (t: string, time: string, tom: boolean) => string;
  busFrom: (t: string, tom: boolean) => string;
  lastBus: (time: string, t: string) => string;
  lastBack: (t: string, time: string) => string;
  lastLabel: string;
  weatherNow: (temp: number, sky: string, max: number, min: number, rain: number) => string;
  weatherRain: (rain: number, temp: number, sky: string) => string;
  weatherTomorrow: (sky: string, max: number, min: number, rain: number) => string;
  weatherOnlyNow: (temp: number, sky: string) => string;
  now: string;
  high: string;
  low: string;
  rain: string;
  air: (aqi: number, level: string, short: string) => string;
  aqi: string;
  bank: (date: string, name: string) => string;
  holiday: (name: string, date: string) => string;
  eid: (name: string, date: string, moon: boolean) => string;
  festival: (name: string, date: string) => string;
  holidayBoth: (bd: string, bn: string, hn: string, hd: string) => string;
  banksShut: string;
  holidayL: string;
  festivalL: string;
  eidL: string;
  cricketToday: (list: string) => string;
  cricketItem: (teams: string, kind: string, time: string) => string;
  cricketNone: string;
  cricketNext: (teams: string, date: string, time: string) => string;
  cricketScore: string;
  indiaNext: string;
  date: (date: string, hijri: string) => string;
  death: string;
  marriage: string;
  functions: string;
  numbers: (k: string | null) => string;
  office: string;
  emergency: string;
  ambulance: string;
  police: string;
  fire: string;
}

const SAY: Record<Lang, Say> = {
  en: {
    today: "Today",
    tomorrow: "tomorrow",
    gold: (d, a, b) => `Today's gold rate (${d}): 24 carat ${a} a gram, 22 carat ${b} a gram.`,
    silver: (d, s) => `Today's silver rate (${d}): ${s} a kilo.`,
    andSilver: (s) => ` Silver ${s} a kilo.`,
    goldNote: " GST and making charges are extra.",
    k24: "24 carat · 1 g",
    k22: "22 carat · 1 g",
    kWeight: (w) => `24 carat · ${w}`,
    gram: "g",
    silverKg: "Silver · 1 kg",
    dubai: "Dubai · 24 carat · 1 g",
    money: (d, n, r) => `Today's ${n} rate (${d}): 1 ${n} = ${r}.`,
    moneyAmt: (d, a, n, t) => `${a} ${n} = ${t} at today's rate (${d}).`,
    moneyAll: (d) => `Today's rates in rupees (${d}).`,
    moneyNote: " Exchange houses pay a little less.",
    cur: { AED: "dirham", SAR: "Saudi riyal", QAR: "Qatar riyal", KWD: "Kuwait dinar", OMR: "Oman rial", BHD: "Bahrain dinar", USD: "US dollar", EUR: "euro", GBP: "UK pound" },
    fuel: (d, p, n, x, per) => `Today's ${n} rate in ${p} (${d}): ${x} ${per}.`,
    fuelAll: (d, p) => `Fuel rates in ${p} (${d}).`,
    fuelName: { petrol: "petrol", diesel: "diesel", lpg: "gas cylinder (14.2 kg)", cng: "CNG" },
    per: { petrol: "a litre", diesel: "a litre", lpg: "a cylinder", cng: "a kg" },
    fuelLabel: { petrol: "Petrol · 1 litre", diesel: "Diesel · 1 litre", lpg: "Gas cylinder · 14.2 kg", cng: "CNG · 1 kg" },
    starts: "starts",
    jamaat: "jamaat",
    salahBoth: (n, st, j) => `${n} today: starts ${st}, jamaat ${j}.`,
    salahStart: (n, st) => `${n} today starts at ${st}.`,
    noJamaat: " The masjid has not given a separate jamaat time.",
    jamaatOnPage: " The jamaat times are on the Namaz page.",
    jumuah: (fd, j, st) => `Jumu'ah, Friday ${fd}: jamaat ${j}. Zuhr starts about ${st}.`,
    jumuahNoJ: (fd, st) => `Jumu'ah, Friday ${fd}: at Zuhr time. Zuhr starts about ${st}.`,
    next: (n, at, j, tom) => `Next namaz: ${n}, ${j ? "jamaat" : "starts"} at ${at}${tom ? " tomorrow" : ""}.`,
    nextLabel: "Next",
    sunrise: (t) => `Sunrise in Pewe today: ${t}.`,
    ramDay: (n, s, i) => `Ramadan, day ${n}. Today sehri ends at ${s} and iftar is at ${i}.`,
    sehriIftar: (s, i) => `Today sehri ends at ${s} (Fajr starts) and iftar is at ${i} (Maghrib).`,
    ramSoon: (n, d) => `Ramadan is about ${n} days away: around ${d}, by the moon.`,
    ramDayLabel: "Ramadan day",
    sehri: "Sehri ends",
    iftar: "Iftar",
    daysToGo: "Days to Ramadan",
    expected: "Expected, by the moon",
    hijri: "Hijri date",
    busNext: (l) => `Next ST bus from Pewe: ${l}.`,
    busItem: (t, time, tom) => `to ${t} at ${time}${tom ? " tomorrow" : ""}`,
    busTo: (t, tom) => `To ${t}${tom ? " · tomorrow" : ""}`,
    busThen: "After that",
    busBack: (t, time, tom) => `Next ST bus from ${t} to Pewe: ${time}${tom ? " tomorrow" : ""}.`,
    busFrom: (t, tom) => `From ${t}${tom ? " · tomorrow" : ""}`,
    lastBus: (time, t) => `The last ST bus from Pewe today is at ${time}, to ${t}.`,
    lastBack: (t, time) => `The last ST bus from ${t} to Pewe today is at ${time}.`,
    lastLabel: "Last bus",
    weatherNow: (temp, sky, max, min, rain) => `Pewe now: ${temp}°, ${sky}. Today ${max}° / ${min}°, rain chance ${rain}%.`,
    weatherRain: (rain, temp, sky) => `Rain chance in Pewe today: ${rain}%. Now ${temp}°, ${sky}.`,
    weatherOnlyNow: (temp, sky) => `Pewe now: ${temp}°, ${sky}.`,
    weatherTomorrow: (sky, max, min, rain) => `Tomorrow in Pewe: ${sky}, ${max}° / ${min}°, rain chance ${rain}%.`,
    now: "Now",
    high: "High",
    low: "Low",
    rain: "Rain chance",
    air: (aqi, level, short) => `Air in Pewe today: AQI ${aqi}, ${level}. ${short}.`,
    aqi: "AQI",
    bank: (d, n) => `Banks are next shut on ${d}: ${n}.`,
    holiday: (n, d) => `Next public holiday: ${n}, ${d}.`,
    eid: (n, d, moon) => `${n}: around ${d}${moon ? ", by the moon" : ""}.`,
    festival: (n, d) => `Next festival: ${n}, ${d}.`,
    holidayBoth: (bd, bn, hn, hd) => `Banks shut next: ${bd} (${bn}). Next public holiday: ${hn}, ${hd}.`,
    banksShut: "Banks shut",
    holidayL: "Holiday",
    festivalL: "Festival",
    eidL: "Eid",
    cricketToday: (l) => `Cricket today: ${l}.`,
    cricketItem: (teams, kind, time) => `${teams}${kind ? ` (${kind})` : ""}${time ? ` at ${time}` : ""}`,
    cricketNone: "No big match today.",
    cricketNext: (teams, d, time) => ` India's next: ${teams}, ${d}${time ? ` at ${time}` : ""}.`,
    cricketScore: " Live scores are on the Cricket page.",
    indiaNext: "India's next",
    date: (d, h) => `Today is ${d}, ${h} by the Hijri calendar.`,
    death: "Deaths and janaza details are put up on the notice board. Open it for the latest.",
    marriage: "Marriages and nikah in Pewe are put up on the notice board. Open it for the dates.",
    functions: "Functions and meetings in Pewe are put up on the notice board. Open it for the latest.",
    numbers: (k) => (k ? `${k}: the numbers are on the Pewe numbers page, with Call and WhatsApp.` : "Pewe's important numbers are on one page, with Call and WhatsApp."),
    office: "The Society's office address and numbers are on the About page.",
    emergency: "In an emergency, call 108 for an ambulance, 112 for police, 101 for fire.",
    ambulance: "Ambulance",
    police: "Police",
    fire: "Fire",
  },
  hn: {
    today: "Aaj",
    tomorrow: "kal",
    gold: (d, a, b) => `Aaj ka sone ka bhaav (${d}): 24 carat ${a} ek gram, 22 carat ${b} ek gram.`,
    silver: (d, s) => `Aaj ka chaandi ka bhaav (${d}): ${s} ek kilo.`,
    andSilver: (s) => ` Chaandi ${s} ek kilo.`,
    goldNote: " GST aur banwai alag.",
    k24: "24 carat · 1 gram",
    k22: "22 carat · 1 gram",
    kWeight: (w) => `24 carat · ${w}`,
    gram: "gram",
    silverKg: "Chaandi · 1 kilo",
    dubai: "Dubai · 24 carat · 1 gram",
    money: (d, n, r) => `Aaj ${n} ka rate (${d}): 1 ${n} = ${r}.`,
    moneyAmt: (d, a, n, t) => `${a} ${n} = ${t}, aaj ke rate se (${d}).`,
    moneyAll: (d) => `Aaj ke rate, rupaye mein (${d}).`,
    moneyNote: " Exchange waale thoda kam dete hain.",
    cur: { AED: "dirham", SAR: "Saudi riyal", QAR: "Qatar riyal", KWD: "Kuwait dinar", OMR: "Oman riyal", BHD: "Bahrain dinar", USD: "dollar", EUR: "euro", GBP: "pound" },
    fuel: (d, p, n, x, per) => `Aaj ${p} mein ${n} ka bhaav (${d}): ${x} ${per}.`,
    fuelAll: (d, p) => `Aaj ${p} mein petrol, diesel aur gas ke bhaav (${d}).`,
    fuelName: { petrol: "petrol", diesel: "diesel", lpg: "gas cylinder (14.2 kg)", cng: "CNG" },
    per: { petrol: "ek litre", diesel: "ek litre", lpg: "ek cylinder", cng: "ek kilo" },
    fuelLabel: { petrol: "Petrol · 1 litre", diesel: "Diesel · 1 litre", lpg: "Gas cylinder · 14.2 kg", cng: "CNG · 1 kilo" },
    starts: "shuru",
    jamaat: "jamaat",
    salahBoth: (n, st, j) => `Aaj ${n}: shuru ${st}, jamaat ${j}.`,
    salahStart: (n, st) => `Aaj ${n} ${st} par shuru.`,
    noJamaat: " Masjid ne jamaat ka alag waqt nahin diya.",
    jamaatOnPage: " Jamaat ka waqt Namaz page par hai.",
    jumuah: (fd, j, st) => `Jumma, ${fd}: jamaat ${j}. Zuhr lagbhag ${st} par shuru.`,
    jumuahNoJ: (fd, st) => `Jumma, ${fd}: Zuhr ke waqt. Zuhr lagbhag ${st} par shuru.`,
    next: (n, at, j, tom) => `Agli namaz: ${n}, ${j ? "jamaat" : "shuru"} ${at}${tom ? ", kal" : ""}.`,
    nextLabel: "Agli",
    sunrise: (t) => `Aaj Pewe mein sooraj ${t} par niklega.`,
    ramDay: (n, s, i) => `Ramzan ka ${n}va din. Aaj sehri ${s} tak, iftar ${i}.`,
    sehriIftar: (s, i) => `Aaj sehri ${s} tak (Fajr shuru), iftar ${i} (Maghrib).`,
    ramSoon: (n, d) => `Ramzan lagbhag ${n} din mein: chaand ke hisaab se ${d} ke aas-paas.`,
    ramDayLabel: "Ramzan ka din",
    sehri: "Sehri khatam",
    iftar: "Iftar",
    daysToGo: "Ramzan mein din",
    expected: "Chaand ke hisaab se",
    hijri: "Hijri tareekh",
    busNext: (l) => `Pewe se agli ST bus: ${l}.`,
    busItem: (t, time, tom) => `${t} ${time}${tom ? " (kal)" : ""}`,
    busTo: (t, tom) => `${t} ke liye${tom ? " · kal" : ""}`,
    busThen: "Uske baad",
    busBack: (t, time, tom) => `${t} se Pewe ki agli ST bus: ${time}${tom ? " (kal)" : ""}.`,
    busFrom: (t, tom) => `${t} se${tom ? " · kal" : ""}`,
    lastBus: (time, t) => `Pewe se aaj ki aakhri ST bus ${time} par, ${t} ke liye.`,
    lastBack: (t, time) => `${t} se Pewe ki aaj ki aakhri ST bus ${time} par.`,
    lastLabel: "Aakhri bus",
    weatherNow: (temp, sky, max, min, rain) => `Pewe mein abhi ${temp}°, ${sky}. Aaj ${max}° / ${min}°, baarish ka chance ${rain}%.`,
    weatherRain: (rain, temp, sky) => `Aaj Pewe mein baarish ka chance ${rain}%. Abhi ${temp}°, ${sky}.`,
    weatherOnlyNow: (temp, sky) => `Pewe mein abhi ${temp}°, ${sky}.`,
    weatherTomorrow: (sky, max, min, rain) => `Kal Pewe mein: ${sky}, ${max}° / ${min}°, baarish ka chance ${rain}%.`,
    now: "Abhi",
    high: "Zyada se zyada",
    low: "Kam se kam",
    rain: "Baarish ka chance",
    air: (aqi, level, short) => `Aaj Pewe ki hawa: AQI ${aqi}, ${level}. ${short}.`,
    aqi: "AQI",
    bank: (d, n) => `Bank agli baar ${d} ko band: ${n}.`,
    holiday: (n, d) => `Agli sarkari chhutti: ${n}, ${d}.`,
    eid: (n, d, moon) => `${n}: ${d} ke aas-paas${moon ? ", chaand ke hisaab se" : ""}.`,
    festival: (n, d) => `Agla tyohaar: ${n}, ${d}.`,
    holidayBoth: (bd, bn, hn, hd) => `Bank agli baar band: ${bd} (${bn}). Agli chhutti: ${hn}, ${hd}.`,
    banksShut: "Bank band",
    holidayL: "Chhutti",
    festivalL: "Tyohaar",
    eidL: "Eid",
    cricketToday: (l) => `Aaj ka cricket: ${l}.`,
    cricketItem: (teams, kind, time) => `${teams}${kind ? ` (${kind})` : ""}${time ? `, ${time}` : ""}`,
    cricketNone: "Aaj koi bada match nahin.",
    cricketNext: (teams, d, time) => ` India ka agla match: ${teams}, ${d}${time ? `, ${time}` : ""}.`,
    cricketScore: " Live score Cricket page par hai.",
    indiaNext: "India ka agla",
    date: (d, h) => `Aaj ${d}, Hijri ${h}.`,
    death: "Inteqal aur janaze ki khabar notice board par lagti hai. Taaza khabar ke liye kholiye.",
    marriage: "Pewe ki shaadi aur nikah ki khabar notice board par lagti hai. Tareekh ke liye kholiye.",
    functions: "Pewe ke function aur meeting ki khabar notice board par lagti hai. Taaza khabar ke liye kholiye.",
    numbers: (k) => (k ? `${k} ke number "Pewe ke number" page par hain, Call aur WhatsApp ke saath.` : "Pewe ke zaroori number ek page par hain, Call aur WhatsApp ke saath."),
    office: "Society ke daftar ka pata aur number \"Hum kaun hain\" page par hain.",
    emergency: "Emergency mein call kariye: ambulance 108, police 112, aag 101.",
    ambulance: "Ambulance",
    police: "Police",
    fire: "Aag",
  },
  hi: {
    today: "आज",
    tomorrow: "कल",
    gold: (d, a, b) => `आज का सोने का भाव (${d}): 24 कैरेट ${a} एक ग्राम, 22 कैरेट ${b} एक ग्राम।`,
    silver: (d, s) => `आज का चाँदी का भाव (${d}): ${s} एक किलो।`,
    andSilver: (s) => ` चाँदी ${s} एक किलो।`,
    goldNote: " GST और बनवाई अलग।",
    k24: "24 कैरेट · 1 ग्राम",
    k22: "22 कैरेट · 1 ग्राम",
    kWeight: (w) => `24 कैरेट · ${w}`,
    gram: "ग्राम",
    silverKg: "चाँदी · 1 किलो",
    dubai: "दुबई · 24 कैरेट · 1 ग्राम",
    money: (d, n, r) => `आज ${n} का भाव (${d}): 1 ${n} = ${r}।`,
    moneyAmt: (d, a, n, t) => `${a} ${n} = ${t}, आज के भाव से (${d})।`,
    moneyAll: (d) => `आज के भाव, रुपये में (${d})।`,
    moneyNote: " एक्सचेंज वाले थोड़ा कम देते हैं।",
    cur: { AED: "दिरहम", SAR: "सऊदी रियाल", QAR: "क़तर रियाल", KWD: "कुवैती दीनार", OMR: "ओमानी रियाल", BHD: "बहरीनी दीनार", USD: "डॉलर", EUR: "यूरो", GBP: "पाउंड" },
    fuel: (d, p, n, x, per) => `आज ${p} में ${n} का भाव (${d}): ${x} ${per}।`,
    fuelAll: (d, p) => `आज ${p} में ईंधन के भाव (${d})।`,
    fuelName: { petrol: "पेट्रोल", diesel: "डीज़ल", lpg: "गैस सिलेंडर (14.2 किलो)", cng: "CNG" },
    per: { petrol: "एक लीटर", diesel: "एक लीटर", lpg: "एक सिलेंडर", cng: "एक किलो" },
    fuelLabel: { petrol: "पेट्रोल · 1 लीटर", diesel: "डीज़ल · 1 लीटर", lpg: "गैस सिलेंडर · 14.2 किलो", cng: "CNG · 1 किलो" },
    starts: "शुरू",
    jamaat: "जमात",
    salahBoth: (n, st, j) => `आज ${n}: शुरू ${st}, जमात ${j}।`,
    salahStart: (n, st) => `आज ${n} ${st} पर शुरू।`,
    noJamaat: " मस्जिद ने जमात का अलग वक़्त नहीं दिया।",
    jamaatOnPage: " जमात का वक़्त नमाज़ के पन्ने पर है।",
    jumuah: (fd, j, st) => `जुमा, ${fd}: जमात ${j}। ज़ुहर लगभग ${st} पर शुरू।`,
    jumuahNoJ: (fd, st) => `जुमा, ${fd}: ज़ुहर के वक़्त। ज़ुहर लगभग ${st} पर शुरू।`,
    next: (n, at, j, tom) => `अगली नमाज़: ${n}, ${j ? "जमात" : "शुरू"} ${at}${tom ? ", कल" : ""}।`,
    nextLabel: "अगली",
    sunrise: (t) => `आज पेवे में सूर्योदय ${t} पर।`,
    ramDay: (n, s, i) => `रमज़ान का ${n}वाँ दिन। आज सेहरी ${s} तक, इफ़्तार ${i}।`,
    sehriIftar: (s, i) => `आज सेहरी ${s} तक (फ़ज्र शुरू), इफ़्तार ${i} (मग़रिब)।`,
    ramSoon: (n, d) => `रमज़ान लगभग ${n} दिन में: चाँद के हिसाब से ${d} के आसपास।`,
    ramDayLabel: "रमज़ान का दिन",
    sehri: "सेहरी ख़त्म",
    iftar: "इफ़्तार",
    daysToGo: "रमज़ान में दिन",
    expected: "चाँद के हिसाब से",
    hijri: "हिजरी तारीख़",
    busNext: (l) => `पेवे से अगली एसटी बस: ${l}।`,
    busItem: (t, time, tom) => `${t} ${time}${tom ? " (कल)" : ""}`,
    busTo: (t, tom) => `${t} के लिए${tom ? " · कल" : ""}`,
    busThen: "उसके बाद",
    busBack: (t, time, tom) => `${t} से पेवे की अगली एसटी बस: ${time}${tom ? " (कल)" : ""}।`,
    busFrom: (t, tom) => `${t} से${tom ? " · कल" : ""}`,
    lastBus: (time, t) => `पेवे से आज की आख़िरी एसटी बस ${time} पर, ${t} के लिए।`,
    lastBack: (t, time) => `${t} से पेवे की आज की आख़िरी एसटी बस ${time} पर।`,
    lastLabel: "आख़िरी बस",
    weatherNow: (temp, sky, max, min, rain) => `पेवे में अभी ${temp}°, ${sky}। आज ${max}° / ${min}°, बारिश की संभावना ${rain}%।`,
    weatherRain: (rain, temp, sky) => `आज पेवे में बारिश की संभावना ${rain}%। अभी ${temp}°, ${sky}।`,
    weatherOnlyNow: (temp, sky) => `पेवे में अभी ${temp}°, ${sky}।`,
    weatherTomorrow: (sky, max, min, rain) => `कल पेवे में: ${sky}, ${max}° / ${min}°, बारिश की संभावना ${rain}%।`,
    now: "अभी",
    high: "अधिकतम",
    low: "न्यूनतम",
    rain: "बारिश की संभावना",
    air: (aqi, level, short) => `आज पेवे की हवा: AQI ${aqi}, ${level}। ${short}।`,
    aqi: "AQI",
    bank: (d, n) => `बैंक अगली बार ${d} को बंद: ${n}।`,
    holiday: (n, d) => `अगली सरकारी छुट्टी: ${n}, ${d}।`,
    eid: (n, d, moon) => `${n}: ${d} के आसपास${moon ? ", चाँद के हिसाब से" : ""}।`,
    festival: (n, d) => `अगला त्योहार: ${n}, ${d}।`,
    holidayBoth: (bd, bn, hn, hd) => `बैंक अगली बार बंद: ${bd} (${bn})। अगली छुट्टी: ${hn}, ${hd}।`,
    banksShut: "बैंक बंद",
    holidayL: "छुट्टी",
    festivalL: "त्योहार",
    eidL: "ईद",
    cricketToday: (l) => `आज का क्रिकेट: ${l}।`,
    cricketItem: (teams, kind, time) => `${teams}${kind ? ` (${kind})` : ""}${time ? `, ${time}` : ""}`,
    cricketNone: "आज कोई बड़ा मैच नहीं।",
    cricketNext: (teams, d, time) => ` भारत का अगला मैच: ${teams}, ${d}${time ? `, ${time}` : ""}।`,
    cricketScore: " लाइव स्कोर क्रिकेट के पन्ने पर है।",
    indiaNext: "भारत का अगला",
    date: (d, h) => `आज ${d}, हिजरी ${h}।`,
    death: "इंतकाल और जनाज़े की ख़बर सूचना पट पर लगती है। ताज़ा ख़बर के लिए खोलिए।",
    marriage: "पेवे की शादी और निकाह की ख़बर सूचना पट पर लगती है। तारीख़ के लिए खोलिए।",
    functions: "पेवे के फ़ंक्शन और मीटिंग की ख़बर सूचना पट पर लगती है। ताज़ा ख़बर के लिए खोलिए।",
    numbers: (k) => (k ? `${k} के नंबर "पेवे के नंबर" पन्ने पर हैं, कॉल और व्हाट्सऐप के साथ।` : "पेवे के ज़रूरी नंबर एक पन्ने पर हैं, कॉल और व्हाट्सऐप के साथ।"),
    office: "सोसाइटी के दफ़्तर का पता और नंबर \"हम कौन हैं\" पन्ने पर हैं।",
    emergency: "आपात स्थिति में कॉल कीजिए: एम्बुलेंस 108, पुलिस 112, आग 101।",
    ambulance: "एम्बुलेंस",
    police: "पुलिस",
    fire: "आग",
  },
  mr: {
    today: "आज",
    tomorrow: "उद्या",
    gold: (d, a, b) => `आजचा सोन्याचा भाव (${d}): 24 कॅरेट ${a} एक ग्रॅम, 22 कॅरेट ${b} एक ग्रॅम.`,
    silver: (d, s) => `आजचा चांदीचा भाव (${d}): ${s} एक किलो.`,
    andSilver: (s) => ` चांदी ${s} एक किलो.`,
    goldNote: " GST आणि घडणावळ वेगळी.",
    k24: "24 कॅरेट · 1 ग्रॅम",
    k22: "22 कॅरेट · 1 ग्रॅम",
    kWeight: (w) => `24 कॅरेट · ${w}`,
    gram: "ग्रॅम",
    silverKg: "चांदी · 1 किलो",
    dubai: "दुबई · 24 कॅरेट · 1 ग्रॅम",
    money: (d, n, r) => `आजचा ${n} दर (${d}): 1 ${n} = ${r}.`,
    moneyAmt: (d, a, n, t) => `${a} ${n} = ${t}, आजच्या दराने (${d}).`,
    moneyAll: (d) => `आजचे दर, रुपयांत (${d}).`,
    moneyNote: " एक्सचेंजवाले थोडे कमी देतात.",
    cur: { AED: "दिरहम", SAR: "सौदी रियाल", QAR: "कतार रियाल", KWD: "कुवेती दिनार", OMR: "ओमानी रियाल", BHD: "बहरीनी दिनार", USD: "डॉलर", EUR: "युरो", GBP: "पाउंड" },
    fuel: (d, p, n, x, per) => `आज ${p} मध्ये ${n} दर (${d}): ${x} ${per}.`,
    fuelAll: (d, p) => `आज ${p} मध्ये इंधनाचे दर (${d}).`,
    fuelName: { petrol: "पेट्रोल", diesel: "डिझेल", lpg: "गॅस सिलेंडर (14.2 किलो)", cng: "CNG" },
    per: { petrol: "एक लिटर", diesel: "एक लिटर", lpg: "एक सिलेंडर", cng: "एक किलो" },
    fuelLabel: { petrol: "पेट्रोल · 1 लिटर", diesel: "डिझेल · 1 लिटर", lpg: "गॅस सिलेंडर · 14.2 किलो", cng: "CNG · 1 किलो" },
    starts: "सुरू",
    jamaat: "जमात",
    salahBoth: (n, st, j) => `आज ${n}: सुरू ${st}, जमात ${j}.`,
    salahStart: (n, st) => `आज ${n} ${st} ला सुरू.`,
    noJamaat: " मशिदीने जमातची वेगळी वेळ दिलेली नाही.",
    jamaatOnPage: " जमातच्या वेळा नमाजच्या पानावर आहेत.",
    jumuah: (fd, j, st) => `जुम्मा, ${fd}: जमात ${j}. जोहर सुमारे ${st} ला सुरू.`,
    jumuahNoJ: (fd, st) => `जुम्मा, ${fd}: जोहरच्या वेळी. जोहर सुमारे ${st} ला सुरू.`,
    next: (n, at, j, tom) => `पुढची नमाज: ${n}, ${j ? "जमात" : "सुरू"} ${at}${tom ? ", उद्या" : ""}.`,
    nextLabel: "पुढची",
    sunrise: (t) => `आज पेवेत सूर्योदय ${t} ला.`,
    ramDay: (n, s, i) => `रमजानचा ${n} वा दिवस. आज सहरी ${s} पर्यंत, इफ्तार ${i}.`,
    sehriIftar: (s, i) => `आज सहरी ${s} पर्यंत (फजर सुरू), इफ्तार ${i} (मगरिब).`,
    ramSoon: (n, d) => `रमजान सुमारे ${n} दिवसांनी: चंद्रानुसार ${d} च्या आसपास.`,
    ramDayLabel: "रमजानचा दिवस",
    sehri: "सहरी संपते",
    iftar: "इफ्तार",
    daysToGo: "रमजानला दिवस",
    expected: "चंद्रानुसार",
    hijri: "हिजरी तारीख",
    busNext: (l) => `पेवेहून पुढची एसटी बस: ${l}.`,
    busItem: (t, time, tom) => `${t} ${time}${tom ? " (उद्या)" : ""}`,
    busTo: (t, tom) => `${t}साठी${tom ? " · उद्या" : ""}`,
    busThen: "त्यानंतर",
    busBack: (t, time, tom) => `${t}हून पेवेला पुढची एसटी बस: ${time}${tom ? " (उद्या)" : ""}.`,
    busFrom: (t, tom) => `${t}हून${tom ? " · उद्या" : ""}`,
    lastBus: (time, t) => `पेवेहून आजची शेवटची एसटी बस ${time} ला, ${t}साठी.`,
    lastBack: (t, time) => `${t}हून पेवेला आजची शेवटची एसटी बस ${time} ला.`,
    lastLabel: "शेवटची बस",
    weatherNow: (temp, sky, max, min, rain) => `पेवेत आत्ता ${temp}°, ${sky}. आज ${max}° / ${min}°, पावसाची शक्यता ${rain}%.`,
    weatherRain: (rain, temp, sky) => `आज पेवेत पावसाची शक्यता ${rain}%. आत्ता ${temp}°, ${sky}.`,
    weatherOnlyNow: (temp, sky) => `पेवेत आत्ता ${temp}°, ${sky}.`,
    weatherTomorrow: (sky, max, min, rain) => `उद्या पेवेत: ${sky}, ${max}° / ${min}°, पावसाची शक्यता ${rain}%.`,
    now: "आत्ता",
    high: "कमाल",
    low: "किमान",
    rain: "पावसाची शक्यता",
    air: (aqi, level, short) => `आज पेवेची हवा: AQI ${aqi}, ${level}. ${short}.`,
    aqi: "AQI",
    bank: (d, n) => `बँका पुढे ${d} ला बंद: ${n}.`,
    holiday: (n, d) => `पुढची सरकारी सुट्टी: ${n}, ${d}.`,
    eid: (n, d, moon) => `${n}: ${d} च्या आसपास${moon ? ", चंद्रानुसार" : ""}.`,
    festival: (n, d) => `पुढचा सण: ${n}, ${d}.`,
    holidayBoth: (bd, bn, hn, hd) => `बँका पुढे बंद: ${bd} (${bn}). पुढची सुट्टी: ${hn}, ${hd}.`,
    banksShut: "बँका बंद",
    holidayL: "सुट्टी",
    festivalL: "सण",
    eidL: "ईद",
    cricketToday: (l) => `आजचे क्रिकेट: ${l}.`,
    cricketItem: (teams, kind, time) => `${teams}${kind ? ` (${kind})` : ""}${time ? `, ${time}` : ""}`,
    cricketNone: "आज मोठा सामना नाही.",
    cricketNext: (teams, d, time) => ` भारताचा पुढचा सामना: ${teams}, ${d}${time ? `, ${time}` : ""}.`,
    cricketScore: " लाइव्ह स्कोअर क्रिकेटच्या पानावर आहे.",
    indiaNext: "भारताचा पुढचा",
    date: (d, h) => `आज ${d}, हिजरी ${h}.`,
    death: "निधन आणि जनाज्याची माहिती सूचना फलकावर लावली जाते. ताजी माहिती पाहण्यासाठी उघडा.",
    marriage: "पेवेतील लग्न आणि निकाहची माहिती सूचना फलकावर लावली जाते. तारखेसाठी उघडा.",
    functions: "पेवेतील कार्यक्रम आणि सभांची माहिती सूचना फलकावर लावली जाते. ताजी माहिती पाहण्यासाठी उघडा.",
    numbers: (k) => (k ? `${k} चे नंबर "पेवेचे नंबर" पानावर आहेत, कॉल आणि व्हॉट्सॲपसह.` : "पेवेचे महत्त्वाचे नंबर एका पानावर आहेत, कॉल आणि व्हॉट्सॲपसह."),
    office: "संस्थेच्या कार्यालयाचा पत्ता आणि नंबर \"आमच्याबद्दल\" पानावर आहेत.",
    emergency: "आणीबाणीत कॉल करा: रुग्णवाहिका 108, पोलीस 112, अग्निशमन 101.",
    ambulance: "रुग्णवाहिका",
    police: "पोलीस",
    fire: "अग्निशमन",
  },
  ur: {
    today: "آج",
    tomorrow: "کل",
    gold: (d, a, b) => `آج سونے کا بھاؤ (${d}): 24 قیراط ${a} ایک گرام، 22 قیراط ${b} ایک گرام۔`,
    silver: (d, s) => `آج چاندی کا بھاؤ (${d}): ${s} ایک کلو۔`,
    andSilver: (s) => ` چاندی ${s} ایک کلو۔`,
    goldNote: " GST اور بنوائی الگ۔",
    k24: "24 قیراط · 1 گرام",
    k22: "22 قیراط · 1 گرام",
    kWeight: (w) => `24 قیراط · ${w}`,
    gram: "گرام",
    silverKg: "چاندی · 1 کلو",
    dubai: "دبئی · 24 قیراط · 1 گرام",
    money: (d, n, r) => `آج ${n} کا ریٹ (${d}): 1 ${n} = ${r}۔`,
    moneyAmt: (d, a, n, t) => `${a} ${n} = ${t}، آج کے ریٹ سے (${d})۔`,
    moneyAll: (d) => `آج کے ریٹ، روپے میں (${d})۔`,
    moneyNote: " ایکسچینج والے تھوڑا کم دیتے ہیں۔",
    cur: { AED: "درہم", SAR: "سعودی ریال", QAR: "قطری ریال", KWD: "کویتی دینار", OMR: "عمانی ریال", BHD: "بحرینی دینار", USD: "ڈالر", EUR: "یورو", GBP: "پاؤنڈ" },
    fuel: (d, p, n, x, per) => `آج ${p} میں ${n} کا بھاؤ (${d}): ${x} ${per}۔`,
    fuelAll: (d, p) => `آج ${p} میں ایندھن کے بھاؤ (${d})۔`,
    fuelName: { petrol: "پیٹرول", diesel: "ڈیزل", lpg: "گیس سلنڈر (14.2 کلو)", cng: "CNG" },
    per: { petrol: "ایک لیٹر", diesel: "ایک لیٹر", lpg: "ایک سلنڈر", cng: "ایک کلو" },
    fuelLabel: { petrol: "پیٹرول · 1 لیٹر", diesel: "ڈیزل · 1 لیٹر", lpg: "گیس سلنڈر · 14.2 کلو", cng: "CNG · 1 کلو" },
    starts: "شروع",
    jamaat: "جماعت",
    salahBoth: (n, st, j) => `آج ${n}: شروع ${st}، جماعت ${j}۔`,
    salahStart: (n, st) => `آج ${n} ${st} پر شروع۔`,
    noJamaat: " مسجد نے جماعت کا الگ وقت نہیں دیا۔",
    jamaatOnPage: " جماعت کے اوقات نماز کے صفحے پر ہیں۔",
    jumuah: (fd, j, st) => `جمعہ، ${fd}: جماعت ${j}۔ ظہر تقریباً ${st} پر شروع۔`,
    jumuahNoJ: (fd, st) => `جمعہ، ${fd}: ظہر کے وقت۔ ظہر تقریباً ${st} پر شروع۔`,
    next: (n, at, j, tom) => `اگلی نماز: ${n}، ${j ? "جماعت" : "شروع"} ${at}${tom ? "، کل" : ""}۔`,
    nextLabel: "اگلی",
    sunrise: (t) => `آج پیوے میں طلوعِ آفتاب ${t} پر۔`,
    ramDay: (n, s, i) => `رمضان کا ${n}واں دن۔ آج سحری ${s} تک، افطار ${i}۔`,
    sehriIftar: (s, i) => `آج سحری ${s} تک (فجر شروع)، افطار ${i} (مغرب)۔`,
    ramSoon: (n, d) => `رمضان تقریباً ${n} دن میں: چاند کے حساب سے ${d} کے آس پاس۔`,
    ramDayLabel: "رمضان کا دن",
    sehri: "سحری ختم",
    iftar: "افطار",
    daysToGo: "رمضان میں دن",
    expected: "چاند کے حساب سے",
    hijri: "ہجری تاریخ",
    busNext: (l) => `پیوے سے اگلی ایس ٹی بس: ${l}۔`,
    busItem: (t, time, tom) => `${t} ${time}${tom ? " (کل)" : ""}`,
    busTo: (t, tom) => `${t} کے لیے${tom ? " · کل" : ""}`,
    busThen: "اس کے بعد",
    busBack: (t, time, tom) => `${t} سے پیوے کی اگلی ایس ٹی بس: ${time}${tom ? " (کل)" : ""}۔`,
    busFrom: (t, tom) => `${t} سے${tom ? " · کل" : ""}`,
    lastBus: (time, t) => `پیوے سے آج کی آخری ایس ٹی بس ${time} پر، ${t} کے لیے۔`,
    lastBack: (t, time) => `${t} سے پیوے کی آج کی آخری ایس ٹی بس ${time} پر۔`,
    lastLabel: "آخری بس",
    weatherNow: (temp, sky, max, min, rain) => `پیوے میں ابھی ${temp}°، ${sky}۔ آج ${max}° / ${min}°، بارش کا امکان ${rain}%۔`,
    weatherRain: (rain, temp, sky) => `آج پیوے میں بارش کا امکان ${rain}%۔ ابھی ${temp}°، ${sky}۔`,
    weatherOnlyNow: (temp, sky) => `پیوے میں ابھی ${temp}°، ${sky}۔`,
    weatherTomorrow: (sky, max, min, rain) => `کل پیوے میں: ${sky}، ${max}° / ${min}°، بارش کا امکان ${rain}%۔`,
    now: "ابھی",
    high: "زیادہ سے زیادہ",
    low: "کم سے کم",
    rain: "بارش کا امکان",
    air: (aqi, level, short) => `آج پیوے کی ہوا: AQI ${aqi}، ${level}۔ ${short}۔`,
    aqi: "AQI",
    bank: (d, n) => `بینک اگلی بار ${d} کو بند: ${n}۔`,
    holiday: (n, d) => `اگلی سرکاری چھٹی: ${n}، ${d}۔`,
    eid: (n, d, moon) => `${n}: ${d} کے آس پاس${moon ? "، چاند کے حساب سے" : ""}۔`,
    festival: (n, d) => `اگلا تہوار: ${n}، ${d}۔`,
    holidayBoth: (bd, bn, hn, hd) => `بینک اگلی بار بند: ${bd} (${bn})۔ اگلی چھٹی: ${hn}، ${hd}۔`,
    banksShut: "بینک بند",
    holidayL: "چھٹی",
    festivalL: "تہوار",
    eidL: "عید",
    cricketToday: (l) => `آج کا کرکٹ: ${l}۔`,
    cricketItem: (teams, kind, time) => `${teams}${kind ? ` (${kind})` : ""}${time ? `، ${time}` : ""}`,
    cricketNone: "آج کوئی بڑا میچ نہیں۔",
    cricketNext: (teams, d, time) => ` بھارت کا اگلا میچ: ${teams}، ${d}${time ? `، ${time}` : ""}۔`,
    cricketScore: " لائیو اسکور کرکٹ کے صفحے پر ہے۔",
    indiaNext: "بھارت کا اگلا",
    date: (d, h) => `آج ${d}، ہجری ${h}۔`,
    death: "انتقال اور جنازے کی خبر نوٹس بورڈ پر لگتی ہے۔ تازہ خبر کے لیے کھولیے۔",
    marriage: "پیوے کی شادی اور نکاح کی خبر نوٹس بورڈ پر لگتی ہے۔ تاریخ کے لیے کھولیے۔",
    functions: "پیوے کے فنکشن اور میٹنگ کی خبر نوٹس بورڈ پر لگتی ہے۔ تازہ خبر کے لیے کھولیے۔",
    numbers: (k) => (k ? `${k} کے نمبر "پیوے کے نمبر" صفحے پر ہیں، کال اور واٹس ایپ کے ساتھ۔` : "پیوے کے ضروری نمبر ایک صفحے پر ہیں، کال اور واٹس ایپ کے ساتھ۔"),
    office: "سوسائٹی کے دفتر کا پتہ اور نمبر \"ہم کون ہیں\" صفحے پر ہیں۔",
    emergency: "ہنگامی حالت میں کال کیجیے: ایمبولینس 108، پولیس 112، آگ 101۔",
    ambulance: "ایمبولینس",
    police: "پولیس",
    fire: "آگ",
  },
  ar: {
    today: "اليوم",
    tomorrow: "غدًا",
    gold: (d, a, b) => `سعر الذهب اليوم (${d}): عيار 24 ${a} للغرام، عيار 22 ${b} للغرام.`,
    silver: (d, s) => `سعر الفضة اليوم (${d}): ${s} للكيلو.`,
    andSilver: (s) => ` الفضة ${s} للكيلو.`,
    goldNote: " ضريبة GST وأجرة الصياغة إضافية.",
    k24: "عيار 24 · 1 غرام",
    k22: "عيار 22 · 1 غرام",
    kWeight: (w) => `عيار 24 · ${w}`,
    gram: "غرام",
    silverKg: "الفضة · 1 كيلو",
    dubai: "دبي · عيار 24 · 1 غرام",
    money: (d, n, r) => `سعر الصرف اليوم (${d}): 1 ${n} = ${r}.`,
    moneyAmt: (d, a, n, t) => `${a} ${n} = ${t} بسعر اليوم (${d}).`,
    moneyAll: (d) => `أسعار اليوم بالروبية (${d}).`,
    moneyNote: " محلات الصرافة تعطي أقل قليلًا.",
    cur: { AED: "درهم", SAR: "ريال سعودي", QAR: "ريال قطري", KWD: "دينار كويتي", OMR: "ريال عماني", BHD: "دينار بحريني", USD: "دولار أمريكي", EUR: "يورو", GBP: "جنيه إسترليني" },
    fuel: (d, p, n, x, per) => `سعر ${n} اليوم في ${p} (${d}): ${x} ${per}.`,
    fuelAll: (d, p) => `أسعار الوقود اليوم في ${p} (${d}).`,
    fuelName: { petrol: "البنزين", diesel: "الديزل", lpg: "أسطوانة الغاز (14.2 كيلو)", cng: "CNG" },
    per: { petrol: "للتر", diesel: "للتر", lpg: "للأسطوانة", cng: "للكيلو" },
    fuelLabel: { petrol: "البنزين · 1 لتر", diesel: "الديزل · 1 لتر", lpg: "أسطوانة الغاز · 14.2 كيلو", cng: "CNG · 1 كيلو" },
    starts: "بداية الوقت",
    jamaat: "الجماعة",
    salahBoth: (n, st, j) => `${n} اليوم: بداية الوقت ${st}، الجماعة ${j}.`,
    salahStart: (n, st) => `يبدأ وقت ${n} اليوم الساعة ${st}.`,
    noJamaat: " لم يحدد المسجد وقتًا منفصلًا للجماعة.",
    jamaatOnPage: " أوقات الجماعة في صفحة الصلاة.",
    jumuah: (fd, j, st) => `صلاة الجمعة، ${fd}: الجماعة ${j}. يبدأ وقت الظهر نحو الساعة ${st}.`,
    jumuahNoJ: (fd, st) => `صلاة الجمعة، ${fd}: في وقت الظهر. يبدأ وقت الظهر نحو الساعة ${st}.`,
    next: (n, at, j, tom) => `الصلاة القادمة: ${n}، ${j ? "الجماعة" : "بداية الوقت"} ${at}${tom ? " غدًا" : ""}.`,
    nextLabel: "القادمة",
    sunrise: (t) => `شروق الشمس في بيوي اليوم: ${t}.`,
    ramDay: (n, s, i) => `رمضان، اليوم ${n}. ينتهي السحور اليوم الساعة ${s} والإفطار الساعة ${i}.`,
    sehriIftar: (s, i) => `اليوم ينتهي السحور الساعة ${s} (بداية الفجر) والإفطار الساعة ${i} (المغرب).`,
    ramSoon: (n, d) =>
      `بقي على رمضان نحو ${n === 1 ? "يوم واحد" : n === 2 ? "يومين" : n >= 3 && n <= 10 ? `${n} أيام` : `${n} يومًا`}: حوالي ${d}، حسب الهلال.`,
    ramDayLabel: "اليوم من رمضان",
    sehri: "نهاية السحور",
    iftar: "الإفطار",
    daysToGo: "الأيام المتبقية لرمضان",
    expected: "متوقع، حسب الهلال",
    hijri: "التاريخ الهجري",
    busNext: (l) => `حافلة إس تي القادمة من بيوي: ${l}.`,
    busItem: (t, time, tom) => `إلى ${t} الساعة ${time}${tom ? " غدًا" : ""}`,
    busTo: (t, tom) => `إلى ${t}${tom ? " · غدًا" : ""}`,
    busThen: "بعدها",
    busBack: (t, time, tom) => `حافلة إس تي القادمة من ${t} إلى بيوي: ${time}${tom ? " غدًا" : ""}.`,
    busFrom: (t, tom) => `من ${t}${tom ? " · غدًا" : ""}`,
    lastBus: (time, t) => `آخر حافلة إس تي من بيوي اليوم الساعة ${time}، إلى ${t}.`,
    lastBack: (t, time) => `آخر حافلة إس تي من ${t} إلى بيوي اليوم الساعة ${time}.`,
    lastLabel: "آخر حافلة",
    weatherNow: (temp, sky, max, min, rain) => `بيوي الآن: ${temp}°، ${sky}. اليوم ${max}° / ${min}°، احتمال المطر ${rain}%.`,
    weatherRain: (rain, temp, sky) => `احتمال المطر في بيوي اليوم: ${rain}%. الآن ${temp}°، ${sky}.`,
    weatherOnlyNow: (temp, sky) => `بيوي الآن: ${temp}°، ${sky}.`,
    weatherTomorrow: (sky, max, min, rain) => `غدًا في بيوي: ${sky}، ${max}° / ${min}°، احتمال المطر ${rain}%.`,
    now: "الآن",
    high: "العظمى",
    low: "الصغرى",
    rain: "احتمال المطر",
    air: (aqi, level, short) => `جودة الهواء في بيوي اليوم: AQI ${aqi}، ${level}. ${short}.`,
    aqi: "AQI",
    bank: (d, n) => `تُغلق البنوك في المرة القادمة ${d}: ${n}.`,
    holiday: (n, d) => `العطلة الرسمية القادمة: ${n}، ${d}.`,
    eid: (n, d, moon) => `${n}: حوالي ${d}${moon ? "، حسب الهلال" : ""}.`,
    festival: (n, d) => `المهرجان القادم: ${n}، ${d}.`,
    holidayBoth: (bd, bn, hn, hd) => `تُغلق البنوك في المرة القادمة: ${bd} (${bn}). العطلة الرسمية القادمة: ${hn}، ${hd}.`,
    banksShut: "البنوك مغلقة",
    holidayL: "عطلة",
    festivalL: "مهرجان",
    eidL: "عيد",
    cricketToday: (l) => `الكريكيت اليوم: ${l}.`,
    cricketItem: (teams, kind, time) => `${teams}${kind ? ` (${kind})` : ""}${time ? ` الساعة ${time}` : ""}`,
    cricketNone: "لا مباراة كبيرة اليوم.",
    cricketNext: (teams, d, time) => ` مباراة الهند القادمة: ${teams}، ${d}${time ? ` الساعة ${time}` : ""}.`,
    cricketScore: " النتائج المباشرة في صفحة الكريكيت.",
    indiaNext: "مباراة الهند القادمة",
    date: (d, h) => `اليوم ${d}، الموافق ${h} بالتقويم الهجري.`,
    death: "تُنشر أخبار الوفيات وتفاصيل الجنازة على لوحة الإعلانات. افتحها لآخر الأخبار.",
    marriage: "تُنشر أخبار الزواج وعقود النكاح في بيوي على لوحة الإعلانات. افتحها لمعرفة المواعيد.",
    functions: "تُنشر أخبار المناسبات والاجتماعات في بيوي على لوحة الإعلانات. افتحها لآخر الأخبار.",
    numbers: (k) => (k ? `${k}: الأرقام في صفحة أرقام بيوي، مع الاتصال وواتساب.` : "أرقام بيوي المهمة في صفحة واحدة، مع الاتصال وواتساب."),
    office: "عنوان مكتب الجمعية وأرقامه في صفحة \"من نحن\".",
    emergency: "في حالة الطوارئ اتصل: الإسعاف 108، الشرطة 112، الإطفاء 101.",
    ambulance: "الإسعاف",
    police: "الشرطة",
    fire: "الإطفاء",
  },
};

/* ------------------------------------------------------------------ answering */

export interface IntentAnswer {
  /** null when the fact is not there just now: the page is still offered, never a made-up number */
  answer: string | null;
  facts: FactRow[];
  /** the main page: a FIND_PLACES id, and a more exact address when there is one */
  open: { id: string; href?: string };
  kind: "live" | "local";
  /** the facts are namaz, Sehri or Iftar times: the card says, small under them, that they are Pewe's (India, IST) */
  namazTimes?: boolean;
}

const mins = (t: string) => {
  const m = /^(\d+):(\d+) (am|pm)$/.exec(t);
  return m ? ((Number(m[1]) % 12) + (m[3] === "pm" ? 12 : 0)) * 60 + Number(m[2]) : -1;
};
const nextFriday = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  const add = (5 - d.getUTCDay() + 7) % 7;
  return new Date(d.getTime() + add * 86400000).toISOString().slice(0, 10);
};
const money2 = (n: number) => rupees(n, true);
const grams = (lang: Lang, g: number) => `${Number.isInteger(g) ? g : g.toFixed(1)} ${SAY[lang].gram}`;

/** The answer to an instant question, in the reader's language, from today's facts. */
export function answerIntent(i: Intent, f: FindFacts | null, lang: Lang): IntentAnswer {
  const s = SAY[lang];
  const none = (id: string, href?: string): IntentAnswer => ({ answer: null, facts: [], open: { id, href }, kind: "live" });
  const day = (iso: string) => (f && iso === f.date ? s.today : dateIn(lang, iso, { year: false }));
  // a price's own date, always as a date: "today's rate (Thu 10 Dec)"
  const rateDay = (iso: string) => dateIn(lang, iso, { year: false });
  // "Some clouds", "Achhi" inside an English or Hinglish sentence: lower case
  const inline = (x: string) => (lang === "en" || lang === "hn" ? x.charAt(0).toLowerCase() + x.slice(1) : x);
  const dayLong = (iso: string) => (f && iso === f.date ? s.today : dateIn(lang, iso, { year: true }));

  switch (i.kind) {
    case "death":
      return { answer: s.death, facts: [], open: { id: "board", href: "/board?f=death" }, kind: "local" };
    case "board":
      return { answer: i.f === "marriage" ? s.marriage : s.functions, facts: [], open: { id: "board", href: `/board?f=${i.f}` }, kind: "local" };
    case "emergency":
      // the national short codes, the same for everyone in India; never a person's number
      return {
        answer: s.emergency,
        facts: [
          { label: s.ambulance, value: "108" },
          { label: s.police, value: "112" },
          { label: s.fire, value: "101" },
        ],
        open: { id: "numbers" },
        kind: "local",
      };
    case "numbers": {
      if (i.office) return { answer: s.office, facts: [], open: { id: "about", href: "/about#contact" }, kind: "local" };
      const group = i.dir ? NUMBER_GROUPS.find((g) => g.kinds.includes(i.dir!)) : null;
      const label = i.dir ? DIRECTORY_IN[lang][i.dir] : null;
      // a vehicle or the driving school: Pewe transport, Khalid's first
      if (i.dir === "transport" || i.dir === "rto") return { answer: s.numbers(label), facts: [], open: { id: "transport", href: i.dir === "rto" ? "/transport#school" : "/transport" }, kind: "local" };
      return { answer: s.numbers(label), facts: [], open: { id: "numbers", href: group ? `/numbers#${group.id}` : "/numbers" }, kind: "local" };
    }
    case "metal": {
      const m = f?.metals;
      if (!m || (i.gold && !m.gold24) || (!i.gold && !m.silverKg)) return none("rates");
      const d = rateDay(m.date);
      if (!i.gold) {
        return { answer: s.silver(d, rupees(m.silverKg!)), facts: [{ label: s.silverKg, value: rupees(m.silverKg!) }], open: { id: "rates" }, kind: "live" };
      }
      const g24 = m.gold24!;
      const g22 = m.gold22 ?? g24 * 0.916;
      let answer = s.gold(d, rupees(g24), rupees(g22));
      if (i.silver && m.silverKg) answer += s.andSilver(rupees(m.silverKg));
      answer += s.goldNote;
      const w = i.grams && i.grams !== 1 ? i.grams : 10;
      const facts: FactRow[] = [
        { label: s.k24, value: rupees(g24) },
        { label: s.k22, value: rupees(g22) },
        { label: s.kWeight(grams(lang, w)), value: rupees(g24 * w) },
      ];
      if (i.dubai && m.dubaiGold24Aed) facts.push({ label: s.dubai, value: `${m.dubaiGold24Aed.toFixed(2)} AED` });
      else if (m.silverKg) facts.push({ label: s.silverKg, value: rupees(m.silverKg) });
      return { answer, facts, open: { id: "rates" }, kind: "live" };
    }
    case "money": {
      const m = f?.money;
      if (!m) return none("rates");
      const d = rateDay(m.date);
      const order: Cur[] = ["AED", "SAR", "QAR", "KWD", "OMR", "USD"];
      const pick = i.code ? [i.code, ...order.filter((c) => c !== i.code)] : order;
      const facts = pick
        .filter((c) => m.inr[c])
        .slice(0, 4)
        .map((c) => ({ label: `1 ${s.cur[c]}`, value: money2(m.inr[c]!) }));
      if (!facts.length) return none("rates");
      if (i.code) {
        const r = m.inr[i.code];
        if (!r) return none("rates");
        const answer = (i.amount ? s.moneyAmt(d, i.amount.toLocaleString("en-IN"), s.cur[i.code], rupees(i.amount * r)) : s.money(d, s.cur[i.code], money2(r))) + s.moneyNote;
        return { answer, facts, open: { id: "rates" }, kind: "live" };
      }
      return { answer: s.moneyAll(d) + s.moneyNote, facts, open: { id: "rates" }, kind: "live" };
    }
    case "fuel": {
      const x = f?.fuel;
      if (!x) return none("rates");
      const d = rateDay(x.date);
      const place = town(lang, x.place);
      const kinds: FuelKind[] = ["petrol", "diesel", "lpg", "cng"];
      const facts = kinds.filter((k) => x[k]).map((k) => ({ label: s.fuelLabel[k], value: money2(x[k]!) }));
      if (i.fuel) {
        const p = x[i.fuel];
        if (!p) return none("rates");
        return {
          answer: s.fuel(d, place, s.fuelName[i.fuel], money2(p), s.per[i.fuel]),
          facts: [facts.find((r) => r.label === s.fuelLabel[i.fuel!])!, ...facts.filter((r) => r.label !== s.fuelLabel[i.fuel!])].slice(0, 4),
          open: { id: "rates" },
          kind: "live",
        };
      }
      return facts.length ? { answer: s.fuelAll(d, place), facts, open: { id: "rates" }, kind: "live" } : none("rates");
    }
    case "namaz": {
      if (!f) return none("namaz");
      const t = f.namaz.starts;
      const j = f.namaz.jamaat;
      const name = (k: string) => namazName(lang, k === "jumuah" ? "Jumuah" : k.charAt(0).toUpperCase() + k.slice(1));
      const row = (k: Salah) => {
        const out: FactRow[] = [{ label: `${name(k)} · ${s.starts}`, value: t[k] }];
        if (j?.[k]) out.push({ label: `${name(k)} · ${s.jamaat}`, value: j[k]! });
        return out;
      };
      if (i.which === "sunrise") {
        return { answer: s.sunrise(t.sunrise), facts: [{ label: name("sunrise"), value: t.sunrise }, { label: `${name("fajr")} · ${s.starts}`, value: t.fajr }], open: { id: "namaz" }, kind: "live", namazTimes: true };
      }
      if (i.which === "jumuah") {
        const fd = dateIn(lang, nextFriday(f.date), { year: false });
        const jj = j?.jumuah ?? null;
        const answer = jj ? s.jumuah(fd, jj, t.zuhr) : s.jumuahNoJ(fd, t.zuhr) + (j ? "" : s.jamaatOnPage);
        const facts: FactRow[] = [];
        if (jj) facts.push({ label: `${name("jumuah")} · ${s.jamaat}`, value: jj });
        facts.push({ label: `${name("zuhr")} · ${s.starts}`, value: t.zuhr });
        return { answer, facts, open: { id: "namaz" }, kind: "live", namazTimes: true };
      }
      if (i.which === "next" || i.which === "all") {
        const n = f.namaz.next;
        const answer = s.next(name(n.key), n.at, n.jamaat, n.tomorrow) + (i.jamaat && !j ? s.jamaatOnPage : "");
        if (i.which === "next") return { answer, facts: row(n.key), open: { id: "namaz" }, kind: "live", namazTimes: true };
        // the rest of the day, from the next one: the jamaat where the masjid gives one, else the start
        const from = SALAH.indexOf(n.key);
        const order = n.tomorrow ? [...SALAH] : SALAH.slice(from);
        const facts = order.slice(0, 4).map((k) => (j?.[k] ? { label: `${name(k)} · ${s.jamaat}`, value: j[k]! } : { label: `${name(k)} · ${s.starts}`, value: t[k] }));
        return { answer, facts, open: { id: "namaz" }, kind: "live", namazTimes: true };
      }
      const k = i.which;
      const jt = j?.[k] ?? null;
      const answer = jt ? s.salahBoth(name(k), t[k], jt) : s.salahStart(name(k), t[k]) + (i.jamaat ? (j ? s.noJamaat : s.jamaatOnPage) : "");
      return { answer, facts: row(k), open: { id: "namaz" }, kind: "live", namazTimes: true };
    }
    case "ramadan": {
      if (!f) return none("namaz");
      const t = f.namaz.starts;
      const r = f.ramadan;
      const hijri = { label: s.hijri, value: hijriIn(lang, f.hijri) };
      if (r.day) {
        return {
          answer: s.ramDay(r.day, t.fajr, t.maghrib),
          facts: [{ label: s.ramDayLabel, value: String(r.day) }, { label: s.sehri, value: t.fajr }, { label: s.iftar, value: t.maghrib }],
          open: { id: "namaz" },
          kind: "live",
          namazTimes: true,
        };
      }
      if (i.which) {
        const facts = [{ label: s.sehri, value: t.fajr }, { label: s.iftar, value: t.maghrib }];
        if (r.daysToGo) facts.push({ label: s.daysToGo, value: String(r.daysToGo) });
        return { answer: s.sehriIftar(t.fajr, t.maghrib), facts, open: { id: "namaz" }, kind: "live", namazTimes: true };
      }
      if (r.daysToGo && r.startsOn) {
        const when = dateIn(lang, r.startsOn, { year: true });
        return {
          answer: s.ramSoon(r.daysToGo, when),
          facts: [{ label: s.daysToGo, value: String(r.daysToGo) }, { label: s.expected, value: dateIn(lang, r.startsOn, { year: false }) }, hijri],
          open: { id: "namaz" },
          kind: "live",
        };
      }
      return none("namaz");
    }
    case "bus": {
      if (!f) return none("bus");
      const after = (runs: string[]) => {
        const later = runs.filter((x) => mins(x) > f.minute);
        return later.length ? { time: later[0], then: later[1] ?? null, tomorrow: false } : runs.length ? { time: runs[0], then: runs[1] ?? null, tomorrow: true } : null;
      };
      if (i.last) {
        // the last bus back to Pewe from the town asked for (or from each town)
        if (i.back) {
          const rows = f.back.filter((b) => (!i.to || b.from === i.to) && b.times.length);
          if (!rows.length) return none("bus");
          const lastOf = (b: (typeof rows)[number]) => [...b.times].sort((x, y) => mins(x) - mins(y))[b.times.length - 1];
          return {
            answer: rows.map((b) => s.lastBack(town(lang, b.from), lastOf(b))).join(" "),
            facts: rows.map((b) => ({ label: `${s.lastLabel} · ${s.busFrom(town(lang, b.from), false)}`, value: lastOf(b) })),
            open: { id: "bus" },
            kind: "live",
          };
        }
        // the last bus out of Pewe, to the town asked for when one is named
        const runs = i.to ? f.departures.filter((x) => x.to.startsWith(i.to!)) : f.departures;
        const last = runs[runs.length - 1];
        if (!last) return none("bus");
        const to = town(lang, last.to);
        return { answer: s.lastBus(last.time, to), facts: [{ label: `${s.lastLabel} · ${to}`, value: last.time }], open: { id: "bus" }, kind: "live" };
      }
      if (i.back) {
        const from = f.back.filter((b) => !i.to || b.from === i.to);
        const rows = from.map((b) => ({ b, n: after(b.times) })).filter((x) => x.n);
        if (!rows.length) return none("bus");
        const first = rows[0];
        const facts: FactRow[] = rows.map((x) => ({ label: s.busFrom(town(lang, x.b.from), x.n!.tomorrow), value: x.n!.time }));
        if (rows.length === 1 && first.n!.then && !first.n!.tomorrow) facts.push({ label: s.busThen, value: first.n!.then });
        return {
          answer: rows.map((x) => s.busBack(town(lang, x.b.from), x.n!.time, x.n!.tomorrow)).join(" "),
          facts,
          open: { id: "bus" },
          kind: "live",
        };
      }
      const buses = f.buses.filter((b) => !i.to || b.to === i.to);
      if (!buses.length) return none("bus");
      const facts: FactRow[] = buses.map((b) => ({ label: s.busTo(town(lang, b.to), b.tomorrow), value: b.time }));
      if (i.to) {
        const runs = f.departures.filter((x) => x.to.startsWith(i.to!)).map((x) => x.time);
        const n = after(runs);
        if (n?.then && !n.tomorrow) facts.push({ label: s.busThen, value: n.then });
      }
      return {
        answer: s.busNext(buses.map((b) => s.busItem(town(lang, b.to), b.time, b.tomorrow)).join(lang === "en" ? "; " : lang === "ur" || lang === "ar" ? "؛ " : "; ")),
        facts,
        open: { id: "bus" },
        kind: "live",
      };
    }
    case "weather": {
      const w = f?.weather;
      if (!w) return none("weather");
      const sky = (x: Sky) => inline(HOME2[lang].sky[x]);
      if (i.tomorrow && w.tomorrow) {
        const d = w.tomorrow;
        return {
          answer: s.weatherTomorrow(sky(d.sky), d.max, d.min, d.rain),
          facts: [{ label: s.high, value: `${d.max}°` }, { label: s.low, value: `${d.min}°` }, { label: s.rain, value: `${d.rain}%` }],
          open: { id: "weather" },
          kind: "live",
        };
      }
      const d = w.today;
      const facts: FactRow[] = [{ label: s.now, value: `${w.temp}°` }];
      if (d) facts.push({ label: s.high, value: `${d.max}°` }, { label: s.low, value: `${d.min}°` }, { label: s.rain, value: `${d.rain}%` });
      const answer = !d ? s.weatherOnlyNow(w.temp, sky(w.sky)) : i.rain ? s.weatherRain(d.rain, w.temp, sky(w.sky)) : s.weatherNow(w.temp, sky(w.sky), d.max, d.min, d.rain);
      return { answer, facts, open: { id: "weather" }, kind: "live" };
    }
    case "air": {
      const a = f?.air;
      if (!a) return none("air");
      const level = AIR[lang].level[a.level];
      return {
        answer: s.air(a.aqi, inline(level), AIR_SHORT[lang][a.level]),
        facts: [{ label: s.aqi, value: String(a.aqi) }, { label: AIR[lang].name, value: level }],
        open: { id: "air" },
        kind: "live",
      };
    }
    case "holiday": {
      if (!f) return none("holidays");
      if (i.which === "eid") {
        const list = f.eids.filter((e) => (i.eid === "adha" ? /bakri|zuha|adha/i.test(e.name) : i.eid === "fitr" ? /ramzan|fitr/i.test(e.name) : true));
        const e = list[0];
        if (!e) return none("holidays");
        const name = holidayName(lang, e.name);
        return { answer: s.eid(name, dayLong(e.date), e.moon), facts: [{ label: name, value: day(e.date) }], open: { id: "holidays" }, kind: "live" };
      }
      const facts: FactRow[] = [];
      if (f.bank) facts.push({ label: `${s.banksShut} · ${holidayName(lang, f.bank.name)}`, value: day(f.bank.date) });
      if (f.holiday && f.holiday.date !== f.bank?.date) facts.push({ label: `${s.holidayL} · ${holidayName(lang, f.holiday.name)}`, value: day(f.holiday.date) });
      const fest = f.festival ? { label: `${s.festivalL} · ${lang === "mr" || lang === "hi" ? f.festival.mr : f.festival.en}`, value: day(f.festival.date) } : null;
      if (fest) facts.push(fest);
      if (i.which === "bank") {
        if (!f.bank) return none("holidays");
        return { answer: s.bank(dayLong(f.bank.date), holidayName(lang, f.bank.name)), facts, open: { id: "holidays" }, kind: "live" };
      }
      if (i.which === "festival") {
        if (!f.festival || !fest) return none("holidays");
        return { answer: s.festival(lang === "mr" || lang === "hi" ? f.festival.mr : f.festival.en, dayLong(f.festival.date)), facts: [fest, ...facts.filter((x) => x !== fest)], open: { id: "holidays" }, kind: "live" };
      }
      if (f.bank && f.holiday) {
        return { answer: s.holidayBoth(dayLong(f.bank.date), holidayName(lang, f.bank.name), holidayName(lang, f.holiday.name), dayLong(f.holiday.date)), facts, open: { id: "holidays" }, kind: "live" };
      }
      if (f.holiday) return { answer: s.holiday(holidayName(lang, f.holiday.name), dayLong(f.holiday.date)), facts, open: { id: "holidays" }, kind: "live" };
      return none("holidays");
    }
    case "cricket": {
      const c = f?.cricket;
      if (!c || (!c.today && !c.nextIndia)) return none("cricket");
      const today = c.today ?? [];
      const next = c.nextIndia;
      let answer = today.length ? s.cricketToday(today.slice(0, 3).map((m) => s.cricketItem(m.teams, m.kind, m.time)).join("; ")) : c.today ? s.cricketNone : "";
      if (!today.length && next) answer += s.cricketNext(next.teams, dateIn(lang, next.date, { year: false }), next.time);
      if (i.score) answer += s.cricketScore;
      const facts: FactRow[] = today.slice(0, 3).map((m) => ({ label: m.teams, value: m.time || m.kind }));
      if (next && facts.length < 4) facts.push({ label: `${s.indiaNext} · ${next.teams}`, value: dateIn(lang, next.date, { year: false }) });
      return { answer: answer.trim() || null, facts, open: { id: "cricket" }, kind: "live" };
    }
    case "date": {
      if (!f) return none("holidays");
      const h = hijriIn(lang, f.hijri);
      return {
        answer: s.date(dateIn(lang, f.date, { year: true, long: true }), h),
        facts: [{ label: s.today, value: dateIn(lang, f.date, { year: false }) }, { label: s.hijri, value: h }],
        open: { id: i.hijri ? "namaz" : "holidays" },
        kind: "live",
      };
    }
  }
}
