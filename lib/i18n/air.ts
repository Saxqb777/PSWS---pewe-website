import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { AirLevel } from "@/lib/erp/weather";

/** The air on India's AQI scale, in each language: the line's name and each level's word. */
export const AIR: Record<Lang, { name: string; level: Record<AirLevel, string> }> = {
  en: { name: "Air quality", level: { good: "Good", satisfactory: "Satisfactory", moderate: "Moderate", poor: "Poor", very_poor: "Very poor", severe: "Severe" } },
  hn: { name: "Hawa ki quality", level: { good: "Achhi", satisfactory: "Theek", moderate: "Madhyam", poor: "Kharaab", very_poor: "Bahut kharaab", severe: "Gambhir" } },
  hi: { name: "हवा की गुणवत्ता", level: { good: "अच्छी", satisfactory: "संतोषजनक", moderate: "मध्यम", poor: "ख़राब", very_poor: "बहुत ख़राब", severe: "गंभीर" } },
  mr: { name: "हवेची गुणवत्ता", level: { good: "चांगली", satisfactory: "समाधानकारक", moderate: "मध्यम", poor: "खराब", very_poor: "अतिशय खराब", severe: "गंभीर" } },
  ur: { name: "ہوا کا معیار", level: { good: "اچھی", satisfactory: "تسلی بخش", moderate: "درمیانی", poor: "خراب", very_poor: "بہت خراب", severe: "شدید" } },
  ar: { name: "جودة الهواء", level: { good: "جيدة", satisfactory: "مقبولة", moderate: "متوسطة", poor: "سيئة", very_poor: "سيئة جدًا", severe: "خطيرة" } },
};

/** One short line for the front page card: what to do today. */
export const AIR_SHORT: Record<Lang, Record<AirLevel, string>> = {
  en: { good: "A good day to be outside", satisfactory: "Fine for almost everyone", moderate: "Go easy if you have asthma", poor: "Keep time outside short", very_poor: "Stay inside if you can", severe: "Stay indoors today" },
  hn: { good: "Bahar rehne ke liye achha din", satisfactory: "Lagbhag sab ke liye theek", moderate: "Asthma ho to aaraam se", poor: "Bahar kam der rahiye", very_poor: "Ho sake to andar rahiye", severe: "Aaj ghar mein rahiye" },
  hi: { good: "बाहर रहने के लिए अच्छा दिन", satisfactory: "लगभग सबके लिए ठीक", moderate: "दमा हो तो आराम से", poor: "बाहर कम देर रहिए", very_poor: "हो सके तो अंदर रहिए", severe: "आज घर में रहिए" },
  mr: { good: "बाहेर राहण्यासाठी चांगला दिवस", satisfactory: "जवळपास सर्वांसाठी ठीक", moderate: "दमा असल्यास जपून", poor: "बाहेर कमी वेळ राहा", very_poor: "शक्यतो घरात राहा", severe: "आज घरातच राहा" },
  ur: { good: "باہر رہنے کے لیے اچھا دن", satisfactory: "تقریباً سب کے لیے ٹھیک", moderate: "دمہ ہو تو آرام سے", poor: "باہر کم دیر رہیے", very_poor: "ہو سکے تو اندر رہیے", severe: "آج گھر میں رہیے" },
  ar: { good: "يوم جيد للخروج", satisfactory: "مناسب للجميع تقريبًا", moderate: "تمهّل إن كان عندك ربو", poor: "قلّل وقتك في الخارج", very_poor: "ابقَ في الداخل إن استطعت", severe: "ابقَ في البيت اليوم" },
};

/** India's AQI bands, as the national scale draws them. */
export const AIR_BANDS: { level: AirLevel; from: number; to: number }[] = [
  { level: "good", from: 0, to: 50 },
  { level: "satisfactory", from: 51, to: 100 },
  { level: "moderate", from: 101, to: 200 },
  { level: "poor", from: 201, to: 300 },
  { level: "very_poor", from: 301, to: 400 },
  { level: "severe", from: 401, to: 500 },
];

export interface AirPageText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  now: string;
  advice: Record<AirLevel, string>;
  scale: string;
  last24: string;
  hoursAgo: string;
  nowShort: string;
  tomorrow: string;
  expected: string;
  behind: string;
  pm25: string;
  pm10: string;
  source: string;
  unavailable: string;
  weatherLink: string;
  guide: Guide;
}

