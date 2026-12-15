import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The Learn page in five languages. */
export interface LearnText {
  eyebrow: string;
  title: string;
  titleEm: string;
  words: string;
  wordsLine: string;
  english: string;
  arabic: string;
  today: string;
  listen: string;
  groups: { greet: string; number: string; family: string; every: string };
  kids: string;
  kidsLine: string;
  count: string;
  countQ: string;
  right: string;
  again: string;
  next: string;
  letters: string;
  lettersLine: string;
  quiz: string;
  quizQ: string;
  score: (n: number) => string;
  study: string;
  studyLine: string;
  noVoice: string;
  guide: Guide;
}

export const LEARN: Record<Lang, LearnText> = {
  en: {
    eyebrow: "Pewe · Learn",
    title: "Learn",
    titleEm: "a little every day",
    words: "English and Arabic",
    wordsLine: "Everyday words, with the meaning in your language. Tap 🔊 to hear each one.",
    english: "English",
    arabic: "Arabic",
    today: "Word of the day",
    listen: "Listen",
    groups: { greet: "Greetings", number: "Numbers", family: "Family and people", every: "Every day" },
    kids: "For children",
    kidsLine: "Small games to play together: counting, letters and pictures.",
    count: "Count with me",
    countQ: "How many?",
    right: "Shabash! That's right",
    again: "Try again",
    next: "Next",
    letters: "Letters",
    lettersLine: "Tap a letter to hear it.",
    quiz: "Picture quiz",
    quizQ: "What is this?",
    score: (n) => `Right answers: ${n}`,
    study: "School and study",
    studyLine: "Free, official places for books, lessons, results and scholarships.",
    noVoice: "This phone cannot speak this language aloud; read it instead.",
    guide: {
      title: "How to use Learn",
      steps: [
        "Pick English or Arabic. Each word shows its meaning in your language.",
        "Tap 🔊 to hear a word. Try saying it after the phone.",
        "Children: count the pictures, tap letters to hear them, and guess the picture.",
        "For school books, results and scholarships, use the links at the bottom.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Seekhiye",
    title: "Seekhiye",
    titleEm: "roz thoda thoda",
    words: "English aur Arabi",
    wordsLine: "Roz ke shabd, aapki bhasha mein matlab ke saath. Sunne ke liye 🔊 dabaiye.",
    english: "English",
    arabic: "Arabi",
    today: "Aaj ka shabd",
    listen: "Suniye",
    groups: { greet: "Dua salaam", number: "Ginti", family: "Ghar aur log", every: "Roz ki cheezein" },
    kids: "Bachchon ke liye",
    kidsLine: "Saath khelne ke chhote khel: ginti, akshar aur tasveerein.",
    count: "Mere saath giniye",
    countQ: "Kitne hain?",
    right: "Shabash! Sahi jawab",
    again: "Phir koshish kariye",
    next: "Agla",
    letters: "Akshar",
    lettersLine: "Akshar par dabaiye aur suniye.",
    quiz: "Tasveer pehchaniye",
    quizQ: "Yeh kya hai?",
    score: (n) => `Sahi jawab: ${n}`,
    study: "School aur padhai",
    studyLine: "Kitaabein, lessons, result aur scholarship ke muft, sarkari thikaane.",
    noVoice: "Yeh phone is bhasha mein bol nahin sakta; padh lijiye.",
    guide: {
      title: "Seekhiye page kaise use karein",
      steps: [
        "English ya Arabi chuniye. Har shabd ka matlab aapki bhasha mein hai.",
        "Shabd sunne ke liye 🔊 dabaiye. Phone ke baad khud boliye.",
        "Bachche: tasveerein giniye, akshar sun kar seekhiye, tasveer pehchaniye.",
        "School ki kitaabein, result aur scholarship ke liye neeche ke link dekhiye.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · सीखिए",
    title: "सीखिए",
    titleEm: "रोज़ थोड़ा-थोड़ा",
    words: "अंग्रेज़ी और अरबी",
    wordsLine: "रोज़ के शब्द, आपकी भाषा में अर्थ के साथ। सुनने के लिए 🔊 दबाइए।",
    english: "अंग्रेज़ी",
    arabic: "अरबी",
    today: "आज का शब्द",
    listen: "सुनिए",
    groups: { greet: "दुआ-सलाम", number: "गिनती", family: "घर और लोग", every: "रोज़ की चीज़ें" },
    kids: "बच्चों के लिए",
    kidsLine: "साथ खेलने के छोटे खेल: गिनती, अक्षर और तस्वीरें।",
    count: "मेरे साथ गिनिए",
    countQ: "कितने हैं?",
    right: "शाबाश! सही जवाब",
    again: "फिर कोशिश कीजिए",
    next: "अगला",
    letters: "अक्षर",
    lettersLine: "अक्षर पर दबाइए और सुनिए।",
    quiz: "तस्वीर पहचानिए",
    quizQ: "यह क्या है?",
    score: (n) => `सही जवाब: ${n}`,
    study: "स्कूल और पढ़ाई",
    studyLine: "किताबें, पाठ, परिणाम और छात्रवृत्ति के मुफ़्त, सरकारी ठिकाने।",
    noVoice: "यह फ़ोन इस भाषा में बोल नहीं सकता; पढ़ लीजिए।",
    guide: {
      title: "सीखिए पेज कैसे इस्तेमाल करें",
      steps: [
        "अंग्रेज़ी या अरबी चुनिए। हर शब्द का अर्थ आपकी भाषा में है।",
        "शब्द सुनने के लिए 🔊 दबाइए। फ़ोन के बाद ख़ुद बोलिए।",
        "बच्चे: तस्वीरें गिनें, अक्षर सुनकर सीखें, तस्वीर पहचानें।",
        "स्कूल की किताबें, परिणाम और छात्रवृत्ति के लिए नीचे के लिंक देखिए।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · शिका",
    title: "शिका",
    titleEm: "रोज थोडे थोडे",
    words: "इंग्रजी व अरबी",
    wordsLine: "रोजचे शब्द, तुमच्या भाषेत अर्थासह. ऐकण्यासाठी 🔊 दाबा.",
    english: "इंग्रजी",
    arabic: "अरबी",
    today: "आजचा शब्द",
    listen: "ऐका",
    groups: { greet: "नमस्कार", number: "अंक", family: "घर व माणसे", every: "रोजच्या वस्तू" },
    kids: "मुलांसाठी",
    kidsLine: "एकत्र खेळायचे छोटे खेळ: मोजणी, अक्षरे आणि चित्रे.",
    count: "माझ्यासोबत मोजा",
    countQ: "किती आहेत?",
    right: "शाब्बास! बरोबर उत्तर",
    again: "पुन्हा प्रयत्न करा",
    next: "पुढचे",
    letters: "अक्षरे",
    lettersLine: "अक्षरावर दाबा आणि ऐका.",
    quiz: "चित्र ओळखा",
    quizQ: "हे काय आहे?",
    score: (n) => `बरोबर उत्तरे: ${n}`,
    study: "शाळा व अभ्यास",
    studyLine: "पुस्तके, धडे, निकाल आणि शिष्यवृत्तीची मोफत, सरकारी ठिकाणे.",
    noVoice: "हा फोन या भाषेत बोलू शकत नाही; वाचा.",
    guide: {
      title: "शिका पान कसे वापरावे",
      steps: [
        "इंग्रजी किंवा अरबी निवडा. प्रत्येक शब्दाचा अर्थ तुमच्या भाषेत आहे.",
        "शब्द ऐकण्यासाठी 🔊 दाबा. फोननंतर स्वतः बोला.",
        "मुले: चित्रे मोजा, अक्षरे ऐकून शिका, चित्र ओळखा.",
        "शालेय पुस्तके, निकाल व शिष्यवृत्तीसाठी खालील लिंक पाहा.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · سیکھیے",
    title: "سیکھیے",
    titleEm: "روز تھوڑا تھوڑا",
    words: "انگریزی اور عربی",
    wordsLine: "روز کے الفاظ، آپ کی زبان میں معنی کے ساتھ۔ سننے کے لیے 🔊 دبائیے۔",
    english: "انگریزی",
    arabic: "عربی",
    today: "آج کا لفظ",
    listen: "سنیے",
    groups: { greet: "دعا سلام", number: "گنتی", family: "گھر اور لوگ", every: "روز کی چیزیں" },
    kids: "بچوں کے لیے",
    kidsLine: "ساتھ کھیلنے کے چھوٹے کھیل: گنتی، حروف اور تصویریں۔",
    count: "میرے ساتھ گنیے",
    countQ: "کتنے ہیں؟",
    right: "شاباش! صحیح جواب",
    again: "پھر کوشش کیجیے",
    next: "اگلا",
    letters: "حروف",
    lettersLine: "حرف پر دبائیے اور سنیے۔",
    quiz: "تصویر پہچانیے",
    quizQ: "یہ کیا ہے؟",
    score: (n) => `صحیح جواب: ${n}`,
    study: "اسکول اور پڑھائی",
    studyLine: "کتابیں، سبق، نتائج اور اسکالرشپ کے مفت، سرکاری ٹھکانے۔",
    noVoice: "یہ فون اس زبان میں بول نہیں سکتا؛ پڑھ لیجیے۔",
    guide: {
      title: "سیکھیے صفحہ کیسے استعمال کریں",
      steps: [
        "انگریزی یا عربی چنیے۔ ہر لفظ کا معنی آپ کی زبان میں ہے۔",
        "لفظ سننے کے لیے 🔊 دبائیے۔ فون کے بعد خود بولیے۔",
        "بچے: تصویریں گنیں، حروف سن کر سیکھیں، تصویر پہچانیں۔",
        "اسکول کی کتابوں، نتائج اور اسکالرشپ کے لیے نیچے کے لنک دیکھیے۔",
      ],
    },
  },
  ar: {
    eyebrow: "بيوي · تعلّم",
    title: "تعلّم",
    titleEm: "قليلًا كل يوم",
    words: "الإنجليزية والعربية",
    wordsLine: "كلمات يومية، مع معناها بلغتك. اضغط 🔊 لتسمع كل كلمة.",
    english: "الإنجليزية",
    arabic: "العربية",
    today: "كلمة اليوم",
    listen: "استمع",
    groups: { greet: "التحية", number: "الأعداد", family: "العائلة والناس", every: "كل يوم" },
    kids: "للأطفال",
    kidsLine: "ألعاب صغيرة نلعبها معًا: العدّ والحروف والصور.",
    count: "عُدّ معي",
    countQ: "كم عددها؟",
    right: "أحسنت! إجابة صحيحة",
    again: "حاول مرة أخرى",
    next: "التالي",
    letters: "الحروف",
    lettersLine: "اضغط على حرف لتسمعه.",
    quiz: "اختبار الصور",
    quizQ: "ما هذا؟",
    score: (n) => `الإجابات الصحيحة: ${n}`,
    study: "المدرسة والدراسة",
    studyLine: "مواقع رسمية مجانية للكتب والدروس والنتائج والمنح الدراسية.",
    noVoice: "هذا الهاتف لا يستطيع نطق هذه اللغة بصوت عالٍ؛ اقرأها بدلًا من ذلك.",
    guide: {
      title: "كيف تستخدم صفحة تعلّم",
      steps: [
        "اختر الإنجليزية أو العربية. كل كلمة يظهر معناها بلغتك.",
        "اضغط 🔊 لتسمع الكلمة. حاول أن تنطقها بعد الهاتف.",
        "الأطفال: عدّوا الصور، واضغطوا على الحروف لتسمعوها، وخمّنوا الصورة.",
        "لكتب المدرسة والنتائج والمنح الدراسية، استخدم الروابط في الأسفل.",
      ],
    },
  },
};
