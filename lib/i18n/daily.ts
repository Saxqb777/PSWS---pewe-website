import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The Namaz times and Bus timings pages in five languages. The names of the prayers and the towns stay as they are said. */
export interface DailyText {
  namaz: { eyebrow: string; title: string; titleEm: string; next: string; in: (left: string) => string; note: string; guide: Guide };
  bus: {
    eyebrow: string;
    title: string;
    titleEm: string;
    next: string;
    to: string;
    tomorrow: string;
    all: string;
    depot: string;
    call: string;
    note: string;
    guide: Guide;
  };
}

export const DAILY: Record<Lang, DailyText> = {
  en: {
    namaz: {
      eyebrow: "Namaz times · Namaz ka waqt",
      title: "Namaz",
      titleEm: "times",
      next: "Next namaz",
      in: (l) => `in ${l}`,
      note: "Start times are worked out for Pewe from the sun. Where the masjid board gives a jamaat time, it is shown first.",
      guide: {
        title: "How to use Namaz times",
        steps: [
          "The next namaz is at the top, with how long is left.",
          "Below are all five for today, with sunrise, and Jumu'ah on Fridays.",
          "In Ramadan, Sehri and Iftar times are shown too.",
          "Tap Share on WhatsApp to send the times to your family.",
        ],
      },
    },
    bus: {
      eyebrow: "Bus timings · ST bus ka time",
      title: "Bus",
      titleEm: "timings",
      next: "Next bus from Pewe",
      to: "to",
      tomorrow: "tomorrow morning",
      all: "All buses",
      depot: "Guhagar ST bus depot",
      call: "Call",
      note: "The Lal Pari, the red ST bus, as the office was given the times. Buses via Pangari halt there for the night. Please check with the depot on holidays.",
      guide: {
        title: "How to use Bus timings",
        steps: [
          "The next bus to Guhagar and to Chiplun is at the top.",
          "Below is every bus in a day, both ways.",
          "Not sure? Tap Call to ring the Guhagar bus depot.",
          "Tap Share on WhatsApp to send the times to someone travelling.",
        ],
      },
    },
  },
  hn: {
    namaz: {
      eyebrow: "Namaz ka waqt",
      title: "Namaz ka",
      titleEm: "waqt",
      next: "Agli namaz",
      in: (l) => `${l} mein`,
      note: "Shuru ka waqt Pewe ke liye suraj se nikala gaya hai. Masjid ke board par jamaat ka waqt ho to pehle woh dikhta hai.",
      guide: {
        title: "Namaz ka waqt kaise dekhein",
        steps: [
          "Agli namaz upar hai, aur kitna waqt baaki hai.",
          "Neeche aaj ki paanchon namaz, suraj nikalne ka waqt, aur Jumme ko Jumu'ah.",
          "Ramzan mein Sehri aur Iftar ka waqt bhi dikhta hai.",
          "'WhatsApp par bhejiye' dabaiye, ghar walon ko bhejne ke liye.",
        ],
      },
    },
    bus: {
      eyebrow: "ST bus ka time",
      title: "Bus ka",
      titleEm: "time",
      next: "Pewe se agli bus",
      to: "",
      tomorrow: "kal subah",
      all: "Saari buses",
      depot: "Guhagar ST bus depot",
      call: "Call",
      note: "Lal Pari, laal ST bus, jaise office ko time diya gaya. Pangari wali buses raat ko wahin rukti hain. Chhutti ke din depot se poochh lijiye.",
      guide: {
        title: "Bus ka time kaise dekhein",
        steps: [
          "Guhagar aur Chiplun ki agli bus upar hai.",
          "Neeche din ki saari buses, dono taraf.",
          "Pakka nahin? 'Call' dabaiye, Guhagar depot ko phone lagega.",
          "'WhatsApp par bhejiye' dabaiye, safar karne wale ko bhejne ke liye.",
        ],
      },
    },
  },
  hi: {
    namaz: {
      eyebrow: "नमाज़ का वक़्त",
      title: "नमाज़ का",
      titleEm: "वक़्त",
      next: "अगली नमाज़",
      in: (l) => `${l} में`,
      note: "शुरू का वक़्त पेवे के लिए सूरज से निकाला गया है। मस्जिद के बोर्ड पर जमात का वक़्त हो तो पहले वह दिखता है।",
      guide: {
        title: "नमाज़ का वक़्त कैसे देखें",
        steps: [
          "अगली नमाज़ ऊपर है, और कितना वक़्त बाक़ी है।",
          "नीचे आज की पाँचों नमाज़, सूरज निकलने का वक़्त, और जुमे को जुमा।",
          "रमज़ान में सहरी और इफ़्तार का वक़्त भी दिखता है।",
          "'व्हाट्सऐप पर भेजिए' दबाइए, घरवालों को भेजने के लिए।",
        ],
      },
    },
    bus: {
      eyebrow: "एसटी बस का समय",
      title: "बस का",
      titleEm: "समय",
      next: "पेवे से अगली बस",
      to: "",
      tomorrow: "कल सुबह",
      all: "सारी बसें",
      depot: "गुहागर एसटी बस डिपो",
      call: "कॉल",
      note: "लाल परी, लाल एसटी बस, जैसा दफ़्तर को समय दिया गया। पांगारी वाली बसें रात को वहीं रुकती हैं। छुट्टी के दिन डिपो से पूछ लीजिए।",
      guide: {
        title: "बस का समय कैसे देखें",
        steps: [
          "गुहागर और चिपलूण की अगली बस ऊपर है।",
          "नीचे दिन की सारी बसें, दोनों तरफ़।",
          "पक्का नहीं? 'कॉल' दबाइए, गुहागर डिपो को फ़ोन लगेगा।",
          "'व्हाट्सऐप पर भेजिए' दबाइए, सफ़र करने वाले को भेजने के लिए।",
        ],
      },
    },
  },
  mr: {
    namaz: {
      eyebrow: "नमाजच्या वेळा",
      title: "नमाजच्या",
      titleEm: "वेळा",
      next: "पुढील नमाज",
      in: (l) => `${l} मध्ये`,
      note: "सुरुवातीच्या वेळा पेवेसाठी सूर्यावरून काढल्या आहेत. मशिदीच्या फलकावर जमातची वेळ असल्यास ती आधी दिसते.",
      guide: {
        title: "नमाजच्या वेळा कशा पाहाव्या",
        steps: [
          "पुढील नमाज वर आहे, आणि किती वेळ बाकी आहे.",
          "खाली आजच्या पाचही नमाज, सूर्योदय, आणि शुक्रवारी जुमा.",
          "रमजानमध्ये सहरी आणि इफ्तारच्या वेळाही दिसतात.",
          "कुटुंबाला पाठवण्यासाठी 'व्हॉट्सॲपवर पाठवा' दाबा.",
        ],
      },
    },
    bus: {
      eyebrow: "एसटी बसच्या वेळा",
      title: "बसच्या",
      titleEm: "वेळा",
      next: "पेवेतून पुढील बस",
      to: "",
      tomorrow: "उद्या सकाळी",
      all: "सर्व बस",
      depot: "गुहागर एसटी बस आगार",
      call: "कॉल",
      note: "लाल परी, लाल एसटी बस, कार्यालयाला दिलेल्या वेळांप्रमाणे. पांगारीमार्गे जाणाऱ्या बस रात्री तिथेच थांबतात. सुट्टीच्या दिवशी आगाराला विचारा.",
      guide: {
        title: "बसच्या वेळा कशा पाहाव्या",
        steps: [
          "गुहागर आणि चिपळूणची पुढील बस वर आहे.",
          "खाली दिवसातील सर्व बस, दोन्ही बाजूंनी.",
          "खात्री नाही? 'कॉल' दाबा, गुहागर आगाराला फोन लागेल.",
          "प्रवास करणाऱ्याला पाठवण्यासाठी 'व्हॉट्सॲपवर पाठवा' दाबा.",
        ],
      },
    },
  },
  ur: {
    namaz: {
      eyebrow: "نماز کے اوقات",
      title: "نماز کے",
      titleEm: "اوقات",
      next: "اگلی نماز",
      in: (l) => `${l} میں`,
      note: "شروع کا وقت پیوے کے لیے سورج سے نکالا گیا ہے۔ مسجد کے بورڈ پر جماعت کا وقت ہو تو پہلے وہ دکھتا ہے۔",
      guide: {
        title: "نماز کے اوقات کیسے دیکھیں",
        steps: [
          "اگلی نماز اوپر ہے، اور کتنا وقت باقی ہے۔",
          "نیچے آج کی پانچوں نمازیں، طلوع آفتاب، اور جمعہ کو جمعہ۔",
          "رمضان میں سحری اور افطار کا وقت بھی دکھتا ہے۔",
          "'واٹس ایپ پر بھیجیں' دبائیں، گھر والوں کو بھیجنے کے لیے۔",
        ],
      },
    },
    bus: {
      eyebrow: "ایس ٹی بس کا وقت",
      title: "بس کا",
      titleEm: "وقت",
      next: "پیوے سے اگلی بس",
      to: "",
      tomorrow: "کل صبح",
      all: "ساری بسیں",
      depot: "گوہاگر ایس ٹی بس ڈپو",
      call: "کال",
      note: "لال پری، لال ایس ٹی بس، جیسا دفتر کو وقت دیا گیا۔ پانگاری والی بسیں رات کو وہیں رکتی ہیں۔ چھٹی کے دن ڈپو سے پوچھ لیں۔",
      guide: {
        title: "بس کا وقت کیسے دیکھیں",
        steps: [
          "گوہاگر اور چپلون کی اگلی بس اوپر ہے۔",
          "نیچے دن کی ساری بسیں، دونوں طرف۔",
          "پکا نہیں؟ 'کال' دبائیں، گوہاگر ڈپو کو فون لگے گا۔",
          "'واٹس ایپ پر بھیجیں' دبائیں، سفر کرنے والے کو بھیجنے کے لیے۔",
        ],
      },
    },
  },
  ar: {
    namaz: {
      eyebrow: "مواقيت الصلاة",
      title: "مواقيت",
      titleEm: "الصلاة",
      next: "الصلاة القادمة",
      in: (l) => `بعد ${l}`,
      note: "أوقات البداية محسوبة لبيوي من موقع الشمس. وإذا كانت لوحة المسجد تذكر وقت الجماعة، فإنه يظهر أولًا.",
      guide: {
        title: "كيف تستخدم مواقيت الصلاة",
        steps: [
          "الصلاة القادمة في الأعلى، مع الوقت المتبقي.",
          "في الأسفل الصلوات الخمس لهذا اليوم، مع الشروق، والجمعة يوم الجمعة.",
          "في رمضان تظهر أيضًا أوقات السحور والإفطار.",
          "اضغط 'أرسل عبر واتساب' لإرسال المواقيت إلى عائلتك.",
        ],
      },
    },
    bus: {
      eyebrow: "مواعيد حافلات إس تي",
      title: "مواعيد",
      titleEm: "الحافلات",
      next: "الحافلة القادمة من بيوي",
      to: "إلى",
      tomorrow: "صباح الغد",
      all: "كل الحافلات",
      depot: "محطة حافلات إس تي في غوهاغار",
      call: "اتصل",
      note: "لال باري، حافلة إس تي الحمراء، حسب المواعيد التي أُعطيت للمكتب. الحافلات التي تمر عبر بانغاري تبيت هناك ليلًا. يرجى السؤال في المحطة أيام العطل.",
      guide: {
        title: "كيف تستخدم مواعيد الحافلات",
        steps: [
          "الحافلة القادمة إلى غوهاغار وإلى تشيبلون في الأعلى.",
          "في الأسفل كل حافلات اليوم، في الاتجاهين.",
          "لست متأكدًا؟ اضغط 'اتصل' للاتصال بمحطة حافلات غوهاغار.",
          "اضغط 'أرسل عبر واتساب' لإرسال المواعيد إلى من يسافر.",
        ],
      },
    },
  },
};

/** "Share on WhatsApp" in each language, for a page's own link. */
export const SHARE: Record<Lang, string> = {
  en: "Share on WhatsApp",
  hn: "WhatsApp par bhejiye",
  hi: "व्हाट्सऐप पर भेजिए",
  mr: "व्हॉट्सॲपवर पाठवा",
  ur: "واٹس ایپ پر بھیجیں",
  ar: "أرسل عبر واتساب",
};
