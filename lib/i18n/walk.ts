import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The Walk & Fitness page in five languages (the exercises are in fitness.ts). */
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
  /** today's calories under the ring: an estimate, said so */
  burnt: (k: string) => string;
  estimate: string;
  weekTotal: (steps: string, k: string) => string;
  weight: string;
  weightHint: string;
  kg: string;
  kcalNote: string;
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
    eyebrow: "Pewe · Walk & Fitness",
    title: "Walk &",
    titleEm: "Fitness",
    lead: "Start a walk and the phone counts your steps, distance and calories. Then do a few gentle exercises with the timer, no equipment needed.",
    start: "Start walk",
    stop: "Stop",
    walking: "Walking… keep this page open",
    steps: "steps",
    today: "Today",
    ofGoal: (g) => `of ${g}`,
    km: "km",
    time: "time",
    kcal: "kcal, about",
    burnt: (k) => `About ${k} kcal burned walking today`,
    estimate: "estimate",
    weekTotal: (s, k) => `${s} steps this week · about ${k} kcal`,
    weight: "Your weight",
    weightHint: "optional, for the calorie estimate",
    kg: "kg",
    kcalNote: "Calories are only an estimate: about 0.04 kcal a step for a 70 kg person, a little more or less by your weight. Your weight stays on this phone.",
    goal: "Daily goal",
    streak: (n) => (n === 1 ? "1 day in a row" : `${n} days in a row`),
    week: "This week",
    noSensor: "This phone gives no step sensor to the page. Steps are worked out from the distance walked.",
    byDistance: "Counting by distance",
    denied: "Location is off, so distance is not counted. Steps still are.",
    done: "Goal reached today. Well done!",
    note: "Counts while this page is open and the screen is on (it stays on during a walk). For all-day counting, use your phone's own health app.",
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    guide: {
      title: "How to use Walk & Fitness",
      steps: [
        "Choose a daily goal. If you like, type your weight for a closer calorie estimate.",
        "Tap Start walk and keep the page open; the screen stays on.",
        "Tap Stop when you finish. Today's steps, calories and your streak are kept on this phone.",
        "For exercises, tap Start the routine: the timer takes you through each one with a short rest. Or tap Start on just one.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Walk aur Fitness",
    title: "Walk aur",
    titleEm: "Fitness",
    lead: "Walk shuru kariye, phone aapke kadam, doori aur calorie ginega. Phir timer ke saath kuch halki kasrat kijiye, bina kisi saaman ke.",
    start: "Walk shuru",
    stop: "Ruko",
    walking: "Chal rahe hain… yeh page khula rakhiye",
    steps: "kadam",
    today: "Aaj",
    ofGoal: (g) => `${g} mein se`,
    km: "km",
    time: "waqt",
    kcal: "kcal, lagbhag",
    burnt: (k) => `Aaj chalne se lagbhag ${k} calorie jali`,
    estimate: "andaaza",
    weekTotal: (s, k) => `Is hafte ${s} kadam · lagbhag ${k} calorie`,
    weight: "Aapka wazan",
    weightHint: "zaroori nahin, calorie ke andaaze ke liye",
    kg: "kg",
    kcalNote: "Calorie sirf andaaza hai: 70 kg wale ke liye har kadam par lagbhag 0.04 kcal, aapke wazan ke hisaab se thoda kam ya zyada. Wazan isi phone mein rehta hai.",
    goal: "Roz ka goal",
    streak: (n) => `${n} din lagaataar`,
    week: "Is hafte",
    noSensor: "Yeh phone page ko kadam ka sensor nahin deta. Kadam doori se gine jaate hain.",
    byDistance: "Doori se gin rahe hain",
    denied: "Location band hai, isliye doori nahin gini jaati. Kadam gine jaate hain.",
    done: "Aaj ka goal poora. Shabaash!",
    note: "Jab tak yeh page khula hai aur screen on hai tab tak ginta hai (walk mein screen on rehti hai). Din bhar ginne ke liye phone ka health app chalaiye.",
    days: ["Itwar", "Som", "Mangal", "Budh", "Jumeraat", "Juma", "Shanivar"],
    guide: {
      title: "Walk aur Fitness kaise chalayein",
      steps: [
        "Roz ka goal chuniye. Chahein to apna wazan likhiye, calorie ka andaaza behtar hoga.",
        "Walk shuru dabaiye aur page khula rakhiye; screen on rahegi.",
        "Khatam ho to Ruko dabaiye. Aaj ke kadam, calorie aur silsila is phone mein rahte hain.",
        "Kasrat ke liye Kasrat shuru kariye dabaiye: timer har kasrat karwata hai, beech mein thoda aaram. Ya kisi ek par Shuru dabaiye.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · सैर और फ़िटनेस",
    title: "सैर और",
    titleEm: "फ़िटनेस",
    lead: "सैर शुरू कीजिए, फ़ोन आपके क़दम, दूरी और कैलोरी गिनेगा। फिर टाइमर के साथ कुछ हल्की कसरत कीजिए, बिना किसी सामान के।",
    start: "सैर शुरू",
    stop: "रुकिए",
    walking: "चल रहे हैं… यह पेज खुला रखिए",
    steps: "क़दम",
    today: "आज",
    ofGoal: (g) => `${g} में से`,
    km: "किमी",
    time: "समय",
    kcal: "किलो कैलोरी, लगभग",
    burnt: (k) => `आज चलने से लगभग ${k} कैलोरी जलीं`,
    estimate: "अंदाज़ा",
    weekTotal: (s, k) => `इस हफ़्ते ${s} क़दम · लगभग ${k} कैलोरी`,
    weight: "आपका वज़न",
    weightHint: "ज़रूरी नहीं, कैलोरी के अंदाज़े के लिए",
    kg: "किलो",
    kcalNote: "कैलोरी सिर्फ़ अंदाज़ा है: 70 किलो वाले के लिए हर क़दम पर लगभग 0.04 कैलोरी, आपके वज़न के हिसाब से थोड़ा कम या ज़्यादा। वज़न इसी फ़ोन में रहता है।",
    goal: "रोज़ का लक्ष्य",
    streak: (n) => `लगातार ${n} दिन`,
    week: "इस हफ़्ते",
    noSensor: "यह फ़ोन पेज को क़दम का सेंसर नहीं देता। क़दम दूरी से गिने जाते हैं।",
    byDistance: "दूरी से गिन रहे हैं",
    denied: "लोकेशन बंद है, इसलिए दूरी नहीं गिनी जाती। क़दम गिने जाते हैं।",
    done: "आज का लक्ष्य पूरा। शाबाश!",
    note: "जब तक यह पेज खुला है और स्क्रीन चालू है तब तक गिनता है (सैर में स्क्रीन चालू रहती है)। दिन भर गिनने के लिए फ़ोन का हेल्थ ऐप चलाइए।",
    days: ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"],
    guide: {
      title: "सैर और फ़िटनेस कैसे चलाएँ",
      steps: [
        "रोज़ का लक्ष्य चुनिए। चाहें तो अपना वज़न लिखिए, कैलोरी का अंदाज़ा बेहतर होगा।",
        "सैर शुरू दबाइए और पेज खुला रखिए; स्क्रीन चालू रहेगी।",
        "ख़त्म हो तो रुकिए दबाइए। आज के क़दम, कैलोरी और सिलसिला इस फ़ोन में रहते हैं।",
        "कसरत के लिए कसरत शुरू कीजिए दबाइए: टाइमर हर कसरत करवाता है, बीच में थोड़ा आराम। या किसी एक पर शुरू दबाइए।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · चालणे आणि व्यायाम",
    title: "चालणे आणि",
    titleEm: "व्यायाम",
    lead: "चालणे सुरू करा, फोन तुमची पावले, अंतर आणि कॅलरी मोजेल. मग टायमरसोबत थोडा हलका व्यायाम करा, कोणत्याही साहित्याशिवाय.",
    start: "चालणे सुरू",
    stop: "थांबा",
    walking: "चालत आहात… हे पान उघडे ठेवा",
    steps: "पावले",
    today: "आज",
    ofGoal: (g) => `${g} पैकी`,
    km: "किमी",
    time: "वेळ",
    kcal: "किलोकॅलरी, सुमारे",
    burnt: (k) => `आज चालण्याने सुमारे ${k} कॅलरी जळल्या`,
    estimate: "अंदाज",
    weekTotal: (s, k) => `या आठवड्यात ${s} पावले · सुमारे ${k} कॅलरी`,
    weight: "तुमचे वजन",
    weightHint: "गरजेचे नाही, कॅलरीच्या अंदाजासाठी",
    kg: "किलो",
    kcalNote: "कॅलरी फक्त अंदाज आहे: 70 किलो वजनाच्या व्यक्तीसाठी प्रत्येक पावलाला सुमारे 0.04 कॅलरी, तुमच्या वजनानुसार थोडे कमी-जास्त. वजन याच फोनमध्ये राहते.",
    goal: "रोजचे ध्येय",
    streak: (n) => `सलग ${n} दिवस`,
    week: "या आठवड्यात",
    noSensor: "हा फोन पानाला पावलांचा सेन्सर देत नाही. पावले अंतरावरून मोजली जातात.",
    byDistance: "अंतरावरून मोजत आहे",
    denied: "लोकेशन बंद आहे, म्हणून अंतर मोजले जात नाही. पावले मोजली जातात.",
    done: "आजचे ध्येय पूर्ण. शाब्बास!",
    note: "हे पान उघडे आणि स्क्रीन चालू असेपर्यंत मोजते (चालताना स्क्रीन चालू राहते). दिवसभर मोजण्यासाठी फोनचे हेल्थ ॲप वापरा.",
    days: ["रवि", "सोम", "मंगळ", "बुध", "गुरु", "शुक्र", "शनि"],
    guide: {
      title: "चालणे आणि व्यायाम कसे वापरावे",
      steps: [
        "रोजचे ध्येय निवडा. हवे असल्यास तुमचे वजन लिहा, कॅलरीचा अंदाज जवळचा येईल.",
        "चालणे सुरू दाबा आणि पान उघडे ठेवा; स्क्रीन चालू राहील.",
        "संपल्यावर थांबा दाबा. आजची पावले, कॅलरी आणि सलग दिवस या फोनमध्ये राहतात.",
        "व्यायामासाठी व्यायाम सुरू करा दाबा: टायमर प्रत्येक व्यायाम करवून घेतो, मध्ये थोडी विश्रांती. किंवा एखाद्या व्यायामावर सुरू दाबा.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · سیر اور فٹنس",
    title: "سیر اور",
    titleEm: "فٹنس",
    lead: "سیر شروع کیجیے، فون آپ کے قدم، فاصلہ اور کیلوری گنے گا۔ پھر ٹائمر کے ساتھ کچھ ہلکی ورزش کیجیے، بغیر کسی سامان کے۔",
    start: "سیر شروع",
    stop: "رکیے",
    walking: "چل رہے ہیں… یہ صفحہ کھلا رکھیے",
    steps: "قدم",
    today: "آج",
    ofGoal: (g) => `${g} میں سے`,
    km: "کلومیٹر",
    time: "وقت",
    kcal: "کلو کیلوری، تقریباً",
    burnt: (k) => `آج چلنے سے تقریباً ${k} کیلوری جلیں`,
    estimate: "اندازہ",
    weekTotal: (s, k) => `اس ہفتے ${s} قدم · تقریباً ${k} کیلوری`,
    weight: "آپ کا وزن",
    weightHint: "ضروری نہیں، کیلوری کے اندازے کے لیے",
    kg: "کلو",
    kcalNote: "کیلوری صرف اندازہ ہے: 70 کلو والے کے لیے ہر قدم پر تقریباً 0.04 کیلوری، آپ کے وزن کے حساب سے تھوڑا کم یا زیادہ۔ وزن اسی فون میں رہتا ہے۔",
    goal: "روز کا ہدف",
    streak: (n) => `مسلسل ${n} دن`,
    week: "اس ہفتے",
    noSensor: "یہ فون صفحے کو قدم کا سینسر نہیں دیتا۔ قدم فاصلے سے گنے جاتے ہیں۔",
    byDistance: "فاصلے سے گن رہے ہیں",
    denied: "لوکیشن بند ہے، اس لیے فاصلہ نہیں گنا جاتا۔ قدم گنے جاتے ہیں۔",
    done: "آج کا ہدف پورا۔ شاباش!",
    note: "جب تک یہ صفحہ کھلا ہے اور اسکرین آن ہے تب تک گنتا ہے (سیر میں اسکرین آن رہتی ہے)۔ دن بھر گننے کے لیے فون کی ہیلتھ ایپ چلائیے۔",
    days: ["اتوار", "پیر", "منگل", "بدھ", "جمعرات", "جمعہ", "ہفتہ"],
    guide: {
      title: "سیر اور فٹنس کیسے چلائیں",
      steps: [
        "روز کا ہدف چنیے۔ چاہیں تو اپنا وزن لکھیے، کیلوری کا اندازہ بہتر ہوگا۔",
        "سیر شروع دبائیے اور صفحہ کھلا رکھیے؛ اسکرین آن رہے گی۔",
        "ختم ہو تو رکیے دبائیے۔ آج کے قدم، کیلوری اور سلسلہ اس فون میں رہتے ہیں۔",
        "ورزش کے لیے ورزش شروع کیجیے دبائیے: ٹائمر ہر ورزش کرواتا ہے، بیچ میں تھوڑا آرام۔ یا کسی ایک پر شروع دبائیے۔",
      ],
    },
  },
  ar: {
    eyebrow: "بيوي · المشي واللياقة",
    title: "المشي",
    titleEm: "واللياقة",
    lead: "ابدأ المشي، وسيعدّ الهاتف خطواتك والمسافة والسعرات الحرارية. ثم قم ببعض التمارين الخفيفة مع المؤقت، دون أي أدوات.",
    start: "ابدأ المشي",
    stop: "توقف",
    walking: "جارٍ المشي… أبقِ هذه الصفحة مفتوحة",
    steps: "خطوة",
    today: "اليوم",
    ofGoal: (g) => `من ${g}`,
    km: "كم",
    time: "الوقت",
    kcal: "سعرة حرارية، تقريبًا",
    burnt: (k) => `السعرات المحروقة بالمشي اليوم: نحو ${k}`,
    estimate: "تقدير",
    weekTotal: (s, k) => `خطوات هذا الأسبوع: ${s} · السعرات: نحو ${k}`,
    weight: "وزنك",
    weightHint: "اختياري، لتقدير السعرات",
    kg: "كغ",
    kcalNote: "السعرات مجرد تقدير: نحو 0.04 سعرة حرارية لكل خطوة لشخص وزنه 70 كغ، أكثر أو أقل قليلًا حسب وزنك. يبقى وزنك على هذا الهاتف.",
    goal: "الهدف اليومي",
    streak: (n) =>
      n === 1
        ? "يوم واحد على التوالي"
        : n === 2
          ? "يومان على التوالي"
          : n % 100 >= 3 && n % 100 <= 10
            ? `${n} أيام على التوالي`
            : n % 100 >= 11
              ? `${n} يومًا على التوالي`
              : `${n} يوم على التوالي`,
    week: "هذا الأسبوع",
    noSensor: "هذا الهاتف لا يعطي الصفحة حسّاس خطوات. تُحسب الخطوات من المسافة المقطوعة.",
    byDistance: "العدّ حسب المسافة",
    denied: "الموقع مغلق، لذلك لا تُحسب المسافة. لكن الخطوات تُحسب.",
    done: "تحقق هدف اليوم. أحسنت!",
    note: "يعدّ ما دامت هذه الصفحة مفتوحة والشاشة مضاءة (تبقى مضاءة أثناء المشي). للعدّ طوال اليوم، استخدم تطبيق الصحة في هاتفك.",
    days: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"],
    guide: {
      title: "كيف تستخدم المشي واللياقة",
      steps: [
        "اختر هدفًا يوميًا. وإن شئت، اكتب وزنك لتقدير أدق للسعرات.",
        "اضغط «ابدأ المشي» وأبقِ الصفحة مفتوحة؛ تبقى الشاشة مضاءة.",
        "اضغط «توقف» عند الانتهاء. تُحفظ خطوات اليوم والسعرات وأيامك المتتالية على هذا الهاتف.",
        "للتمارين، اضغط «ابدأ التمارين»: يأخذك المؤقت عبر كل تمرين مع راحة قصيرة. أو اضغط «ابدأ» على تمرين واحد فقط.",
      ],
    },
  },
};
