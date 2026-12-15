import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** Holidays, Cricket and News in five languages: the headings, the main line and the page's guide. */
interface PageText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  h2: Record<string, string>;
  guide: Guide;
}

type Five = Record<Lang, PageText>;

export const CALENDAR: Five = {
  en: {
    eyebrow: "Holidays · Chhuttiyan",
    title: "Holidays",
    titleEm: "and Ramadan",
    lead: "Bank and public holidays for Maharashtra, Mumbai and the Konkan, with Ramadan and Eid. Banks are also shut every Sunday and on the 2nd and 4th Saturday.",
    h2: { holidays: "Holidays, December 2026 to December 2027", links: "Useful links" },
    guide: {
      title: "How to use Holidays",
      steps: ["The next holiday, the next day banks are shut, and Ramadan are at the top.", "Below is every holiday for the year, month by month.", "At the end: Mahavitaran (light bill), Kalnirnay and the RBI holiday list."],
    },
  },
  hn: {
    eyebrow: "Chhuttiyan",
    title: "Chhuttiyan",
    titleEm: "aur Ramzan",
    lead: "Maharashtra, Mumbai aur Konkan ki bank aur sarkari chhuttiyan, Ramzan aur Eid ke saath. Bank har Itwaar aur doosre-chauthe Shanivaar bhi band rehte hain.",
    h2: { holidays: "Chhuttiyan, December 2026 se December 2027", links: "Kaam ki links" },
    guide: {
      title: "Chhuttiyan kaise dekhein",
      steps: ["Agli chhutti, bank band rehne ka agla din, aur Ramzan upar hai.", "Neeche saal ki har chhutti, mahine ke hisaab se.", "Aakhir mein: Mahavitaran (light bill), Kalnirnay aur RBI ki chhuttiyon ki list."],
    },
  },
  hi: {
    eyebrow: "छुट्टियाँ",
    title: "छुट्टियाँ",
    titleEm: "और रमज़ान",
    lead: "महाराष्ट्र, मुंबई और कोंकण की बैंक और सरकारी छुट्टियाँ, रमज़ान और ईद के साथ। बैंक हर रविवार और दूसरे-चौथे शनिवार भी बंद रहते हैं।",
    h2: { holidays: "छुट्टियाँ, दिसंबर 2026 से दिसंबर 2027", links: "काम की लिंक" },
    guide: {
      title: "छुट्टियाँ कैसे देखें",
      steps: ["अगली छुट्टी, बैंक बंद रहने का अगला दिन, और रमज़ान ऊपर है।", "नीचे साल की हर छुट्टी, महीने के हिसाब से।", "आख़िर में: महावितरण (बिजली बिल), कालनिर्णय और RBI की छुट्टियों की सूची।"],
    },
  },
  mr: {
    eyebrow: "सुट्ट्या",
    title: "सुट्ट्या",
    titleEm: "आणि रमजान",
    lead: "महाराष्ट्र, मुंबई आणि कोकणातील बँक आणि सार्वजनिक सुट्ट्या, रमजान आणि ईदसह. बँका प्रत्येक रविवारी आणि दुसऱ्या व चौथ्या शनिवारीही बंद असतात.",
    h2: { holidays: "सुट्ट्या, डिसेंबर 2026 ते डिसेंबर 2027", links: "उपयोगी लिंक" },
    guide: {
      title: "सुट्ट्या कशा पाहाव्या",
      steps: ["पुढील सुट्टी, बँका बंद असण्याचा पुढचा दिवस, आणि रमजान वर आहे.", "खाली वर्षातील प्रत्येक सुट्टी, महिन्यानुसार.", "शेवटी: महावितरण (वीज बिल), कालनिर्णय आणि RBI सुट्ट्यांची यादी."],
    },
  },
  ur: {
    eyebrow: "چھٹیاں",
    title: "چھٹیاں",
    titleEm: "اور رمضان",
    lead: "مہاراشٹر، ممبئی اور کوکن کی بینک اور سرکاری چھٹیاں، رمضان اور عید کے ساتھ۔ بینک ہر اتوار اور دوسرے چوتھے ہفتے کو بھی بند رہتے ہیں۔",
    h2: { holidays: "چھٹیاں، دسمبر 2026 سے دسمبر 2027", links: "کام کی لنک" },
    guide: {
      title: "چھٹیاں کیسے دیکھیں",
      steps: ["اگلی چھٹی، بینک بند رہنے کا اگلا دن، اور رمضان اوپر ہے۔", "نیچے سال کی ہر چھٹی، مہینے کے حساب سے۔", "آخر میں: مہاوترن (بجلی بل)، کال نرنے اور RBI کی چھٹیوں کی فہرست۔"],
    },
  },
  ar: {
    eyebrow: "العطلات",
    title: "العطلات",
    titleEm: "ورمضان",
    lead: "عطلات البنوك والعطلات الرسمية في ماهاراشترا ومومباي وكونكان، مع رمضان والعيد. وتُغلق البنوك أيضًا كل يوم أحد، وفي السبت الثاني والرابع من كل شهر.",
    h2: { holidays: "العطلات، من ديسمبر 2026 إلى ديسمبر 2027", links: "روابط مفيدة" },
    guide: {
      title: "كيف تستخدم صفحة العطلات",
      steps: ["العطلة القادمة، واليوم القادم الذي تُغلق فيه البنوك، ورمضان في الأعلى.", "في الأسفل كل عطلات السنة، شهرًا بشهر.", "وفي النهاية: ماهافيتاران (فاتورة الكهرباء)، وكالنيرناي، وقائمة عطلات RBI."],
    },
  },
};

