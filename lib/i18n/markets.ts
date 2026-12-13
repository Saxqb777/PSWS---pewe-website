import type { Lang } from "@/lib/lang";

/** The Shares and crypto part of the Rates page. */
export interface MarketsWords {
  title: string;
  jump: string;
  indices: string;
  indicesAt: (t: string) => string;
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
    crypto: "کرپٹو روپے میں",
    cryptoAt: (t) => `${t}، CoinGecko سے۔ تبدیلی 24 گھنٹے کی ہے۔`,
    day: "آج",
    warn: "صرف بھاؤ، مشورہ نہیں۔ کرپٹو میں خطرہ ہے اور بھارت میں اس کا کوئی نگران ادارہ نہیں: اس کی قیمت صفر تک گر سکتی ہے۔",
  },
};
