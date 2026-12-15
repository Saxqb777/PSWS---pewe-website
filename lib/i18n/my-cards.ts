import type { Lang } from "@/lib/lang";
import type { LiveCard } from "@/lib/my-cards";

/** The words of My cards, in five languages. Page cards take their names from lib/nav.ts. */
export interface MyCardsWords {
  lead: string;
  choose: string;
  done: string;
  reset: string;
  onPage: string;
  addMore: string;
  live: string;
  pages: string;
  add: string;
  remove: string;
  up: string;
  down: string;
  none: string;
  saved: string;
  open: string;
  label: Record<LiveCard, string>;
  to: (place: string) => string;
  tomorrow: string;
  today: string;
  posts: (n: number) => string;
  count: (n: number) => string;
  juz: (n: number) => string;
  noneYet: string;
}

export const MY_CARDS: Record<Lang, MyCardsWords> = {
  en: {
    lead: "Your own front page: choose the cards you want each day and put them in your order. They are kept on this phone.",
    choose: "Choose my cards",
    done: "Done",
    reset: "Back to the usual cards",
    onPage: "On my page",
    addMore: "Add more",
    live: "Live cards",
    pages: "Pages",
    add: "Add",
    remove: "Remove",
    up: "Move up",
    down: "Move down",
    none: "No cards chosen. Tap Choose my cards to add some.",
    saved: "Saved on this phone",
    open: "Open",
    label: {
      namaz: "Next namaz", bus: "Next ST bus", weather: "Weather", air: "Air", dirham: "Dirham", riyal: "Riyal", gold: "Gold, 10 g", petrol: "Petrol, a litre",
      cricket: "Cricket", board: "Notice board", holiday: "Next holiday", hijri: "Islamic date", quran: "Village Khatam", news: "News",
      business: "Pewe business", transport: "Pewe transport", numbers: "Pewe numbers", food: "Today's menu",
    },
    to: (p) => `to ${p}`,
    tomorrow: "tomorrow",
    today: "today",
    posts: (n) => (n === 1 ? "1 post up" : `${n} posts up`),
    count: (n) => `${n} in the list`,
    juz: (n) => `${n} of 30 juz read`,
    noneYet: "Nothing yet",
  },
  hn: {
    lead: "Aapka apna front page: roz jo cards dekhne hain woh chuniye aur apne hisaab se lagaiye. Yeh isi phone mein rehte hain.",
    choose: "Mere cards chuniye",
    done: "Ho gaya",
    reset: "Pehle waale cards",
    onPage: "Mere page par",
    addMore: "Aur jodiye",
    live: "Live cards",
    pages: "Page",
    add: "Jodiye",
    remove: "Hataiye",
    up: "Upar",
    down: "Neeche",
    none: "Koi card nahin chuna. 'Mere cards chuniye' dabaiye.",
    saved: "Isi phone mein rakha hai",
    open: "Kholiye",
    label: {
      namaz: "Agli namaz", bus: "Agli ST bus", weather: "Mausam", air: "Hawa", dirham: "Dirham", riyal: "Riyal", gold: "Sona, 10 g", petrol: "Petrol, litre",
      cricket: "Cricket", board: "Notice board", holiday: "Agli chhutti", hijri: "Islami tareekh", quran: "Gaon ka Khatam", news: "Khabar",
      business: "Pewe ke kaarobaar", transport: "Pewe ki gaadiyan", numbers: "Pewe ke number", food: "Aaj ka menu",
    },
    to: (p) => `${p} ke liye`,
    tomorrow: "kal",
    today: "aaj",
    posts: (n) => `${n} post lage hain`,
    count: (n) => `list mein ${n}`,
    juz: (n) => `30 mein se ${n} para padhe gaye`,
    noneYet: "Abhi kuch nahin",
  },
  hi: {
    lead: "आपका अपना पहला पन्ना: रोज़ जो कार्ड देखने हैं वे चुनिए और अपने क्रम में लगाइए। ये इसी फ़ोन में रहते हैं।",
    choose: "मेरे कार्ड चुनिए",
    done: "हो गया",
    reset: "पहले वाले कार्ड",
    onPage: "मेरे पन्ने पर",
    addMore: "और जोड़िए",
    live: "लाइव कार्ड",
    pages: "पन्ने",
    add: "जोड़िए",
    remove: "हटाइए",
    up: "ऊपर",
    down: "नीचे",
    none: "कोई कार्ड नहीं चुना। 'मेरे कार्ड चुनिए' दबाइए।",
    saved: "इसी फ़ोन में रखा है",
    open: "खोलिए",
    label: {
      namaz: "अगली नमाज़", bus: "अगली एसटी बस", weather: "मौसम", air: "हवा", dirham: "दिरहम", riyal: "रियाल", gold: "सोना, 10 ग्राम", petrol: "पेट्रोल, लीटर",
      cricket: "क्रिकेट", board: "सूचना पट", holiday: "अगली छुट्टी", hijri: "इस्लामी तारीख़", quran: "गाँव का ख़त्म", news: "ख़बरें",
      business: "पेवे के कारोबार", transport: "पेवे की गाड़ियाँ", numbers: "पेवे के नंबर", food: "आज का मेन्यू",
    },
    to: (p) => `${p} के लिए`,
    tomorrow: "कल",
    today: "आज",
    posts: (n) => `${n} पोस्ट लगी हैं`,
    count: (n) => `सूची में ${n}`,
    juz: (n) => `30 में से ${n} पारे पढ़े गए`,
    noneYet: "अभी कुछ नहीं",
  },
  mr: {
    lead: "तुमचे स्वतःचे पहिले पान: रोज जी कार्डे पाहायची ती निवडा आणि तुमच्या क्रमाने लावा. ती याच फोनमध्ये राहतात.",
    choose: "माझी कार्डे निवडा",
    done: "झाले",
    reset: "आधीची कार्डे",
    onPage: "माझ्या पानावर",
    addMore: "आणखी जोडा",
    live: "लाइव्ह कार्डे",
    pages: "पाने",
    add: "जोडा",
    remove: "काढा",
    up: "वर",
    down: "खाली",
    none: "एकही कार्ड निवडलेले नाही. 'माझी कार्डे निवडा' दाबा.",
    saved: "याच फोनमध्ये ठेवले आहे",
    open: "उघडा",
    label: {
      namaz: "पुढची नमाज", bus: "पुढची एसटी बस", weather: "हवामान", air: "हवा", dirham: "दिरहम", riyal: "रियाल", gold: "सोने, 10 ग्रॅम", petrol: "पेट्रोल, लिटर",
      cricket: "क्रिकेट", board: "सूचना फलक", holiday: "पुढची सुट्टी", hijri: "इस्लामी तारीख", quran: "गावाचा खत्म", news: "बातम्या",
      business: "पेवेचे व्यवसाय", transport: "पेवेची वाहने", numbers: "पेवेचे नंबर", food: "आजचा मेन्यू",
    },
    to: (p) => `${p}साठी`,
    tomorrow: "उद्या",
    today: "आज",
    posts: (n) => `${n} पोस्ट लावलेल्या`,
    count: (n) => `यादीत ${n}`,
    juz: (n) => `30 पैकी ${n} पारे वाचले`,
    noneYet: "अजून काही नाही",
  },
  ur: {
    lead: "آپ کا اپنا پہلا صفحہ: روز جو کارڈ دیکھنے ہیں وہ چنیے اور اپنی ترتیب سے لگائیے۔ یہ اسی فون میں رہتے ہیں۔",
    choose: "میرے کارڈ چنیے",
    done: "ہو گیا",
    reset: "پہلے والے کارڈ",
    onPage: "میرے صفحے پر",
    addMore: "اور جوڑیے",
    live: "لائیو کارڈ",
    pages: "صفحات",
    add: "جوڑیے",
    remove: "ہٹائیے",
    up: "اوپر",
    down: "نیچے",
    none: "کوئی کارڈ نہیں چنا۔ 'میرے کارڈ چنیے' دبائیے۔",
    saved: "اسی فون میں رکھا ہے",
    open: "کھولیے",
    label: {
      namaz: "اگلی نماز", bus: "اگلی ایس ٹی بس", weather: "موسم", air: "ہوا", dirham: "درہم", riyal: "ریال", gold: "سونا، 10 گرام", petrol: "پیٹرول، لیٹر",
      cricket: "کرکٹ", board: "نوٹس بورڈ", holiday: "اگلی چھٹی", hijri: "اسلامی تاریخ", quran: "گاؤں کا ختم", news: "خبریں",
      business: "پیوے کے کاروبار", transport: "پیوے کی گاڑیاں", numbers: "پیوے کے نمبر", food: "آج کا مینو",
    },
    to: (p) => `${p} کے لیے`,
    tomorrow: "کل",
    today: "آج",
    posts: (n) => `${n} پوسٹ لگی ہیں`,
    count: (n) => `فہرست میں ${n}`,
    juz: (n) => `30 میں سے ${n} پارے پڑھے گئے`,
    noneYet: "ابھی کچھ نہیں",
  },
  ar: {
    lead: "صفحتك الرئيسية الخاصة: اختر البطاقات التي تريدها كل يوم ورتّبها كما تشاء. تُحفظ على هذا الهاتف.",
    choose: "اختر بطاقاتي",
    done: "تم",
    reset: "العودة إلى البطاقات المعتادة",
    onPage: "في صفحتي",
    addMore: "أضف المزيد",
    live: "بطاقات مباشرة",
    pages: "الصفحات",
    add: "أضف",
    remove: "احذف",
    up: "إلى الأعلى",
    down: "إلى الأسفل",
    none: "لم تختر أي بطاقة. اضغط «اختر بطاقاتي» لتضيف بعضها.",
    saved: "محفوظ على هذا الهاتف",
    open: "افتح",
    label: {
      namaz: "الصلاة القادمة", bus: "حافلة إس تي القادمة", weather: "الطقس", air: "الهواء", dirham: "الدرهم", riyal: "الريال", gold: "الذهب، 10 g", petrol: "البنزين، للتر",
      cricket: "الكريكيت", board: "لوحة الإعلانات", holiday: "العطلة القادمة", hijri: "التاريخ الهجري", quran: "ختمة القرية", news: "الأخبار",
      business: "أعمال بيوي", transport: "مواصلات بيوي", numbers: "أرقام بيوي", food: "قائمة اليوم",
    },
    to: (p) => `إلى ${p}`,
    tomorrow: "غدًا",
    today: "اليوم",
    posts: (n) => (n === 0 ? "لا منشورات على اللوحة" : n === 1 ? "منشور واحد على اللوحة" : n === 2 ? "منشوران على اللوحة" : n <= 10 ? `${n} منشورات على اللوحة` : `${n} منشورًا على اللوحة`),
    count: (n) => `${n} في القائمة`,
    juz: (n) => `قُرئ ${n} من 30 جزءًا`,
    noneYet: "لا شيء بعد",
  },
};