export const CRICKET: Five = {
  en: {
    eyebrow: "Cricket & Football · Aaj ke match",
    title: "Cricket",
    titleEm: "& football",
    lead: "India's next match, the international matches being played today, tournaments in Pewe, and the big football news. For live scores, open ESPNcricinfo.",
    h2: { today: "Matches today", pewe: "Tournaments in Pewe", live: "Live scores on ESPNcricinfo ↗", add: "Add a Pewe tournament", next: "India's next match" },
    guide: {
      title: "How to use Cricket & Football",
      steps: ["India's next match is at the top: who, when and where.", "For the live score, tap Live scores on ESPNcricinfo.", "Below are today's international matches, checked every morning.", "Pewe tournaments are sent to the notice board; tap Add a Pewe tournament to send one.", "Football news is further down: the big stories, national teams first. Tap one to read it."],
    },
  },
  hn: {
    eyebrow: "Aaj ke match · Football",
    title: "Cricket",
    titleEm: "aur football",
    lead: "India ka agla match, aaj ke international match, Pewe ke tournament, aur football ki badi khabar. Live score ke liye ESPNcricinfo kholiye.",
    h2: { today: "Aaj ke match", pewe: "Pewe ke tournament", live: "ESPNcricinfo par live score ↗", add: "Pewe tournament daaliye", next: "India ka agla match" },
    guide: {
      title: "Cricket aur football kaise dekhein",
      steps: ["India ka agla match upar hai: kis se, kab aur kahan.", "Live score ke liye 'ESPNcricinfo par live score' dabaiye.", "Neeche aaj ke international match, har subah dekhe jaate hain.", "Pewe ke tournament notice board par bheje jaate hain; 'Pewe tournament daaliye' dabaiye.", "Football ki khabar neeche hai: badi khabar, pehle desh ki teamein. Padhne ke liye dabaiye."],
    },
  },
  hi: {
    eyebrow: "आज के मैच · फ़ुटबॉल",
    title: "क्रिकेट",
    titleEm: "और फ़ुटबॉल",
    lead: "भारत का अगला मैच, आज के अंतरराष्ट्रीय मैच, पेवे के टूर्नामेंट, और फ़ुटबॉल की बड़ी ख़बरें। लाइव स्कोर के लिए ESPNcricinfo खोलिए।",
    h2: { today: "आज के मैच", pewe: "पेवे के टूर्नामेंट", live: "ESPNcricinfo पर लाइव स्कोर ↗", add: "पेवे टूर्नामेंट डालिए", next: "भारत का अगला मैच" },
    guide: {
      title: "क्रिकेट और फ़ुटबॉल कैसे देखें",
      steps: ["भारत का अगला मैच ऊपर है: किससे, कब और कहाँ।", "लाइव स्कोर के लिए 'ESPNcricinfo पर लाइव स्कोर' दबाइए।", "नीचे आज के अंतरराष्ट्रीय मैच, हर सुबह देखे जाते हैं।", "पेवे के टूर्नामेंट सूचना पट पर भेजे जाते हैं; 'पेवे टूर्नामेंट डालिए' दबाइए।", "फ़ुटबॉल की ख़बरें नीचे हैं: बड़ी ख़बरें, पहले देशों की टीमें। पढ़ने के लिए दबाइए।"],
    },
  },
  mr: {
    eyebrow: "आजचे सामने · फुटबॉल",
    title: "क्रिकेट",
    titleEm: "आणि फुटबॉल",
    lead: "भारताचा पुढचा सामना, आजचे आंतरराष्ट्रीय सामने, पेवेतील स्पर्धा, आणि फुटबॉलच्या मोठ्या बातम्या. थेट धावफलकासाठी ESPNcricinfo उघडा.",
    h2: { today: "आजचे सामने", pewe: "पेवेतील स्पर्धा", live: "ESPNcricinfo वर थेट धावफलक ↗", add: "पेवे स्पर्धा टाका", next: "भारताचा पुढचा सामना" },
    guide: {
      title: "क्रिकेट आणि फुटबॉल कसे पाहावे",
      steps: ["भारताचा पुढचा सामना वर आहे: कोणाशी, कधी आणि कुठे.", "थेट धावफलकासाठी 'ESPNcricinfo वर थेट धावफलक' दाबा.", "खाली आजचे आंतरराष्ट्रीय सामने, रोज सकाळी तपासले जातात.", "पेवेतील स्पर्धा सूचना फलकावर पाठवल्या जातात; 'पेवे स्पर्धा टाका' दाबा.", "फुटबॉलच्या बातम्या खाली आहेत: मोठ्या बातम्या, आधी देशांचे संघ. वाचण्यासाठी दाबा."],
    },
  },
  ur: {
    eyebrow: "آج کے میچ · فٹبال",
    title: "کرکٹ",
    titleEm: "اور فٹبال",
    lead: "بھارت کا اگلا میچ، آج کے بین الاقوامی میچ، پیوے کے ٹورنامنٹ، اور فٹبال کی بڑی خبریں۔ لائیو اسکور کے لیے ESPNcricinfo کھولیں۔",
    h2: { today: "آج کے میچ", pewe: "پیوے کے ٹورنامنٹ", live: "ESPNcricinfo پر لائیو اسکور ↗", add: "پیوے ٹورنامنٹ ڈالیں", next: "بھارت کا اگلا میچ" },
    guide: {
      title: "کرکٹ اور فٹبال کیسے دیکھیں",
      steps: ["بھارت کا اگلا میچ اوپر ہے: کس سے، کب اور کہاں۔", "لائیو اسکور کے لیے 'ESPNcricinfo پر لائیو اسکور' دبائیں۔", "نیچے آج کے بین الاقوامی میچ، ہر صبح دیکھے جاتے ہیں۔", "پیوے کے ٹورنامنٹ نوٹس بورڈ پر بھیجے جاتے ہیں؛ 'پیوے ٹورنامنٹ ڈالیں' دبائیں۔", "فٹبال کی خبریں نیچے ہیں: بڑی خبریں، پہلے ملکوں کی ٹیمیں۔ پڑھنے کے لیے دبائیں۔"],
    },
  },
  ar: {
    eyebrow: "مباريات اليوم · كرة القدم",
    title: "الكريكيت",
    titleEm: "وكرة القدم",
    lead: "المباراة القادمة للهند، والمباريات الدولية التي تُلعب اليوم، وبطولات بيوي، وأهم أخبار كرة القدم. للنتائج المباشرة، افتح ESPNcricinfo.",
    h2: { today: "مباريات اليوم", pewe: "بطولات بيوي", live: "النتائج المباشرة على ESPNcricinfo ↗", add: "أضف بطولة في بيوي", next: "المباراة القادمة للهند" },
    guide: {
      title: "كيف تستخدم صفحة الكريكيت وكرة القدم",
      steps: ["المباراة القادمة للهند في الأعلى: ضد من، ومتى، وأين.", "للنتيجة المباشرة، اضغط 'النتائج المباشرة على ESPNcricinfo'.", "في الأسفل المباريات الدولية لهذا اليوم، تُراجَع كل صباح.", "تُرسَل بطولات بيوي إلى لوحة الإعلانات؛ اضغط 'أضف بطولة في بيوي' لإرسال واحدة.", "أخبار كرة القدم في الأسفل: أهم الأخبار، والمنتخبات الوطنية أولًا. اضغط على خبر لقراءته."],
    },
  },
};

