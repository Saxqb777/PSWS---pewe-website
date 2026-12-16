/**
 * The Pewe board: what anyone in Pewe may put up for everyone to see. A
 * marriage, a death, a function, the village's news, a job, someone looking
 * for work, a graduate, something to sell or something needed, and numbers
 * for the directory, ration shop and driving licence notices, and our people's
 * businesses. Anyone sends a post; one committee member reads it and
 * puts it up, as the Pewe board. No server code here, so the form in the
 * browser can use it too.
 */

export const POST_KINDS = {
  marriage: { en: "Marriage / Nikah", hi: "Shaadi, nikah", section: "announce" },
  death: { en: "Death", hi: "Inteqal, janaza", section: "announce" },
  function: { en: "Function or meeting", hi: "Function, jalsa, meeting", section: "announce" },
  news: { en: "Pewe news", hi: "Gaon ki khabar", section: "announce" },
  vacancy: { en: "Job vacancy", hi: "Naukri khaali hai", section: "jobs" },
  seeking: { en: "Looking for work", hi: "Kaam dhoondh rahe hain", section: "jobs" },
  graduate: { en: "Graduated or passed", hi: "Degree, pass hue", section: "graduates" },
  sale: { en: "For sale", hi: "Bechna hai: aam, zameen…", section: "market" },
  wanted: { en: "Wanted or need help", hi: "Chahiye, madad", section: "market" },
  directory: { en: "A number for the directory", hi: "Doctor, hospital, panchayat, dukaan", section: "directory" },
  lost: { en: "Lost and found", hi: "Kho gaya, mila", section: "market" },
  scheme: { en: "Scheme or scholarship", hi: "Sarkari yojana, scholarship", section: "help" },
  blood: { en: "Blood donor", hi: "Khoon dene ke liye taiyaar", section: "help" },
  tournament: { en: "Pewe tournament or match", hi: "Cricket, football, kabaddi", section: "announce" },
  work: { en: "Village work needed", hi: "Marammat, road light, paani", section: "work" },
  ration: { en: "Ration shop notice", hi: "Ration aaya, vitran ke din", section: "announce" },
  licence: { en: "Driving licence and RTO", hi: "Licence camp, RTO ka kaam", section: "announce" },
  business: { en: "Pewe business", hi: "Hamare logon ka kaarobaar", section: "announce" },
} as const;
export type PostKind = keyof typeof POST_KINDS;

/**
 * The words a death notice carries, as the family chooses: Inna lillahi, Om
 * Shanti, or भावपूर्ण श्रद्धांजली for anyone. A notice from before the choice
 * (no words kept) reads Inna lillahi, as it always did.
 */
type Five = { en: string; hn: string; hi: string; mr: string; ur: string; ar: string };
export const DEATH_WORDS: Record<"muslim" | "hindu" | "general", { line: Five; funeral: Five }> = {
  muslim: {
    line: {
      en: "Inna lillahi wa inna ilayhi raji‘un",
      hn: "Inna lillahi wa inna ilayhi raji‘un",
      hi: "इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन",
      mr: "इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन",
      ur: "إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
      ar: "إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
    },
    funeral: { en: "Funeral (janaza)", hn: "Janaza", hi: "जनाज़ा", mr: "जनाजा", ur: "جنازہ", ar: "الجنازة" },
  },
  hindu: {
    line: { en: "Om Shanti", hn: "Om Shanti", hi: "ॐ शान्ति", mr: "ॐ शांती", ur: "اوم شانتی", ar: "أوم شانتي" },
    funeral: { en: "Funeral", hn: "Antim yatra", hi: "अंतिम यात्रा", mr: "अंत्ययात्रा", ur: "آخری رسومات", ar: "مراسم التشييع" },
  },
  general: {
    line: { en: "भावपूर्ण श्रद्धांजली", hn: "भावपूर्ण श्रद्धांजली", hi: "भावपूर्ण श्रद्धांजलि", mr: "भावपूर्ण श्रद्धांजली", ur: "دلی خراجِ عقیدت", ar: "تعازينا القلبية" },
    funeral: { en: "Funeral", hn: "Antim yatra", hi: "अंतिम यात्रा", mr: "अंत्ययात्रा", ur: "آخری رسومات", ar: "مراسم التشييع" },
  },
};
export type DeathWords = keyof typeof DEATH_WORDS;
export const isDeathWords = (w: unknown): w is DeathWords => typeof w === "string" && w in DEATH_WORDS;
/** The words a notice shows: as chosen, or Inna lillahi for one sent before there was a choice. */
export const deathWords = (w: DeathWords | null | undefined): DeathWords => w ?? "muslim";

