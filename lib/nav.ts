import type { Lang } from "@/lib/lang";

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

const w = (en: string, hn: string, hi: string, mr: string, ur: string): Words => ({ en, hn, hi, mr, ur });

export const PLACES_NAV = {
  home: { id: "home", href: "/", name: w("Home", "Home", "होम", "मुख्यपान", "ہوم") },
  board: { id: "board", href: "/board", name: w("Notice board", "Notice board", "सूचना पट", "सूचना फलक", "نوٹس بورڈ"), line: "Elaan aur khabar" },
  numbers: { id: "numbers", href: "/numbers", name: w("Pewe numbers", "Pewe ke number", "पेवे के नंबर", "पेवेचे नंबर", "پیوے کے نمبر"), line: "Zaroori number" },
  request: { id: "request", href: "/request", name: w("Ask for help", "Madad maangiye", "मदद माँगिए", "मदत मागा", "مدد مانگیں"), line: "Madad maangiye" },
  give: { id: "give", href: "/give", name: w("Donate", "Daan kijiye", "दान कीजिए", "दान करा", "عطیہ دیں"), line: "Zakat, atiya" },
  namaz: { id: "namaz", href: "/namaz", name: w("Namaz times", "Namaz ka waqt", "नमाज़ का वक़्त", "नमाजच्या वेळा", "نماز کے اوقات"), line: "Namaz ka waqt" },
  bus: { id: "bus", href: "/bus", name: w("Bus timings", "ST bus ka time", "एसटी बस का समय", "एसटी बसच्या वेळा", "ایس ٹی بس کا وقت"), line: "ST bus ka time" },
  rates: { id: "rates", href: "/rates", name: w("Rates", "Aaj ka bhaav", "आज के भाव", "आजचे भाव", "آج کے بھاؤ"), line: "Dirham, sona, petrol" },
  holidays: { id: "holidays", href: "/calendar", name: w("Holidays", "Chhuttiyan", "छुट्टियाँ", "सुट्ट्या", "چھٹیاں"), line: "Chhuttiyan, Ramzan" },
  cricket: { id: "cricket", href: "/cricket", name: w("Cricket", "Cricket", "क्रिकेट", "क्रिकेट", "کرکٹ"), line: "Aaj ke match" },
  news: { id: "news", href: "/news", name: w("News", "Khabar", "ख़बरें", "बातम्या", "خبریں"), line: "Khabar" },
  marriages: { id: "marriages", href: "/board/marriages", name: w("Marriage dates", "Shaadi ki tareekhen", "शादी की तारीख़ें", "लग्नाच्या तारखा", "شادی کی تاریخیں"), line: "Shaadi ki tareekhen" },
  send: { id: "send", href: "/board/send", name: w("Put up a post", "Post daaliye", "पोस्ट डालिए", "पोस्ट टाका", "پوسٹ ڈالیں"), line: "Post daaliye" },
  about: { id: "about", href: "/about", name: w("About us", "Hum kaun hain", "हम कौन हैं", "आमच्याबद्दल", "ہم کون ہیں"), line: "Hum kaun hain" },
  works: { id: "works", href: "/works", name: w("Our work", "Gaon ke kaam", "गाँव के काम", "गावची कामे", "گاؤں کے کام"), line: "Gaon ke kaam" },
  accounts: { id: "accounts", href: "/accounts", name: w("Accounts", "Hisaab", "हिसाब", "हिशोब", "حساب"), line: "Hisaab" },
  members: { id: "members", href: "/members", name: w("Members sign in", "Member login", "सदस्य लॉगिन", "सदस्य लॉगिन", "ممبر لاگ ان"), line: "Member login" },
  quran: { id: "quran", href: "/quran", name: w("Quran", "Quran Shareef", "क़ुरआन शरीफ़", "कुरआन शरीफ", "قرآن شریف"), line: "Suniye aur padhiye" },
  music: { id: "music", href: "/music", name: w("Music", "Gaane", "गाने", "गाणी", "گانے"), line: "Driver, Jhankar, Bollywood" },
  history: { id: "history", href: "/history", name: w("History of Pewe", "Pewe ki tareekh", "पेवे का इतिहास", "पेवेचा इतिहास", "پیوے کی تاریخ"), line: "1497 se aaj tak" },
  social: { id: "social", href: "/social", name: w("Social media", "Social media", "सोशल मीडिया", "सोशल मीडिया", "سوشل میڈیا"), line: "WhatsApp group, videos, pages" },
  zakat: { id: "zakat", href: "/zakat", name: w("Zakat calculator", "Zakat calculator", "ज़कात कैलकुलेटर", "जकात कॅल्क्युलेटर", "زکوٰۃ کیلکولیٹر"), line: "Sona, chaandi, nakad" },
  property: { id: "property", href: "/property", name: w("Property and land", "Property aur zameen", "प्रॉपर्टी और ज़मीन", "मालमत्ता आणि जमीन", "جائیداد اور زمین"), line: "Guntha, acre, bhaav" },
  world: { id: "world", href: "/world", name: w("World clock", "Duniya ki ghadi", "दुनिया की घड़ी", "जगाचे घड्याळ", "دنیا کی گھڑی"), line: "Dubai, Riyadh ka waqt" },
  travel: { id: "travel", href: "/travel", name: w("Travel and booking", "Safar aur booking", "सफ़र और बुकिंग", "प्रवास आणि बुकिंग", "سفر اور بکنگ"), line: "Train, bus, flight, Ola" },
  walk: { id: "walk", href: "/walk", name: w("Walk", "Walk", "सैर", "चालणे", "سیر"), line: "Kadam giniye" },
  gulf: { id: "gulf", href: "/gulf", name: w("Gulf and Hormuz", "Gulf aur Hormuz", "खाड़ी और होर्मुज़", "आखात आणि होर्मुझ", "خلیج اور ہرمز"), line: "Jahaaz aur khabar" },
  learn: { id: "learn", href: "/learn", name: w("Learn", "Seekhiye", "सीखिए", "शिका", "سیکھیے"), line: "English, Arabi, bachchon ke khel" },
  work: { id: "work", href: "/board/send?kind=work", name: w("Village work needed", "Gaon ka kaam", "गाँव का काम", "गावाचे काम", "گاؤں کا کام"), line: "Road light, paani, marammat" },
  card: { id: "card", href: "/card", name: w("PSWS business card", "PSWS business card", "PSWS बिज़नेस कार्ड", "PSWS व्हिजिटिंग कार्ड", "PSWS بزنس کارڈ"), line: "Pewe ke logon ke liye" },
  village: { id: "village", href: "/village", name: w("3D village", "Pewe 3D mein", "पेवे 3D में", "पेवे 3D मध्ये", "پیوے 3D میں"), line: "Pewe 3D mein" },
} satisfies Record<string, Place>;

