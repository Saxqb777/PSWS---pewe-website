import type { Lang } from "@/lib/lang";

/** The live prices in the shipping desk on Gulf & Shipping: oil, freight, shipping shares, and the dollar and dirham. */
export interface ShipLiveWords {
  title: string;
  line: string;
  groups: { fx: string; oil: string; freight: string; in: string; world: string; asia: string; gulf: string };
  usd: string;
  aed: string;
  barrel: string;
  bdryNote: string;
  at: (t: string) => string;
  share: string;
}

export const SHIP_LIVE: Record<Lang, ShipLiveWords> = {
  en: {
    title: "Live: what moves shipping costs",
    line: "Prices only, never advice. Share prices can be 15 minutes or more behind.",
    groups: { fx: "Dollar and dirham", oil: "Oil: it sets ships' fuel price", freight: "Freight market", in: "Indian shipping and port shares", world: "World container lines", asia: "Asian container lines", gulf: "Gulf shipping and ports" },
    usd: "1 US dollar",
    aed: "1 UAE dirham",
    barrel: "a barrel",
    bdryNote: "A fund that follows the Baltic freight market for bulk ships: up means sea freight is getting dearer.",
    at: (t) => `Last prices, ${t} India time.`,
    share: "Today's shipping rates",
  },
  hn: {
    title: "Live: shipping ka kharcha kis se badalta hai",
    line: "Sirf daam, koi salah nahin. Shares ke daam 15 minute ya zyada peeche ho sakte hain.",
    groups: { fx: "Dollar aur dirham", oil: "Tel: isi se jahaz ke fuel ka daam tay hota hai", freight: "Freight market", in: "Bharat ki shipping aur port companies ke shares", world: "Duniya ki container lines", asia: "Asia ki container lines", gulf: "Gulf ki shipping aur ports" },
    usd: "1 US dollar",
    aed: "1 UAE dirham",
    barrel: "ek barrel",
    bdryNote: "Ek fund jo bulk jahazon ka Baltic freight market follow karta hai: upar matlab samundar ka bhaada mehnga ho raha hai.",
    at: (t) => `Aakhri daam, Bharat ke ${t} baje.`,
    share: "Aaj ke shipping rate",
  },
  hi: {
    title: "लाइव: शिपिंग का ख़र्च किससे बदलता है",
    line: "सिर्फ़ दाम, कोई सलाह नहीं। शेयरों के दाम 15 मिनट या ज़्यादा पीछे हो सकते हैं।",
    groups: { fx: "डॉलर और दिरहम", oil: "तेल: इसी से जहाज़ के ईंधन का दाम तय होता है", freight: "फ़्रेट बाज़ार", in: "भारत की शिपिंग और बंदरगाह कंपनियों के शेयर", world: "दुनिया की कंटेनर लाइनें", asia: "एशिया की कंटेनर लाइनें", gulf: "खाड़ी की शिपिंग और बंदरगाह" },
    usd: "1 अमेरिकी डॉलर",
    aed: "1 यूएई दिरहम",
    barrel: "एक बैरल",
    bdryNote: "एक फ़ंड जो बल्क जहाज़ों के बाल्टिक फ़्रेट बाज़ार के साथ चलता है: ऊपर मतलब समुद्री भाड़ा महँगा हो रहा है।",
    at: (t) => `आख़िरी दाम, भारत के समय ${t}।`,
    share: "आज के शिपिंग रेट",
  },
  mr: {
    title: "लाइव्ह: शिपिंगचा खर्च कशाने बदलतो",
    line: "फक्त भाव, कोणताही सल्ला नाही. शेअरचे भाव 15 मिनिटे किंवा जास्त मागे असू शकतात.",
    groups: { fx: "डॉलर आणि दिरहम", oil: "तेल: यावरून जहाजाच्या इंधनाचा भाव ठरतो", freight: "फ्रेट बाजार", in: "भारतातील शिपिंग आणि बंदर कंपन्यांचे शेअर", world: "जगातील कंटेनर लाइन्स", asia: "आशियातील कंटेनर लाइन्स", gulf: "आखाती शिपिंग आणि बंदरे" },
    usd: "1 अमेरिकन डॉलर",
    aed: "1 यूएई दिरहम",
    barrel: "एक बॅरल",
    bdryNote: "बल्क जहाजांच्या बाल्टिक फ्रेट बाजारासोबत चालणारा एक फंड: वर म्हणजे समुद्री भाडे महाग होत आहे.",
    at: (t) => `शेवटचे भाव, भारतीय वेळ ${t}.`,
    share: "आजचे शिपिंग दर",
  },
  ur: {
    title: "لائیو: شپنگ کا خرچ کس سے بدلتا ہے",
    line: "صرف دام، کوئی مشورہ نہیں۔ شیئرز کے دام 15 منٹ یا زیادہ پیچھے ہو سکتے ہیں۔",
    groups: { fx: "ڈالر اور درہم", oil: "تیل: اسی سے جہاز کے ایندھن کا دام طے ہوتا ہے", freight: "فریٹ بازار", in: "بھارت کی شپنگ اور بندرگاہ کمپنیوں کے شیئرز", world: "دنیا کی کنٹینر لائنیں", asia: "ایشیا کی کنٹینر لائنیں", gulf: "خلیج کی شپنگ اور بندرگاہیں" },
    usd: "1 امریکی ڈالر",
    aed: "1 یو اے ای درہم",
    barrel: "ایک بیرل",
    bdryNote: "ایک فنڈ جو بلک جہازوں کے بالٹک فریٹ بازار کے ساتھ چلتا ہے: اوپر کا مطلب سمندری کرایہ مہنگا ہو رہا ہے۔",
    at: (t) => `آخری دام، بھارت کے وقت ${t}۔`,
    share: "آج کے شپنگ ریٹ",
  },
  ar: {
    title: "مباشر: ما الذي يغيّر تكاليف الشحن",
    line: "أسعار فقط، وليست نصيحة أبدًا. أسعار الأسهم قد تتأخر 15 دقيقة أو أكثر.",
    groups: { fx: "الدولار والدرهم", oil: "النفط: منه يتحدد سعر وقود السفن", freight: "سوق أجرة الشحن", in: "أسهم شركات الشحن والموانئ الهندية", world: "خطوط الحاويات العالمية", asia: "خطوط الحاويات الآسيوية", gulf: "الشحن والموانئ في الخليج" },
    usd: "1 دولار أمريكي",
    aed: "1 درهم إماراتي",
    barrel: "للبرميل",
    bdryNote: "صندوق يتبع سوق بلطيق لأجرة شحن سفن البضائع السائبة: الارتفاع يعني أن أجرة الشحن البحري تغلو.",
    at: (t) => `آخر الأسعار، ${t} بتوقيت الهند.`,
    share: "أسعار الشحن اليوم",
  },
};
