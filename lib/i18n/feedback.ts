import type { Lang } from "@/lib/lang";

/** The thumbs-up in the top bar: a like, or a note for the website team, in six languages. */
export interface FeedbackText {
  button: string;
  title: string;
  lead: string;
  like: string;
  liked: string;
  likedNote: string;
  noteLabel: string;
  noteHint: string;
  name: string;
  nameHint: string;
  mobile: string;
  mobileHint: string;
  send: string;
  sending: string;
  done: string;
  eNote: string;
  eMobile: string;
  eMany: string;
  check: string;
  fail: string;
}

export const FEEDBACK: Record<Lang, FeedbackText> = {
  en: {
    button: "Feedback",
    title: "How is the website?",
    lead: "Tap the thumbs up if you like it. Something to fix or add? Write it below.",
    like: "I like it",
    liked: "Thank you!",
    likedNote: "Glad you like it.",
    noteLabel: "What should we fix or add?",
    noteHint: "Write in any language",
    name: "Your name",
    nameHint: "If you like",
    mobile: "Your mobile",
    mobileHint: "Only if you want a reply. Never shown",
    send: "Send",
    sending: "Sending…",
    done: "Thank you! Your note has reached the website team.",
    eNote: "Write a few words first.",
    eMobile: "This mobile number does not look right.",
    eMany: "Too many from here today. Please try tomorrow.",
    check: "Please check the box marked in red.",
    fail: "It did not go. Please try again.",
  },
  hn: {
    button: "Feedback",
    title: "Website kaisi lagi?",
    lead: "Pasand aayi to thumbs up dabaiye. Kuch theek karna ya jodna ho? Neeche likhiye.",
    like: "Achhi lagi",
    liked: "Shukriya!",
    likedNote: "Khushi hui ki aapko pasand aayi.",
    noteLabel: "Kya theek karein ya kya jodein?",
    noteHint: "Kisi bhi bhasha mein likhiye",
    name: "Aapka naam",
    nameHint: "Chahein to",
    mobile: "Aapka mobile",
    mobileHint: "Sirf agar jawaab chahiye. Kabhi nahin dikhega",
    send: "Bhejiye",
    sending: "Bhej rahe hain…",
    done: "Shukriya! Aapki baat website team tak pahunch gayi.",
    eNote: "Pehle kuch shabd likhiye.",
    eMobile: "Yeh mobile number sahi nahin lagta.",
    eMany: "Yahaan se aaj bahut aa gaye. Kal try kijiye.",
    check: "Laal wala box dekhiye.",
    fail: "Nahin gaya. Phir se bhejiye.",
  },
  hi: {
    button: "राय दें",
    title: "वेबसाइट कैसी लगी?",
    lead: "पसंद आई तो अंगूठा दबाइए। कुछ ठीक करना या जोड़ना हो? नीचे लिखिए।",
    like: "अच्छी लगी",
    liked: "शुक्रिया!",
    likedNote: "ख़ुशी हुई कि आपको पसंद आई।",
    noteLabel: "क्या ठीक करें या क्या जोड़ें?",
    noteHint: "किसी भी भाषा में लिखिए",
    name: "आपका नाम",
    nameHint: "चाहें तो",
    mobile: "आपका मोबाइल",
    mobileHint: "सिर्फ़ अगर जवाब चाहिए। कभी नहीं दिखेगा",
    send: "भेजिए",
    sending: "भेज रहे हैं…",
    done: "शुक्रिया! आपकी बात वेबसाइट टीम तक पहुँच गई।",
    eNote: "पहले कुछ शब्द लिखिए।",
    eMobile: "यह मोबाइल नंबर सही नहीं लगता।",
    eMany: "यहाँ से आज बहुत आ गए। कल कोशिश कीजिए।",
    check: "लाल वाला बॉक्स देखिए।",
    fail: "नहीं गया। फिर से भेजिए।",
  },
  mr: {
    button: "अभिप्राय",
    title: "वेबसाइट कशी वाटली?",
    lead: "आवडली तर अंगठा दाबा. काही दुरुस्त करायचे किंवा जोडायचे आहे? खाली लिहा.",
    like: "छान आहे",
    liked: "धन्यवाद!",
    likedNote: "तुम्हाला आवडली याचा आनंद आहे.",
    noteLabel: "काय दुरुस्त करावे किंवा काय जोडावे?",
    noteHint: "कोणत्याही भाषेत लिहा",
    name: "तुमचे नाव",
    nameHint: "हवे असल्यास",
    mobile: "तुमचा मोबाइल",
    mobileHint: "उत्तर हवे असेल तरच. कधीही दिसणार नाही",
    send: "पाठवा",
    sending: "पाठवत आहोत…",
    done: "धन्यवाद! तुमचा संदेश वेबसाइट टीमपर्यंत पोहोचला.",
    eNote: "आधी काही शब्द लिहा.",
    eMobile: "हा मोबाइल नंबर बरोबर वाटत नाही.",
    eMany: "इथून आज खूप आले. उद्या प्रयत्न करा.",
    check: "लाल चौकट पाहा.",
    fail: "गेले नाही. पुन्हा पाठवा.",
  },
  ur: {
    button: "رائے",
    title: "ویب سائٹ کیسی لگی؟",
    lead: "پسند آئی تو انگوٹھا دبائیے۔ کچھ ٹھیک کرنا یا جوڑنا ہو؟ نیچے لکھیے۔",
    like: "اچھی لگی",
    liked: "شکریہ!",
    likedNote: "خوشی ہوئی کہ آپ کو پسند آئی۔",
    noteLabel: "کیا ٹھیک کریں یا کیا جوڑیں؟",
    noteHint: "کسی بھی زبان میں لکھیے",
    name: "آپ کا نام",
    nameHint: "چاہیں تو",
    mobile: "آپ کا موبائل",
    mobileHint: "صرف اگر جواب چاہیے۔ کبھی نہیں دکھے گا",
    send: "بھیجیے",
    sending: "بھیج رہے ہیں…",
    done: "شکریہ! آپ کی بات ویب سائٹ ٹیم تک پہنچ گئی۔",
    eNote: "پہلے کچھ الفاظ لکھیے۔",
    eMobile: "یہ موبائل نمبر صحیح نہیں لگتا۔",
    eMany: "یہاں سے آج بہت آ گئے۔ کل کوشش کیجیے۔",
    check: "لال والا خانہ دیکھیے۔",
    fail: "نہیں گیا۔ پھر سے بھیجیے۔",
  },
  ar: {
    button: "رأيك",
    title: "ما رأيك في الموقع؟",
    lead: "إن أعجبك فاضغط على الإبهام. هل هناك ما نصلحه أو نضيفه؟ اكتبه في الأسفل.",
    like: "أعجبني",
    liked: "شكرًا!",
    likedNote: "يسعدنا أنه أعجبك.",
    noteLabel: "ماذا نصلح أو نضيف؟",
    noteHint: "اكتب بأي لغة",
    name: "اسمك",
    nameHint: "إن شئت",
    mobile: "جوالك",
    mobileHint: "فقط إن أردت ردًا. لا يظهر أبدًا",
    send: "أرسل",
    sending: "جارٍ الإرسال…",
    done: "شكرًا! وصلت رسالتك إلى فريق الموقع.",
    eNote: "اكتب بضع كلمات أولًا.",
    eMobile: "رقم الجوال هذا لا يبدو صحيحًا.",
    eMany: "وصلنا الكثير من هنا اليوم. حاول غدًا.",
    check: "انظر إلى الخانة المعلّمة بالأحمر.",
    fail: "لم تُرسل. أرسل مرة أخرى.",
  },
};