/** "Words on the notice", the box on the form, in five languages. */
export const DEATH_ASK: Record<keyof Five, { legend: string; when: string; pick: string; anyone: string }> = {
  en: { legend: "Words on the notice", when: "where and when", pick: "Pick the words for the notice.", anyone: "Heartfelt tribute, for anyone" },
  hn: { legend: "Notice par kya likha jaaye", when: "kahan aur kab", pick: "Notice ke shabd chuniye.", anyone: "Sab ke liye" },
  hi: { legend: "सूचना पर कौन से शब्द", when: "कहाँ और कब", pick: "सूचना के शब्द चुनिए।", anyone: "सबके लिए" },
  mr: { legend: "सूचनेवर कोणते शब्द", when: "कुठे आणि कधी", pick: "सूचनेचे शब्द निवडा.", anyone: "सर्वांसाठी" },
  ur: { legend: "اعلان پر کون سے الفاظ", when: "کہاں اور کب", pick: "اعلان کے الفاظ چنیے۔", anyone: "سب کے لیے" },
  ar: { legend: "كلمات الإعلان", when: "أين ومتى", pick: "اختر كلمات الإعلان.", anyone: "تعزية قلبية، للجميع" },
};
export const isPostKind = (k: unknown): k is PostKind => typeof k === "string" && k in POST_KINDS;

export const SECTIONS = {
  announce: { en: "Announcements", hi: "Elaan" },
  calendar: { en: "Marriage dates", hi: "Shaadi ki tareekhen" },
  jobs: { en: "Jobs", hi: "Naukri" },
  graduates: { en: "Graduates", hi: "Pass hue" },
  market: { en: "Buy, sell and needs", hi: "Khareed, bech, zaroorat" },
  directory: { en: "Numbers", hi: "Zaroori number" },
  help: { en: "Schemes and blood donors", hi: "Yojana aur blood donors" },
  work: { en: "Village work", hi: "Gaon ka kaam" },
  year: { en: "This year in Pewe", hi: "Is saal" },
} as const;
export type Section = keyof typeof SECTIONS;

/** What a directory number is for, in the order the Pewe numbers page shows them. */
export const DIRECTORY = {
  panchayat: "Gram Panchayat",
  police: "Police Patil",
  government: "Government office",
  post: "Post office",
  doctor: "Doctor",
  hospital: "Hospital or clinic",
  electricity: "Electricity (MSEDCL)",
  bus: "ST bus depot",
  konkanbus: "Mumbai–Konkan bus office",
  transport: "Transport",
  rto: "Driving school and RTO work",
  ration: "Ration shop (fair price shop)",
  electrician: "Electrician",
  plumber: "Plumber",
  carpenter: "Carpenter",
  mason: "Mason",
  mechanic: "Mechanic",
  internet: "Wi-Fi and cable",
  business: "Shop or business",
  service: "Other service",
  other: "Other",
} as const;
export type DirectoryKind = keyof typeof DIRECTORY;

/** The Pewe numbers page, in groups; each kind of number sits in one. */
export const NUMBER_GROUPS: { id: string; en: string; kinds: DirectoryKind[] }[] = [
  { id: "village", en: "Village office and health", kinds: ["panchayat", "police", "government", "ration", "post", "doctor", "hospital", "electricity"] },
  { id: "travel", en: "Travel", kinds: ["bus", "konkanbus"] },
  // Pewe's own vehicles, apart from travel (the committee's ask); Khalid's first, on its own page too (/transport)
  { id: "transport", en: "Transport", kinds: ["transport", "rto"] },
  { id: "services", en: "Services and shops", kinds: ["electrician", "plumber", "carpenter", "mason", "mechanic", "internet", "business", "service", "other"] },
];

/** What a graduate became; doctors are counted on the board. */
export const DEGREES = {
  doctor: "Doctor (MBBS, BUMS, BAMS, BDS, BHMS)",
  engineer: "Engineer",
  nurse: "Nurse or pharmacist",
  teacher: "Teacher (B.Ed, D.Ed)",
  other: "Other degree or diploma",
  school: "SSC or HSC",
} as const;
export type Degree = keyof typeof DEGREES;

