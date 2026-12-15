import type { Lang } from "@/lib/lang";

/** The words around the Quran's book view, in the five languages of the site. */
export interface MushafText {
  book: string;
  meaning: string;
  view: string;
  next: string;
  prev: string;
  page: string;
  juz: string;
  of: string;
  listen: string;
  pause: string;
  stop: string;
  fromAyah: string;
  ayah: string;
  night: string;
  day: string;
  smaller: string;
  bigger: string;
  nextSurah: string;
  prevSurah: string;
  back: string;
  friday: { title: string; line: string; open: string };
  needsNet: string;
  withUrdu: string;
  urduNow: string;
  tapHint: string;
  fullSurah: string;
}

export const MUSHAF: Record<Lang, MushafText> = {
  en: {
    book: "Book",
    meaning: "With meaning",
    view: "How to read",
    next: "Next page",
    prev: "Previous page",
    page: "Page",
    juz: "Juz",
    of: "of",
    listen: "Listen",
    pause: "Pause",
    stop: "Stop",
    fromAyah: "from ayah",
    ayah: "Ayah",
    night: "Night",
    day: "Day",
    smaller: "Smaller Arabic",
    bigger: "Bigger Arabic",
    nextSurah: "Next surah",
    prevSurah: "Previous surah",
    back: "Back to where you were",
    friday: { title: "It is Friday", line: "Read Surah Al-Kahf today.", open: "Open Al-Kahf" },
    needsNet: "Listening ayah by ayah needs the internet. A saved surah plays below.",
    withUrdu: "With Urdu tarjuma",
    urduNow: "Urdu tarjuma",
    tapHint: "Tap any ayah to listen from there. Swipe or use the buttons to turn the page.",
    fullSurah: "The whole surah, and saving it on the phone",
  },
  hn: {
    book: "Kitaab",
    meaning: "Tarjume ke saath",
    view: "Kaise padhein",
    next: "Agla safha",
    prev: "Pichhla safha",
    page: "Safha",
    juz: "Para",
    of: "mein se",
    listen: "Suniye",
    pause: "Rokiye",
    stop: "Band",
    fromAyah: "ayat se",
    ayah: "Ayat",
    night: "Raat",
    day: "Din",
    smaller: "Arabi chhoti",
    bigger: "Arabi badi",
    nextSurah: "Agli surah",
    prevSurah: "Pichhli surah",
    back: "Jahan chhoda tha wahan",
    friday: { title: "Aaj Jumma hai", line: "Aaj Surah Al-Kahf padhiye.", open: "Al-Kahf kholiye" },
    needsNet: "Ayat-ayat sunne ke liye internet chahiye. Save ki hui surah neeche chalti hai.",
    withUrdu: "Urdu tarjume ke saath",
    urduNow: "Urdu tarjuma",
    tapHint: "Kisi bhi ayat ko dabaiye, wahan se suniye. Safha palatne ke liye swipe kariye ya button dabaiye.",
    fullSurah: "Poori surah, aur phone mein save karna",
  },
  hi: {
    book: "किताब",
    meaning: "तर्जुमे के साथ",
    view: "कैसे पढ़ें",
    next: "अगला सफ़्हा",
    prev: "पिछला सफ़्हा",
    page: "सफ़्हा",
    juz: "पारा",
    of: "में से",
    listen: "सुनिए",
    pause: "रोकिए",
    stop: "बंद",
    fromAyah: "आयत से",
    ayah: "आयत",
    night: "रात",
    day: "दिन",
    smaller: "अरबी छोटी",
    bigger: "अरबी बड़ी",
    nextSurah: "अगली सूरह",
    prevSurah: "पिछली सूरह",
    back: "जहाँ छोड़ा था वहाँ",
    friday: { title: "आज जुमा है", line: "आज सूरह अल-कहफ़ पढ़िए।", open: "अल-कहफ़ खोलिए" },
    needsNet: "आयत-आयत सुनने के लिए इंटरनेट चाहिए। सेव की हुई सूरह नीचे चलती है।",
    withUrdu: "उर्दू तर्जुमे के साथ",
    urduNow: "उर्दू तर्जुमा",
    tapHint: "किसी भी आयत को दबाइए, वहाँ से सुनिए। सफ़्हा पलटने के लिए स्वाइप कीजिए या बटन दबाइए।",
    fullSurah: "पूरी सूरह, और फ़ोन में सेव करना",
  },
  mr: {
    book: "पुस्तक",
    meaning: "अर्थासह",
    view: "कसे वाचावे",
    next: "पुढचे पान",
    prev: "मागचे पान",
    page: "पान",
    juz: "पारा",
    of: "पैकी",
    listen: "ऐका",
    pause: "थांबवा",
    stop: "बंद",
    fromAyah: "आयतपासून",
    ayah: "आयत",
    night: "रात्र",
    day: "दिवस",
    smaller: "अरबी लहान",
    bigger: "अरबी मोठी",
    nextSurah: "पुढची सूरा",
    prevSurah: "मागची सूरा",
    back: "जिथे सोडले तिथे",
    friday: { title: "आज जुम्मा आहे", line: "आज सूरा अल-कहफ वाचा.", open: "अल-कहफ उघडा" },
    needsNet: "आयत-आयत ऐकण्यासाठी इंटरनेट लागते. सेव्ह केलेली सूरा खाली चालते.",
    withUrdu: "उर्दू तर्जुम्यासह",
    urduNow: "उर्दू तर्जुमा",
    tapHint: "कोणत्याही आयतवर दाबा, तिथून ऐका. पान उलटण्यासाठी स्वाइप करा किंवा बटण दाबा.",
    fullSurah: "पूर्ण सूरा, आणि फोनमध्ये सेव्ह करणे",
  },
  ur: {
    book: "کتاب",
    meaning: "ترجمے کے ساتھ",
    view: "کیسے پڑھیں",
    next: "اگلا صفحہ",
    prev: "پچھلا صفحہ",
    page: "صفحہ",
    juz: "پارہ",
    of: "میں سے",
    listen: "سنیے",
    pause: "روکیے",
    stop: "بند",
    fromAyah: "آیت سے",
    ayah: "آیت",
    night: "رات",
    day: "دن",
    smaller: "عربی چھوٹی",
    bigger: "عربی بڑی",
    nextSurah: "اگلی سورت",
    prevSurah: "پچھلی سورت",
    back: "جہاں چھوڑا تھا وہاں",
    friday: { title: "آج جمعہ ہے", line: "آج سورۃ الکہف پڑھیے۔", open: "الکہف کھولیے" },
    needsNet: "آیت آیت سننے کے لیے انٹرنیٹ چاہیے۔ محفوظ سورت نیچے چلتی ہے۔",
    withUrdu: "اردو ترجمے کے ساتھ",
    urduNow: "اردو ترجمہ",
    tapHint: "کسی بھی آیت کو دبائیے، وہاں سے سنیے۔ صفحہ پلٹنے کے لیے سوائپ کیجیے یا بٹن دبائیے۔",
    fullSurah: "پوری سورت، اور فون میں محفوظ کرنا",
  },
  ar: {
    book: "المصحف",
    meaning: "مع المعنى",
    view: "طريقة القراءة",
    next: "الصفحة التالية",
    prev: "الصفحة السابقة",
    page: "الصفحة",
    juz: "الجزء",
    of: "من",
    listen: "استمع",
    pause: "إيقاف مؤقت",
    stop: "إيقاف",
    fromAyah: "من الآية",
    ayah: "الآية",
    night: "الليل",
    day: "النهار",
    smaller: "خط عربي أصغر",
    bigger: "خط عربي أكبر",
    nextSurah: "السورة التالية",
    prevSurah: "السورة السابقة",
    back: "العودة إلى حيث كنت",
    friday: { title: "اليوم الجمعة", line: "اقرأ سورة الكهف اليوم.", open: "افتح سورة الكهف" },
    needsNet: "الاستماع آيةً آيةً يحتاج إلى الإنترنت. السورة المحفوظة تعمل في الأسفل.",
    withUrdu: "مع الترجمة الأردية",
    urduNow: "الترجمة الأردية",
    tapHint: "اضغط على أي آية للاستماع منها. اسحب أو استخدم الأزرار لقلب الصفحة.",
    fullSurah: "السورة كاملة، وحفظها على الهاتف",
  },
};
