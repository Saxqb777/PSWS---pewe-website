import type { Lang } from "@/lib/lang";
import { LIVE } from "@/lib/palette";

/**
 * Every place on the site, with one name each, in five languages. The top
 * bar, the bottom bar on phones, the menu and the footer all read from here,
 * so they never drift apart. In English a Hinglish line goes under the name.
 */

type Words = Record<Lang, string>;

export interface Place {
  id: string;
  href: string;
  name: Words;
  /** the Hinglish line under the English name */
  line?: string;
}

const w = (en: string, hn: string, hi: string, mr: string, ur: string, ar: string): Words => ({ en, hn, hi, mr, ur, ar });

export const PLACES_NAV = {
  home: { id: "home", href: "/", name: w("Home", "Home", "होम", "मुख्यपान", "ہوم", "الرئيسية") },
  board: { id: "board", href: "/board", name: w("Notice board", "Notice board", "सूचना पट", "सूचना फलक", "نوٹس بورڈ", "لوحة الإعلانات"), line: "Elaan aur khabar" },
  numbers: { id: "numbers", href: "/numbers", name: w("Pewe numbers", "Pewe ke number", "पेवे के नंबर", "पेवेचे नंबर", "پیوے کے نمبر", "أرقام بيوي"), line: "Zaroori number" },
  request: { id: "request", href: "/request", name: w("Ask for help", "Madad maangiye", "मदद माँगिए", "मदत मागा", "مدد مانگیں", "اطلب المساعدة"), line: "Madad maangiye" },
  give: { id: "give", href: "/give", name: w("Donate", "Daan kijiye", "दान कीजिए", "दान करा", "عطیہ دیں", "تبرّع"), line: "Zakat, atiya" },
  namaz: { id: "namaz", href: "/namaz", name: w("Namaz times", "Namaz ka waqt", "नमाज़ का वक़्त", "नमाजच्या वेळा", "نماز کے اوقات", "مواقيت الصلاة"), line: "Namaz ka waqt" },
  bus: { id: "bus", href: "/bus", name: w("ST bus", "ST bus", "एसटी बस", "एसटी बस", "ایس ٹی بس", "حافلة إس تي"), line: "ST bus ka waqt" },
  rates: { id: "rates", href: "/rates", name: w("Rates", "Aaj ka bhaav", "आज के भाव", "आजचे भाव", "آج کے بھاؤ", "أسعار اليوم"), line: "Dirham, sona, petrol" },
  holidays: { id: "holidays", href: "/calendar", name: w("Holidays", "Chhuttiyan", "छुट्टियाँ", "सुट्ट्या", "چھٹیاں", "العطل"), line: "Chhuttiyan, Ramzan" },
  business: { id: "business", href: "/business", name: w("Pewe business", "Pewe ke kaarobaar", "पेवे के कारोबार", "पेवेचे व्यवसाय", "پیوے کے کاروبار", "أعمال بيوي"), line: "Hamare logon ka kaarobaar" },
  cricket: { id: "cricket", href: "/cricket", name: w("Cricket & Football", "Cricket aur Football", "क्रिकेट और फ़ुटबॉल", "क्रिकेट आणि फुटबॉल", "کرکٹ اور فٹبال", "الكريكيت وكرة القدم"), line: "Aaj ke match, football ki khabar" },
  news: { id: "news", href: "/news", name: w("News and social", "Khabar aur social", "ख़बरें और सोशल", "बातम्या आणि सोशल", "خبریں اور سوشل", "الأخبار والتواصل"), line: "Akhbaar, WhatsApp, videos" },
  marriages: { id: "marriages", href: "/board/marriages", name: w("Marriage dates", "Shaadi ki tareekhen", "शादी की तारीख़ें", "लग्नाच्या तारखा", "شادی کی تاریخیں", "مواعيد الأعراس"), line: "Shaadi ki tareekhen" },
  send: { id: "send", href: "/board/send", name: w("Put up a post", "Post daaliye", "पोस्ट डालिए", "पोस्ट टाका", "پوسٹ ڈالیں", "انشر إعلانًا"), line: "Post daaliye" },
  about: { id: "about", href: "/about", name: w("About us", "Hum kaun hain", "हम कौन हैं", "आमच्याबद्दल", "ہم کون ہیں", "من نحن"), line: "Hum kaun hain" },
  works: { id: "works", href: "/works", name: w("Work and accounts", "Kaam aur hisaab", "काम और हिसाब", "कामे आणि हिशोब", "کام اور حساب", "الأعمال والحسابات"), line: "Gaon ke kaam, hisaab" },
  accounts: { id: "accounts", href: "/accounts", name: w("Accounts", "Hisaab", "हिसाब", "हिशोब", "حساب", "الحسابات"), line: "Hisaab" },
  members: { id: "members", href: "/erp/login", name: w("Members sign in", "Member login", "सदस्य लॉगिन", "सदस्य लॉगिन", "ممبر لاگ ان", "دخول الأعضاء"), line: "Member login" },
  quran: { id: "quran", href: "/quran", name: w("Quran", "Quran Shareef", "क़ुरआन शरीफ़", "कुरआन शरीफ", "قرآن شریف", "القرآن الكريم"), line: "Suniye aur padhiye" },
  music: { id: "music", href: "/music", name: w("Music", "Gaane", "गाने", "गाणी", "گانے", "الأغاني"), line: "Driver, Jhankar, Bollywood" },
  chat: { id: "chat", href: "/chat", name: w("Pewe chat", "Pewe chat", "पेवे चैट", "पेवे चॅट", "پیوے چیٹ", "دردشة بيوي"), line: "Sab se baat" },
  history: { id: "history", href: "/history", name: w("History of Pewe", "Pewe ki tareekh", "पेवे का इतिहास", "पेवेचा इतिहास", "پیوے کی تاریخ", "تاريخ بيوي"), line: "1497 se aaj tak" },
  social: { id: "social", href: "/social", name: w("Social media", "Social media", "सोशल मीडिया", "सोशल मीडिया", "سوشل میڈیا", "وسائل التواصل"), line: "WhatsApp group, videos, pages" },
  zakat: { id: "zakat", href: "/zakat", name: w("Zakat calculator", "Zakat calculator", "ज़कात कैलकुलेटर", "जकात कॅल्क्युलेटर", "زکوٰۃ کیلکولیٹر", "حاسبة الزكاة"), line: "Sona, chaandi, nakad" },
  property: { id: "property", href: "/property", name: w("Property and land", "Property aur zameen", "प्रॉपर्टी और ज़मीन", "मालमत्ता आणि जमीन", "جائیداد اور زمین", "العقار والأرض"), line: "Guntha, acre, bhaav" },
  world: { id: "world", href: "/world", name: w("World clock", "Duniya ki ghadi", "दुनिया की घड़ी", "जगाचे घड्याळ", "دنیا کی گھڑی", "ساعة العالم"), line: "Dubai, Riyadh ka waqt" },
  travel: { id: "travel", href: "/travel", name: w("Travel and booking", "Safar aur booking", "सफ़र और बुकिंग", "प्रवास आणि बुकिंग", "سفر اور بکنگ", "السفر والحجز"), line: "Train, bus, flight, Ola" },
  // Pewe's own vehicles, apart from travel and booking
  transport: { id: "transport", href: "/transport", name: w("Pewe transport", "Pewe ki gaadiyan", "पेवे की गाड़ियाँ", "पेवेची वाहने", "پیوے کی گاڑیاں", "سيارات بيوي"), line: "Gaadi, taxi, tempo" },
  yojana: { id: "yojana", href: "/yojana", name: w("Sarkari yojana", "Sarkari yojana", "सरकारी योजनाएँ", "सरकारी योजना", "سرکاری یوجنا", "الخطط الحكومية (يوجنا)"), line: "Pension, kisan, scholarship" },
  panchayat: { id: "panchayat", href: "/panchayat", name: w("Gram Panchayat", "Gram Panchayat", "ग्राम पंचायत", "ग्रामपंचायत", "گرام پنچایت", "غرام بانتشايات"), line: "Facts, funds, letters" },
  docs: { id: "docs", href: "/docs", name: w("Document helper", "Document helper", "दस्तावेज़ सहायक", "कागदपत्र मदतनीस", "دستاویز مددگار", "مساعد المستندات"), line: "PDF, photo, signature, chhoti file" },
  food: { id: "food", href: "/food", name: w("Kokani khana", "Kokani khana", "कोकणी खाना", "कोकणी जेवण", "کوکنی کھانا", "الطعام الكوكني"), line: "Aaj kya banayein" },
  walk: { id: "walk", href: "/walk", name: w("Walk & Fitness", "Walk aur Fitness", "सैर और फ़िटनेस", "चालणे आणि व्यायाम", "سیر اور فٹنس", "المشي واللياقة"), line: "Kadam, kasrat, sehat" },
  // the door to Gulf & Shipping (Hormuz, then the shipping desk) and its World clock tab
  gulf: { id: "gulf", href: "/logistics", name: w("Shipping & Clearance", "Shipping aur clearance", "शिपिंग और क्लीयरेंस", "शिपिंग आणि क्लिअरन्स", "شپنگ اور کلیئرنس", "الشحن والتخليص"), line: "Hormuz, shipping, customs" },
  learn: { id: "learn", href: "/learn", name: w("Learn", "Seekhiye", "सीखिए", "शिका", "سیکھیے", "تعلّم"), line: "English, Arabi, bachchon ke khel" },
  work: { id: "work", href: "/board/send?kind=work", name: w("Village work needed", "Gaon ka kaam", "गाँव का काम", "गावाचे काम", "گاؤں کا کام", "عمل مطلوب للقرية"), line: "Road light, paani, marammat" },
  card: { id: "card", href: "/card", name: w("Pewe card", "Pewe card", "पेवे कार्ड", "पेवे कार्ड", "پیوے کارڈ", "بطاقة بيوي"), line: "Pewe ke logon ke liye" },
  weather: { id: "weather", href: "/weather", name: w("Weather", "Mausam", "मौसम", "हवामान", "موسم", "الطقس"), line: "Pewe aur bahar ka mausam" },
  air: { id: "air", href: "/air", name: w("Air quality", "Hawa ki quality", "हवा की गुणवत्ता", "हवेची गुणवत्ता", "ہوا کا معیار", "جودة الهواء"), line: "Aaj ki hawa, AQI" },
  village: { id: "village", href: "/village", name: w("3D village", "Pewe 3D mein", "पेवे 3D में", "पेवे 3D मध्ये", "پیوے 3D میں", "بيوي 3D"), line: "Pewe 3D mein" },
} satisfies Record<string, Place>;

