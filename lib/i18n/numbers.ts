import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The Pewe numbers page in five languages. The names and lines of the numbers themselves stay as the office typed them. */
export interface NumbersText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  groups: { village: string; travel: string; transport: string; services: string };
  emergency: string;
  /** by the number dialled */
  sos: Record<string, string>;
  call: string;
  wa: string;
  toCome: string;
  empty: string;
  missingTitle: string;
  missingLine: string;
  send: string;
  office: string;
  guide: Guide;
}

export const NUMBERS: Record<Lang, NumbersText> = {
  en: {
    eyebrow: "Pewe numbers",
    title: "Pewe",
    titleEm: "numbers",
    lead: "The numbers Pewe needs, in one place. Tap Call to ring, or WhatsApp to send a message.",
    groups: { village: "Village office and health", travel: "Travel: buses", transport: "Transport: vehicles and driving school", services: "Services and shops" },
    emergency: "Emergency · free from any phone",
    sos: { "108": "Ambulance", "112": "Police", "101": "Fire" },
    call: "Call",
    wa: "WhatsApp",
    toCome: "Number to come. Ask the office.",
    empty: "The numbers are being added. Please look again soon.",
    missingTitle: "A number missing or wrong?",
    missingLine: "Send a number to the notice board. A committee member checks it before it is shown.",
    send: "Send a number",
    office: "Or tell the office:",
    guide: {
      title: "How to use Pewe numbers",
      steps: [
        "Find who you need. The numbers are in groups: village office and health, travel, transport, services and shops.",
        "Tap Call to ring them from your phone.",
        "Tap WhatsApp to send them a message.",
        "In an emergency, use the red buttons at the top: 108, 112 or 101.",
        "A number missing or wrong? Tap Send a number, or tell the office.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe ke number",
    title: "Pewe ke",
    titleEm: "number",
    lead: "Pewe ke zaroori number, ek jagah. Baat karne ke liye Call dabaiye, ya message ke liye WhatsApp.",
    groups: { village: "Gaon ka daftar aur sehat", travel: "Safar: bus", transport: "Gaadi aur driving school", services: "Kaam aur dukaanein" },
    emergency: "Emergency · kisi bhi phone se muft",
    sos: { "108": "Ambulance", "112": "Police", "101": "Fire brigade" },
    call: "Call",
    wa: "WhatsApp",
    toCome: "Number jald aayega. Office se poochhiye.",
    empty: "Number jode ja rahe hain. Thodi der baad dekhiye.",
    missingTitle: "Koi number nahin hai ya galat hai?",
    missingLine: "Notice board par number bhejiye. Dikhane se pehle committee ka ek member dekhega.",
    send: "Number bhejiye",
    office: "Ya office ko bataiye:",
    guide: {
      title: "Pewe ke number kaise use karein",
      steps: [
        "Jis ki zaroorat hai unhe dhoondhiye. Number groups mein hain: gaon ka daftar aur sehat, safar, gaadi, kaam aur dukaanein.",
        "Call dabaiye, aapke phone se call lagega.",
        "Message bhejne ke liye WhatsApp dabaiye.",
        "Emergency ho to upar ke laal button dabaiye: 108, 112 ya 101.",
        "Koi number nahin hai ya galat hai? 'Number bhejiye' dabaiye, ya office ko bataiye.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे के नंबर",
    title: "पेवे के",
    titleEm: "नंबर",
    lead: "पेवे के ज़रूरी नंबर, एक जगह। बात करने के लिए कॉल दबाइए, या संदेश के लिए व्हाट्सऐप।",
    groups: { village: "गाँव का दफ़्तर और सेहत", travel: "सफ़र: बस", transport: "गाड़ी और ड्राइविंग स्कूल", services: "सेवाएँ और दुकानें" },
    emergency: "आपातकाल · किसी भी फ़ोन से मुफ़्त",
    sos: { "108": "एम्बुलेंस", "112": "पुलिस", "101": "फ़ायर ब्रिगेड" },
    call: "कॉल",
    wa: "व्हाट्सऐप",
    toCome: "नंबर जल्द आएगा। दफ़्तर से पूछिए।",
    empty: "नंबर जोड़े जा रहे हैं। थोड़ी देर बाद देखिए।",
    missingTitle: "कोई नंबर नहीं है या ग़लत है?",
    missingLine: "सूचना पट पर नंबर भेजिए। दिखाने से पहले कमेटी का एक सदस्य देखेगा।",
    send: "नंबर भेजिए",
    office: "या दफ़्तर को बताइए:",
    guide: {
      title: "पेवे के नंबर कैसे इस्तेमाल करें",
      steps: [
        "जिसकी ज़रूरत है उसे ढूँढिए। नंबर समूहों में हैं: गाँव का दफ़्तर और सेहत, सफ़र, गाड़ी, सेवाएँ और दुकानें।",
        "कॉल दबाइए, आपके फ़ोन से कॉल लगेगा।",
        "संदेश भेजने के लिए व्हाट्सऐप दबाइए।",
        "आपातकाल में ऊपर के लाल बटन दबाइए: 108, 112 या 101।",
        "कोई नंबर नहीं है या ग़लत है? 'नंबर भेजिए' दबाइए, या दफ़्तर को बताइए।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवेचे नंबर",
    title: "पेवेचे",
    titleEm: "नंबर",
    lead: "पेवेचे महत्त्वाचे नंबर, एकाच ठिकाणी. बोलण्यासाठी कॉल दाबा, किंवा संदेशासाठी व्हॉट्सॲप.",
    groups: { village: "गावचे कार्यालय आणि आरोग्य", travel: "प्रवास: बस", transport: "वाहन आणि ड्रायव्हिंग स्कूल", services: "सेवा आणि दुकाने" },
    emergency: "आणीबाणी · कोणत्याही फोनवरून मोफत",
    sos: { "108": "रुग्णवाहिका", "112": "पोलीस", "101": "अग्निशमन" },
    call: "कॉल",
    wa: "व्हॉट्सॲप",
    toCome: "नंबर लवकरच येईल. कार्यालयाला विचारा.",
    empty: "नंबर जोडले जात आहेत. थोड्या वेळाने पाहा.",
    missingTitle: "एखादा नंबर नाही किंवा चुकीचा आहे?",
    missingLine: "सूचना फलकावर नंबर पाठवा. दाखवण्यापूर्वी समितीचा एक सदस्य तपासेल.",
    send: "नंबर पाठवा",
    office: "किंवा कार्यालयाला कळवा:",
    guide: {
      title: "पेवेचे नंबर कसे वापरावे",
      steps: [
        "ज्यांची गरज आहे त्यांना शोधा. नंबर गटांमध्ये आहेत: गावचे कार्यालय आणि आरोग्य, प्रवास, वाहन, सेवा आणि दुकाने.",
        "कॉल दाबा, तुमच्या फोनवरून कॉल लागेल.",
        "संदेश पाठवण्यासाठी व्हॉट्सॲप दाबा.",
        "आणीबाणीत वरची लाल बटणे दाबा: 108, 112 किंवा 101.",
        "एखादा नंबर नाही किंवा चुकीचा आहे? 'नंबर पाठवा' दाबा, किंवा कार्यालयाला कळवा.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے کے نمبر",
    title: "پیوے کے",
    titleEm: "نمبر",
    lead: "پیوے کے ضروری نمبر، ایک جگہ۔ بات کرنے کے لیے کال دبائیں، یا پیغام کے لیے واٹس ایپ۔",
    groups: { village: "گاؤں کا دفتر اور صحت", travel: "سفر: بس", transport: "گاڑی اور ڈرائیونگ اسکول", services: "خدمات اور دکانیں" },
    emergency: "ایمرجنسی · کسی بھی فون سے مفت",
    sos: { "108": "ایمبولینس", "112": "پولیس", "101": "فائر بریگیڈ" },
    call: "کال",
    wa: "واٹس ایپ",
    toCome: "نمبر جلد آئے گا۔ دفتر سے پوچھیں۔",
    empty: "نمبر جوڑے جا رہے ہیں۔ تھوڑی دیر بعد دیکھیں۔",
    missingTitle: "کوئی نمبر نہیں ہے یا غلط ہے؟",
    missingLine: "نوٹس بورڈ پر نمبر بھیجیں۔ دکھانے سے پہلے کمیٹی کا ایک رکن دیکھے گا۔",
    send: "نمبر بھیجیں",
    office: "یا دفتر کو بتائیں:",
    guide: {
      title: "پیوے کے نمبر کیسے استعمال کریں",
      steps: [
        "جس کی ضرورت ہے اسے ڈھونڈیں۔ نمبر گروپوں میں ہیں: گاؤں کا دفتر اور صحت، سفر، گاڑی، خدمات اور دکانیں۔",
        "کال دبائیں، آپ کے فون سے کال لگے گی۔",
        "پیغام بھیجنے کے لیے واٹس ایپ دبائیں۔",
        "ایمرجنسی میں اوپر کے لال بٹن دبائیں: 108، 112 یا 101۔",
        "کوئی نمبر نہیں ہے یا غلط ہے؟ 'نمبر بھیجیں' دبائیں، یا دفتر کو بتائیں۔",
      ],
    },
  },
  ar: {
    eyebrow: "أرقام بيوي",
    title: "أرقام",
    titleEm: "بيوي",
    lead: "الأرقام التي تحتاجها بيوي، في مكان واحد. اضغط اتصال لتتصل، أو واتساب لترسل رسالة.",
    groups: { village: "مكتب القرية والصحة", travel: "السفر: الحافلات", transport: "المواصلات: السيارات ومدرسة تعليم القيادة", services: "الخدمات والمحلات" },
    emergency: "الطوارئ · مجانًا من أي هاتف",
    sos: { "108": "الإسعاف", "112": "الشرطة", "101": "الإطفاء" },
    call: "اتصال",
    wa: "واتساب",
    toCome: "الرقم سيُضاف قريبًا. اسأل المكتب.",
    empty: "تجري إضافة الأرقام. يرجى النظر مرة أخرى قريبًا.",
    missingTitle: "رقم ناقص أو خاطئ؟",
    missingLine: "أرسل الرقم إلى لوحة الإعلانات. يراجعه أحد أعضاء اللجنة قبل أن يظهر.",
    send: "أرسل رقمًا",
    office: "أو أخبر المكتب:",
    guide: {
      title: "كيف تستخدم أرقام بيوي",
      steps: [
        "ابحث عمّن تحتاجه. الأرقام في مجموعات: مكتب القرية والصحة، السفر، المواصلات، الخدمات والمحلات.",
        "اضغط اتصال لتتصل بهم من هاتفك.",
        "اضغط واتساب لترسل لهم رسالة.",
        "في الطوارئ، استخدم الأزرار الحمراء في الأعلى: 108 أو 112 أو 101.",
        "رقم ناقص أو خاطئ؟ اضغط 'أرسل رقمًا'، أو أخبر المكتب.",
      ],
    },
  },
};
