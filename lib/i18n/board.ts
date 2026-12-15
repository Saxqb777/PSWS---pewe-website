import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The notice board page and its post cards in five languages. What people wrote in their posts stays as they wrote it. */
export interface BoardText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  send: string;
  news: string;
  /** the section buttons at the top */
  jump: { announce: string; calendar: string; jobs: string; graduates: string; market: string; help: string; directory: string };
  /** the section titles */
  h2: { announce: string; calendar: string; jobs: string; graduates: string; market: string; help: string; directory: string };
  year: string;
  counts: { marriages: string; deaths: string; graduates: string; doctors: string; note: string };
  empty: string;
  emptyCheck: string;
  calendarLine: string;
  putUp: string;
  jobsLine: string;
  numbersLine: (n: number) => string;
  openNumbers: string;
  sendNumber: string;
  card: {
    sentBy: string;
    share: string;
    askOffice: string;
    openPdf: string;
    funeral: string;
    where: string;
    ground: string;
    apply: string;
    bloodGroup: string;
    taken: string;
    free: string;
  };
  guide: Guide;
}

export const BOARD: Record<Lang, BoardText> = {
  en: {
    eyebrow: "Pewe board · Gaon ka notice board",
    title: "Pewe",
    titleEm: "notice board",
    lead: "Marriages, deaths, functions, jobs, graduates, things for sale and useful numbers, in one place. Anyone can send a post. A committee member checks it before it is shown.",
    send: "Send a post",
    news: "News",
    jump: { announce: "Announcements", calendar: "Marriage dates", jobs: "Jobs", graduates: "Graduates", market: "Buy, sell, lost", help: "Schemes, blood donors", directory: "Numbers" },
    h2: { announce: "Announcements", calendar: "Marriage dates", jobs: "Jobs", graduates: "Graduates", market: "Buy, sell, lost and found", help: "Schemes, scholarships and blood donors", directory: "Useful numbers" },
    year: "This year in Pewe",
    counts: { marriages: "Marriages", deaths: "Deaths", graduates: "Graduates", doctors: "Doctors from Pewe", note: "Counted from what is sent to the board." },
    empty: "Nothing here yet.",
    emptyCheck: "A committee member checks every post before it is shown.",
    calendarLine: "Tap a free date to put up a marriage. Red dates are already taken: only one marriage is put up for each day, so dates do not clash.",
    putUp: "Put up a marriage",
    jobsLine: "Looking for work? Send a post with your CV; only the committee sees the CV. Making a CV? Keep it to one page: your name and number, what you studied, where you have worked, what you can do. A photo of a neat handwritten page is fine.",
    numbersLine: (n) => `${n ? `All ${n} of Pewe's numbers are` : "Pewe's numbers are"} on one page, each with a Call and a WhatsApp button: the Gram Panchayat, the doctor, electricity, the bus depot, transport and services.`,
    openNumbers: "Open Pewe numbers",
    sendNumber: "Send a number",
    card: { sentBy: "Sent by", share: "Share on WhatsApp", askOffice: "Ask the office:", openPdf: "Open the PDF", funeral: "Funeral (janaza)", where: "Where", ground: "Ground", apply: "Apply", bloodGroup: "Blood group", taken: "taken", free: "free, put up a marriage" },
    guide: {
      title: "How to use the notice board",
      steps: [
        "Scroll down, or tap a section at the top: announcements, marriage dates, jobs and more.",
        "Tap the number on a post to call, or WhatsApp to send a message.",
        "Planning a marriage? Under Marriage dates, tap a free date to put it up.",
        "To put up anything else, tap Send a post. A committee member checks it first.",
        "Tap Share on WhatsApp under a post to send it to your family group.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe board · Gaon ka notice board",
    title: "Pewe ka",
    titleEm: "notice board",
    lead: "Shaadi, inteqal, function, naukri, pass hone wale, bechne ki cheezein aur zaroori number, ek jagah. Koi bhi post bhej sakta hai. Dikhane se pehle committee ka ek member dekhta hai.",
    send: "Post bhejiye",
    news: "Khabar",
    jump: { announce: "Elaan", calendar: "Shaadi ki tareekhen", jobs: "Naukri", graduates: "Pass hue", market: "Khareed, bech, khoya", help: "Yojana, blood donor", directory: "Number" },
    h2: { announce: "Elaan", calendar: "Shaadi ki tareekhen", jobs: "Naukri", graduates: "Pass hue", market: "Khareed, bech, khoya aur mila", help: "Yojana, scholarship aur blood donor", directory: "Zaroori number" },
    year: "Is saal Pewe mein",
    counts: { marriages: "Shaadiyan", deaths: "Inteqal", graduates: "Pass hue", doctors: "Pewe ke doctor", note: "Board par aayi jaankari se gine gaye." },
    empty: "Abhi yahan kuch nahin hai.",
    emptyCheck: "Har post dikhane se pehle committee ka ek member dekhta hai.",
    calendarLine: "Shaadi lagane ke liye khaali tareekh dabaiye. Laal tareekhen le li gayi hain: ek din mein ek hi shaadi lagti hai, taaki tareekhen na takraayein.",
    putUp: "Shaadi lagaiye",
    jobsLine: "Kaam dhoondh rahe hain? Apne CV ke saath post bhejiye; CV sirf committee dekhti hai. CV bana rahe hain? Ek page rakhiye: naam aur number, kya padha, kahan kaam kiya, kya kar sakte hain. Saaf haath se likhe page ki photo bhi chalegi.",
    numbersLine: (n) => `${n ? `Pewe ke saare ${n} number` : "Pewe ke number"} ek page par hain, har ek par Call aur WhatsApp ka button: Gram Panchayat, doctor, bijli, bus depot, gaadi aur kaam wale.`,
    openNumbers: "Pewe ke number kholiye",
    sendNumber: "Number bhejiye",
    card: { sentBy: "Bheja", share: "WhatsApp par bhejiye", askOffice: "Office se poochhiye:", openPdf: "PDF kholiye", funeral: "Janaza", where: "Kahan", ground: "Maidaan", apply: "Apply", bloodGroup: "Blood group", taken: "le li gayi", free: "khaali, shaadi lagaiye" },
    guide: {
      title: "Notice board kaise use karein",
      steps: [
        "Neeche scroll kijiye, ya upar koi hissa dabaiye: elaan, shaadi ki tareekhen, naukri aur aur bhi.",
        "Post par number dabaiye call ke liye, ya WhatsApp message ke liye.",
        "Shaadi hai? 'Shaadi ki tareekhen' mein khaali tareekh dabaiye.",
        "Kuch aur lagana ho to 'Post bhejiye' dabaiye. Pehle committee ka ek member dekhega.",
        "Post ke neeche 'WhatsApp par bhejiye' dabaiye, apne family group mein bhejne ke liye.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे बोर्ड · गाँव का सूचना पट",
    title: "पेवे का",
    titleEm: "सूचना पट",
    lead: "शादी, इंतक़ाल, समारोह, नौकरी, पास होने वाले, बेचने की चीज़ें और ज़रूरी नंबर, एक जगह। कोई भी पोस्ट भेज सकता है। दिखाने से पहले कमेटी का एक सदस्य देखता है।",
    send: "पोस्ट भेजिए",
    news: "ख़बरें",
    jump: { announce: "ऐलान", calendar: "शादी की तारीख़ें", jobs: "नौकरी", graduates: "पास हुए", market: "ख़रीद, बेच, खोया", help: "योजना, रक्तदाता", directory: "नंबर" },
    h2: { announce: "ऐलान", calendar: "शादी की तारीख़ें", jobs: "नौकरी", graduates: "पास हुए", market: "ख़रीद, बेच, खोया और मिला", help: "योजना, छात्रवृत्ति और रक्तदाता", directory: "ज़रूरी नंबर" },
    year: "इस साल पेवे में",
    counts: { marriages: "शादियाँ", deaths: "इंतक़ाल", graduates: "पास हुए", doctors: "पेवे के डॉक्टर", note: "बोर्ड पर आई जानकारी से गिने गए।" },
    empty: "अभी यहाँ कुछ नहीं है।",
    emptyCheck: "हर पोस्ट दिखाने से पहले कमेटी का एक सदस्य देखता है।",
    calendarLine: "शादी लगाने के लिए ख़ाली तारीख़ दबाइए। लाल तारीख़ें ली जा चुकी हैं: एक दिन में एक ही शादी लगाई जाती है, ताकि तारीख़ें न टकराएँ।",
    putUp: "शादी लगाइए",
    jobsLine: "काम ढूँढ रहे हैं? अपने CV के साथ पोस्ट भेजिए; CV सिर्फ़ कमेटी देखती है। CV बना रहे हैं? एक पेज रखिए: नाम और नंबर, क्या पढ़ा, कहाँ काम किया, क्या कर सकते हैं। साफ़ हाथ से लिखे पेज की फ़ोटो भी चलेगी।",
    numbersLine: (n) => `${n ? `पेवे के सारे ${n} नंबर` : "पेवे के नंबर"} एक पेज पर हैं, हर एक पर कॉल और व्हाट्सऐप का बटन: ग्राम पंचायत, डॉक्टर, बिजली, बस डिपो, गाड़ी और सेवाएँ।`,
    openNumbers: "पेवे के नंबर खोलिए",
    sendNumber: "नंबर भेजिए",
    card: { sentBy: "भेजने वाले", share: "व्हाट्सऐप पर भेजिए", askOffice: "दफ़्तर से पूछिए:", openPdf: "PDF खोलिए", funeral: "जनाज़ा", where: "कहाँ", ground: "मैदान", apply: "आवेदन", bloodGroup: "ब्लड ग्रुप", taken: "ली जा चुकी", free: "ख़ाली, शादी लगाइए" },
    guide: {
      title: "सूचना पट कैसे इस्तेमाल करें",
      steps: [
        "नीचे स्क्रॉल कीजिए, या ऊपर कोई हिस्सा दबाइए: ऐलान, शादी की तारीख़ें, नौकरी और भी।",
        "पोस्ट पर नंबर दबाइए कॉल के लिए, या व्हाट्सऐप संदेश के लिए।",
        "शादी है? 'शादी की तारीख़ें' में ख़ाली तारीख़ दबाइए।",
        "कुछ और लगाना हो तो 'पोस्ट भेजिए' दबाइए। पहले कमेटी का एक सदस्य देखेगा।",
        "पोस्ट के नीचे 'व्हाट्सऐप पर भेजिए' दबाइए, अपने परिवार के ग्रुप में भेजने के लिए।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे फलक · गावचा सूचना फलक",
    title: "पेवेचा",
    titleEm: "सूचना फलक",
    lead: "लग्न, निधन, कार्यक्रम, नोकऱ्या, उत्तीर्ण झालेले, विकायच्या वस्तू आणि महत्त्वाचे नंबर, एकाच ठिकाणी. कोणीही पोस्ट पाठवू शकतो. दाखवण्यापूर्वी समितीचा एक सदस्य तपासतो.",
    send: "पोस्ट पाठवा",
    news: "बातम्या",
    jump: { announce: "घोषणा", calendar: "लग्नाच्या तारखा", jobs: "नोकऱ्या", graduates: "उत्तीर्ण", market: "खरेदी, विक्री, हरवले", help: "योजना, रक्तदाते", directory: "नंबर" },
    h2: { announce: "घोषणा", calendar: "लग्नाच्या तारखा", jobs: "नोकऱ्या", graduates: "उत्तीर्ण झालेले", market: "खरेदी, विक्री, हरवले आणि सापडले", help: "योजना, शिष्यवृत्ती आणि रक्तदाते", directory: "महत्त्वाचे नंबर" },
    year: "या वर्षी पेवेत",
    counts: { marriages: "लग्ने", deaths: "निधन", graduates: "उत्तीर्ण", doctors: "पेवेचे डॉक्टर", note: "फलकावर आलेल्या माहितीवरून मोजले." },
    empty: "अजून इथे काही नाही.",
    emptyCheck: "प्रत्येक पोस्ट दाखवण्यापूर्वी समितीचा एक सदस्य तपासतो.",
    calendarLine: "लग्न लावण्यासाठी रिकामी तारीख दाबा. लाल तारखा आधीच घेतल्या आहेत: एका दिवशी एकच लग्न लावले जाते, म्हणजे तारखा जुळत नाहीत.",
    putUp: "लग्न लावा",
    jobsLine: "काम शोधत आहात? तुमच्या CV सह पोस्ट पाठवा; CV फक्त समिती पाहते. CV बनवत आहात? एक पान ठेवा: नाव आणि नंबर, काय शिकलात, कुठे काम केले, काय करू शकता. नीट हाताने लिहिलेल्या पानाचा फोटोही चालेल.",
    numbersLine: (n) => `${n ? `पेवेचे सर्व ${n} नंबर` : "पेवेचे नंबर"} एकाच पानावर आहेत, प्रत्येकावर कॉल आणि व्हॉट्सॲपचे बटण: ग्रामपंचायत, डॉक्टर, वीज, बस आगार, वाहन आणि सेवा.`,
    openNumbers: "पेवेचे नंबर उघडा",
    sendNumber: "नंबर पाठवा",
    card: { sentBy: "पाठवणारे", share: "व्हॉट्सॲपवर पाठवा", askOffice: "कार्यालयाला विचारा:", openPdf: "PDF उघडा", funeral: "जनाजा", where: "कुठे", ground: "मैदान", apply: "अर्ज", bloodGroup: "रक्तगट", taken: "घेतली आहे", free: "रिकामी, लग्न लावा" },
    guide: {
      title: "सूचना फलक कसा वापरावा",
      steps: [
        "खाली स्क्रोल करा, किंवा वरचा एखादा भाग दाबा: घोषणा, लग्नाच्या तारखा, नोकऱ्या आणि बरेच.",
        "कॉल करण्यासाठी पोस्टवरचा नंबर दाबा, किंवा संदेशासाठी व्हॉट्सॲप.",
        "लग्न आहे? 'लग्नाच्या तारखा' मध्ये रिकामी तारीख दाबा.",
        "इतर काही लावायचे असल्यास 'पोस्ट पाठवा' दाबा. आधी समितीचा एक सदस्य तपासेल.",
        "कुटुंबाच्या ग्रुपवर पाठवण्यासाठी पोस्टखालील 'व्हॉट्सॲपवर पाठवा' दाबा.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے بورڈ · گاؤں کا نوٹس بورڈ",
    title: "پیوے کا",
    titleEm: "نوٹس بورڈ",
    lead: "شادی، انتقال، تقریب، نوکری، پاس ہونے والے، بیچنے کی چیزیں اور ضروری نمبر، ایک جگہ۔ کوئی بھی پوسٹ بھیج سکتا ہے۔ دکھانے سے پہلے کمیٹی کا ایک رکن دیکھتا ہے۔",
    send: "پوسٹ بھیجیں",
    news: "خبریں",
    jump: { announce: "اعلان", calendar: "شادی کی تاریخیں", jobs: "نوکری", graduates: "پاس ہوئے", market: "خرید، فروخت، گمشدہ", help: "اسکیم، خون دینے والے", directory: "نمبر" },
    h2: { announce: "اعلان", calendar: "شادی کی تاریخیں", jobs: "نوکری", graduates: "پاس ہوئے", market: "خرید، فروخت، کھویا اور ملا", help: "اسکیم، اسکالرشپ اور خون دینے والے", directory: "ضروری نمبر" },
    year: "اس سال پیوے میں",
    counts: { marriages: "شادیاں", deaths: "انتقال", graduates: "پاس ہوئے", doctors: "پیوے کے ڈاکٹر", note: "بورڈ پر آئی معلومات سے گنے گئے۔" },
    empty: "ابھی یہاں کچھ نہیں ہے۔",
    emptyCheck: "ہر پوسٹ دکھانے سے پہلے کمیٹی کا ایک رکن دیکھتا ہے۔",
    calendarLine: "شادی لگانے کے لیے خالی تاریخ دبائیں۔ لال تاریخیں لی جا چکی ہیں: ایک دن میں ایک ہی شادی لگائی جاتی ہے، تاکہ تاریخیں نہ ٹکرائیں۔",
    putUp: "شادی لگائیں",
    jobsLine: "کام ڈھونڈ رہے ہیں؟ اپنے CV کے ساتھ پوسٹ بھیجیں؛ CV صرف کمیٹی دیکھتی ہے۔ CV بنا رہے ہیں؟ ایک صفحہ رکھیں: نام اور نمبر، کیا پڑھا، کہاں کام کیا، کیا کر سکتے ہیں۔ صاف ہاتھ سے لکھے صفحے کی تصویر بھی چلے گی۔",
    numbersLine: (n) => `${n ? `پیوے کے سارے ${n} نمبر` : "پیوے کے نمبر"} ایک صفحے پر ہیں، ہر ایک پر کال اور واٹس ایپ کا بٹن: گرام پنچایت، ڈاکٹر، بجلی، بس ڈپو، گاڑی اور خدمات۔`,
    openNumbers: "پیوے کے نمبر کھولیں",
    sendNumber: "نمبر بھیجیں",
    card: { sentBy: "بھیجنے والے", share: "واٹس ایپ پر بھیجیں", askOffice: "دفتر سے پوچھیں:", openPdf: "PDF کھولیں", funeral: "جنازہ", where: "کہاں", ground: "میدان", apply: "درخواست", bloodGroup: "بلڈ گروپ", taken: "لی جا چکی", free: "خالی، شادی لگائیں" },
    guide: {
      title: "نوٹس بورڈ کیسے استعمال کریں",
      steps: [
        "نیچے اسکرول کریں، یا اوپر کوئی حصہ دبائیں: اعلان، شادی کی تاریخیں، نوکری اور بھی۔",
        "پوسٹ پر نمبر دبائیں کال کے لیے، یا واٹس ایپ پیغام کے لیے۔",
        "شادی ہے؟ 'شادی کی تاریخیں' میں خالی تاریخ دبائیں۔",
        "کچھ اور لگانا ہو تو 'پوسٹ بھیجیں' دبائیں۔ پہلے کمیٹی کا ایک رکن دیکھے گا۔",
        "پوسٹ کے نیچے 'واٹس ایپ پر بھیجیں' دبائیں، اپنے خاندان کے گروپ میں بھیجنے کے لیے۔",
      ],
    },
  },
  ar: {
    eyebrow: "لوحة بيوي · لوحة إعلانات القرية",
    title: "لوحة إعلانات",
    titleEm: "بيوي",
    lead: "الأعراس، الوفيات، المناسبات، الوظائف، الخريجون، أشياء للبيع وأرقام مفيدة، في مكان واحد. يمكن لأي شخص أن يرسل منشورًا. يراجعه عضو من اللجنة قبل عرضه.",
    send: "أرسل منشورًا",
    news: "الأخبار",
    jump: { announce: "إعلانات", calendar: "مواعيد الأعراس", jobs: "وظائف", graduates: "الخريجون", market: "بيع، شراء، مفقودات", help: "برامج، متبرعو الدم", directory: "أرقام" },
    h2: { announce: "إعلانات", calendar: "مواعيد الأعراس", jobs: "وظائف", graduates: "الخريجون", market: "بيع وشراء، مفقودات وموجودات", help: "البرامج والمنح الدراسية ومتبرعو الدم", directory: "أرقام مفيدة" },
    year: "هذا العام في بيوي",
    counts: { marriages: "الأعراس", deaths: "الوفيات", graduates: "الخريجون", doctors: "أطباء من بيوي", note: "محسوبة مما يُرسل إلى اللوحة." },
    empty: "لا شيء هنا بعد.",
    emptyCheck: "يراجع عضو من اللجنة كل منشور قبل عرضه.",
    calendarLine: "اضغط على تاريخ فارغ لإضافة عرس. التواريخ الحمراء محجوزة: يُعرض عرس واحد فقط في كل يوم، حتى لا تتعارض التواريخ.",
    putUp: "أضف عرسًا",
    jobsLine: "تبحث عن عمل؟ أرسل منشورًا مع سيرتك الذاتية (CV)؛ لا يرى السيرة الذاتية إلا اللجنة. تكتب سيرتك الذاتية؟ اجعلها صفحة واحدة: اسمك ورقمك، ماذا درست، أين عملت، ماذا تستطيع أن تفعل. وتكفي صورة لصفحة مرتبة مكتوبة بخط اليد.",
    numbersLine: (n) => `${n ? `كل أرقام بيوي الـ${n}` : "أرقام بيوي"} في صفحة واحدة، ولكل رقم زر اتصال وزر واتساب: غرام بانتشايات، الطبيب، الكهرباء، موقف الحافلات، المواصلات والخدمات.`,
    openNumbers: "افتح أرقام بيوي",
    sendNumber: "أرسل رقمًا",
    card: { sentBy: "أرسله", share: "شارك على واتساب", askOffice: "اسأل المكتب:", openPdf: "افتح ملف PDF", funeral: "الجنازة", where: "المكان", ground: "الملعب", apply: "التقديم", bloodGroup: "فصيلة الدم", taken: "محجوز", free: "فارغ، أضف عرسًا" },
    guide: {
      title: "كيف تستخدم لوحة الإعلانات",
      steps: [
        "مرّر إلى الأسفل، أو اضغط على قسم في الأعلى: الإعلانات، مواعيد الأعراس، الوظائف وغيرها.",
        "اضغط على الرقم في المنشور للاتصال، أو على واتساب لإرسال رسالة.",
        "تخطط لعرس؟ في «مواعيد الأعراس»، اضغط على تاريخ فارغ لإضافته.",
        "لإضافة أي شيء آخر، اضغط «أرسل منشورًا». يراجعه عضو من اللجنة أولًا.",
        "اضغط «شارك على واتساب» تحت المنشور لترسله إلى مجموعة عائلتك.",
      ],
    },
  },
};