export type PlaceKey = keyof typeof PLACES_NAV;

/** The menu and the footer: the groups. */
export const NAV_GROUPS: { id: string; name: Words; line: string; places: PlaceKey[] }[] = [
  { id: "daily", name: w("Every day", "Roz ka", "रोज़ का", "रोजचे", "روز کا", "كل يوم"), line: "Roz ka", places: ["quran", "namaz", "bus", "travel", "weather", "air", "rates", "gulf", "holidays"] },
  { id: "pewe", name: w("Pewe", "Pewe", "पेवे", "पेवे", "پیوے", "بيوي"), line: "Gaon", places: ["board", "business", "transport", "numbers", "news", "chat", "food", "history"] },
  { id: "leisure", name: w("Leisure and tools", "Shauq aur tools", "शौक़ और साधन", "विरंगुळा आणि साधने", "شوق اور اوزار", "الهوايات والأدوات"), line: "Cricket, football, gaane, seekhiye", places: ["cricket", "music", "learn", "walk", "property"] },
  { id: "society", name: w("The Society", "Society", "सोसाइटी", "संस्था", "سوسائٹی", "الجمعية"), line: "Society", places: ["request", "yojana", "panchayat", "docs", "give", "zakat", "works", "about", "card", "members", "village"] },
];

/** Each group's colour. Ink and brass gives every group the same navy band (the group is named by its
 *  heading), so the menu, the footer and the page bands read as one site. */
