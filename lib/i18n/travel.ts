import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** Travel and booking in five languages. Place names and the companies' own names stay as they are. */
export interface TravelText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  ride: { title: string; line: string; local: string };
  train: { title: string; line: string; near: string; book: string; status: string; pnr: string; kr: string };
  bus: { title: string; line: string; book: string; timings: string; private: string };
  flight: { title: string; line: string; near: string; compare: string };
  opens: string;
  guide: Guide;
}

export const TRAVEL: Record<Lang, TravelText> = {
  en: {
    eyebrow: "Pewe · Travel",
    title: "Travel",
    titleEm: "and booking",
    lead: "Book a ride, a train, a bus or a flight, from one place. Each button opens the company's own app or website.",
    ride: { title: "Ride", line: "Cars, autos and bikes. They come most easily in Chiplun, Ratnagiri and Mumbai; in the village, a local taxi may be quicker.", local: "Local taxis and rickshaws (Pewe transport)" },
    train: { title: "Train", line: "The Konkan Railway runs from Mumbai to Goa through our district.", near: "Nearest stations: Chiplun (CHI) and Khed (KHED).", book: "Book on IRCTC", status: "Where is my train?", pnr: "PNR status", kr: "Konkan Railway" },
    bus: { title: "Bus", line: "The red ST bus (Lal Pari) to Guhagar, Chiplun, Ratnagiri and Mumbai; private sleeper buses for long trips.", book: "Book an ST bus (MSRTC)", timings: "ST bus timings from Pewe", private: "Private buses (redBus)" },
    flight: { title: "Flight", line: "Most Gulf flights leave from Mumbai.", near: "Nearest airports: Mumbai (BOM), Navi Mumbai (NMI), Goa Mopa (GOX), Goa Dabolim (GOI), Kolhapur (KLH).", compare: "Compare all flights (Google Flights)" },
    opens: "opens the app or site",
    guide: { title: "How to use Travel", steps: ["Pick ride, train, bus or flight.", "Tap a button: the company's own app or website opens.", "Book and pay there, as you always do."] },
  },
  hn: {
    eyebrow: "Pewe · Safar",
    title: "Safar",
    titleEm: "aur booking",
    lead: "Ride, train, bus ya flight, ek hi jagah se book kariye. Har button company ka apna app ya website kholta hai.",
    ride: { title: "Ride", line: "Car, auto aur bike. Chiplun, Ratnagiri aur Mumbai mein aasaani se milti hain; gaon mein local taxi jaldi mil sakti hai.", local: "Local taxi aur rickshaw (Pewe ki gaadiyan)" },
    train: { title: "Train", line: "Konkan Railway hamare zile se Mumbai se Goa tak chalti hai.", near: "Paas ke station: Chiplun (CHI) aur Khed (KHED).", book: "IRCTC par book kariye", status: "Meri train kahan hai?", pnr: "PNR status", kr: "Konkan Railway" },
    bus: { title: "Bus", line: "Laal ST bus (Lal Pari) Guhagar, Chiplun, Ratnagiri aur Mumbai tak; lambe safar ke liye private sleeper bus.", book: "ST bus book kariye (MSRTC)", timings: "Pewe se ST bus ka time", private: "Private bus (redBus)" },
    flight: { title: "Flight", line: "Gulf ki zyaadatar flight Mumbai se jaati hain.", near: "Paas ke airport: Mumbai (BOM), Navi Mumbai (NMI), Goa Mopa (GOX), Goa Dabolim (GOI), Kolhapur (KLH).", compare: "Saari flight milaiye (Google Flights)" },
    opens: "app ya site khulti hai",
    guide: { title: "Safar kaise chalayein", steps: ["Ride, train, bus ya flight chuniye.", "Button dabaiye: company ka apna app ya website khulega.", "Wahin book aur payment kariye, jaise hamesha karte hain."] },
  },
  hi: {
    eyebrow: "पेवे · सफ़र",
    title: "सफ़र",
    titleEm: "और बुकिंग",
    lead: "राइड, ट्रेन, बस या फ़्लाइट, एक ही जगह से बुक कीजिए। हर बटन कंपनी का अपना ऐप या वेबसाइट खोलता है।",
    ride: { title: "राइड", line: "कार, ऑटो और बाइक। चिपलूण, रत्नागिरी और मुंबई में आसानी से मिलती हैं; गाँव में स्थानीय टैक्सी जल्दी मिल सकती है।", local: "स्थानीय टैक्सी और रिक्शा (पेवे की गाड़ियाँ)" },
    train: { title: "ट्रेन", line: "कोंकण रेलवे हमारे ज़िले से होकर मुंबई से गोवा तक चलती है।", near: "पास के स्टेशन: चिपलूण (CHI) और खेड (KHED)।", book: "IRCTC पर बुक कीजिए", status: "मेरी ट्रेन कहाँ है?", pnr: "PNR स्थिति", kr: "कोंकण रेलवे" },
    bus: { title: "बस", line: "लाल एसटी बस (लाल परी) गुहागर, चिपलूण, रत्नागिरी और मुंबई तक; लंबे सफ़र के लिए प्राइवेट स्लीपर बस।", book: "एसटी बस बुक कीजिए (MSRTC)", timings: "पेवे से एसटी बस का समय", private: "प्राइवेट बस (redBus)" },
    flight: { title: "फ़्लाइट", line: "खाड़ी की ज़्यादातर फ़्लाइट मुंबई से जाती हैं।", near: "पास के हवाई अड्डे: मुंबई (BOM), नवी मुंबई (NMI), गोवा मोपा (GOX), गोवा डाबोलिम (GOI), कोल्हापुर (KLH)।", compare: "सारी फ़्लाइट मिलाइए (Google Flights)" },
    opens: "ऐप या साइट खुलती है",
    guide: { title: "सफ़र कैसे चलाएँ", steps: ["राइड, ट्रेन, बस या फ़्लाइट चुनिए।", "बटन दबाइए: कंपनी का अपना ऐप या वेबसाइट खुलेगा।", "वहीं बुक और भुगतान कीजिए, जैसे हमेशा करते हैं।"] },
  },
  mr: {
    eyebrow: "पेवे · प्रवास",
    title: "प्रवास",
    titleEm: "आणि बुकिंग",
    lead: "राइड, रेल्वे, बस किंवा विमान, एकाच ठिकाणाहून बुक करा. प्रत्येक बटण कंपनीचे स्वतःचे ॲप किंवा वेबसाइट उघडते.",
    ride: { title: "राइड", line: "कार, रिक्षा आणि बाइक. चिपळूण, रत्नागिरी आणि मुंबईत सहज मिळतात; गावात स्थानिक टॅक्सी लवकर मिळू शकते.", local: "स्थानिक टॅक्सी आणि रिक्षा (पेवेची वाहने)" },
    train: { title: "रेल्वे", line: "कोकण रेल्वे आपल्या जिल्ह्यातून मुंबई ते गोवा धावते.", near: "जवळची स्थानके: चिपळूण (CHI) आणि खेड (KHED).", book: "IRCTC वर बुक करा", status: "माझी गाडी कुठे आहे?", pnr: "PNR स्थिती", kr: "कोकण रेल्वे" },
    bus: { title: "बस", line: "लाल एसटी (लालपरी) गुहागर, चिपळूण, रत्नागिरी आणि मुंबईपर्यंत; लांबच्या प्रवासासाठी खासगी स्लीपर बस.", book: "एसटी बस बुक करा (MSRTC)", timings: "पेवेहून एसटीच्या वेळा", private: "खासगी बस (redBus)" },
    flight: { title: "विमान", line: "आखाती देशांची बहुतेक विमाने मुंबईहून जातात.", near: "जवळचे विमानतळ: मुंबई (BOM), नवी मुंबई (NMI), गोवा मोपा (GOX), गोवा दाबोळी (GOI), कोल्हापूर (KLH).", compare: "सर्व विमाने तुलना करा (Google Flights)" },
    opens: "ॲप किंवा साइट उघडते",
    guide: { title: "प्रवास कसे वापरावे", steps: ["राइड, रेल्वे, बस किंवा विमान निवडा.", "बटण दाबा: कंपनीचे स्वतःचे ॲप किंवा वेबसाइट उघडेल.", "तिथेच बुक करा आणि पैसे भरा, नेहमीसारखे."] },
  },
  ur: {
    eyebrow: "پیوے · سفر",
    title: "سفر",
    titleEm: "اور بکنگ",
    lead: "رائیڈ، ٹرین، بس یا فلائٹ، ایک ہی جگہ سے بک کیجیے۔ ہر بٹن کمپنی کی اپنی ایپ یا ویب سائٹ کھولتا ہے۔",
    ride: { title: "رائیڈ", line: "کار، آٹو اور بائیک۔ چپلون، رتناگیری اور ممبئی میں آسانی سے ملتی ہیں؛ گاؤں میں مقامی ٹیکسی جلدی مل سکتی ہے۔", local: "مقامی ٹیکسی اور رکشا (پیوے کی گاڑیاں)" },
    train: { title: "ٹرین", line: "کونکن ریلوے ہمارے ضلع سے ہو کر ممبئی سے گوا تک چلتی ہے۔", near: "قریبی اسٹیشن: چپلون (CHI) اور کھیڑ (KHED)۔", book: "IRCTC پر بک کیجیے", status: "میری ٹرین کہاں ہے؟", pnr: "PNR اسٹیٹس", kr: "کونکن ریلوے" },
    bus: { title: "بس", line: "لال ایس ٹی بس (لال پری) گوہاگر، چپلون، رتناگیری اور ممبئی تک؛ لمبے سفر کے لیے پرائیویٹ سلیپر بس۔", book: "ایس ٹی بس بک کیجیے (MSRTC)", timings: "پیوے سے ایس ٹی بس کا وقت", private: "پرائیویٹ بس (redBus)" },
    flight: { title: "فلائٹ", line: "خلیج کی زیادہ تر فلائٹیں ممبئی سے جاتی ہیں۔", near: "قریبی ہوائی اڈے: ممبئی (BOM)، نوی ممبئی (NMI)، گوا موپا (GOX)، گوا ڈابولیم (GOI)، کولہاپور (KLH)۔", compare: "ساری فلائٹیں ملائیے (Google Flights)" },
    opens: "ایپ یا سائٹ کھلتی ہے",
    guide: { title: "سفر کیسے چلائیں", steps: ["رائیڈ، ٹرین، بس یا فلائٹ چنیے۔", "بٹن دبائیے: کمپنی کی اپنی ایپ یا ویب سائٹ کھلے گی۔", "وہیں بک اور ادائیگی کیجیے، جیسے ہمیشہ کرتے ہیں۔"] },
  },
  ar: {
    eyebrow: "بيوي · السفر",
    title: "السفر",
    titleEm: "والحجز",
    lead: "احجز توصيلة أو قطارًا أو حافلة أو رحلة طيران، من مكان واحد. كل زر يفتح تطبيق الشركة نفسها أو موقعها.",
    ride: { title: "توصيلة", line: "سيارات وريكشا ودراجات نارية. تتوفر بسهولة في تشيبلون وراتناغيري ومومباي؛ وفي القرية قد تكون سيارة الأجرة المحلية أسرع.", local: "سيارات الأجرة والريكشا المحلية (مركبات بيوي)" },
    train: { title: "القطار", line: "سكة حديد كونكان تمر عبر منطقتنا من مومباي إلى غوا.", near: "أقرب المحطات: تشيبلون (CHI) وخيد (KHED).", book: "احجز على IRCTC", status: "أين قطاري؟", pnr: "حالة PNR", kr: "سكة حديد كونكان" },
    bus: { title: "الحافلة", line: "حافلة إس تي الحمراء (لال باري) إلى غوهاغار وتشيبلون وراتناغيري ومومباي؛ وحافلات خاصة بأسرّة للرحلات الطويلة.", book: "احجز حافلة إس تي (MSRTC)", timings: "مواعيد حافلة إس تي من بيوي", private: "حافلات خاصة (redBus)" },
    flight: { title: "الطيران", line: "أغلب رحلات الخليج تنطلق من مومباي.", near: "أقرب المطارات: مومباي (BOM)، نافي مومباي (NMI)، غوا موبا (GOX)، غوا دابوليم (GOI)، كولهابور (KLH).", compare: "قارن كل الرحلات (Google Flights)" },
    opens: "يفتح التطبيق أو الموقع",
    guide: { title: "كيف تستخدم صفحة السفر", steps: ["اختر توصيلة أو قطارًا أو حافلة أو طيرانًا.", "اضغط على زر: يُفتح تطبيق الشركة نفسها أو موقعها.", "احجز وادفع هناك، كما تفعل دائمًا."] },
  },
};

