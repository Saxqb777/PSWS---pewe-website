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
    lead: "A week of Kokani home food: what to cook today, from morning to night, and the dishes the Konkan has always cooked.",
    today: (d) => `Today, ${d}`,
    now: "Now",
    meal: { breakfast: "Breakfast", lunch: "Lunch", evening: "Evening chai", dinner: "Dinner" },
    week: "The week",
    weekLead: "One idea for every meal of the week. Change it as you like.",
    todayTag: "Today",
    dishes: "Kokani dishes",
    dishesLead: "Breads and breakfast, curries and fish, and the sweets of Eid and weddings.",
    kind: { breakfast: "Breakfast and breads", main: "Main course", sweet: "Sweets" },
    card: "Today's menu",
    guide: {
      title: "How to use Kokani khana",
      steps: [
        "Today's four meals are at the top. The one for this time of day is marked Now.",
        "The week shows a meal idea for every day.",
        "Kokani dishes lists the dishes with a short note on each.",
      ],
    },
  },
  hn: {
    title: "Kokani",
    titleEm: "khana",
    lead: "Kokani ghar ka khana, poore hafte ka: aaj kya banayein, subah se raat tak, aur Konkan ke purane pakwaan.",
    today: (d) => `Aaj, ${d}`,
    now: "Abhi",
    meal: { breakfast: "Nashta", lunch: "Dopahar ka khana", evening: "Shaam ki chai", dinner: "Raat ka khana" },
    week: "Poora hafta",
    weekLead: "Har din ke har khane ke liye ek idea. Apne hisaab se badliye.",
    todayTag: "Aaj",
    dishes: "Kokani pakwaan",
    dishesLead: "Roti aur nashta, saalan aur machhi, aur Eid aur shaadi ki mithaiyan.",
    kind: { breakfast: "Nashta aur roti", main: "Khaas khana", sweet: "Meetha" },
    card: "Aaj ka menu",
    guide: {
      title: "Kokani khana kaise dekhein",
      steps: [
        "Upar aaj ke chaar khane hain. Is waqt ka khana Abhi likha hai.",
        "Poora hafta mein har din ka idea hai.",
        "Kokani pakwaan mein har cheez ke baare mein chhoti si baat hai.",
      ],
    },
  },
  hi: {
    title: "कोकणी",
    titleEm: "खाना",
    lead: "कोकणी घर का खाना, पूरे हफ़्ते का: आज क्या बनाएँ, सुबह से रात तक, और कोकण के पुराने पकवान।",
    today: (d) => `आज, ${d}`,
    now: "अभी",
    meal: { breakfast: "नाश्ता", lunch: "दोपहर का खाना", evening: "शाम की चाय", dinner: "रात का खाना" },
    week: "पूरा हफ़्ता",
    weekLead: "हर दिन के हर खाने के लिए एक सुझाव। अपने हिसाब से बदलिए।",
    todayTag: "आज",
    dishes: "कोकणी पकवान",
    dishesLead: "रोटी और नाश्ता, सालन और मछली, और ईद और शादी की मिठाइयाँ।",
    kind: { breakfast: "नाश्ता और रोटी", main: "मुख्य खाना", sweet: "मीठा" },
    card: "आज का मेन्यू",
    guide: {
      title: "कोकणी खाना कैसे देखें",
      steps: [
        "ऊपर आज के चार खाने हैं। इस वक़्त का खाना 'अभी' लिखा है।",
        "पूरे हफ़्ते में हर दिन का सुझाव है।",
        "कोकणी पकवान में हर चीज़ के बारे में छोटी सी बात है।",
      ],
    },
  },
  mr: {
    title: "कोकणी",
    titleEm: "जेवण",
    lead: "कोकणी घरगुती जेवण, संपूर्ण आठवड्याचे: आज काय बनवायचे, सकाळपासून रात्रीपर्यंत, आणि कोकणातले जुने पदार्थ.",
    today: (d) => `आज, ${d}`,
    now: "आत्ता",
    meal: { breakfast: "नाश्ता", lunch: "दुपारचे जेवण", evening: "संध्याकाळचा चहा", dinner: "रात्रीचे जेवण" },
    week: "संपूर्ण आठवडा",
    weekLead: "आठवड्याच्या प्रत्येक जेवणासाठी एक कल्पना. आपल्या आवडीने बदला.",
    todayTag: "आज",
    dishes: "कोकणी पदार्थ",
    dishesLead: "भाकरी आणि नाश्ता, कालवण आणि मासळी, आणि ईद व लग्नातले गोड पदार्थ.",
    kind: { breakfast: "नाश्ता आणि भाकरी", main: "मुख्य जेवण", sweet: "गोड पदार्थ" },
    card: "आजचा मेन्यू",
    guide: {
      title: "कोकणी जेवण कसे पाहावे",
      steps: [
        "वर आजची चार जेवणे आहेत. या वेळेचे जेवण 'आत्ता' म्हणून दाखवले आहे.",
        "संपूर्ण आठवड्यात प्रत्येक दिवसाची कल्पना आहे.",
        "कोकणी पदार्थांमध्ये प्रत्येक पदार्थाची थोडक्यात माहिती आहे.",
      ],
    },
  },
  ur: {
    title: "کوکنی",
    titleEm: "کھانا",
    lead: "کوکنی گھر کا کھانا، پورے ہفتے کا: آج کیا بنائیں، صبح سے رات تک، اور کوکن کے پرانے پکوان۔",
    today: (d) => `آج، ${d}`,
    now: "ابھی",
    meal: { breakfast: "ناشتہ", lunch: "دوپہر کا کھانا", evening: "شام کی چائے", dinner: "رات کا کھانا" },
    week: "پورا ہفتہ",
    weekLead: "ہر دن کے ہر کھانے کے لیے ایک خیال۔ اپنی پسند سے بدلیں۔",
    todayTag: "آج",
    dishes: "کوکنی پکوان",
    dishesLead: "روٹی اور ناشتہ، سالن اور مچھلی، اور عید اور شادی کی مٹھائیاں۔",
    kind: { breakfast: "ناشتہ اور روٹی", main: "خاص کھانا", sweet: "میٹھا" },
    card: "آج کا مینو",
    guide: {
      title: "کوکنی کھانا کیسے دیکھیں",
      steps: [
        "اوپر آج کے چار کھانے ہیں۔ اس وقت کا کھانا 'ابھی' لکھا ہے۔",
        "پورے ہفتے میں ہر دن کا خیال ہے۔",
        "کوکنی پکوان میں ہر چیز کے بارے میں مختصر بات ہے۔",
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
};
