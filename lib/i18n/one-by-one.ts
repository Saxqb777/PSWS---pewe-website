import type { Lang } from "@/lib/lang";

/** The places the front page walks through one at a time, in order. */
export const ONE_KEYS = ["news", "rates", "board", "business", "numbers", "chat", "history", "cricket", "music", "learn", "walk", "property"] as const;
export type OneKey = (typeof ONE_KEYS)[number];

/**
 * The words of "One by one" (the front page's sixth part), in five
 * languages: each place's line, and the few labels its live cards add.
 * The places' names come from lib/nav.ts, the music line and the rates'
 * labels from the words the page already has.
 */
export interface OneWords {
  title: string;
  lead: string;
  skip: string;
  open: string;
  lines: Record<Exclude<OneKey, "music">, string>;
  office: string;
  noNews: string;
  boardUp: (n: number) => string;
  marriages: string;
  addBusiness: string;
  numbersIn: string;
  nextMatch: string;
  noMatch: string;
  guessOpen: string;
  zakatHow: string;
}

export const ONE: Record<Lang, OneWords> = {
  en: {
    title: "All of Pewe, one by one",
    lead: "Keep scrolling: each place takes its turn. Tap any of them.",
    skip: "Skip ahead",
    open: "Open",
    lines: {
      news: "Local news, the papers and the office's notices.",
      rates: "Gold, Gulf money and petrol, checked every morning.",
      board: "Posts, marriages, jobs and help, put up by Pewe.",
      business: "Shops and services run by Pewe's own people.",
      numbers: "Every number Pewe needs, in one list.",
      chat: "Talk with all of Pewe in one place.",
      history: "Pewe's story from 1497 to today.",
      cricket: "Today's matches, live scores and the winner guess.",
      learn: "English, Arabic and games for children.",
      walk: "Count your steps on a walk around Pewe.",
      property: "Guntha, acre and land rates.",
    },
    office: "Office",
    noNews: "No news yet today.",
    boardUp: (n) => `${n} posts up now`,
    marriages: "Marriage dates",
    addBusiness: "Add your business",
    numbersIn: "numbers in the list",
    nextMatch: "Next match",
    noMatch: "No India match today.",
    guessOpen: "Guess the winner: open",
    zakatHow: "How Zakat works",
  },
  hn: {
    title: "Poora Pewe, ek ek karke",
    lead: "Scroll karte rahiye: har cheez apni baari par aati hai. Kisi par bhi tap kijiye.",
    skip: "Aage badhiye",
    open: "Kholiye",
    lines: {
      news: "Guhagar ki khabar, akhbaar aur office ke elaan.",
      rates: "Sona, Gulf ka paisa aur petrol, roz subah.",
      board: "Post, shaadi, naukri aur madad, Pewe ki taraf se.",
      business: "Pewe ke apne logon ki dukaan aur kaam.",
      numbers: "Pewe ke saare zaroori number, ek jagah.",
      chat: "Poore Pewe se ek jagah baat kijiye.",
      history: "1497 se aaj tak Pewe ki kahani.",
      cricket: "Aaj ke match, live score aur jeet ka andaaza.",
      learn: "English, Arabi aur bachchon ke khel.",
      walk: "Pewe mein sair par apne kadam giniye.",
      property: "Guntha, acre aur zameen ke bhaav.",
    },
    office: "Office",
    noNews: "Aaj abhi koi khabar nahin.",
    boardUp: (n) => `${n} post abhi lage hain`,
    marriages: "Shaadi ki tareekhen",
    addBusiness: "Apna kaarobaar daaliye",
    numbersIn: "number list mein",
    nextMatch: "Agla match",
    noMatch: "Aaj India ka match nahin.",
    guessOpen: "Jeet ka andaaza: khula hai",
    zakatHow: "Zakat kaise pahunchti hai",
  },
  hi: {
    title: "पूरा पेवे, एक-एक करके",
    lead: "स्क्रॉल करते रहिए: हर चीज़ अपनी बारी पर आती है। किसी पर भी टैप कीजिए।",
    skip: "आगे बढ़िए",
    open: "खोलिए",
    lines: {
      news: "गुहागर की ख़बरें, अख़बार और दफ़्तर की सूचनाएँ।",
      rates: "सोना, खाड़ी का पैसा और पेट्रोल, हर सुबह।",
      board: "पोस्ट, शादी, नौकरी और मदद, पेवे की ओर से।",
      business: "पेवे के अपने लोगों की दुकानें और काम।",
      numbers: "पेवे के सारे ज़रूरी नंबर, एक जगह।",
      chat: "पूरे पेवे से एक जगह बात कीजिए।",
      history: "1497 से आज तक पेवे की कहानी।",
      cricket: "आज के मैच, लाइव स्कोर और जीत का अंदाज़ा।",
      learn: "अंग्रेज़ी, अरबी और बच्चों के खेल।",
      walk: "पेवे में सैर पर अपने क़दम गिनिए।",
      property: "गुंठा, एकड़ और ज़मीन के भाव।",
    },
    office: "दफ़्तर",
    noNews: "आज अभी कोई ख़बर नहीं।",
    boardUp: (n) => `${n} पोस्ट अभी लगी हैं`,
    marriages: "शादी की तारीख़ें",
    addBusiness: "अपना कारोबार डालिए",
    numbersIn: "नंबर सूची में",
    nextMatch: "अगला मैच",
    noMatch: "आज भारत का मैच नहीं।",
    guessOpen: "जीत का अंदाज़ा: खुला है",
    zakatHow: "ज़कात कैसे पहुँचती है",
  },
  mr: {
    title: "संपूर्ण पेवे, एकेक करून",
    lead: "स्क्रोल करत राहा: प्रत्येक गोष्ट तिच्या पाळीवर येते. कशावरही टॅप करा.",
    skip: "पुढे चला",
    open: "उघडा",
    lines: {
      news: "गुहागरच्या बातम्या, वृत्तपत्रे आणि कार्यालयाच्या सूचना.",
      rates: "सोने, आखाती पैसा आणि पेट्रोल, रोज सकाळी.",
      board: "पोस्ट, लग्न, नोकऱ्या आणि मदत, पेवेकडून.",
      business: "पेवेच्या स्वतःच्या लोकांची दुकाने आणि सेवा.",
      numbers: "पेवेला लागणारे सर्व नंबर, एकाच ठिकाणी.",
      chat: "संपूर्ण पेवेशी एकाच ठिकाणी बोला.",
      history: "1497 पासून आजपर्यंत पेवेची कहाणी.",
      cricket: "आजचे सामने, लाइव्ह स्कोअर आणि विजेत्याचा अंदाज.",
      learn: "इंग्रजी, अरबी आणि मुलांचे खेळ.",
      walk: "पेवेत फिरताना आपली पावले मोजा.",
      property: "गुंठा, एकर आणि जमिनीचे भाव.",
    },
    office: "कार्यालय",
    noNews: "आज अजून बातमी नाही.",
    boardUp: (n) => `${n} पोस्ट सध्या लागल्या आहेत`,
    marriages: "लग्नाच्या तारखा",
    addBusiness: "तुमचा व्यवसाय टाका",
    numbersIn: "नंबर यादीत",
    nextMatch: "पुढचा सामना",
    noMatch: "आज भारताचा सामना नाही.",
    guessOpen: "विजेत्याचा अंदाज: सुरू आहे",
    zakatHow: "जकात कशी पोहोचते",
  },
  ur: {
    title: "پورا پیوے، ایک ایک کرکے",
    lead: "اسکرول کرتے رہیے: ہر چیز اپنی باری پر آتی ہے۔ کسی پر بھی ٹیپ کیجیے۔",
    skip: "آگے بڑھیے",
    open: "کھولیے",
    lines: {
      news: "گوہاگر کی خبریں، اخبار اور دفتر کے اعلان۔",
      rates: "سونا، خلیج کا پیسہ اور پیٹرول، ہر صبح۔",
      board: "پوسٹ، شادی، نوکری اور مدد، پیوے کی طرف سے۔",
      business: "پیوے کے اپنے لوگوں کی دکانیں اور کام۔",
      numbers: "پیوے کے سارے ضروری نمبر، ایک جگہ۔",
      chat: "پورے پیوے سے ایک جگہ بات کیجیے۔",
      history: "1497 سے آج تک پیوے کی کہانی۔",
      cricket: "آج کے میچ، لائیو اسکور اور جیت کا اندازہ۔",
      learn: "انگریزی، عربی اور بچوں کے کھیل۔",
      walk: "پیوے میں سیر پر اپنے قدم گنیے۔",
      property: "گنٹھا، ایکڑ اور زمین کے بھاؤ۔",
    },
    office: "دفتر",
    noNews: "آج ابھی کوئی خبر نہیں۔",
    boardUp: (n) => `${n} پوسٹ ابھی لگی ہیں`,
    marriages: "شادی کی تاریخیں",
    addBusiness: "اپنا کاروبار ڈالیں",
    numbersIn: "نمبر فہرست میں",
    nextMatch: "اگلا میچ",
    noMatch: "آج انڈیا کا میچ نہیں۔",
    guessOpen: "جیت کا اندازہ: کھلا ہے",
    zakatHow: "زکوٰۃ کیسے پہنچتی ہے",
  },
  ar: {
    title: "كل بيوي، واحدًا تلو الآخر",
    lead: "تابع التمرير: كل قسم يأتي دوره. اضغط على أي منها.",
    skip: "تخطَّ إلى الأمام",
    open: "افتح",
    lines: {
      news: "الأخبار المحلية والصحف وإعلانات المكتب.",
      rates: "الذهب وعملات الخليج والبنزين، تُراجع كل صباح.",
      board: "منشورات وزواج ووظائف ومساعدة، ينشرها أهل بيوي.",
      business: "محلات وخدمات يديرها أهل بيوي أنفسهم.",
      numbers: "كل رقم تحتاجه بيوي، في قائمة واحدة.",
      chat: "تحدث مع كل بيوي في مكان واحد.",
      history: "قصة بيوي من 1497 إلى اليوم.",
      cricket: "مباريات اليوم والنتائج المباشرة وتوقع الفائز.",
      learn: "الإنجليزية والعربية وألعاب للأطفال.",
      walk: "عُدّ خطواتك في نزهة حول بيوي.",
      property: "الغونثا والإيكر وأسعار الأراضي.",
    },
    office: "المكتب",
    noNews: "لا أخبار بعد اليوم.",
    boardUp: (n) =>
      `${n === 0 ? "لا منشورات" : n === 1 ? "منشور واحد" : n === 2 ? "منشوران" : n <= 10 ? `${n} منشورات` : `${n} منشورًا`} على اللوحة الآن`,
    marriages: "مواعيد الزواج",
    addBusiness: "أضف نشاطك التجاري",
    numbersIn: "عدد الأرقام في القائمة",
    nextMatch: "المباراة القادمة",
    noMatch: "لا مباراة للهند اليوم.",
    guessOpen: "توقع الفائز: مفتوح",
    zakatHow: "كيف تعمل الزكاة",
  },
};