/** What village work is needed: the committee sees it, and once checked it is on the board for all. */
export const WORK_KINDS = {
  light: "Road light",
  water: "Water supply",
  road: "Road",
  drain: "Drain or gutter",
  repair: "Something broken: repair",
  cleaning: "Cleaning",
  other: "Other: carpets, mats or anything else",
} as const;
export type WorkKind = keyof typeof WORK_KINDS;

/** Blood groups, for a donor on the board. */
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

/** The words of each kind's boxes: the headline and what the date and the field mean. */
export const KIND_BOXES: Record<
  PostKind,
  { title: string; titleHint: string; date?: string; dateNeeded?: boolean; field?: string; fieldNeeded?: boolean; contactNeeded?: boolean; file?: string }
> = {
  marriage: { title: "Names of the bride and groom", titleHint: "As on the wedding card", date: "Marriage date", dateNeeded: true, field: "Hall or place", file: "The wedding card" },
  death: { title: "Who has passed away", titleHint: "Name, and whose father, mother, son…", date: "Date", field: "Funeral (janaza): where and when" },
  function: { title: "What is it", titleHint: "A function, a jalsa, a meeting", date: "Date", dateNeeded: true, field: "Where", file: "The invitation or a poster" },
  news: { title: "Headline", titleHint: "One line", file: "A photo" },
  vacancy: { title: "What job", titleHint: "The post, and where", field: "Company or place", file: "The job notice" },
  seeking: { title: "Your name", titleHint: "The person looking for work", field: "What work", fieldNeeded: true },
  graduate: { title: "Name and what was passed", titleHint: "Name, degree, and the college", field: "Became", fieldNeeded: true, file: "A photo" },
  sale: { title: "What is for sale", titleHint: "Mangoes, land, a vehicle…", file: "A photo" },
  wanted: { title: "What is needed", titleHint: "A tenant, a driver, a carpenter…", file: "A photo" },
  directory: { title: "Name", titleHint: "The person, the office or the shop", field: "What it is", fieldNeeded: true, contactNeeded: true },
  lost: { title: "What was lost or found", titleHint: "A phone, papers, a bag, an animal…", date: "When", field: "Where", file: "A photo" },
  scheme: { title: "Which scheme or scholarship", titleHint: "Its name, and who can apply", date: "Last date to apply", field: "Where to apply", file: "The notice or the form" },
  blood: { title: "Donor's name", titleHint: "The person ready to give blood", field: "Blood group", fieldNeeded: true },
  tournament: { title: "Which tournament or match", titleHint: "Cricket, football, kabaddi; who is playing", date: "Date", dateNeeded: true, field: "Ground", file: "The poster" },
  work: { title: "What needs doing", titleHint: "A broken road light near the school, a leaking water pipe…", field: "What kind of work", fieldNeeded: true, file: "A photo of it" },
  ration: { title: "What is the news", titleHint: "Ration has come, the distribution days, an e-KYC camp…", date: "From which day", field: "Where and what time", file: "The notice or a photo" },
  licence: { title: "What is it", titleHint: "A learning licence camp, licence renewal, vehicle papers…", date: "Date", field: "Where", file: "The poster or the notice" },
  business: { title: "The business", titleHint: "The shop or service, and whose it is", field: "What it does, and where", fieldNeeded: true, file: "The visiting card or a photo" },
};

/** How long a post stays up, in days after it goes up (or after its date): none stays for good. */
export const STAYS: Record<PostKind, { days: number; fromDate?: boolean } | null> = {
  marriage: { days: 3, fromDate: true },
  death: { days: 40 },
  function: { days: 1, fromDate: true },
  news: { days: 30 },
  vacancy: { days: 60 },
  seeking: { days: 60 },
  graduate: { days: 120 },
  sale: { days: 60 },
  wanted: { days: 60 },
  directory: null,
  lost: { days: 30 },
  scheme: { days: 7, fromDate: true },
  blood: null,
  tournament: { days: 1, fromDate: true },
  work: { days: 60 },
  ration: { days: 15 },
  licence: { days: 30 },
  // a business stays up a year; the office can take it down sooner
  business: { days: 365 },
};