export const GROUP_COLOUR: Record<string, string> = { daily: LIVE.brown, pewe: LIVE.brown, leisure: LIVE.brown, society: LIVE.brown };

/**
 * Pages that belong together, shown as tabs at the top of each: the menu
 * names one door, the tabs open the rooms. The addresses stay the same, so
 * old links and shared links keep working.
 */
export const FAMILIES: { id: string; /** every page under this address is one of the family's rooms */ under?: string; tabs: { href: string; name: Words }[] }[] = [
  {
    id: "board",
    tabs: [
      { href: "/board", name: w("Notice board", "Notice board", "सूचना पट", "सूचना फलक", "نوٹس بورڈ", "لوحة الإعلانات") },
      { href: "/board/marriages", name: w("Marriage dates", "Shaadi ki tareekhen", "शादी की तारीख़ें", "लग्नाच्या तारखा", "شادی کی تاریخیں", "مواعيد الأعراس") },
      { href: "/board/send", name: w("Put up a post", "Post daaliye", "पोस्ट डालिए", "पोस्ट टाका", "پوسٹ ڈالیں", "انشر إعلانًا") },
      { href: "/business", name: w("Pewe business", "Pewe ke kaarobaar", "पेवे के कारोबार", "पेवेचे व्यवसाय", "پیوے کے کاروبار", "أعمال بيوي") },
    ],
  },
  {
    id: "travel",
    tabs: [
      { href: "/bus", name: w("ST bus", "ST bus", "एसटी बस", "एसटी बस", "ایس ٹی بس", "حافلة إس تي") },
      { href: "/travel", name: w("Train, bus, flight", "Train, bus, flight", "ट्रेन, बस, फ़्लाइट", "ट्रेन, बस, विमान", "ٹرین، بس، فلائٹ", "قطار، حافلة، طيران") },
    ],
  },
  {
    // Shipping & Clearance: every page under /logistics is one of its rooms (a section, a country, a search)
    id: "gulf",
    under: "/logistics",
    tabs: [
      { href: "/logistics", name: w("Overview", "Sab kuchh", "सब कुछ", "सर्व काही", "سب کچھ", "نظرة عامة") },
      { href: "/logistics/live", name: w("Live", "Live", "लाइव", "लाइव्ह", "لائیو", "مباشر") },
      { href: "/logistics/countries", name: w("Countries", "Desh", "देश", "देश", "ممالک", "الدول") },
      { href: "/logistics/tools", name: w("Tools", "Tools", "टूल", "साधने", "ٹولز", "الأدوات") },
      { href: "/logistics/downloads", name: w("Downloads", "Downloads", "डाउनलोड", "डाउनलोड", "ڈاؤن لوڈ", "التنزيلات") },
      { href: "/logistics/academy", name: w("Academy", "Academy", "अकादमी", "अकादमी", "اکیڈمی", "الأكاديمية") },
      { href: "/logistics/glossary", name: w("Glossary", "Short forms", "शॉर्ट फ़ॉर्म", "शॉर्ट फॉर्म", "مختصر نام", "الاختصارات") },
      { href: "/logistics/links", name: w("Official links", "Sarkari links", "सरकारी लिंक", "सरकारी लिंक", "سرکاری لنک", "روابط رسمية") },
      { href: "/world", name: w("World clock", "Duniya ki ghadi", "दुनिया की घड़ी", "जगाचे घड्याळ", "دنیا کی گھڑی", "ساعة العالم") },
    ],
  },
  {
    id: "news",
    tabs: [
      { href: "/news", name: w("News", "Khabar", "ख़बरें", "बातम्या", "خبریں", "الأخبار") },
      { href: "/social", name: w("Social media", "Social media", "सोशल मीडिया", "सोशल मीडिया", "سوشل میڈیا", "وسائل التواصل") },
    ],
  },
  {
    id: "works",
    tabs: [
      { href: "/works", name: w("Our work", "Gaon ke kaam", "गाँव के काम", "गावची कामे", "گاؤں کے کام", "أعمال القرية") },
      { href: "/accounts", name: w("Accounts", "Hisaab", "हिसाब", "हिशोब", "حساب", "الحسابات") },
    ],
  },
  {
    id: "give",
    tabs: [
      { href: "/give", name: w("Donate", "Daan kijiye", "दान कीजिए", "दान करा", "عطیہ دیں", "تبرّع") },
      { href: "/zakat", name: w("Zakat calculator", "Zakat calculator", "ज़कात कैलकुलेटर", "जकात कॅल्क्युलेटर", "زکوٰۃ کیلکولیٹر", "حاسبة الزكاة") },
    ],
  },
];

