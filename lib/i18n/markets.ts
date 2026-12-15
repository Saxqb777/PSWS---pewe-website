import type { Lang } from "@/lib/lang";

/** The Shares and crypto part of the Rates page. */
export interface MarketsWords {
  title: string;
  jump: string;
  indices: string;
  indicesAt: (t: string) => string;
  /** the US part's heading, and when its prices are from with the US market's hours in India time */
  us: string;
  usAt: (t: string) => string;
  crypto: string;
  cryptoAt: (t: string) => string;
  day: string;
  warn: string;
}

export const MARKETS: Record<Lang, MarketsWords> = {
  en: {
    title: "Shares and crypto",
    jump: "Shares, crypto",
    indices: "Sensex and Nifty",
    indicesAt: (t) => `Last price, ${t}. It can be 15 minutes or more behind.`,
    us: "US shares: Nasdaq, Dow, S&P 500",
    usAt: (t) => `Last price, ${t} India time. The US market is open 7 pm to 1:30 am India time from March to early November, and 8 pm to 2:30 am in winter.`,
    crypto: "Crypto in rupees",
    cryptoAt: (t) => `${t}, from CoinGecko. The change is over 24 hours.`,
    day: "today",
    warn: "Prices only, not advice. Crypto is risky and not regulated in India: its price can fall to nothing.",
  },
  hn: {
    title: "Share aur crypto",
    jump: "Share, crypto",
    indices: "Sensex aur Nifty",
    indicesAt: (t) => `Aakhri bhaav, ${t}. Yeh 15 minute ya zyada peeche ho sakta hai.`,
    us: "US share: Nasdaq, Dow, S&P 500",
    usAt: (t) => `Aakhri bhaav, ${t} India ke time se. US market March se November ki shuruaat tak India ke time se shaam 7 se raat 1:30 tak khula rehta hai, aur sardi mein raat 8 se 2:30 tak.`,
    crypto: "Crypto rupaye mein",
    cryptoAt: (t) => `${t}, CoinGecko se. Badlaav 24 ghante ka hai.`,
    day: "aaj",
    warn: "Sirf bhaav, salaah nahin. Crypto mein khatra hai aur India mein iska koi niyam-kanoon nahin: iska daam zero tak gir sakta hai.",
  },
  hi: {
    title: "शेयर और क्रिप्टो",
    jump: "शेयर, क्रिप्टो",
    indices: "सेंसेक्स और निफ़्टी",
    indicesAt: (t) => `आख़िरी भाव, ${t}। यह 15 मिनट या ज़्यादा पीछे हो सकता है।`,
    us: "अमेरिकी शेयर: Nasdaq, Dow, S&P 500",
    usAt: (t) => `आख़िरी भाव, ${t} भारत के समय से। अमेरिकी बाज़ार मार्च से नवंबर की शुरुआत तक भारत के समय से शाम 7 से रात 1:30 तक खुला रहता है, और सर्दियों में रात 8 से 2:30 तक।`,
    crypto: "क्रिप्टो रुपये में",
    cryptoAt: (t) => `${t}, CoinGecko से। बदलाव 24 घंटे का है।`,
    day: "आज",
    warn: "सिर्फ़ भाव, सलाह नहीं। क्रिप्टो में ख़तरा है और भारत में इसका कोई नियामक नहीं: इसका दाम शून्य तक गिर सकता है।",
  },
  mr: {
    title: "शेअर आणि क्रिप्टो",
    jump: "शेअर, क्रिप्टो",
    indices: "सेन्सेक्स आणि निफ्टी",
    indicesAt: (t) => `शेवटचा भाव, ${t}. तो 15 मिनिटे किंवा जास्त मागे असू शकतो.`,
    us: "अमेरिकी शेअर: Nasdaq, Dow, S&P 500",
    usAt: (t) => `शेवटचा भाव, ${t} भारतीय वेळेनुसार. अमेरिकी बाजार मार्च ते नोव्हेंबरच्या सुरुवातीपर्यंत भारतीय वेळेनुसार संध्याकाळी 7 ते रात्री 1:30 पर्यंत, आणि हिवाळ्यात रात्री 8 ते 2:30 पर्यंत सुरू असतो.`,
    crypto: "क्रिप्टो रुपयांत",
    cryptoAt: (t) => `${t}, CoinGecko कडून. बदल 24 तासांतील आहे.`,
    day: "आज",
    warn: "फक्त भाव, सल्ला नाही. क्रिप्टोमध्ये धोका आहे आणि भारतात त्यावर नियामक नाही: त्याची किंमत शून्यापर्यंत घसरू शकते.",
  },
  ur: {
    title: "شیئر اور کرپٹو",
    jump: "شیئر، کرپٹو",
    indices: "سینسیکس اور نفٹی",
    indicesAt: (t) => `آخری بھاؤ، ${t}۔ یہ 15 منٹ یا زیادہ پیچھے ہو سکتا ہے۔`,
    us: "امریکی شیئر: Nasdaq، Dow، S&P 500",
    usAt: (t) => `آخری بھاؤ، ${t} بھارتی وقت سے۔ امریکی بازار مارچ سے نومبر کے شروع تک بھارتی وقت سے شام 7 سے رات 1:30 تک کھلا رہتا ہے، اور سردیوں میں رات 8 سے 2:30 تک۔`,
    crypto: "کرپٹو روپے میں",
    cryptoAt: (t) => `${t}، CoinGecko سے۔ تبدیلی 24 گھنٹے کی ہے۔`,
    day: "آج",
    warn: "صرف بھاؤ، مشورہ نہیں۔ کرپٹو میں خطرہ ہے اور بھارت میں اس کا کوئی نگران ادارہ نہیں: اس کی قیمت صفر تک گر سکتی ہے۔",
  },
  ar: {
    title: "الأسهم والعملات المشفرة",
    jump: "الأسهم، العملات المشفرة",
    indices: "سينسكس ونيفتي",
    indicesAt: (t) => `آخر سعر، ${t}. قد يتأخر 15 دقيقة أو أكثر.`,
    us: "الأسهم الأمريكية: Nasdaq، Dow، S&P 500",
    usAt: (t) => `آخر سعر، ${t} بتوقيت الهند. السوق الأمريكية تفتح من 7 مساءً إلى 1:30 بعد منتصف الليل بتوقيت الهند من مارس إلى أوائل نوفمبر، ومن 8 مساءً إلى 2:30 في الشتاء.`,
    crypto: "العملات المشفرة بالروبية",
    cryptoAt: (t) => `${t}، من CoinGecko. التغيّر خلال 24 ساعة.`,
    day: "اليوم",
    warn: "أسعار فقط، وليست نصيحة. العملات المشفرة فيها خطر وليست منظَّمة في الهند: قد يهبط سعرها إلى لا شيء.",
  },
};