/** The air page in five languages. Never names who makes the estimate; says plainly that it is one. */
export const AIR_PAGE: Record<Lang, AirPageText> = {
  en: {
    eyebrow: "Pewe · Air",
    title: "Air quality",
    titleEm: "in Pewe",
    lead: "How clean the air is in Pewe today, on India's own AQI scale. Lower is cleaner.",
    now: "Air today",
    advice: {
      good: "Clean air. A good day to be outside.",
      satisfactory: "Fine for almost everyone. People with asthma may feel it a little.",
      moderate: "Children, elders and people with asthma or heart trouble: take it easy outside.",
      poor: "Most people feel it after a long time outside. Keep walks short and keep asthma medicine at hand.",
      very_poor: "Stay inside as much as you can. Wear a mask when you go out.",
      severe: "Harmful for everyone. Stay indoors and keep the windows shut.",
    },
    scale: "India's AQI scale",
    last24: "The last 24 hours",
    hoursAgo: "24 hours ago",
    nowShort: "now",
    tomorrow: "Tomorrow",
    expected: "expected",
    behind: "Behind the number (24-hour average)",
    pm25: "Fine dust (PM2.5)",
    pm10: "Dust (PM10)",
    source: "An estimate for the Pewe area from weather and satellite data, updated every hour. There is no air sensor in Pewe itself, so take it as a guide.",
    unavailable: "The air reading is not available just now. Please look again a little later.",
    weatherLink: "Weather in Pewe and abroad",
    guide: {
      title: "How to read the air page",
      steps: [
        "The big number is today's air on India's AQI scale. A lower number means cleaner air.",
        "The colour and the word give the level; below them is what to do today.",
        "The bars show the last 24 hours. Tomorrow shows what is expected.",
        "It is an estimate for the area, not a sensor in Pewe.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Hawa",
    title: "Hawa ki quality",
    titleEm: "Pewe mein",
    lead: "Aaj Pewe ki hawa kitni saaf hai, Bharat ke apne AQI scale par. Kam number matlab saaf hawa.",
    now: "Aaj ki hawa",
    advice: {
      good: "Saaf hawa. Bahar rehne ke liye achha din.",
      satisfactory: "Lagbhag sab ke liye theek. Asthma waalon ko thoda mehsoos ho sakta hai.",
      moderate: "Bachche, buzurg aur asthma ya dil ke mareez: bahar zara aaraam se.",
      poor: "Zyada der bahar rehne par sab ko mehsoos hota hai. Walk chhoti rakhiye, asthma ki dawa paas rakhiye.",
      very_poor: "Jitna ho sake ghar ke andar rahiye. Bahar jaayen to mask pehniye.",
      severe: "Sab ke liye nuksaandeh. Ghar mein rahiye, khidkiyaan band rakhiye.",
    },
    scale: "Bharat ka AQI scale",
    last24: "Pichhle 24 ghante",
    hoursAgo: "24 ghante pehle",
    nowShort: "abhi",
    tomorrow: "Kal",
    expected: "andaaza",
    behind: "Number ke peechhe (24 ghante ka average)",
    pm25: "Bareek dhool (PM2.5)",
    pm10: "Dhool (PM10)",
    source: "Pewe ilaake ka andaaza, mausam aur satellite ke data se, har ghante naya. Pewe mein hawa ka koi sensor nahin hai, isliye ise ek andaaza samjhiye.",
    unavailable: "Abhi hawa ki jaankari nahin mil rahi. Thodi der baad dekhiye.",
    weatherLink: "Pewe aur bahar ka mausam",
    guide: {
      title: "Hawa ka page kaise padhein",
      steps: [
        "Bada number aaj ki hawa hai, Bharat ke AQI scale par. Kam number matlab saaf hawa.",
        "Rang aur shabd level batate hain; neeche likha hai aaj kya karein.",
        "Pattiyaan pichhle 24 ghante dikhati hain. Kal mein agle din ka andaaza hai.",
        "Yeh ilaake ka andaaza hai, Pewe mein laga sensor nahin.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · हवा",
    title: "हवा की गुणवत्ता",
    titleEm: "पेवे में",
    lead: "आज पेवे की हवा कितनी साफ़ है, भारत के अपने AQI पैमाने पर। कम संख्या यानी साफ़ हवा।",
    now: "आज की हवा",
    advice: {
      good: "साफ़ हवा। बाहर रहने के लिए अच्छा दिन।",
      satisfactory: "लगभग सबके लिए ठीक। दमा वालों को थोड़ा महसूस हो सकता है।",
      moderate: "बच्चे, बुज़ुर्ग और दमा या दिल के मरीज़: बाहर ज़रा आराम से।",
      poor: "ज़्यादा देर बाहर रहने पर सबको महसूस होता है। सैर छोटी रखिए, दमा की दवा पास रखिए।",
      very_poor: "जितना हो सके घर के अंदर रहिए। बाहर जाएँ तो मास्क पहनिए।",
      severe: "सबके लिए नुक़सानदेह। घर में रहिए, खिड़कियाँ बंद रखिए।",
    },
    scale: "भारत का AQI पैमाना",
    last24: "पिछले 24 घंटे",
    hoursAgo: "24 घंटे पहले",
    nowShort: "अभी",
    tomorrow: "कल",
    expected: "अनुमान",
    behind: "संख्या के पीछे (24 घंटे का औसत)",
    pm25: "बारीक धूल (PM2.5)",
    pm10: "धूल (PM10)",
    source: "पेवे इलाक़े का अनुमान, मौसम और उपग्रह के आँकड़ों से, हर घंटे नया। पेवे में हवा का कोई सेंसर नहीं है, इसलिए इसे एक अनुमान समझिए।",
    unavailable: "अभी हवा की जानकारी नहीं मिल रही। थोड़ी देर बाद देखिए।",
    weatherLink: "पेवे और बाहर का मौसम",
    guide: {
      title: "हवा का पेज कैसे पढ़ें",
      steps: [
        "बड़ी संख्या आज की हवा है, भारत के AQI पैमाने पर। कम संख्या यानी साफ़ हवा।",
        "रंग और शब्द स्तर बताते हैं; नीचे लिखा है आज क्या करें।",
        "पट्टियाँ पिछले 24 घंटे दिखाती हैं। कल में अगले दिन का अनुमान है।",
        "यह इलाक़े का अनुमान है, पेवे में लगा सेंसर नहीं।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · हवा",
    title: "हवेची गुणवत्ता",
    titleEm: "पेवेमध्ये",
    lead: "आज पेवेची हवा किती स्वच्छ आहे, भारताच्या AQI मापावर. कमी आकडा म्हणजे स्वच्छ हवा.",
    now: "आजची हवा",
    advice: {
      good: "स्वच्छ हवा. बाहेर राहण्यासाठी चांगला दिवस.",
      satisfactory: "जवळपास सर्वांसाठी ठीक. दम्याच्या रुग्णांना थोडे जाणवू शकते.",
      moderate: "मुले, वयस्कर आणि दमा किंवा हृदयाचे रुग्ण: बाहेर जरा जपून.",
      poor: "जास्त वेळ बाहेर राहिल्यास बहुतेकांना जाणवते. फिरणे कमी ठेवा, दम्याचे औषध जवळ ठेवा.",
      very_poor: "शक्यतो घरातच राहा. बाहेर जाताना मास्क वापरा.",
      severe: "सर्वांसाठी हानिकारक. घरात राहा, खिडक्या बंद ठेवा.",
    },
    scale: "भारताचे AQI माप",
    last24: "मागील 24 तास",
    hoursAgo: "24 तासांपूर्वी",
    nowShort: "आत्ता",
    tomorrow: "उद्या",
    expected: "अंदाज",
    behind: "आकड्यामागे (24 तासांची सरासरी)",
    pm25: "बारीक धूळ (PM2.5)",
    pm10: "धूळ (PM10)",
    source: "पेवे परिसराचा अंदाज, हवामान आणि उपग्रहाच्या माहितीवरून, दर तासाला नवा. पेवेत हवेचा कोणताही सेन्सर नाही, म्हणून हा एक अंदाज समजा.",
    unavailable: "आत्ता हवेची माहिती मिळत नाही. थोड्या वेळाने पाहा.",
    weatherLink: "पेवे आणि बाहेरचे हवामान",
    guide: {
      title: "हवेचे पान कसे वाचावे",
      steps: [
        "मोठा आकडा म्हणजे आजची हवा, भारताच्या AQI मापावर. कमी आकडा म्हणजे स्वच्छ हवा.",
        "रंग आणि शब्द पातळी सांगतात; खाली आज काय करावे ते लिहिले आहे.",
        "पट्ट्या मागील 24 तास दाखवतात. उद्या मध्ये पुढच्या दिवसाचा अंदाज आहे.",
        "हा परिसराचा अंदाज आहे, पेवेत बसवलेला सेन्सर नाही.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · ہوا",
    title: "ہوا کا معیار",
    titleEm: "پیوے میں",
    lead: "آج پیوے کی ہوا کتنی صاف ہے، بھارت کے اپنے AQI پیمانے پر۔ کم عدد یعنی صاف ہوا۔",
    now: "آج کی ہوا",
    advice: {
      good: "صاف ہوا۔ باہر رہنے کے لیے اچھا دن۔",
      satisfactory: "تقریباً سب کے لیے ٹھیک۔ دمے کے مریضوں کو تھوڑا محسوس ہو سکتا ہے۔",
      moderate: "بچے، بزرگ اور دمے یا دل کے مریض: باہر ذرا آرام سے۔",
      poor: "زیادہ دیر باہر رہنے پر سب کو محسوس ہوتا ہے۔ سیر مختصر رکھیے، دمے کی دوا پاس رکھیے۔",
      very_poor: "جتنا ہو سکے گھر کے اندر رہیے۔ باہر جائیں تو ماسک پہنیے۔",
      severe: "سب کے لیے نقصان دہ۔ گھر میں رہیے، کھڑکیاں بند رکھیے۔",
    },
    scale: "بھارت کا AQI پیمانہ",
    last24: "پچھلے 24 گھنٹے",
    hoursAgo: "24 گھنٹے پہلے",
    nowShort: "ابھی",
    tomorrow: "کل",
    expected: "اندازہ",
    behind: "عدد کے پیچھے (24 گھنٹے کا اوسط)",
    pm25: "باریک دھول (PM2.5)",
    pm10: "دھول (PM10)",
    source: "پیوے علاقے کا اندازہ، موسم اور سیٹلائٹ کے اعداد و شمار سے، ہر گھنٹے نیا۔ پیوے میں ہوا کا کوئی سینسر نہیں ہے، اس لیے اسے ایک اندازہ سمجھیے۔",
    unavailable: "ابھی ہوا کی معلومات نہیں مل رہی۔ تھوڑی دیر بعد دیکھیے۔",
    weatherLink: "پیوے اور باہر کا موسم",
    guide: {
      title: "ہوا کا صفحہ کیسے پڑھیں",
      steps: [
        "بڑا عدد آج کی ہوا ہے، بھارت کے AQI پیمانے پر۔ کم عدد یعنی صاف ہوا۔",
        "رنگ اور لفظ سطح بتاتے ہیں؛ نیچے لکھا ہے آج کیا کریں۔",
        "پٹیاں پچھلے 24 گھنٹے دکھاتی ہیں۔ کل میں اگلے دن کا اندازہ ہے۔",
        "یہ علاقے کا اندازہ ہے، پیوے میں لگا سینسر نہیں۔",
      ],
    },
  },
  ar: {
    eyebrow: "بيوي · الهواء",
    title: "جودة الهواء",
    titleEm: "في بيوي",
    lead: "ما مدى نظافة الهواء في بيوي اليوم، على مقياس AQI الهندي. الرقم الأقل يعني هواءً أنظف.",
    now: "الهواء اليوم",
    advice: {
      good: "هواء نظيف. يوم جيد للخروج.",
      satisfactory: "مناسب للجميع تقريبًا. قد يشعر به مرضى الربو قليلًا.",
      moderate: "الأطفال وكبار السن ومرضى الربو أو القلب: تمهّلوا في الخارج.",
      poor: "يشعر به أغلب الناس بعد وقت طويل في الخارج. اجعل المشي قصيرًا، واحمل دواء الربو معك.",
      very_poor: "ابقَ في الداخل قدر ما تستطيع. البس كمامة عند الخروج.",
      severe: "ضارّ للجميع. ابقَ في البيت وأغلق النوافذ.",
    },
    scale: "مقياس AQI الهندي",
    last24: "آخر 24 ساعة",
    hoursAgo: "قبل 24 ساعة",
    nowShort: "الآن",
    tomorrow: "غدًا",
    expected: "متوقع",
    behind: "ما وراء الرقم (متوسط 24 ساعة)",
    pm25: "غبار ناعم (PM2.5)",
    pm10: "غبار (PM10)",
    source: "تقدير لمنطقة بيوي من بيانات الطقس والأقمار الصناعية، يُحدَّث كل ساعة. لا يوجد جهاز لقياس الهواء في بيوي نفسها، فاعتبره دليلًا تقريبيًا.",
    unavailable: "قراءة الهواء غير متاحة الآن. يُرجى النظر مرة أخرى بعد قليل.",
    weatherLink: "الطقس في بيوي وفي الخارج",
    guide: {
      title: "كيف تقرأ صفحة الهواء",
      steps: [
        "الرقم الكبير هو هواء اليوم على مقياس AQI الهندي. الرقم الأقل يعني هواءً أنظف.",
        "اللون والكلمة يبيّنان المستوى؛ وتحتهما ما تفعله اليوم.",
        "الأشرطة تُظهر آخر 24 ساعة. و«غدًا» يُظهر المتوقع لليوم التالي.",
        "إنه تقدير للمنطقة، وليس جهاز قياس مركّبًا في بيوي.",
      ],
    },
  },
};
