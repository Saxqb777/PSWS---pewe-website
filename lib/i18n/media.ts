import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { MusicGroup } from "@/lib/music";

/** The Music and Quran pages in five languages. */

export interface MusicText {
  eyebrow: string;
  title: string;
  titleEm: string;
  groups: Record<MusicGroup, string>;
  group: string;
  song: string;
  next: string;
  find: string;
  findHint: string;
  search: string;
  more: string;
  offline: string;
  radio: { title: string; line: string; live: string; play: string; stop: string; wait: string; failed: string; computer: string; from: string };
  guide: Guide;
}

export const MUSIC: Record<Lang, MusicText> = {
  en: {
    eyebrow: "Pewe · Music",
    title: "Music",
    titleEm: "to play here",
    groups: { driver: "Driver and Jhankar songs", old: "Old is gold", new: "New Bollywood", other: "More" },
    group: "Kind of songs",
    song: "Choose a song",
    next: "Next",
    find: "Find any song",
    findHint: "A song, a film or a singer",
    search: "Search on YouTube",
    more: "Also on",
    offline: "Music needs the internet. Namaz times, the numbers and saved Quran surahs work without it.",
    radio: { title: "Live radio", line: "Akashvani, live. Tap a station to listen; tap again to stop.", live: "Live", play: "Listen", stop: "Stop", wait: "Tuning in…", failed: "This station is not answering just now. Try again in a little while.", computer: "On a computer this station plays on Akashvani's own page:", from: "Live radio from Akashvani (Prasar Bharati)." },
    guide: {
      title: "How to use Music",
      steps: [
        "Pick the kind of songs: driver and Jhankar songs, old songs or new Bollywood.",
        "Choose a song from the list. It starts playing here.",
        "Tap Next for the next one in the list.",
        "Want something else? Type it under Find any song and search on YouTube.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Gaane",
    title: "Gaane",
    titleEm: "yahin suniye",
    groups: { driver: "Driver aur Jhankar gaane", old: "Purane sadabahar gaane", new: "Naye Bollywood gaane", other: "Aur" },
    group: "Kaunse gaane",
    song: "Gaana chuniye",
    next: "Agla",
    find: "Koi bhi gaana dhoondiye",
    findHint: "Gaana, film ya singer",
    search: "YouTube par dhoondiye",
    more: "Yahan bhi",
    offline: "Gaanon ke liye internet chahiye. Namaz ka waqt, number aur save ki hui Quran surah bina internet ke chalti hain.",
    radio: { title: "Live radio", line: "Akashvani, live. Station dabaiye aur suniye; dobara dabaiye to band.", live: "Live", play: "Suniye", stop: "Band", wait: "Lag raha hai…", failed: "Yeh station abhi nahin chal raha. Thodi der baad phir try kariye.", computer: "Computer par yeh station Akashvani ke page par chalta hai:", from: "Akashvani (Prasar Bharati) ka live radio." },
    guide: {
      title: "Gaane kaise sunein",
      steps: [
        "Gaanon ki kism chuniye: driver aur Jhankar, purane ya naye Bollywood.",
        "List se gaana chuniye. Yahin bajne lagega.",
        "Agla gaana sunne ke liye Agla dabaiye.",
        "Kuch aur chahiye? Koi bhi gaana dhoondiye mein likhiye aur YouTube par dhoondiye.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · गाने",
    title: "गाने",
    titleEm: "यहीं सुनिए",
    groups: { driver: "ड्राइवर और झंकार गाने", old: "पुराने सदाबहार गाने", new: "नए बॉलीवुड गाने", other: "और" },
    group: "कौन से गाने",
    song: "गाना चुनिए",
    next: "अगला",
    find: "कोई भी गाना ढूँढिए",
    findHint: "गाना, फ़िल्म या गायक",
    search: "यूट्यूब पर ढूँढिए",
    more: "यहाँ भी",
    offline: "गानों के लिए इंटरनेट चाहिए। नमाज़ का वक़्त, नंबर और सेव की हुई क़ुरआन सूरह बिना इंटरनेट के चलती हैं।",
    radio: { title: "लाइव रेडियो", line: "आकाशवाणी, लाइव। स्टेशन दबाइए और सुनिए; दोबारा दबाने पर बंद।", live: "लाइव", play: "सुनिए", stop: "बंद", wait: "लग रहा है…", failed: "यह स्टेशन अभी नहीं चल रहा। थोड़ी देर बाद फिर कोशिश कीजिए।", computer: "कंप्यूटर पर यह स्टेशन आकाशवाणी के पेज पर चलता है:", from: "आकाशवाणी (प्रसार भारती) का लाइव रेडियो।" },
    guide: {
      title: "गाने कैसे सुनें",
      steps: [
        "गानों की क़िस्म चुनिए: ड्राइवर और झंकार, पुराने या नए बॉलीवुड।",
        "सूची से गाना चुनिए। यहीं बजने लगेगा।",
        "अगला गाना सुनने के लिए अगला दबाइए।",
        "कुछ और चाहिए? कोई भी गाना ढूँढिए में लिखिए और यूट्यूब पर ढूँढिए।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · गाणी",
    title: "गाणी",
    titleEm: "इथेच ऐका",
    groups: { driver: "ड्रायव्हर आणि झंकार गाणी", old: "जुनी सदाबहार गाणी", new: "नवी बॉलीवुड गाणी", other: "आणखी" },
    group: "कोणती गाणी",
    song: "गाणे निवडा",
    next: "पुढचे",
    find: "कोणतेही गाणे शोधा",
    findHint: "गाणे, चित्रपट किंवा गायक",
    search: "यूट्यूबवर शोधा",
    more: "इथेही",
    offline: "गाण्यांसाठी इंटरनेट लागते. नमाजच्या वेळा, नंबर आणि सेव्ह केलेल्या कुरआन सूरा इंटरनेटशिवाय चालतात.",
    radio: { title: "थेट रेडिओ", line: "आकाशवाणी, थेट. केंद्र दाबा आणि ऐका; पुन्हा दाबल्यावर बंद.", live: "थेट", play: "ऐका", stop: "बंद", wait: "लागत आहे…", failed: "हे केंद्र आत्ता चालत नाही. थोड्या वेळाने पुन्हा प्रयत्न करा.", computer: "संगणकावर हे केंद्र आकाशवाणीच्या पानावर चालते:", from: "आकाशवाणी (प्रसार भारती) चे थेट रेडिओ." },
    guide: {
      title: "गाणी कशी ऐकावी",
      steps: [
        "गाण्यांचा प्रकार निवडा: ड्रायव्हर आणि झंकार, जुनी किंवा नवी बॉलीवुड.",
        "यादीतून गाणे निवडा. ते इथेच वाजू लागेल.",
        "पुढचे गाणे ऐकण्यासाठी पुढचे दाबा.",
        "दुसरे काही हवे? कोणतेही गाणे शोधा मध्ये लिहा आणि यूट्यूबवर शोधा.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · گانے",
    title: "گانے",
    titleEm: "یہیں سنیے",
    groups: { driver: "ڈرائیور اور جھنکار گانے", old: "پرانے سدابہار گانے", new: "نئے بالی وڈ گانے", other: "مزید" },
    group: "کون سے گانے",
    song: "گانا چنیے",
    next: "اگلا",
    find: "کوئی بھی گانا ڈھونڈیے",
    findHint: "گانا، فلم یا گلوکار",
    search: "یوٹیوب پر ڈھونڈیے",
    more: "یہاں بھی",
    offline: "گانوں کے لیے انٹرنیٹ چاہیے۔ نماز کے اوقات، نمبر اور محفوظ کی ہوئی قرآن سورتیں بغیر انٹرنیٹ کے چلتی ہیں۔",
    radio: { title: "لائیو ریڈیو", line: "آکاش وانی، لائیو۔ اسٹیشن دبائیے اور سنیے؛ دوبارہ دبانے پر بند۔", live: "لائیو", play: "سنیے", stop: "بند", wait: "لگ رہا ہے…", failed: "یہ اسٹیشن ابھی نہیں چل رہا۔ تھوڑی دیر بعد پھر کوشش کیجیے۔", computer: "کمپیوٹر پر یہ اسٹیشن آکاش وانی کے صفحے پر چلتا ہے:", from: "آکاش وانی (پرسار بھارتی) کا لائیو ریڈیو۔" },
    guide: {
      title: "گانے کیسے سنیں",
      steps: [
        "گانوں کی قسم چنیے: ڈرائیور اور جھنکار، پرانے یا نئے بالی وڈ۔",
        "فہرست سے گانا چنیے۔ یہیں بجنے لگے گا۔",
        "اگلا گانا سننے کے لیے اگلا دبائیے۔",
        "کچھ اور چاہیے؟ کوئی بھی گانا ڈھونڈیے میں لکھیے اور یوٹیوب پر ڈھونڈیے۔",
      ],
    },
  },
  ar: {
    eyebrow: "بيوي · الأغاني",
    title: "الأغاني",
    titleEm: "استمع إليها هنا",
    groups: { driver: "أغاني السائقين وجهنكار", old: "القديم الخالد", new: "بوليوود الجديدة", other: "المزيد" },
    group: "نوع الأغاني",
    song: "اختر أغنية",
    next: "التالي",
    find: "ابحث عن أي أغنية",
    findHint: "أغنية، أو فيلم، أو مطرب",
    search: "ابحث في يوتيوب",
    more: "أيضًا على",
    offline: "الأغاني تحتاج إلى الإنترنت. أوقات الصلاة والأرقام وسور القرآن المحفوظة تعمل بدونه.",
    radio: { title: "راديو مباشر", line: "آكاشفاني، مباشر. اضغط على محطة لتستمع؛ واضغط مرة أخرى لتوقفها.", live: "مباشر", play: "استمع", stop: "أوقف", wait: "جارٍ الاتصال…", failed: "هذه المحطة لا تعمل الآن. حاول مرة أخرى بعد قليل.", computer: "على الكمبيوتر تعمل هذه المحطة في صفحة آكاشفاني نفسها:", from: "راديو مباشر من آكاشفاني (براسار بهاراتي)." },
    guide: {
      title: "كيف تستخدم صفحة الأغاني",
      steps: [
        "اختر نوع الأغاني: أغاني السائقين وجهنكار، أو الأغاني القديمة، أو بوليوود الجديدة.",
        "اختر أغنية من القائمة. تبدأ هنا.",
        "اضغط «التالي» للأغنية التالية في القائمة.",
        "تريد شيئًا آخر؟ اكتبه في «ابحث عن أي أغنية» وابحث في يوتيوب.",
      ],
    },
  },
};

export interface QuranText {
  eyebrow: string;
  title: string;
  titleEm: string;
  surah: string;
  reciter: string;
  translation: string;
  trNames: { none: string; ur: string; hi: string; en: string; ar: string };
  save: string;
  saving: string;
  saved: string;
  remove: string;
  savedList: string;
  noneSaved: string;
  notSaved: string;
  loading: string;
  failed: string;
  readOn: string;
  ayahs: string;
  prev: string;
  next: string;
  guide: Guide;
}

export const QURAN: Record<Lang, QuranText> = {
  en: {
    eyebrow: "Pewe · Quran",
    title: "The Holy Quran",
    titleEm: "listen and read",
    surah: "Choose a surah",
    reciter: "Recitation: Mishary Rashid Alafasy",
    translation: "Translation",
    trNames: { none: "Arabic only", ur: "Urdu", hi: "Hindi", en: "English", ar: "Arabic explanation (Muyassar)" },
    save: "Save on this phone",
    saving: "Saving…",
    saved: "Saved on this phone: plays with no internet",
    remove: "Remove from this phone",
    savedList: "Saved on this phone",
    noneSaved: "None yet. Save a surah to listen and read it with no internet.",
    notSaved: "No internet, and this surah is not saved on this phone. Choose a saved one:",
    loading: "Loading…",
    failed: "Could not load. Check the internet and try again.",
    readOn: "Read on quran.com",
    ayahs: "ayahs",
    prev: "Previous surah",
    next: "Next surah",
    guide: {
      title: "How to use the Quran page",
      steps: [
        "Choose a surah from the list. It opens as the pages of a book; swipe or tap the buttons to turn the page.",
        "Tap an ayah, then Listen: it is recited from there, lit up as it is read. Tap With meaning to read a translation under each ayah.",
        "ع− and ع+ change the size of the Arabic; Night turns the page dark. The phone remembers the page you were on.",
        "Tap Save on this phone: that surah then plays and reads with no internet.",
        "Saved surahs are listed at the bottom; remove one any time.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Quran",
    title: "Quran Shareef",
    titleEm: "suniye aur padhiye",
    surah: "Surah chuniye",
    reciter: "Tilawat: Mishary Rashid Alafasy",
    translation: "Tarjuma",
    trNames: { none: "Sirf Arabi", ur: "Urdu", hi: "Hindi", en: "English", ar: "Arabi tafseer (Muyassar)" },
    save: "Is phone par save kariye",
    saving: "Save ho raha hai…",
    saved: "Is phone par save hai: bina internet ke chalegi",
    remove: "Is phone se hataiye",
    savedList: "Is phone par save",
    noneSaved: "Abhi koi nahin. Surah save kariye, bina internet ke sunne aur padhne ke liye.",
    notSaved: "Internet nahin hai, aur yeh surah is phone par save nahin. Save ki hui chuniye:",
    loading: "Aa raha hai…",
    failed: "Nahin khula. Internet dekhiye aur phir koshish kariye.",
    readOn: "quran.com par padhiye",
    ayahs: "ayaat",
    prev: "Pichhli surah",
    next: "Agli surah",
    guide: {
      title: "Quran page kaise use karein",
      steps: [
        "List se surah chuniye. Woh kitaab ke safhon ki tarah khulegi; safha palatne ke liye swipe kariye ya button dabaiye.",
        "Kisi ayat ko dabaiye, phir Suniye: wahan se tilawat hogi, padhi ja rahi ayat chamkegi. Har ayat ke neeche tarjume ke liye Tarjume ke saath dabaiye.",
        "ع− aur ع+ se Arabi chhoti-badi; Raat se safha gehra. Phone yaad rakhta hai aap kis safhe par the.",
        "Is phone par save kariye dabaiye: phir woh surah bina internet ke chalegi.",
        "Save ki hui surah neeche hain; jab chahein hata sakte hain.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · क़ुरआन",
    title: "क़ुरआन शरीफ़",
    titleEm: "सुनिए और पढ़िए",
    surah: "सूरह चुनिए",
    reciter: "तिलावत: मिशारी राशिद अलअफ़ासी",
    translation: "तर्जुमा",
    trNames: { none: "सिर्फ़ अरबी", ur: "उर्दू", hi: "हिंदी", en: "अंग्रेज़ी", ar: "अरबी तफ़सीर (मुयस्सर)" },
    save: "इस फ़ोन पर सेव कीजिए",
    saving: "सेव हो रहा है…",
    saved: "इस फ़ोन पर सेव है: बिना इंटरनेट के चलेगी",
    remove: "इस फ़ोन से हटाइए",
    savedList: "इस फ़ोन पर सेव",
    noneSaved: "अभी कोई नहीं। सूरह सेव कीजिए, बिना इंटरनेट के सुनने और पढ़ने के लिए।",
    notSaved: "इंटरनेट नहीं है, और यह सूरह इस फ़ोन पर सेव नहीं। सेव की हुई चुनिए:",
    loading: "आ रहा है…",
    failed: "नहीं खुला। इंटरनेट देखिए और फिर कोशिश कीजिए।",
    readOn: "quran.com पर पढ़िए",
    ayahs: "आयतें",
    prev: "पिछली सूरह",
    next: "अगली सूरह",
    guide: {
      title: "क़ुरआन पेज कैसे इस्तेमाल करें",
      steps: [
        "सूची से सूरह चुनिए। वह किताब के सफ़्हों की तरह खुलेगी; सफ़्हा पलटने के लिए स्वाइप कीजिए या बटन दबाइए।",
        "किसी आयत को दबाइए, फिर सुनिए: वहाँ से तिलावत होगी, पढ़ी जा रही आयत चमकेगी। हर आयत के नीचे तर्जुमे के लिए तर्जुमे के साथ दबाइए।",
        "ع− और ع+ से अरबी छोटी-बड़ी; रात से सफ़्हा गहरा। फ़ोन याद रखता है आप किस सफ़्हे पर थे।",
        "इस फ़ोन पर सेव कीजिए दबाइए: फिर वह सूरह बिना इंटरनेट के चलेगी।",
        "सेव की हुई सूरह नीचे हैं; जब चाहें हटा सकते हैं।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · कुरआन",
    title: "कुरआन शरीफ",
    titleEm: "ऐका आणि वाचा",
    surah: "सूरा निवडा",
    reciter: "तिलावत: मिशारी राशिद अलअफासी",
    translation: "भाषांतर",
    trNames: { none: "फक्त अरबी", ur: "उर्दू", hi: "हिंदी", en: "इंग्रजी", ar: "अरबी तफसीर (मुयस्सर)" },
    save: "या फोनवर सेव्ह करा",
    saving: "सेव्ह होत आहे…",
    saved: "या फोनवर सेव्ह आहे: इंटरनेटशिवाय चालेल",
    remove: "या फोनवरून काढा",
    savedList: "या फोनवर सेव्ह",
    noneSaved: "अजून काही नाही. इंटरनेटशिवाय ऐकण्यासाठी आणि वाचण्यासाठी सूरा सेव्ह करा.",
    notSaved: "इंटरनेट नाही, आणि ही सूरा या फोनवर सेव्ह नाही. सेव्ह केलेली निवडा:",
    loading: "येत आहे…",
    failed: "उघडले नाही. इंटरनेट तपासा आणि पुन्हा प्रयत्न करा.",
    readOn: "quran.com वर वाचा",
    ayahs: "आयती",
    prev: "मागील सूरा",
    next: "पुढील सूरा",
    guide: {
      title: "कुरआन पान कसे वापरावे",
      steps: [
        "यादीतून सूरा निवडा. ती पुस्तकाच्या पानांसारखी उघडेल; पान उलटण्यासाठी स्वाइप करा किंवा बटण दाबा.",
        "एखाद्या आयतवर दाबा, मग ऐका: तिथून तिलावत होईल, वाचली जाणारी आयत उजळेल. प्रत्येक आयतखाली अर्थासाठी अर्थासह दाबा.",
        "ع− आणि ع+ ने अरबी लहान-मोठी; रात्र ने पान गडद. तुम्ही कोणत्या पानावर होता ते फोन लक्षात ठेवतो.",
        "या फोनवर सेव्ह करा दाबा: मग ती सूरा इंटरनेटशिवाय चालेल.",
        "सेव्ह केलेल्या सूरा खाली आहेत; कधीही काढता येतात.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · قرآن",
    title: "قرآن شریف",
    titleEm: "سنیے اور پڑھیے",
    surah: "سورت چنیے",
    reciter: "تلاوت: مشاری راشد العفاسی",
    translation: "ترجمہ",
    trNames: { none: "صرف عربی", ur: "اردو", hi: "ہندی", en: "انگریزی", ar: "عربی تفسیر (میسر)" },
    save: "اس فون پر محفوظ کیجیے",
    saving: "محفوظ ہو رہا ہے…",
    saved: "اس فون پر محفوظ ہے: بغیر انٹرنیٹ کے چلے گی",
    remove: "اس فون سے ہٹائیے",
    savedList: "اس فون پر محفوظ",
    noneSaved: "ابھی کوئی نہیں۔ بغیر انٹرنیٹ کے سننے اور پڑھنے کے لیے سورت محفوظ کیجیے۔",
    notSaved: "انٹرنیٹ نہیں ہے، اور یہ سورت اس فون پر محفوظ نہیں۔ محفوظ کی ہوئی چنیے:",
    loading: "آ رہا ہے…",
    failed: "نہیں کھلا۔ انٹرنیٹ دیکھیے اور پھر کوشش کیجیے۔",
    readOn: "quran.com پر پڑھیے",
    ayahs: "آیات",
    prev: "پچھلی سورت",
    next: "اگلی سورت",
    guide: {
      title: "قرآن صفحہ کیسے استعمال کریں",
      steps: [
        "فہرست سے سورت چنیے۔ وہ کتاب کے صفحوں کی طرح کھلے گی؛ صفحہ پلٹنے کے لیے سوائپ کیجیے یا بٹن دبائیے۔",
        "کسی آیت کو دبائیے، پھر سنیے: وہاں سے تلاوت ہوگی، پڑھی جا رہی آیت چمکے گی۔ ہر آیت کے نیچے ترجمے کے لیے ترجمے کے ساتھ دبائیے۔",
        "ع− اور ع+ سے عربی چھوٹی بڑی؛ رات سے صفحہ گہرا۔ فون یاد رکھتا ہے آپ کس صفحے پر تھے۔",
        "اس فون پر محفوظ کیجیے دبائیے: پھر وہ سورت بغیر انٹرنیٹ کے چلے گی۔",
        "محفوظ سورتیں نیچے ہیں؛ جب چاہیں ہٹا سکتے ہیں۔",
      ],
    },
  },
  ar: {
    eyebrow: "بيوي · القرآن",
    title: "القرآن الكريم",
    titleEm: "استمع واقرأ",
    surah: "اختر سورة",
    reciter: "التلاوة: مشاري راشد العفاسي",
    translation: "الترجمة",
    trNames: { none: "العربية فقط", ur: "الأردية", hi: "الهندية", en: "الإنجليزية", ar: "تفسير بالعربية (الميسر)" },
    save: "احفظ على هذا الهاتف",
    saving: "جارٍ الحفظ…",
    saved: "محفوظة على هذا الهاتف: تعمل بدون إنترنت",
    remove: "احذف من هذا الهاتف",
    savedList: "محفوظ على هذا الهاتف",
    noneSaved: "لا شيء بعد. احفظ سورة لتستمع إليها وتقرأها بدون إنترنت.",
    notSaved: "لا يوجد إنترنت، وهذه السورة غير محفوظة على هذا الهاتف. اختر سورة محفوظة:",
    loading: "جارٍ التحميل…",
    failed: "تعذّر التحميل. تحقّق من الإنترنت وحاول مرة أخرى.",
    readOn: "اقرأ على quran.com",
    ayahs: "آية",
    prev: "السورة السابقة",
    next: "السورة التالية",
    guide: {
      title: "كيف تستخدم صفحة القرآن",
      steps: [
        "اختر سورة من القائمة. تُفتح مثل صفحات كتاب؛ اسحب أو اضغط على الأزرار لتقلب الصفحة.",
        "اضغط على آية، ثم «استمع»: تبدأ التلاوة من هناك، وتُضاء الآية أثناء قراءتها. اضغط «مع المعنى» لتقرأ ترجمة تحت كل آية.",
        "ع− وع+ تغيّران حجم الخط العربي؛ و«الليل» يجعل الصفحة داكنة. يتذكّر الهاتف الصفحة التي كنت فيها.",
        "اضغط «احفظ على هذا الهاتف»: عندها تعمل تلك السورة وتُقرأ بدون إنترنت.",
        "السور المحفوظة في الأسفل؛ يمكنك حذف أي منها في أي وقت.",
      ],
    },
  },
};