export type PlaceKey = keyof typeof PLACES_NAV;

/** The menu and the footer: the groups. */
export const NAV_GROUPS: { id: string; name: Words; line: string; places: PlaceKey[] }[] = [
  { id: "daily", name: w("Every day", "Roz ka", "रोज़ का", "रोजचे", "روز کا"), line: "Roz ka", places: ["namaz", "quran", "bus", "travel", "numbers", "rates", "holidays"] },
  { id: "pewe", name: w("Pewe news", "Gaon ki khabar", "गाँव की ख़बर", "गावच्या बातम्या", "گاؤں کی خبر"), line: "Gaon ki khabar", places: ["board", "marriages", "send", "work", "news", "social", "gulf"] },
  { id: "tools", name: w("Tools", "Tools", "उपयोगी साधन", "उपयोगी साधने", "کارآمد اوزار"), line: "Kaam ke tools", places: ["zakat", "property", "world", "walk"] },
  { id: "leisure", name: w("Leisure and learning", "Shauq aur seekhna", "शौक़ और सीखना", "विरंगुळा आणि शिक्षण", "شوق اور سیکھنا"), line: "Cricket, gaane, seekhiye", places: ["cricket", "music", "learn"] },
  { id: "society", name: w("The Society", "Society", "सोसाइटी", "संस्था", "سوسائٹی"), line: "Society", places: ["request", "give", "card", "about", "history", "works", "accounts", "members", "village"] },
];

/** The top bar on a wide screen, between the name and the two buttons; the narrower bar keeps the first ones. */
export const DESKTOP_BAR: PlaceKey[] = ["board", "numbers", "namaz", "bus", "rates", "holidays", "news"];
export const DESKTOP_BAR_NARROW: PlaceKey[] = ["board", "numbers", "news"];

/** The words of the bars themselves. */
export const BAR_WORDS: Record<Lang, { menu: string; close: string; emergency: string; board: string; numbers: string; help: string; home: string; signIn: string }> = {
  en: { menu: "Menu", close: "Close", emergency: "Emergency", board: "Board", numbers: "Numbers", help: "Ask for help", home: "Home", signIn: "Office sign in" },
  hn: { menu: "Menu", close: "Band", emergency: "Emergency", board: "Board", numbers: "Number", help: "Madad", home: "Home", signIn: "Office login" },
  hi: { menu: "मेन्यू", close: "बंद", emergency: "आपातकाल", board: "बोर्ड", numbers: "नंबर", help: "मदद", home: "होम", signIn: "दफ़्तर लॉगिन" },
  mr: { menu: "मेनू", close: "बंद", emergency: "आणीबाणी", board: "फलक", numbers: "नंबर", help: "मदत", home: "मुख्यपान", signIn: "कार्यालय लॉगिन" },
  ur: { menu: "مینو", close: "بند", emergency: "ایمرجنسی", board: "بورڈ", numbers: "نمبر", help: "مدد", home: "ہوم", signIn: "دفتر لاگ ان" },
};

/** Is this link the page being read (a section of it counts). */
export const isHere = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
