import type { Lang } from "@/lib/lang";

/**
 * Mumbai ⇄ Konkan buses: the private AC and sleeper buses between Borivali
 * and the Konkan stops Pewe uses. Each stop opens the booking sites' own
 * page for that route (pages that exist: checked by search, as the sites
 * cannot be opened from here). Shringartali and Talwali have no page of
 * their own: the Guhagar buses pass them, so those open the Guhagar buses
 * with a note. The office keeps bus offices' numbers on the Pewe numbers
 * list (kind "konkanbus"); WhatsApp to them carries the route and the date.
 */

export const STOPS = ["shringartali", "talwali", "guhagar", "chiplun", "ratnagiri"] as const;
export type Stop = (typeof STOPS)[number];
export type Way = "to" | "back";

type Site = { site: string; href: string };

const GUHAGAR_TO: Site[] = [
  // Dahisar is next to Borivali: the page lists the Borivali boarding points
  { site: "EaseMyTrip", href: "https://www.easemytrip.com/bus/dahisar-to-guhagar-bus" },
  { site: "redBus", href: "https://www.redbus.in/bus-tickets/thane-to-guhagar" },
];
const GUHAGAR_BACK: Site[] = [{ site: "redBus", href: "https://www.redbus.in/bus-tickets/guhagar-to-thane" }];

export const BOOK: Record<Way, Record<Stop, Site[]>> = {
  to: {
    shringartali: GUHAGAR_TO,
    talwali: GUHAGAR_TO,
    guhagar: GUHAGAR_TO,
    chiplun: [
      { site: "EaseMyTrip", href: "https://www.easemytrip.com/bus/mumbai-to-chiplun-bus-tickets" },
      { site: "AbhiBus", href: "https://www.abhibus.com/buses/11587/Mumbai-Chiplun" },
    ],
    ratnagiri: [
      { site: "EaseMyTrip", href: "https://www.easemytrip.com/bus/thane-to-ratnagiri-bus/" },
      { site: "AbhiBus", href: "https://www.abhibus.com/bus/ratnagiri-bus-tickets" },
    ],
  },
  back: {
    shringartali: GUHAGAR_BACK,
    talwali: GUHAGAR_BACK,
    guhagar: GUHAGAR_BACK,
    chiplun: [
      { site: "EaseMyTrip", href: "https://www.easemytrip.com/bus/chiplun-to-mumbai-bus-tickets/" },
      { site: "redBus", href: "https://www.redbus.com/bus-ticket/chiplun-to-mumbai" },
    ],
    ratnagiri: [
      { site: "EaseMyTrip", href: "https://easemytrip.com/bus/ratnagiri-to-mumbai-bus-tickets" },
      { site: "redBus", href: "https://www.redbus.in/bus-tickets/rathnagiri-to-mumbai" },
    ],
  },
};

/** Stops the booking sites do not list: they are on the Guhagar buses' way. */
export const ON_THE_WAY: Stop[] = ["shringartali", "talwali"];

export interface KonkanText {
  title: string;
  line: string;
  to: string;
  back: string;
  whereTo: string;
  whereFrom: string;
  stops: Record<Stop, string>;
  borivali: string;
  facts: string;
  via: (stop: string) => string;
  viaBack: (stop: string) => string;
  find: (site: string) => string;
  dateThere: string;
  phone: string;
  phoneLine: string;
  date: string;
  seats: string;
  msg: (from: string, to: string, date: string, seats: number) => string;
  st: string;
}