/** The train planner's words. */
export const TRAIN_PLAN: Record<Lang, { toMumbai: string; fromMumbai: string; from: string; to: string; date: string; today: string; tomorrow: string; show: string; status: string; pnr: string; irctc: string }> = {
  en: { toMumbai: "To Mumbai", fromMumbai: "From Mumbai", from: "From", to: "To", date: "Day", today: "Today", tomorrow: "Tomorrow", show: "Show trains and seats", status: "Live train status", pnr: "PNR status", irctc: "IRCTC (official site)" },
  hn: { toMumbai: "Mumbai jaana", fromMumbai: "Mumbai se aana", from: "Kahan se", to: "Kahan tak", date: "Din", today: "Aaj", tomorrow: "Kal", show: "Train aur seat dekhiye", status: "Train abhi kahan hai", pnr: "PNR status", irctc: "IRCTC (sarkari site)" },
  hi: { toMumbai: "मुंबई जाना", fromMumbai: "मुंबई से आना", from: "कहाँ से", to: "कहाँ तक", date: "दिन", today: "आज", tomorrow: "कल", show: "ट्रेन और सीट देखिए", status: "ट्रेन अभी कहाँ है", pnr: "PNR स्थिति", irctc: "IRCTC (सरकारी साइट)" },
  mr: { toMumbai: "मुंबईला जाणे", fromMumbai: "मुंबईहून येणे", from: "कुठून", to: "कुठपर्यंत", date: "दिवस", today: "आज", tomorrow: "उद्या", show: "गाड्या आणि जागा पाहा", status: "गाडी आत्ता कुठे आहे", pnr: "PNR स्थिती", irctc: "IRCTC (सरकारी साइट)" },
  ur: { toMumbai: "ممبئی جانا", fromMumbai: "ممبئی سے آنا", from: "کہاں سے", to: "کہاں تک", date: "دن", today: "آج", tomorrow: "کل", show: "ٹرین اور سیٹ دیکھیے", status: "ٹرین ابھی کہاں ہے", pnr: "PNR اسٹیٹس", irctc: "IRCTC (سرکاری سائٹ)" },
  ar: { toMumbai: "إلى مومباي", fromMumbai: "من مومباي", from: "من", to: "إلى", date: "التاريخ", today: "اليوم", tomorrow: "غدًا", show: "اعرض القطارات والمقاعد", status: "أين القطار الآن", pnr: "حالة PNR", irctc: "IRCTC (الموقع الرسمي)" },
};
