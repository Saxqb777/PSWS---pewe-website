/**
 * The Marathi panchang the office gave (December 2026 and all of 2027, in
 * Marathi and English): festivals, vrats, and the public holidays, by date.
 * h: a public holiday, f: a festival, v: a vrat, Ekadashi, Amavasya or
 * Purnima. * Eid, Muharram and Milad depend on the moon being seen.
 * Dates are by Indian sunrise (Udaya tithi); abroad one may fall a day apart.
 */

export type PanchangKind = "h" | "f" | "v";
export interface PanchangDay {
  date: string;
  en: string;
  mr: string;
  kind: PanchangKind;
}

const R: [string, PanchangKind, string, string][] = [
  // December 2026
  ["2026-12-01", "f", "Kalabhairav Jayanti", "काळभैरव जयंती"],
  ["2026-12-04", "v", "Utpanna Ekadashi", "उत्पत्ती एकादशी"],
  ["2026-12-06", "v", "Pradosh Vrat", "प्रदोष व्रत"],
  ["2026-12-07", "v", "Masik Shivaratri", "मासिक शिवरात्री"],
  ["2026-12-08", "v", "Darsha Amavasya", "दर्श अमावास्या"],
  ["2026-12-09", "v", "Margashirsha begins", "मार्गशीर्ष प्रारंभ"],
  ["2026-12-10", "v", "1st Margashirsha Guruvar", "१ला मार्गशीर्ष गुरूवार"],
  ["2026-12-13", "v", "Vinayaka Chaturthi", "विनायक चतुर्थी"],
  ["2026-12-14", "f", "Vivah Panchami", "विवाह पंचमी"],
  ["2026-12-15", "f", "Champa Shashthi", "चंपाषष्ठी"],
  ["2026-12-16", "v", "Dhanu Sankranti", "धनु संक्रांत"],
  ["2026-12-17", "v", "2nd Margashirsha Guruvar", "२रा मार्गशीर्ष गुरूवार"],
  ["2026-12-20", "f", "Mokshada Ekadashi and Gita Jayanti", "मोक्षदा एकादशी व गीता जयंती"],
  ["2026-12-21", "v", "Som Pradosh Vrat", "सोमप्रदोष व्रत"],
  ["2026-12-23", "f", "Shri Datta Jayanti", "श्रीदत्त जयंती"],
  ["2026-12-24", "v", "3rd Margashirsha Guruvar", "३रा मार्गशीर्ष गुरूवार"],
  ["2026-12-25", "h", "Christmas", "नाताळ (ख्रिसमस)"],
  ["2026-12-26", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2026-12-31", "v", "4th Margashirsha Guruvar", "४था मार्गशीर्ष गुरूवार"],
  // January 2027
  ["2027-01-01", "h", "New Year's Day", "ख्रिस्ती नववर्ष दिन"],
  ["2027-01-03", "v", "Saphala Ekadashi", "सफला एकादशी"],
  ["2027-01-05", "v", "Pradosh Vrat and Shivaratri", "प्रदोष / शिवरात्री"],
  ["2027-01-07", "v", "Pausha Amavasya", "पौष अमावास्या"],
  ["2027-01-13", "f", "Bhogi", "भोगी"],
  ["2027-01-14", "f", "Makar Sankranti", "मकर संक्रांत"],
  ["2027-01-15", "f", "Kinkrant, Pongal", "किंक्रांत / पोंगल"],
  ["2027-01-18", "v", "Putrada Ekadashi", "पौष पुत्रदा एकादशी"],
  ["2027-01-20", "v", "Pradosh Vrat", "प्रदोष व्रत"],
  ["2027-01-22", "v", "Pausha Purnima", "शाकंभरी पौर्णिमा"],
  ["2027-01-25", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-01-26", "h", "Republic Day", "प्रजासत्ताक दिन"],
  // February 2027
  ["2027-02-02", "v", "Shattila Ekadashi", "षट्तिला एकादशी"],
  ["2027-02-03", "v", "Pradosh Vrat", "प्रदोष व्रत"],
  ["2027-02-04", "v", "Masik Shivaratri", "मासिक शिवरात्री"],
  ["2027-02-06", "v", "Mauni Amavasya", "मौनी अमावास्या"],
  ["2027-02-11", "f", "Vasant Panchami", "वसंत पंचमी"],
  ["2027-02-13", "f", "Rathasaptami", "रथसप्तमी"],
  ["2027-02-17", "v", "Jaya Ekadashi", "जया एकादशी"],
  ["2027-02-18", "v", "Pradosh Vrat", "प्रदोष व्रत"],
  ["2027-02-19", "h", "Chhatrapati Shivaji Maharaj Jayanti", "छत्रपती शिवाजी महाराज जयंती"],
  ["2027-02-20", "v", "Magha Purnima", "माघ पौर्णिमा"],
  ["2027-02-24", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  // March 2027
  ["2027-03-04", "v", "Vijaya Ekadashi", "विजया एकादशी"],
  ["2027-03-05", "v", "Pradosh Vrat", "प्रदोष व्रत"],
  ["2027-03-06", "h", "Maha Shivaratri", "महाशिवरात्री"],
  ["2027-03-08", "v", "Somvati Amavasya", "सोमवती अमावास्या"],
  ["2027-03-10", "h", "Ramzan Eid (Eid-ul-Fitr)*", "रमजान ईद (ईद-उल-फित्र)*"],
  ["2027-03-18", "v", "Amalaki Ekadashi", "आमलकी एकादशी"],
  ["2027-03-21", "f", "Holi (Holika Dahan)", "होळी (हुताशनी)"],
  ["2027-03-22", "h", "Dhulivandan", "धूलिवंदन"],
  ["2027-03-25", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-03-26", "h", "Good Friday", "गुड फ्रायडे"],
  ["2027-03-27", "f", "Rangpanchami", "रंगपंचमी"],
  ["2027-03-28", "f", "Easter Sunday", "ईस्टर संडे"],
  // April 2027
  ["2027-04-02", "v", "Papamochani Ekadashi", "पापमोचनी एकादशी"],
  ["2027-04-04", "v", "Pradosh Vrat", "प्रदोष व्रत"],
  ["2027-04-06", "v", "Chaitra Amavasya", "चैत्र अमावास्या"],
  ["2027-04-07", "h", "Gudi Padwa (Marathi New Year)", "गुढीपाडवा (मराठी नववर्ष)"],
  ["2027-04-14", "h", "Dr. Babasaheb Ambedkar Jayanti", "डॉ. बाबासाहेब आंबेडकर जयंती"],
  ["2027-04-15", "h", "Ram Navami", "श्रीराम नवमी"],
  ["2027-04-17", "v", "Kamada Ekadashi", "कामदा एकादशी"],
  ["2027-04-20", "f", "Hanuman Jayanti", "श्री हनुमान जयंती"],
  ["2027-04-24", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  // May 2027
  ["2027-05-01", "h", "Maharashtra Day", "महाराष्ट्र दिन"],
  ["2027-05-02", "v", "Varuthini Ekadashi", "वरुथिनी एकादशी"],
  ["2027-05-06", "v", "Vaishakha Amavasya", "वैशाख अमावास्या"],
  ["2027-05-09", "f", "Akshaya Tritiya", "अक्षय्य तृतीया"],
  ["2027-05-16", "v", "Mohini Ekadashi", "मोहिनी एकादशी"],
  ["2027-05-17", "h", "Bakri Eid (Eid-ul-Adha)*", "बकरी ईद (ईद-उल-अझा)*"],
  ["2027-05-20", "h", "Buddha Purnima", "बुद्ध पौर्णिमा"],
  ["2027-05-23", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  // June 2027
  ["2027-06-01", "v", "Apara Ekadashi", "अपरा एकादशी"],
  ["2027-06-04", "v", "Jyeshtha Amavasya", "ज्येष्ठ अमावास्या"],
  ["2027-06-14", "v", "Nirjala Ekadashi", "निर्जला एकादशी"],
  ["2027-06-16", "h", "Muharram*", "मोहरम*"],
  ["2027-06-18", "f", "Vat Purnima", "वटपौर्णिमा"],
  ["2027-06-22", "v", "Angaraki Chaturthi", "अंगारकी चतुर्थी"],
  ["2027-06-30", "v", "Yogini Ekadashi", "योगिनी एकादशी"],
  // July 2027
  ["2027-07-04", "v", "Amavasya", "ज्येष्ठ अमावास्या"],
  ["2027-07-05", "f", "Jagannath Rath Yatra", "जगन्नाथ रथयात्रा"],
  ["2027-07-14", "f", "Ashadhi Ekadashi", "आषाढी एकादशी"],
  ["2027-07-18", "f", "Guru Purnima", "गुरुपौर्णिमा"],
  ["2027-07-22", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-07-29", "v", "Kamika Ekadashi", "कामिका एकादशी"],
  // August 2027
  ["2027-08-02", "v", "Deep Amavasya", "दीप अमावास्या"],
  ["2027-08-03", "v", "Shravan begins", "श्रावण मास प्रारंभ"],
  ["2027-08-07", "f", "Nag Panchami", "नागपंचमी"],
  ["2027-08-12", "v", "Putrada Ekadashi", "पुत्रदा एकादशी"],
  ["2027-08-15", "h", "Independence Day and Eid-e-Milad*", "स्वातंत्र्य दिन व ईद-ए-मिलाद*"],
  ["2027-08-16", "f", "Narali Purnima", "नारळी पौर्णिमा"],
  ["2027-08-17", "f", "Raksha Bandhan", "रक्षाबंधन"],
  ["2027-08-20", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-08-25", "h", "Janmashtami", "श्रीकृष्ण जयंती"],
  ["2027-08-26", "f", "Gopalkala (Dahi Handi)", "गोपाळकाला (दहीहंडी)"],
  ["2027-08-28", "v", "Aja Ekadashi", "अजा एकादशी"],
  ["2027-08-31", "v", "Pithori Amavasya", "पिठोरी अमावास्या"],
  // September 2027
  ["2027-09-03", "f", "Hartalika", "हरतालिका तृतीया"],
  ["2027-09-04", "h", "Ganesh Chaturthi", "श्रीगणेश चतुर्थी"],
  ["2027-09-05", "f", "Rishi Panchami", "ऋषिपंचमी"],
  ["2027-09-07", "f", "Gauri Avahan", "गौरी आवाहन"],
  ["2027-09-08", "f", "Gauri Pujan", "गौरी पूजन"],
  ["2027-09-09", "f", "Gauri Visarjan", "गौरी विसर्जन"],
  ["2027-09-11", "v", "Parivartini Ekadashi", "परिवर्तिनी एकादशी"],
  ["2027-09-14", "f", "Anant Chaturdashi", "अनंत चतुर्दशी"],
  ["2027-09-15", "v", "Bhadrapada Purnima", "भाद्रपद पौर्णिमा"],
  ["2027-09-16", "v", "Pitru Paksha begins", "पितृपक्ष प्रारंभ"],
  ["2027-09-19", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-09-26", "v", "Indira Ekadashi", "इंदिरा एकादशी"],
  ["2027-09-29", "v", "Sarva Pitri Amavasya", "सर्वपित्री अमावास्या"],
  // October 2027
  ["2027-10-01", "f", "Ghatasthapana (Navratri begins)", "घटस्थापना (शारदीय नवरात्र प्रारंभ)"],
  ["2027-10-02", "h", "Gandhi Jayanti", "महात्मा गांधी जयंती"],
  ["2027-10-07", "f", "Durga Ashtami", "दुर्गाष्टमी"],
  ["2027-10-08", "f", "Maha Navami", "महानवमी"],
  ["2027-10-09", "h", "Dussehra", "दसरा"],
  ["2027-10-11", "v", "Papankusha Ekadashi", "पापांकुशा एकादशी"],
  ["2027-10-15", "f", "Kojagari Purnima", "कोजागरी पौर्णिमा"],
  ["2027-10-18", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-10-25", "v", "Rama Ekadashi", "रमा एकादशी"],
  ["2027-10-26", "f", "Vasubaras", "वसुबारस"],
  ["2027-10-27", "f", "Dhanteras", "धनत्रयोदशी"],
  ["2027-10-28", "f", "Naraka Chaturdashi", "नरक चतुर्दशी"],
  ["2027-10-29", "h", "Diwali (Lakshmi Pujan)", "लक्ष्मीपूजन"],
  ["2027-10-30", "h", "Diwali Padwa (Balipratipada)", "बलिप्रतिपदा"],
  ["2027-10-31", "f", "Bhau Beej", "भाऊबीज"],
  // November 2027
  ["2027-11-04", "f", "Chhath Puja", "छठ पूजा"],
  ["2027-11-10", "v", "Prabodhini Ekadashi", "प्रबोधिनी एकादशी"],
  ["2027-11-11", "f", "Tulsi Vivah", "तुलसी विवाह"],
  ["2027-11-13", "f", "Tripurari Purnima", "त्रिपुरारी पौर्णिमा"],
  ["2027-11-14", "h", "Guru Nanak Jayanti", "गुरुनानक जयंती"],
  ["2027-11-17", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-11-24", "v", "Utpatti Ekadashi", "उत्पत्ती एकादशी"],
  ["2027-11-28", "v", "Kartik Amavasya", "कार्तिक अमावास्या"],
  // December 2027
  ["2027-12-04", "f", "Champa Shashthi", "चंपाषष्ठी"],
  ["2027-12-09", "f", "Mokshada Ekadashi and Gita Jayanti", "मोक्षदा एकादशी / गीता जयंती"],
  ["2027-12-13", "f", "Shri Datta Jayanti", "श्रीदत्त जयंती"],
  ["2027-12-16", "v", "Sankashti Chaturthi", "संकष्ट चतुर्थी"],
  ["2027-12-23", "v", "Saphala Ekadashi", "सफला एकादशी"],
  ["2027-12-25", "h", "Christmas", "नाताळ (ख्रिसमस)"],
  ["2027-12-27", "v", "Somvati Amavasya", "सोमवती अमावास्या"],
];

export const PANCHANG: PanchangDay[] = R.map(([date, kind, en, mr]) => ({ date, kind, en, mr }));

/** The month's days, "2026-12" → December 2026. */
export const panchangMonth = (ym: string) => PANCHANG.filter((d) => d.date.startsWith(ym));

/** The next festival from a day (today counts); the public holidays have their own line. */
export const nextFestival = (from: string) => PANCHANG.find((d) => d.date >= from && d.kind === "f") ?? null;

/** The panchang's own PDFs, as the office gave them. */
export const PANCHANG_PDFS = [
  { href: "/calendars/december-2026-marathi.pdf", en: "December 2026, Marathi", mr: "डिसेंबर २०२६, मराठी" },
  { href: "/calendars/december-2026-english.pdf", en: "December 2026, English", mr: "डिसेंबर २०२६, इंग्रजी" },
  { href: "/calendars/2027-marathi.pdf", en: "2027, Marathi", mr: "२०२७, मराठी" },
  { href: "/calendars/2027-english.pdf", en: "2027, English", mr: "२०२७, इंग्रजी" },
];
