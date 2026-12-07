import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The Walk page in five languages. */
export interface WalkText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  start: string;
  stop: string;
  walking: string;
  steps: string;
  today: string;
  ofGoal: (g: string) => string;
  km: string;
  time: string;
  kcal: string;
  goal: string;
  streak: (n: number) => string;
  week: string;
  noSensor: string;
  byDistance: string;
  denied: string;
  done: string;
  note: string;
  days: string[];
  guide: Guide;
}

export const WALK: Record<Lang, WalkText> = {
  en: {
    eyebrow: "Pewe · Walk",
    title: "Walk",
    titleEm: "every day",
    lead: "Start a walk and the phone counts your steps and distance. Set a daily goal and keep your streak going.",
    start: "Start walk",
    stop: "Stop",
    walking: "Walking… keep this page open",
    steps: "steps",
    today: "Today",
    ofGoal: (g) => `of ${g}`,
    km: "km",
    time: "time",
    kcal: "kcal, about",
    goal: "Daily goal",
    streak: (n) => (n === 1 ? "1 day in a row" : `${n} days in a row`),
    week: "This week",
    noSensor: "This phone gives no step sensor to the page. Steps are worked out from the distance walked.",
    byDistance: "Counting by distance",
    denied: "Location is off, so distance is not counted. Steps still are.",
    done: "Goal reached today. Well done!",
    note: "Counts while this page is open and the screen is on (it stays on during a walk). For all-day counting, use your phone's own health app.",
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    guide: { title: "How to use Walk", steps: ["Choose a daily goal.", "Tap Start walk and keep the page open; the screen stays on.", "Tap Stop when you finish. Today's steps and your streak are kept on this phone."] },
  },
  hn: {
    eyebrow: "Pewe · Walk",
    title: "Walk",
    titleEm: "roz",
    lead: "Walk shuru kariye, phone aapke kadam aur doori ginega. Roz ka goal rakhiye aur silsila banaye rakhiye.",
    start: "Walk shuru",
    stop: "Ruko",
    walking: "Chal rahe hain… yeh page khula rakhiye",
    steps: "kadam",
    today: "Aaj",
    ofGoal: (g) => `${g} mein se`,
    km: "km",
    time: "waqt",
    kcal: "kcal, lagbhag",
    goal: "Roz ka goal",
    streak: (n) => `${n} din lagaataar`,
    week: "Is hafte",
    noSensor: "Yeh phone page ko kadam ka sensor nahin deta. Kadam doori se gine jaate hain.",
    byDistance: "Doori se gin rahe hain",
    denied: "Location band hai, isliye doori nahin gini jaati. Kadam gine jaate hain.",
    done: "Aaj ka goal poora. Shabaash!",
    note: "Jab tak yeh page khula hai aur screen on hai tab tak ginta hai (walk mein screen on rehti hai). Din bhar ginne ke liye phone ka health app chalaiye.",
    days: ["Itwar", "Som", "Mangal", "Budh", "Jumeraat", "Juma", "Shanivar"],
    guide: { title: "Walk kaise chalayein", steps: ["Roz ka goal chuniye.", "Walk shuru dabaiye aur page khula rakhiye; screen on rahegi.", "Khatam ho to Ruko dabaiye. Aaj ke kadam aur silsila is phone mein rahte hain."] },
  },
  hi: {
    eyebrow: "पेवे · सैर",
    title: "सैर",
    titleEm: "रोज़",
    lead: "सैर शुरू कीजिए, फ़ोन आपके क़दम और दूरी गिनेगा। रोज़ का लक्ष्य रखिए और सिलसिला बनाए रखिए।",
    start: "सैर शुरू",
    stop: "रुकिए",
    walking: "चल रहे हैं… यह पेज खुला रखिए",
    steps: "क़दम",
    today: "आज",
    ofGoal: (g) => `${g} में से`,
    km: "किमी",
    time: "समय",
    kcal: "किलो कैलोरी, लगभग",
    goal: "रोज़ का लक्ष्य",
    streak: (n) => `लगातार ${n} दिन`,
    week: "इस हफ़्ते",
    noSensor: "यह फ़ोन पेज को क़दम का सेंसर नहीं देता। क़दम दूरी से गिने जाते हैं।",
    byDistance: "दूरी से गिन रहे हैं",
    denied: "लोकेशन बंद है, इसलिए दूरी नहीं गिनी जाती। क़दम गिने जाते हैं।",
    done: "आज का लक्ष्य पूरा। शाबाश!",
    note: "जब तक यह पेज खुला है और स्क्रीन चालू है तब तक गिनता है (सैर में स्क्रीन चालू रहती है)। दिन भर गिनने के लिए फ़ोन का हेल्थ ऐप चलाइए।",
    days: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
    guide: { title: "सैर कैसे चलाएँ", steps: ["रोज़ का लक्ष्य चुनिए।", "सैर शुरू दबाइए और पेज खुला रखिए; स्क्रीन चालू रहेगी।", "ख़त्म हो तो रुकिए दबाइए। आज के क़दम और सिलसिला इस फ़ोन में रहते हैं।"] },
  },
  mr: {
    eyebrow: "पेवे · चालणे",
    title: "चालणे",
    titleEm: "रोज",
    lead: "चालणे सुरू करा, फोन तुमची पावले आणि अंतर मोजेल. रोजचे ध्येय ठेवा आणि सलग दिवस टिकवा.",
    start: "चालणे सुरू",
    stop: "थांबा",
    walking: "चालत आहात… हे पान उघडे ठेवा",
    steps: "पावले",
    today: "आज",
    ofGoal: (g) => `${g} पैकी`,
    km: "किमी",
    time: "वेळ",
    kcal: "किलोकॅलरी, सुमारे",
    goal: "रोजचे ध्येय",
    streak: (n) => `सलग ${n} दिवस`,
    week: "या आठवड्यात",
    noSensor: "हा फोन पानाला पावलांचा सेन्सर देत नाही. पावले अंतरावरून मोजली जातात.",
    byDistance: "अंतरावरून मोजत आहे",
    denied: "लोकेशन बंद आहे, म्हणून अंतर मोजले जात नाही. पावले मोजली जातात.",
    done: "आजचे ध्येय पूर्ण. शाब्बास!",
    note: "हे पान उघडे आणि स्क्रीन चालू असेपर्यंत मोजते (चालताना स्क्रीन चालू राहते). दिवसभर मोजण्यासाठी फोनचे हेल्थ ॲप वापरा.",
    days: ["रवि", "सोम", "मंगळ", "बुध", "गुरु", "शुक्र", "शनि"],
    guide: { title: "चालणे कसे वापरावे", steps: ["रोजचे ध्येय निवडा.", "चालणे सुरू दाबा आणि पान उघडे ठेवा; स्क्रीन चालू राहील.", "संपल्यावर थांबा दाबा. आजची पावले आणि सलग दिवस या फोनमध्ये राहतात."] },
  },
  ur: {
    eyebrow: "پیوے · سیر",
    title: "سیر",
    titleEm: "روز",
    lead: "سیر شروع کیجیے، فون آپ کے قدم اور فاصلہ گنے گا۔ روز کا ہدف رکھیے اور سلسلہ قائم رکھیے۔",
    start: "سیر شروع",
    stop: "رکیے",
    walking: "چل رہے ہیں… یہ صفحہ کھلا رکھیے",
    steps: "قدم",
    today: "آج",
    ofGoal: (g) => `${g} میں سے`,
    km: "کلومیٹر",
    time: "وقت",
    kcal: "کلو کیلوری، تقریباً",
    goal: "روز کا ہدف",
    streak: (n) => `مسلسل ${n} دن`,
    week: "اس ہفتے",
    noSensor: "یہ فون صفحے کو قدم کا سینسر نہیں دیتا۔ قدم فاصلے سے گنے جاتے ہیں۔",
    byDistance: "فاصلے سے گن رہے ہیں",
    denied: "لوکیشن بند ہے، اس لیے فاصلہ نہیں گنا جاتا۔ قدم گنے جاتے ہیں۔",
    done: "آج کا ہدف پورا۔ شاباش!",
    note: "جب تک یہ صفحہ کھلا ہے اور اسکرین آن ہے تب تک گنتا ہے (سیر میں اسکرین آن رہتی ہے)۔ دن بھر گننے کے لیے فون کی ہیلتھ ایپ چلائیے۔",
    days: ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"],
    guide: { title: "سیر کیسے چلائیں", steps: ["روز کا ہدف چنیے۔", "سیر شروع دبائیے اور صفحہ کھلا رکھیے؛ اسکرین آن رہے گی۔", "ختم ہو تو رکیے دبائیے۔ آج کے قدم اور سلسلہ اس فون میں رہتے ہیں۔"] },
  },
};
