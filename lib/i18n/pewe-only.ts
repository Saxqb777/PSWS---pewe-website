import type { Lang } from "@/lib/lang";

/**
 * Pewe's notices are for Pewe's members. Anyone else sees how many are up and
 * a way to sign in: the card on the board, a line where a notice would be
 * (the bell, the front page, News, the village page, a tournament), and the
 * words a phone shows for a new one.
 */
export interface PeweOnlyText {
  title: string;
  line: string;
  /** how many new ones, in the bell and the flash */
  fresh: (n: number) => string;
  /** how many are up, on a page */
  up: (n: number) => string;
  read: string;
  signIn: string;
  committee: string;
  open: string;
  /** a day already taken for a marriage, without the names */
  taken: string;
  /** the label on the front page's flash */
  chip: string;
  push: { title: string; body: string };
}

export const PEWE_ONLY: Record<Lang, PeweOnlyText> = {
  en: {
    title: "Pewe notices are for Pewe members",
    line: "Deaths, marriages, functions, news and Pewe's other notices open for members. Sign in with Google. If you are new, the committee says yes once.",
    fresh: (n) => (n === 1 ? "1 new Pewe notice" : `${n} new Pewe notices`),
    up: (n) => (n === 1 ? "1 Pewe notice on the board" : `${n} Pewe notices on the board`),
    read: "Sign in to read",
    signIn: "Sign in with Google",
    committee: "Committee: open them in the office",
    open: "Open to everyone: Pewe businesses, numbers, blood donors and sarkari yojana.",
    taken: "Taken",
    chip: "Pewe notices",
    push: { title: "New Pewe notice", body: "Open to read." },
  },
  hn: {
    title: "Pewe ke notice Pewe ke members ke liye hain",
    line: "Inteqal, shaadi, function, khabar aur Pewe ke baaki notice members ke liye khulte hain. Google se sign in kijiye. Naye hain to committee ek baar haan kahegi.",
    fresh: (n) => (n === 1 ? "1 naya Pewe notice" : `${n} naye Pewe notice`),
    up: (n) => `Board par ${n} Pewe notice`,
    read: "Padhne ke liye sign in kijiye",
    signIn: "Google se sign in kijiye",
    committee: "Committee: office mein kholiye",
    open: "Sab ke liye khule: Pewe ke kaarobaar, numbers, khoon dene wale aur sarkari yojana.",
    taken: "Le li gayi",
    chip: "Pewe notice",
    push: { title: "Naya Pewe notice", body: "Padhne ke liye kholiye." },
  },
  hi: {
    title: "पेवे की सूचनाएँ पेवे के सदस्यों के लिए हैं",
    line: "इंतक़ाल, शादी, कार्यक्रम, ख़बरें और पेवे की बाक़ी सूचनाएँ सदस्यों के लिए खुलती हैं। Google से साइन इन कीजिए। नए हैं तो कमेटी एक बार हाँ कहेगी।",
    fresh: (n) => (n === 1 ? "1 नई पेवे सूचना" : `${n} नई पेवे सूचनाएँ`),
    up: (n) => (n === 1 ? "बोर्ड पर 1 पेवे सूचना" : `बोर्ड पर ${n} पेवे सूचनाएँ`),
    read: "पढ़ने के लिए साइन इन कीजिए",
    signIn: "Google से साइन इन कीजिए",
    committee: "कमेटी: ऑफ़िस में खोलिए",
    open: "सबके लिए खुले: पेवे के कारोबार, नंबर, रक्तदाता और सरकारी योजनाएँ।",
    taken: "ली जा चुकी",
    chip: "पेवे सूचनाएँ",
    push: { title: "नई पेवे सूचना", body: "पढ़ने के लिए खोलिए।" },
  },
  mr: {
    title: "पेवेच्या सूचना पेवेच्या सदस्यांसाठी आहेत",
    line: "निधन, लग्न, कार्यक्रम, बातम्या आणि पेवेच्या इतर सूचना सदस्यांसाठी उघडतात. Google ने साइन इन करा. नवीन असाल तर समिती एकदा होकार देईल.",
    fresh: (n) => (n === 1 ? "1 नवी पेवे सूचना" : `${n} नव्या पेवे सूचना`),
    up: (n) => `फलकावर ${n} पेवे सूचना`,
    read: "वाचण्यासाठी साइन इन करा",
    signIn: "Google ने साइन इन करा",
    committee: "समिती: ऑफिसमध्ये उघडा",
    open: "सर्वांसाठी खुले: पेवेचे व्यवसाय, नंबर, रक्तदाते आणि सरकारी योजना.",
    taken: "घेतली",
    chip: "पेवे सूचना",
    push: { title: "नवी पेवे सूचना", body: "वाचण्यासाठी उघडा." },
  },
  ur: {
    title: "پیوے کے اعلانات پیوے کے ارکان کے لیے ہیں",
    line: "انتقال، شادی، تقریبات، خبریں اور پیوے کے باقی اعلانات ارکان کے لیے کھلتے ہیں۔ Google سے سائن اِن کیجیے۔ نئے ہیں تو کمیٹی ایک بار ہاں کہے گی۔",
    fresh: (n) => (n === 1 ? "1 نیا پیوے اعلان" : `${n} نئے پیوے اعلانات`),
    up: (n) => (n === 1 ? "بورڈ پر 1 پیوے اعلان" : `بورڈ پر ${n} پیوے اعلانات`),
    read: "پڑھنے کے لیے سائن اِن کیجیے",
    signIn: "Google سے سائن اِن کیجیے",
    committee: "کمیٹی: دفتر میں کھولیے",
    open: "سب کے لیے کھلے: پیوے کے کاروبار، نمبر، خون دینے والے اور سرکاری یوجنا۔",
    taken: "لی جا چکی",
    chip: "پیوے اعلانات",
    push: { title: "نیا پیوے اعلان", body: "پڑھنے کے لیے کھولیے۔" },
  },
  ar: {
    title: "إعلانات بيوي لأعضاء بيوي",
    line: "الوفيات والأعراس والمناسبات والأخبار وسائر إعلانات بيوي تُفتح للأعضاء. سجّل الدخول بحساب Google. إن كنت جديدًا، توافق اللجنة مرة واحدة.",
    fresh: (n) => (n === 1 ? "إعلان جديد من بيوي" : `إعلانات جديدة من بيوي: ${n}`),
    up: (n) => `إعلانات بيوي على اللوحة: ${n}`,
    read: "سجّل الدخول للقراءة",
    signIn: "سجّل الدخول بحساب Google",
    committee: "اللجنة: افتحوها في المكتب",
    open: "مفتوحة للجميع: أعمال بيوي، والأرقام، ومتبرعو الدم، والبرامج الحكومية.",
    taken: "محجوز",
    chip: "إعلانات بيوي",
    push: { title: "إعلان جديد من بيوي", body: "افتحه للقراءة." },
  },
};