export const KONKAN: Record<Lang, KonkanText> = {
  en: {
    title: "Mumbai ⇄ Konkan buses",
    line: "Private AC and sleeper buses between Borivali and the Konkan. Most leave in the evening and arrive by morning.",
    to: "From Mumbai (Borivali)",
    back: "Back to Mumbai",
    whereTo: "Where to?",
    whereFrom: "From where?",
    stops: { shringartali: "Shringartali", talwali: "Talwali", guhagar: "Guhagar", chiplun: "Chiplun", ratnagiri: "Ratnagiri" },
    borivali: "Borivali",
    facts: "Usually leave 5:30 to 9:30 pm · 8 to 10 hours · about ₹450 to ₹1,400 a seat",
    via: (s) => `The booking sites list Guhagar buses, which pass ${s}. Book a Guhagar bus and tell them you get down at ${s}.`,
    viaBack: (s) => `The booking sites list Guhagar buses, which pass ${s}. Book from Guhagar and tell them you board at ${s}.`,
    find: (site) => `Find buses on ${site}`,
    dateThere: "Pick the date and seat there.",
    phone: "Book by phone",
    phoneLine: "Konkan bus offices on the Pewe numbers list. The WhatsApp message says the route and date for you.",
    date: "Travel date",
    seats: "Seats",
    msg: (from, to, date, n) => `I need ${n} seat${n > 1 ? "s" : ""} from ${from} to ${to} on ${date}. Are seats free, and what is the fare?`,
    st: "Lal Pari (ST bus) instead",
  },
  hn: {
    title: "Mumbai ⇄ Konkan bus",
    line: "Borivali aur Konkan ke beech private AC aur sleeper bus. Zyadatar shaam ko nikalti hain, subah tak pahunchti hain.",
    to: "Mumbai (Borivali) se",
    back: "Wapas Mumbai",
    whereTo: "Kahan jaana hai?",
    whereFrom: "Kahan se?",
    stops: { shringartali: "Shringartali", talwali: "Talwali", guhagar: "Guhagar", chiplun: "Chiplun", ratnagiri: "Ratnagiri" },
    borivali: "Borivali",
    facts: "Aam taur par shaam 5:30 se 9:30 · 8 se 10 ghante · lagbhag ₹450 se ₹1,400 ek seat",
    via: (s) => `Booking sites par Guhagar ki bus milti hai, jo ${s} se guzarti hai. Guhagar ki bus book kariye aur bataiye ki ${s} utarna hai.`,
    viaBack: (s) => `Booking sites par Guhagar ki bus milti hai, jo ${s} se guzarti hai. Guhagar se book kariye aur bataiye ki ${s} se chadhna hai.`,
    find: (site) => `${site} par bus dhoondhiye`,
    dateThere: "Tareekh aur seat wahin chuniye.",
    phone: "Phone se book kariye",
    phoneLine: "Pewe ke number list mein Konkan bus waalon ke number. WhatsApp message mein route aur tareekh apne aap likhi hogi.",
    date: "Safar ki tareekh",
    seats: "Seat",
    msg: (from, to, date, n) => `Mujhe ${date} ko ${from} se ${to} ke liye ${n} seat chahiye. Seat khaali hai, aur kiraya kitna hai?`,
    st: "Iske badle Lal Pari (ST bus)",
  },
  hi: {
    title: "मुंबई ⇄ कोंकण बस",
    line: "बोरिवली और कोंकण के बीच प्राइवेट AC और स्लीपर बसें। ज़्यादातर शाम को निकलती हैं और सुबह तक पहुँचती हैं।",
    to: "मुंबई (बोरिवली) से",
    back: "वापस मुंबई",
    whereTo: "कहाँ जाना है?",
    whereFrom: "कहाँ से?",
    stops: { shringartali: "शृंगारतली", talwali: "तलवली", guhagar: "गुहागर", chiplun: "चिपलूण", ratnagiri: "रत्नागिरी" },
    borivali: "बोरिवली",
    facts: "आम तौर पर शाम 5:30 से 9:30 · 8 से 10 घंटे · लगभग ₹450 से ₹1,400 एक सीट",
    via: (s) => `बुकिंग साइटों पर गुहागर की बसें मिलती हैं, जो ${s} से होकर जाती हैं। गुहागर की बस बुक कीजिए और बताइए कि ${s} उतरना है।`,
    viaBack: (s) => `बुकिंग साइटों पर गुहागर की बसें मिलती हैं, जो ${s} से होकर जाती हैं। गुहागर से बुक कीजिए और बताइए कि ${s} से चढ़ना है।`,
    find: (site) => `${site} पर बस ढूँढिए`,
    dateThere: "तारीख़ और सीट वहीं चुनिए।",
    phone: "फ़ोन से बुक कीजिए",
    phoneLine: "पेवे नंबर सूची में कोंकण बस वालों के नंबर। व्हाट्सऐप संदेश में रास्ता और तारीख़ अपने आप लिखी होगी।",
    date: "यात्रा की तारीख़",
    seats: "सीट",
    msg: (from, to, date, n) => `मुझे ${date} को ${from} से ${to} के लिए ${n} सीट चाहिए। सीट ख़ाली है, और किराया कितना है?`,
    st: "इसके बदले लाल परी (एसटी बस)",
  },
  mr: {
    title: "मुंबई ⇄ कोकण बस",
    line: "बोरिवली आणि कोकणदरम्यान खासगी AC आणि स्लीपर बस. बहुतेक संध्याकाळी सुटतात आणि सकाळपर्यंत पोहोचतात.",
    to: "मुंबईहून (बोरिवली)",
    back: "परत मुंबई",
    whereTo: "कुठे जायचे?",
    whereFrom: "कुठून?",
    stops: { shringartali: "शृंगारतळी", talwali: "तळवली", guhagar: "गुहागर", chiplun: "चिपळूण", ratnagiri: "रत्नागिरी" },
    borivali: "बोरिवली",
    facts: "साधारण संध्याकाळी 5:30 ते 9:30 सुटतात · 8 ते 10 तास · सुमारे ₹450 ते ₹1,400 एक सीट",
    via: (s) => `बुकिंग साइटवर गुहागरच्या बस दिसतात, त्या ${s} मार्गे जातात. गुहागरची बस बुक करा आणि ${s} ला उतरायचे आहे असे सांगा.`,
    viaBack: (s) => `बुकिंग साइटवर गुहागरच्या बस दिसतात, त्या ${s} मार्गे जातात. गुहागरहून बुक करा आणि ${s} ला चढायचे आहे असे सांगा.`,
    find: (site) => `${site} वर बस शोधा`,
    dateThere: "तारीख आणि सीट तिथेच निवडा.",
    phone: "फोनवर बुक करा",
    phoneLine: "पेवे नंबर यादीतील कोकण बसवाल्यांचे नंबर. व्हॉट्सॲप संदेशात मार्ग आणि तारीख आपोआप लिहिलेली असेल.",
    date: "प्रवासाची तारीख",
    seats: "सीट",
    msg: (from, to, date, n) => `मला ${date} रोजी ${from} ते ${to} साठी ${n} सीट हव्या आहेत. सीट रिकाम्या आहेत का, आणि भाडे किती?`,
    st: "त्याऐवजी लालपरी (एसटी बस)",
  },
  ur: {
    title: "ممبئی ⇄ کوکن بس",
    line: "بوریولی اور کوکن کے بیچ پرائیویٹ اے سی اور سلیپر بسیں۔ زیادہ تر شام کو نکلتی ہیں اور صبح تک پہنچتی ہیں۔",
    to: "ممبئی (بوریولی) سے",
    back: "واپس ممبئی",
    whereTo: "کہاں جانا ہے؟",
    whereFrom: "کہاں سے؟",
    stops: { shringartali: "شرنگارتلی", talwali: "تلولی", guhagar: "گوہاگر", chiplun: "چپلون", ratnagiri: "رتناگیری" },
    borivali: "بوریولی",
    facts: "عام طور پر شام 5:30 سے 9:30 · 8 سے 10 گھنٹے · تقریباً ₹450 سے ₹1,400 ایک سیٹ",
    via: (s) => `بکنگ سائٹوں پر گوہاگر کی بسیں ملتی ہیں جو ${s} سے گزرتی ہیں۔ گوہاگر کی بس بک کیجیے اور بتائیے کہ ${s} اترنا ہے۔`,
    viaBack: (s) => `بکنگ سائٹوں پر گوہاگر کی بسیں ملتی ہیں جو ${s} سے گزرتی ہیں۔ گوہاگر سے بک کیجیے اور بتائیے کہ ${s} سے چڑھنا ہے۔`,
    find: (site) => `${site} پر بس ڈھونڈیے`,
    dateThere: "تاریخ اور سیٹ وہیں چنیے۔",
    phone: "فون سے بک کیجیے",
    phoneLine: "پیوے نمبر فہرست میں کوکن بس والوں کے نمبر۔ واٹس ایپ پیغام میں راستہ اور تاریخ خود لکھی ہوگی۔",
    date: "سفر کی تاریخ",
    seats: "سیٹ",
    msg: (from, to, date, n) => `مجھے ${date} کو ${from} سے ${to} کے لیے ${n} سیٹ چاہیے۔ سیٹ خالی ہے، اور کرایہ کتنا ہے؟`,
    st: "اس کے بدلے لال پری (ایس ٹی بس)",
  },
  ar: {
    title: "حافلات مومباي ⇄ كونكان",
    line: "حافلات خاصة مكيفة وحافلات نوم بين بوريفالي وكونكان. معظمها ينطلق مساءً ويصل صباحًا.",
    to: "من مومباي (بوريفالي)",
    back: "العودة إلى مومباي",
    whereTo: "إلى أين؟",
    whereFrom: "من أين؟",
    stops: { shringartali: "شرينغارتالي", talwali: "تالوالي", guhagar: "غوهاغار", chiplun: "تشيبلون", ratnagiri: "راتناغيري" },
    borivali: "بوريفالي",
    facts: "تنطلق عادةً من 5:30 إلى 9:30 مساءً · من 8 إلى 10 ساعات · نحو ₹450 إلى ₹1,400 للمقعد",
    via: (s) => `مواقع الحجز تعرض حافلات غوهاغار التي تمر عبر ${s}. احجز حافلة غوهاغار وأخبرهم أنك ستنزل في ${s}.`,
    viaBack: (s) => `مواقع الحجز تعرض حافلات غوهاغار التي تمر عبر ${s}. احجز من غوهاغار وأخبرهم أنك ستركب من ${s}.`,
    find: (site) => `ابحث عن الحافلات على ${site}`,
    dateThere: "اختر التاريخ والمقعد هناك.",
    phone: "احجز بالهاتف",
    phoneLine: "مكاتب حافلات كونكان في قائمة أرقام بيوي. رسالة واتساب تكتب لك الطريق والتاريخ.",
    date: "تاريخ السفر",
    seats: "المقاعد",
    msg: (from, to, date, n) =>
      `أحتاج ${n === 1 ? "مقعدًا واحدًا" : n === 2 ? "مقعدين" : n >= 3 && n <= 10 ? `${n} مقاعد` : `${n} مقعدًا`} من ${from} إلى ${to} يوم ${date}. هل توجد مقاعد متاحة، وكم الأجرة؟`,
    st: "بدلًا منها: لال باري (حافلة إس تي)",
  },
};