/** The family this page is a tab of, if any: only on a tab's own address. */
export const familyOf = (pathname: string) =>
  FAMILIES.find((f) => f.tabs.some((t) => t.href === pathname) || (!!f.under && pathname.startsWith(`${f.under}/`))) ?? null;

/** The tab a page is in: its own, or the deepest tab whose address it is under (a country under Countries, a section under Overview). */
export const tabOf = (pathname: string, tabs: { href: string }[]): string | null =>
  tabs.find((t) => t.href === pathname)?.href ??
  tabs
    .filter((t) => pathname.startsWith(`${t.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href ??
  null;

/** The top bar on a wide screen, between the name and the two buttons; the narrower bar keeps the first ones. */
export const DESKTOP_BAR: PlaceKey[] = ["board", "numbers", "namaz", "bus", "rates", "gulf", "news"];
export const DESKTOP_BAR_NARROW: PlaceKey[] = ["board", "numbers", "news"];

/** The words of the bars themselves. */
export const BAR_WORDS: Record<Lang, { menu: string; close: string; emergency: string; board: string; numbers: string; help: string; home: string; signIn: string; namaz: string; pages: string }> = {
  en: { menu: "Menu", close: "Close", emergency: "Emergency", board: "Board", numbers: "Numbers", help: "Ask for help", home: "Home", signIn: "Office sign in", namaz: "Namaz", pages: "Pages here" },
  hn: { menu: "Menu", close: "Band", emergency: "Emergency", board: "Board", numbers: "Number", help: "Madad", home: "Home", signIn: "Office login", namaz: "Namaz", pages: "Yahan ke page" },
  hi: { menu: "मेन्यू", close: "बंद", emergency: "आपातकाल", board: "बोर्ड", numbers: "नंबर", help: "मदद", home: "होम", signIn: "दफ़्तर लॉगिन", namaz: "नमाज़", pages: "यहाँ के पन्ने" },
  mr: { menu: "मेनू", close: "बंद", emergency: "आणीबाणी", board: "फलक", numbers: "नंबर", help: "मदत", home: "मुख्यपान", signIn: "कार्यालय लॉगिन", namaz: "नमाज", pages: "येथील पाने" },
  ur: { menu: "مینو", close: "بند", emergency: "ایمرجنسی", board: "بورڈ", numbers: "نمبر", help: "مدد", home: "ہوم", signIn: "دفتر لاگ ان", namaz: "نماز", pages: "یہاں کے صفحات" },
  ar: { menu: "القائمة", close: "إغلاق", emergency: "الطوارئ", board: "الإعلانات", numbers: "الأرقام", help: "مساعدة", home: "الرئيسية", signIn: "دخول المكتب", namaz: "الصلاة", pages: "صفحات هنا" },
};

/** Is this link the page being read (a section of it counts). */
export const isHere = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
