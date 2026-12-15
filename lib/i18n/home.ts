import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The front page, "Pewe today", in five languages. */
export interface HomeText {
  tiles: { namaz: string; bus: string; board: string; numbers: string; dirham: string; holiday: string; cricket: string; news: string };
  postsUp: (n: number) => string;
  noPosts: string;
  callOrWa: string;
  numbersLine: string;
  tomorrow: string;
  today: string;
  gold10: string;
  noRate: string;
  cricketNone: string;
  newsNone: string;
  boardNow: string;
  seeBoard: string;
  putUp: string;
  marriages: string;
  nothing: string;
  society: string;
  help: string;
  helpLine: string;
  donate: string;
  donateLine: string;
  about: string;
  aboutLine: string;
  village: string;
  guide: Guide;
}

export const HOME: Record<Lang, HomeText> = {
  en: {
    tiles: { namaz: "Next namaz", bus: "Next bus", board: "Notice board", numbers: "Pewe numbers", dirham: "1 UAE dirham", holiday: "Next holiday", cricket: "Cricket", news: "Pewe news" },
    postsUp: (n) => `${n} up now`,
    noPosts: "Put up a post",
    callOrWa: "Call or WhatsApp",
    numbersLine: "Panchayat, doctor, bus, 108",
    tomorrow: "tomorrow",
    today: "Today",
    gold10: "Gold 10 g",
    noRate: "See the rates",
    cricketNone: "India's matches",
    newsNone: "Pewe and the papers",
    boardNow: "On the board now",
    seeBoard: "See the whole notice board",
    putUp: "Put up a post",
    marriages: "Marriage dates",
    nothing: "Nothing on the board yet. Be the first to put up a post.",
    society: "The Society",
    help: "Ask for help",
    helpLine: "Medical, education, ration, an emergency",
    donate: "Donate Zakat",
    donateLine: "Zakat, Sadaqah and village works",
    about: "About PSWS",
    aboutLine: "Pewe Social Welfare Society is the public trust of Village Pewe: it helps families in need, and looks after the village's water, roads and lights.",
    village: "See Pewe in 3D",
    guide: {
      title: "How to use this site",
      steps: [
        "Each box shows today's answer: the next namaz, the next bus, the dirham rate and more. Tap a box to see more.",
        "The bar at the bottom of the screen takes you Home, to the Notice board, to Ask for help and to the Numbers, and opens the Menu.",
        "Need help from the Society? Tap Ask for help.",
        "To give Zakat or a donation, tap Donate at the top.",
        "Choose your language at the top: English, Hinglish, Hindi, Marathi or Urdu.",
        "To keep Pewe on your phone like an app: open the browser menu (⋮) and tap Add to Home screen.",
      ],
    },
  },
  hn: {
    tiles: { namaz: "Agli namaz", bus: "Agli bus", board: "Notice board", numbers: "Pewe ke number", dirham: "1 UAE dirham", holiday: "Agli chhutti", cricket: "Cricket", news: "Pewe ki khabar" },
    postsUp: (n) => `${n} post lage hain`,
    noPosts: "Post daaliye",
    callOrWa: "Call ya WhatsApp",
    numbersLine: "Panchayat, doctor, bus, 108",
    tomorrow: "kal",
    today: "Aaj",
    gold10: "Sona 10 g",
    noRate: "Bhaav dekhiye",
    cricketNone: "India ke match",
    newsNone: "Pewe aur akhbaar",
    boardNow: "Board par abhi",
    seeBoard: "Poora notice board dekhiye",
    putUp: "Post daaliye",
    marriages: "Shaadi ki tareekhen",
    nothing: "Board par abhi kuch nahin. Pehla post aap daaliye.",
    society: "Society",
    help: "Madad maangiye",
    helpLine: "Ilaaj, padhai, ration, emergency",
    donate: "Zakat dijiye",
    donateLine: "Zakat, Sadqa aur gaon ke kaam",
    about: "PSWS ke baare mein",
    aboutLine: "Pewe Social Welfare Society, Pewe gaon ka public trust: zaroorat mand gharon ki madad, aur gaon ka paani, sadak aur batti.",
    village: "Pewe 3D mein dekhiye",
    guide: {
      title: "Yeh site kaise use karein",
      steps: [
        "Har dabba aaj ka jawab dikhata hai: agli namaz, agli bus, dirham ka bhaav aur aur bhi. Zyada dekhne ke liye dabba dabaiye.",
        "Neeche ki patti se Home, Notice board, Madad, Number aur Menu khulte hain.",
        "Society se madad chahiye? 'Madad maangiye' dabaiye.",
        "Zakat ya daan dene ke liye upar 'Daan kijiye' dabaiye.",
        "Upar apni bhasha chuniye: English, Hinglish, Hindi, Marathi ya Urdu.",
        "Pewe ko phone par app ki tarah rakhne ke liye: browser ka menu (⋮) kholiye aur 'Add to Home screen' dabaiye.",
      ],
    },
  },
  hi: {
    tiles: { namaz: "अगली नमाज़", bus: "अगली बस", board: "सूचना पट", numbers: "पेवे के नंबर", dirham: "1 यूएई दिरहम", holiday: "अगली छुट्टी", cricket: "क्रिकेट", news: "पेवे की ख़बर" },
    postsUp: (n) => `${n} पोस्ट लगी हैं`,
    noPosts: "पोस्ट डालिए",
    callOrWa: "कॉल या व्हाट्सऐप",
    numbersLine: "पंचायत, डॉक्टर, बस, 108",
    tomorrow: "कल",
    today: "आज",
    gold10: "सोना 10 ग्राम",
    noRate: "भाव देखिए",
    cricketNone: "भारत के मैच",
    newsNone: "पेवे और अख़बार",
    boardNow: "बोर्ड पर अभी",
    seeBoard: "पूरा सूचना पट देखिए",
    putUp: "पोस्ट डालिए",
    marriages: "शादी की तारीख़ें",
    nothing: "बोर्ड पर अभी कुछ नहीं। पहली पोस्ट आप डालिए।",
    society: "सोसाइटी",
    help: "मदद माँगिए",
    helpLine: "इलाज, पढ़ाई, राशन, आपातकाल",
    donate: "ज़कात दीजिए",
    donateLine: "ज़कात, सदक़ा और गाँव के काम",
    about: "PSWS के बारे में",
    aboutLine: "पेवे सोशल वेलफ़ेयर सोसाइटी, पेवे गाँव का पब्लिक ट्रस्ट: ज़रूरतमंद परिवारों की मदद, और गाँव का पानी, सड़क और बत्ती।",
    village: "पेवे 3D में देखिए",
    guide: {
      title: "यह साइट कैसे इस्तेमाल करें",
      steps: [
        "हर डिब्बा आज का जवाब दिखाता है: अगली नमाज़, अगली बस, दिरहम का भाव और भी। ज़्यादा देखने के लिए डिब्बा दबाइए।",
        "नीचे की पट्टी से होम, बोर्ड, मदद, नंबर और मेन्यू खुलते हैं।",
        "सोसाइटी से मदद चाहिए? 'मदद माँगिए' दबाइए।",
        "ज़कात या दान देने के लिए ऊपर 'दान कीजिए' दबाइए।",
        "ऊपर अपनी भाषा चुनिए: English, Hinglish, हिन्दी, मराठी या اردو।",
        "पेवे को फ़ोन पर ऐप की तरह रखने के लिए: ब्राउज़र का मेन्यू (⋮) खोलिए और 'Add to Home screen' दबाइए।",
      ],
    },
  },
  mr: {
    tiles: { namaz: "पुढील नमाज", bus: "पुढील बस", board: "सूचना फलक", numbers: "पेवेचे नंबर", dirham: "1 यूएई दिरहम", holiday: "पुढील सुट्टी", cricket: "क्रिकेट", news: "पेवेची बातमी" },
    postsUp: (n) => `${n} पोस्ट लागल्या आहेत`,
    noPosts: "पोस्ट टाका",
    callOrWa: "कॉल किंवा व्हॉट्सॲप",
    numbersLine: "पंचायत, डॉक्टर, बस, 108",
    tomorrow: "उद्या",
    today: "आज",
    gold10: "सोने 10 ग्रॅम",
    noRate: "भाव पाहा",
    cricketNone: "भारताचे सामने",
    newsNone: "पेवे आणि वर्तमानपत्रे",
    boardNow: "फलकावर आत्ता",
    seeBoard: "संपूर्ण सूचना फलक पाहा",
    putUp: "पोस्ट टाका",
    marriages: "लग्नाच्या तारखा",
    nothing: "फलकावर अजून काही नाही. पहिली पोस्ट तुम्ही टाका.",
    society: "संस्था",
    help: "मदत मागा",
    helpLine: "उपचार, शिक्षण, रेशन, आणीबाणी",
    donate: "जकात द्या",
    donateLine: "जकात, सदका आणि गावची कामे",
    about: "PSWS बद्दल",
    aboutLine: "पेवे सोशल वेलफेअर सोसायटी, पेवे गावचा सार्वजनिक न्यास: गरजू कुटुंबांना मदत, आणि गावचे पाणी, रस्ते आणि दिवे.",
    village: "पेवे 3D मध्ये पाहा",
    guide: {
      title: "ही साइट कशी वापरावी",
      steps: [
        "प्रत्येक चौकट आजचे उत्तर दाखवते: पुढील नमाज, पुढील बस, दिरहमचा भाव आणि बरेच. अधिक पाहण्यासाठी चौकट दाबा.",
        "खालच्या पट्टीतून मुख्यपान, फलक, मदत, नंबर आणि मेनू उघडतात.",
        "संस्थेकडून मदत हवी आहे? 'मदत मागा' दाबा.",
        "जकात किंवा दान देण्यासाठी वर 'दान करा' दाबा.",
        "वर तुमची भाषा निवडा: English, Hinglish, हिन्दी, मराठी किंवा اردو.",
        "पेवे फोनवर ॲपसारखे ठेवण्यासाठी: ब्राउझरचा मेनू (⋮) उघडा आणि 'Add to Home screen' दाबा.",
      ],
    },
  },
  ur: {
    tiles: { namaz: "اگلی نماز", bus: "اگلی بس", board: "نوٹس بورڈ", numbers: "پیوے کے نمبر", dirham: "1 یو اے ای درہم", holiday: "اگلی چھٹی", cricket: "کرکٹ", news: "پیوے کی خبر" },
    postsUp: (n) => `${n} پوسٹ لگی ہیں`,
    noPosts: "پوسٹ ڈالیں",
    callOrWa: "کال یا واٹس ایپ",
    numbersLine: "پنچایت، ڈاکٹر، بس، 108",
    tomorrow: "کل",
    today: "آج",
    gold10: "سونا 10 گرام",
    noRate: "بھاؤ دیکھیں",
    cricketNone: "بھارت کے میچ",
    newsNone: "پیوے اور اخبار",
    boardNow: "بورڈ پر ابھی",
    seeBoard: "پورا نوٹس بورڈ دیکھیں",
    putUp: "پوسٹ ڈالیں",
    marriages: "شادی کی تاریخیں",
    nothing: "بورڈ پر ابھی کچھ نہیں۔ پہلی پوسٹ آپ ڈالیں۔",
    society: "سوسائٹی",
    help: "مدد مانگیں",
    helpLine: "علاج، تعلیم، راشن، ایمرجنسی",
    donate: "زکوٰۃ دیں",
    donateLine: "زکوٰۃ، صدقہ اور گاؤں کے کام",
    about: "PSWS کے بارے میں",
    aboutLine: "پیوے سوشل ویلفیئر سوسائٹی، پیوے گاؤں کا پبلک ٹرسٹ: ضرورت مند خاندانوں کی مدد، اور گاؤں کا پانی، سڑک اور بتی۔",
    village: "پیوے 3D میں دیکھیں",
    guide: {
      title: "یہ سائٹ کیسے استعمال کریں",
      steps: [
        "ہر خانہ آج کا جواب دکھاتا ہے: اگلی نماز، اگلی بس، درہم کا بھاؤ اور بھی۔ مزید دیکھنے کے لیے خانہ دبائیں۔",
        "نیچے کی پٹی سے ہوم، بورڈ، مدد، نمبر اور مینو کھلتے ہیں۔",
        "سوسائٹی سے مدد چاہیے؟ 'مدد مانگیں' دبائیں۔",
        "زکوٰۃ یا عطیہ دینے کے لیے اوپر 'عطیہ دیں' دبائیں۔",
        "اوپر اپنی زبان چنیں: English، Hinglish، हिन्दी، मराठी یا اردو۔",
        "پیوے کو فون پر ایپ کی طرح رکھنے کے لیے: براؤزر کا مینو (⋮) کھولیں اور 'Add to Home screen' دبائیں۔",
      ],
    },
  },
  ar: {
    tiles: { namaz: "الصلاة القادمة", bus: "الحافلة القادمة", board: "لوحة الإعلانات", numbers: "أرقام بيوي", dirham: "1 درهم إماراتي", holiday: "العطلة القادمة", cricket: "الكريكيت", news: "أخبار بيوي" },
    postsUp: (n) => (n === 1 ? "منشور واحد الآن" : n === 2 ? "منشوران الآن" : n >= 3 && n <= 10 ? `${n} منشورات الآن` : `${n} منشورًا الآن`),
    noPosts: "انشر إعلانًا",
    callOrWa: "اتصل أو راسل على واتساب",
    numbersLine: "البانشايات، الطبيب، الحافلة، 108",
    tomorrow: "غدًا",
    today: "اليوم",
    gold10: "الذهب 10 غرامات",
    noRate: "شاهد الأسعار",
    cricketNone: "مباريات الهند",
    newsNone: "بيوي والصحف",
    boardNow: "على اللوحة الآن",
    seeBoard: "شاهد لوحة الإعلانات كاملة",
    putUp: "انشر إعلانًا",
    marriages: "مواعيد الزواج",
    nothing: "لا شيء على اللوحة بعد. كن أول من ينشر.",
    society: "الجمعية",
    help: "اطلب المساعدة",
    helpLine: "العلاج، التعليم، المؤونة، الطوارئ",
    donate: "ادفع الزكاة",
    donateLine: "الزكاة، والصدقة، وأعمال القرية",
    about: "عن PSWS",
    aboutLine: "جمعية بيوي للرعاية الاجتماعية هي الوقف العام لقرية بيوي: تساعد الأسر المحتاجة، وتعتني بماء القرية وطرقها وإنارتها.",
    village: "شاهد بيوي بتقنية 3D",
    guide: {
      title: "كيف تستعمل هذا الموقع",
      steps: [
        "كل مربع يعرض جواب اليوم: الصلاة القادمة، والحافلة القادمة، وسعر الدرهم وغير ذلك. اضغط على المربع لترى المزيد.",
        "الشريط في أسفل الشاشة يأخذك إلى الرئيسية، ولوحة الإعلانات، وطلب المساعدة، والأرقام، ويفتح القائمة.",
        "تحتاج مساعدة من الجمعية؟ اضغط «اطلب المساعدة».",
        "لدفع الزكاة أو التبرّع، اضغط «تبرّع» في الأعلى.",
        "اختر لغتك في الأعلى: English، Hinglish، हिन्दी، मराठी، اردو أو العربية.",
        "لتحتفظ ببيوي على هاتفك مثل تطبيق: افتح قائمة المتصفح (⋮) واضغط 'Add to Home screen'.",
      ],
    },
  },
};