/** "2026-12-12" → "Sat 12 Dec 2026". */
export function boardDate(iso: string | null | undefined, year = true): string {
  if (!iso) return "";
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return d.toLocaleDateString("en-GB", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short", ...(year ? { year: "numeric" } : {}) });
}

/** Indian mobile numbers only on the board: "9876543210", "+91 98765 43210" → "919876543210". */
export function indianMobile(raw: unknown): string | null {
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? `91${d}` : null;
}

/**
 * Any mobile, for things that only need to tell people apart (a cricket
 * guess): an Indian mobile as before, or another country's with its code
 * (+971 50 123 4567, 00971..., 971...). Kept as digits with the country
 * code, never shown on the site.
 */
export function anyMobile(raw: unknown): string | null {
  const indian = indianMobile(raw);
  if (indian) return indian;
  const typed = String(raw ?? "").trim();
  let d = typed.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  else if (!typed.startsWith("+") && d.length < 11) return null;
  return /^[1-9]\d{7,14}$/.test(d) ? d : null;
}

/** An Indian number for the directory: a mobile, or a landline with its STD code ("02359 123456"). */
export function indianNumber(raw: unknown): string | null {
  const mobile = indianMobile(raw);
  if (mobile) return mobile;
  let d = String(raw ?? "").replace(/\D/g, "");
  if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  if (d.startsWith("0")) d = d.slice(1);
  return /^[1-5]\d{9}$/.test(d) ? `91${d}` : null;
}

/** "919876543210" → "+91 98765 43210"; a landline "912359123456" → "+91 2359 123456". */
export function showIndian(d: string | null | undefined): string {
  if (!d || !/^91\d{10}$/.test(d)) return "";
  const n = d.slice(2);
  const shown = /^[6-9]/.test(n) ? `+91 ${n.slice(0, 5)} ${n.slice(5)}` : `+91 ${n.slice(0, 4)} ${n.slice(4)}`;
  // kept left to right inside Urdu text, so the groups never come out backwards
  return `\u2066${shown}\u2069`;
}

/** The same number without the direction marks, for drawing on a picture (a canvas). */
export const showIndianPlain = (d: string | null | undefined): string => showIndian(d).replace(/[\u2066\u2069]/g, "");

/**
 * A mobile from any country, digits with the code, grouped the way that
 * country writes it: "+91 98765 43210", "+971 50 123 4567", "+968 9909 1455".
 * For a Pewe card, where the person chose to show their own number.
 */
export function showMobile(d: string | null | undefined): string {
  if (!d) return "";
  if (/^91\d{10}$/.test(d)) return showIndian(d);
  if (!/^\d{8,15}$/.test(d)) return "";
  return `\u2066${groupAbroad(d)}\u2069`;
}

/** The same without the direction marks, for drawing on a picture (a canvas). */
export const showMobilePlain = (d: string | null | undefined): string => showMobile(d).replace(/[\u2066\u2069]/g, "");

/** A number from outside India, digits with the code: the Gulf, the UK and the USA grouped their own way, the rest after the code. */
export function groupAbroad(d: string): string {
  // the Gulf: nine digits after the code in the UAE and Saudi (2-3-4), eight in Oman, Qatar, Kuwait and Bahrain (4-4)
  if (/^(971|966)\d{9}$/.test(d)) return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}`;
  if (/^(968|974|965|973)\d{8}$/.test(d)) return `+${d.slice(0, 3)} ${d.slice(3, 7)} ${d.slice(7)}`;
  if (d.startsWith("44") && d.length === 12) return `+44 ${d.slice(2, 6)} ${d.slice(6)}`;
  if (d.startsWith("1") && d.length === 11) return `+1 ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  return `+${d}`;
}

/** Where a business's photo is: its own address, kept ready by the site and shrunk for each screen. */
export const bizPhoto = (fileId: number) => `/business/photo/${fileId}`;

/**
 * What anyone may read without signing in: a business, a number for the
 * directory, a blood donor and a sarkari yojana. Every other notice is for
 * Pewe's members (signed in with Google, the committee said yes); anyone else
 * sees only how many there are.
 */
export const OPEN_KINDS: readonly PostKind[] = ["business", "directory", "blood", "scheme"];
export const isOpenKind = (k: PostKind) => OPEN_KINDS.includes(k);
/** The sign-in for notices: a member comes back to the board, the committee to the office's board. */
export const BOARD_SIGN_IN = "/erp/pewe/board";
