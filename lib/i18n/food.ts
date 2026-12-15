import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { DishKind, MealKey } from "@/lib/food";

/** The Kokani khana page and the home card, in five languages. The dishes themselves are in lib/food.ts. */
export interface FoodText {
  title: string;
  titleEm: string;
  lead: string;
  today: (day: string) => string;
  now: string;
  meal: Record<MealKey, string>;
  week: string;
  weekLead: string;
  todayTag: string;
  /** "Week 2" */
  weekN: (n: number) => string;
  /** "Week 2 of 4", beside today */
  weekOf: (n: number) => string;
  thisWeek: string;
  nextWeek: string;
  tomorrow: string;
  /** "Next on the menu", under a dish */
  nextOn: string;
  dishes: string;
  dishesLead: string;
  kind: Record<DishKind, string>;
  card: string;
  guide: Guide;
}

export const FOOD: Record<Lang, FoodText> = {
  en: {
    title: "Kokani",
    titleEm: "khana",
    lead: "Four weeks of Kokani home food: what to cook today, from morning chai to dinner, a different menu every day, and the dishes the Konkan has always cooked.",
    today: (d) => `Today, ${d}`,
    now: "Now",
    meal: { breakfast: "Breakfast", lunch: "Lunch", evening: "Evening chai", dinner: "Dinner" },
    week: "The 4-week menu",
    weekLead: "A different menu every day for four weeks, then it starts again. Change it as you like.",
    todayTag: "Today",
    weekN: (n) => `Week ${n}`,
    weekOf: (n) => `Week ${n} of 4`,
    thisWeek: "This week",
    nextWeek: "Next week",
    tomorrow: "Tomorrow",
    nextOn: "Next on the menu",
    dishes: "Kokani dishes",
    dishesLead: "Breads and breakfast, curries and fish, and the sweets of Eid and weddings.",
    kind: { breakfast: "Breakfast and breads", main: "Main course", sweet: "Sweets" },
    card: "Today's menu",
    guide: {
      title: "How to use Kokani khana",
      steps: [
        "Today's four meals are at the top. The one for this time of day is marked Now.",
        "The 4-week menu shows every day. This week is open; tap another week to see it.",
        "Kokani dishes lists the dishes with a short note on each, and the next day each one is on the menu.",
      ],
    },
  },
  hn: {
    title: "Kokani",
    titleEm: "khana",
    lead: "Kokani ghar ka khana, chaar hafte ka: aaj kya banayein, subah ki chai se raat ke khane tak, har din alag menu, aur Konkan ke purane pakwaan.",
    today: (d) => `Aaj, ${d}`,
    now: "Abhi",
    meal: { breakfast: "Nashta", lunch: "Dopahar ka khana", evening: "Shaam ki chai", dinner: "Raat ka khana" },
    week: "Chaar hafte ka menu",
    weekLead: "Chaar hafte tak har din alag menu, phir shuru se. Apne hisaab se badliye.",
    todayTag: "Aaj",
    weekN: (n) => `Hafta ${n}`,
    weekOf: (n) => `Hafta ${n} (4 mein se)`,
    thisWeek: "Is hafte",
    nextWeek: "Agle hafte",
    tomorrow: "Kal",
    nextOn: "Agli baar menu mein",
    dishes: "Kokani pakwaan",
    dishesLead: "Roti aur nashta, saalan aur machhi, aur Eid aur shaadi ki mithaiyan.",
    kind: { breakfast: "Nashta aur roti", main: "Khaas khana", sweet: "Meetha" },
    card: "Aaj ka menu",
    guide: {
      title: "Kokani khana kaise dekhein",
      steps: [
        "Upar aaj ke chaar khane hain. Is waqt ka khana Abhi likha hai.",
        "Chaar hafte ke menu mein har din hai. Is hafte ka khula hai; doosra hafta dekhne ke liye us par tap kariye.",
        "Kokani pakwaan mein har cheez ke baare mein chhoti si baat hai, aur woh agli baar kis din menu mein hai.",
      ],
    },
  },
  hi: {
    title: "कोकणी",
    titleEm: "खाना",
    lead: "कोकणी घर का खाना, चार हफ़्ते का: आज क्या बनाएँ, सुबह की चाय से रात के खाने तक, हर दिन अलग मेन्यू, और कोकण के पुराने पकवान।",
    today: (d) => `आज, ${d}`,
    now: "अभी",
    meal: { breakfast: "नाश्ता", lunch: "दोपहर का खाना", evening: "शाम की चाय", dinner: "रात का खाना" },
    week: "चार हफ़्ते का मेन्यू",
    weekLead: "चार हफ़्ते तक हर दिन अलग मेन्यू, फिर शुरू से। अपने हिसाब से बदलिए।",
    todayTag: "आज",
    weekN: (n) => `हफ़्ता ${n}`,
    weekOf: (n) => `हफ़्ता ${n} (4 में से)`,
    thisWeek: "इस हफ़्ते",
    nextWeek: "अगले हफ़्ते",
    tomorrow: "कल",
    nextOn: "अगली बार मेन्यू में",
    dishes: "कोकणी पकवान",
    dishesLead: "रोटी और नाश्ता, सालन और मछली, और ईद और शादी की मिठाइयाँ।",
    kind: { breakfast: "नाश्ता और रोटी", main: "मुख्य खाना", sweet: "मीठा" },
    card: "आज का मेन्यू",
    guide: {
      title: "कोकणी खाना कैसे देखें",
      steps: [
        "ऊपर आज के चार खाने हैं। इस वक़्त का खाना 'अभी' लिखा है।",
        "चार हफ़्ते के मेन्यू में हर दिन है। इस हफ़्ते का खुला है; दूसरा हफ़्ता देखने के लिए उस पर टैप कीजिए।",
        "कोकणी पकवान में हर चीज़ के बारे में छोटी सी बात है, और वह अगली बार किस दिन मेन्यू में है।",
      ],
    },
  },
  mr: {
    title: "कोकणी",
    titleEm: "जेवण",
    lead: "कोकणी घरगुती जेवण, चार आठवड्यांचे: आज काय बनवायचे, सकाळच्या चहापासून रात्रीच्या जेवणापर्यंत, रोज वेगळा मेन्यू, आणि कोकणातले जुने पदार्थ.",
    today: (d) => `आज, ${d}`,
    now: "आत्ता",
    meal: { breakfast: "नाश्ता", lunch: "दुपारचे जेवण", evening: "संध्याकाळचा चहा", dinner: "रात्रीचे जेवण" },
    week: "चार आठवड्यांचा मेन्यू",
    weekLead: "चार आठवडे रोज वेगळा मेन्यू, मग पुन्हा सुरुवातीपासून. आपल्या आवडीने बदला.",
    todayTag: "आज",
    weekN: (n) => `आठवडा ${n}`,
    weekOf: (n) => `आठवडा ${n} (4 पैकी)`,
    thisWeek: "हा आठवडा",
    nextWeek: "पुढचा आठवडा",
    tomorrow: "उद्या",
    nextOn: "पुढच्या वेळी मेन्यूमध्ये",
    dishes: "कोकणी पदार्थ",
    dishesLead: "भाकरी आणि नाश्ता, कालवण आणि मासळी, आणि ईद व लग्नातले गोड पदार्थ.",
    kind: { breakfast: "नाश्ता आणि भाकरी", main: "मुख्य जेवण", sweet: "गोड पदार्थ" },
    card: "आजचा मेन्यू",
    guide: {
      title: "कोकणी जेवण कसे पाहावे",
      steps: [
        "वर आजची चार जेवणे आहेत. या वेळेचे जेवण 'आत्ता' म्हणून दाखवले आहे.",
        "चार आठवड्यांच्या मेन्यूमध्ये प्रत्येक दिवस आहे. हा आठवडा उघडा आहे; दुसरा आठवडा पाहण्यासाठी त्यावर टॅप करा.",
        "कोकणी पदार्थांमध्ये प्रत्येक पदार्थाची थोडक्यात माहिती आहे, आणि तो पुढच्या वेळी कोणत्या दिवशी मेन्यूमध्ये आहे.",
      ],
    },
  },
  ur: {
    title: "کوکنی",
    titleEm: "کھانا",
    lead: "کوکنی گھر کا کھانا، چار ہفتوں کا: آج کیا بنائیں، صبح کی چائے سے رات کے کھانے تک، ہر دن الگ مینو، اور کوکن کے پرانے پکوان۔",
    today: (d) => `آج، ${d}`,
    now: "ابھی",
    meal: { breakfast: "ناشتہ", lunch: "دوپہر کا کھانا", evening: "شام کی چائے", dinner: "رات کا کھانا" },
    week: "چار ہفتوں کا مینو",
    weekLead: "چار ہفتوں تک ہر دن الگ مینو، پھر شروع سے۔ اپنی پسند سے بدلیں۔",
    todayTag: "آج",
    weekN: (n) => `ہفتہ ${n}`,
    weekOf: (n) => `ہفتہ ${n} (4 میں سے)`,
    thisWeek: "اس ہفتے",
    nextWeek: "اگلے ہفتے",
    tomorrow: "کل",
    nextOn: "اگلی بار مینو میں",
    dishes: "کوکنی پکوان",
    dishesLead: "روٹی اور ناشتہ، سالن اور مچھلی، اور عید اور شادی کی مٹھائیاں۔",
    kind: { breakfast: "ناشتہ اور روٹی", main: "خاص کھانا", sweet: "میٹھا" },
    card: "آج کا مینو",
    guide: {
      title: "کوکنی کھانا کیسے دیکھیں",
      steps: [
        "اوپر آج کے چار کھانے ہیں۔ اس وقت کا کھانا 'ابھی' لکھا ہے۔",
        "چار ہفتوں کے مینو میں ہر دن ہے۔ اس ہفتے کا کھلا ہے؛ دوسرا ہفتہ دیکھنے کے لیے اس پر ٹیپ کریں۔",
        "کوکنی پکوان میں ہر چیز کے بارے میں مختصر بات ہے، اور وہ اگلی بار کس دن مینو میں ہے۔",
      ],
    },
  },
  ar: {
    title: "المطبخ",
    titleEm: "الكوكني",
    lead: "أربعة أسابيع من الطعام البيتي الكوكني: ماذا تطبخ اليوم، من شاي الصباح إلى العشاء، قائمة مختلفة كل يوم، والأطباق التي طبختها كونكان منذ القدم.",
    today: (d) => `اليوم، ${d}`,
    now: "الآن",
    meal: { breakfast: "الفطور", lunch: "الغداء", evening: "شاي المساء", dinner: "العشاء" },
    week: "قائمة الأسابيع الأربعة",
    weekLead: "قائمة مختلفة كل يوم لأربعة أسابيع، ثم تبدأ من جديد. غيّرها كما تحب.",
    todayTag: "اليوم",
    weekN: (n) => `الأسبوع ${n}`,
    weekOf: (n) => `الأسبوع ${n} من 4`,
    thisWeek: "هذا الأسبوع",
    nextWeek: "الأسبوع القادم",
    tomorrow: "غدًا",
    nextOn: "المرة القادمة في القائمة",
    dishes: "أطباق كوكنية",
    dishesLead: "الخبز والفطور، والكاري والسمك، وحلويات العيد والأعراس.",
    kind: { breakfast: "الفطور والخبز", main: "الطبق الرئيسي", sweet: "الحلويات" },
    card: "قائمة اليوم",
    guide: {
      title: "كيف تستخدم المطبخ الكوكني",
      steps: [
        "وجبات اليوم الأربع في الأعلى. وجبة هذا الوقت من اليوم مكتوب عليها «الآن».",
        "قائمة الأسابيع الأربعة تعرض كل يوم. هذا الأسبوع مفتوح؛ اضغط على أسبوع آخر لتراه.",
        "«أطباق كوكنية» تعرض الأطباق مع ملاحظة قصيرة عن كل طبق، واليوم القادم الذي يكون فيه في القائمة.",
      ],
    },
  },
};

/** The day's name in the reader's language: Marathi and Hindi in Devanagari, the rest in English. */
export const DAY_NAMES: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  hn: ["Itwaar", "Peer", "Mangal", "Budh", "Jumeraat", "Juma", "Hafta"],
  hi: ["रविवार", "सोमवार", "मंगलवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
  mr: ["रविवार", "सोमवार", "मंगळवार", "बुधवार", "गुरुवार", "शुक्रवार", "शनिवार"],
  ur: ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"],
  ar: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
};