export const NEWS: Five = {
  en: {
    eyebrow: "News · Khabar",
    title: "Pewe news",
    titleEm: "and newspapers",
    lead: "Pewe news from the notice board, then the newspapers people in Pewe read. Each paper opens on its own website.",
    h2: { pewe: "Pewe news", papers: "Newspapers", send: "Send Pewe news", board: "Notice board" },
    guide: {
      title: "How to use News",
      steps: ["Pewe's own news is at the top, from the notice board.", "Below are the newspapers: tap a name to open its website, or ePaper to read today's paper.", "Have news from Pewe? Tap Send Pewe news. A committee member checks it first."],
    },
  },
  hn: {
    eyebrow: "Khabar",
    title: "Pewe ki khabar",
    titleEm: "aur akhbaar",
    lead: "Notice board se Pewe ki khabar, phir woh akhbaar jo Pewe mein padhe jaate hain. Har akhbaar apni website par khulta hai.",
    h2: { pewe: "Pewe ki khabar", papers: "Akhbaar", send: "Pewe ki khabar bhejiye", board: "Notice board" },
    guide: {
      title: "Khabar kaise padhein",
      steps: ["Pewe ki apni khabar upar hai, notice board se.", "Neeche akhbaar: naam dabaiye website ke liye, ya ePaper aaj ke akhbaar ke liye.", "Pewe ki koi khabar hai? 'Pewe ki khabar bhejiye' dabaiye. Pehle committee ka ek member dekhega."],
    },
  },
  hi: {
    eyebrow: "ख़बरें",
    title: "पेवे की ख़बरें",
    titleEm: "और अख़बार",
    lead: "सूचना पट से पेवे की ख़बरें, फिर वे अख़बार जो पेवे में पढ़े जाते हैं। हर अख़बार अपनी वेबसाइट पर खुलता है।",
    h2: { pewe: "पेवे की ख़बरें", papers: "अख़बार", send: "पेवे की ख़बर भेजिए", board: "सूचना पट" },
    guide: {
      title: "ख़बरें कैसे पढ़ें",
      steps: ["पेवे की अपनी ख़बरें ऊपर हैं, सूचना पट से।", "नीचे अख़बार: नाम दबाइए वेबसाइट के लिए, या ePaper आज के अख़बार के लिए।", "पेवे की कोई ख़बर है? 'पेवे की ख़बर भेजिए' दबाइए। पहले कमेटी का एक सदस्य देखेगा।"],
    },
  },
  mr: {
    eyebrow: "बातम्या",
    title: "पेवेच्या बातम्या",
    titleEm: "आणि वर्तमानपत्रे",
    lead: "सूचना फलकावरून पेवेच्या बातम्या, मग पेवेत वाचली जाणारी वर्तमानपत्रे. प्रत्येक वर्तमानपत्र त्याच्या संकेतस्थळावर उघडते.",
    h2: { pewe: "पेवेच्या बातम्या", papers: "वर्तमानपत्रे", send: "पेवेची बातमी पाठवा", board: "सूचना फलक" },
    guide: {
      title: "बातम्या कशा वाचाव्या",
      steps: ["पेवेच्या स्वतःच्या बातम्या वर आहेत, सूचना फलकावरून.", "खाली वर्तमानपत्रे: संकेतस्थळासाठी नाव दाबा, किंवा आजच्या अंकासाठी ePaper.", "पेवेची एखादी बातमी आहे? 'पेवेची बातमी पाठवा' दाबा. आधी समितीचा एक सदस्य तपासेल."],
    },
  },
  ur: {
    eyebrow: "خبریں",
    title: "پیوے کی خبریں",
    titleEm: "اور اخبار",
    lead: "نوٹس بورڈ سے پیوے کی خبریں، پھر وہ اخبار جو پیوے میں پڑھے جاتے ہیں۔ ہر اخبار اپنی ویب سائٹ پر کھلتا ہے۔",
    h2: { pewe: "پیوے کی خبریں", papers: "اخبار", send: "پیوے کی خبر بھیجیں", board: "نوٹس بورڈ" },
    guide: {
      title: "خبریں کیسے پڑھیں",
      steps: ["پیوے کی اپنی خبریں اوپر ہیں، نوٹس بورڈ سے۔", "نیچے اخبار: ویب سائٹ کے لیے نام دبائیں، یا آج کے اخبار کے لیے ePaper۔", "پیوے کی کوئی خبر ہے؟ 'پیوے کی خبر بھیجیں' دبائیں۔ پہلے کمیٹی کا ایک رکن دیکھے گا۔"],
    },
  },
  ar: {
    eyebrow: "الأخبار",
    title: "أخبار بيوي",
    titleEm: "والصحف",
    lead: "أخبار بيوي من لوحة الإعلانات، ثم الصحف التي يقرؤها أهل بيوي. كل صحيفة تُفتح على موقعها الخاص.",
    h2: { pewe: "أخبار بيوي", papers: "الصحف", send: "أرسل خبرًا من بيوي", board: "لوحة الإعلانات" },
    guide: {
      title: "كيف تستخدم صفحة الأخبار",
      steps: ["أخبار بيوي الخاصة في الأعلى، من لوحة الإعلانات.", "في الأسفل الصحف: اضغط على الاسم لفتح موقعها، أو على ePaper لقراءة عدد اليوم.", "لديك خبر من بيوي؟ اضغط 'أرسل خبرًا من بيوي'. يراجعه أحد أعضاء اللجنة أولًا."],
    },
  },
};
