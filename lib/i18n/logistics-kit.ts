import type { Lang } from "@/lib/lang";
import type { GroupKey } from "@/lib/logistics/calc/types";

/**
 * Shipping & Clearance's practical kit, the frame only: the calculators' groups
 * and buttons, the downloads and the academy, in six languages. What is inside
 * (formulas, SOPs, emails, quizzes) is in English, like the guide's topics.
 */

export interface KitText {
  nav: { gulf: string; downloads: string; academy: string };
  groups: Record<GroupKey, { name: string; line: string }>;
  c: {
    calcs: (n: number) => string;
    line: string;
    inEnglish: string;
    calculator: string;
    answer: string;
    tryExample: string;
    clear: string;
    currency: string;
    optional: string;
    waiting: string;
    fix: string;
    how: string;
    example: string;
    know: string;
    inGuide: string;
    more: string;
    all: string;
    gulfLine: string;
  };
  d: {
    line: string;
    excel: string;
    excelLine: string;
    sops: string;
    sopsLine: string;
    emails: string;
    emailsLine: string;
    download: string;
    print: string;
    copy: string;
    copied: string;
    openMail: string;
    cols: (n: number) => string;
    steps: (n: number) => string;
    all: string;
    inEnglish: string;
  };
  a: {
    line: string;
    levels: string;
    level: (n: number) => string;
    read: string;
    tools: string;
    quiz: string;
    qs: (n: number) => string;
    quizLine: (n: number) => string;
    right: string;
    wrong: string;
    next: string;
    finish: string;
    score: (a: number, b: number) => string;
    again: string;
    best: (a: number, b: number) => string;
    cases: string;
    casesLine: string;
    interview: string;
    interviewLine: string;
    answer: string;
    question: (i: number, n: number) => string;
  };
}

const EN: KitText = {
  nav: { gulf: "Gulf tools", downloads: "Downloads", academy: "Academy" },
  groups: {
    size: { name: "Size and weight", line: "CBM, volumetric and chargeable weight, and what fits in a container, on a pallet or in a truck." },
    freight: { name: "Freight", line: "LCL and FCL freight, and freight per kg, tonne, carton or pallet." },
    duty: { name: "Duty and tax", line: "UAE and India duty, VAT and GST, any country's duty, and landed cost." },
    port: { name: "Port and time", line: "Demurrage, detention, storage, free time, transit time, ETA and the cost of a delay." },
    money: { name: "Money", line: "Savings, budget variance, fuel surcharge and the cost of money held in stock." },
    stock: { name: "Stock and warehouse", line: "Stock cover, reorder point, safety stock, warehouse bills and count accuracy." },
    trade: { name: "Trade deals and Incoterms", line: "Origin (RVC), the duty a trade deal saves, and Incoterms side by side." },
    decide: { name: "Decisions", line: "Carbon, air or sea, an emergency split, cost of ownership and tender scoring." },
    kpi: { name: "Performance (KPIs)", line: "OTIF, container fill, fleet use and truck running cost." },
  },
  c: {
    calcs: (n) => `${n} calculators`,
    line: "Calculators for size, freight, duty, port time, money, stock, trade and KPIs. Type your numbers and the answer shows as you type. Each one shows its formula and a worked example.",
    inEnglish: "The calculators are in English, like the guide.",
    calculator: "Calculator",
    answer: "Answer",
    tryExample: "Fill in the example",
    clear: "Clear",
    currency: "Currency",
    optional: "optional",
    waiting: "Type the numbers above. The answer shows here.",
    fix: "Check the boxes marked above.",
    how: "How it works",
    example: "Worked example",
    know: "Good to know",
    inGuide: "In the guide",
    more: "More in this group",
    all: "All calculators",
    gulfLine: "Will it fit, what it costs to land in Dubai, freight by route, the route map and containers to scale, with this week's rates.",
  },
  d: {
    line: "Excel trackers, step-by-step SOPs and ready emails. Free to use and change.",
    excel: "Excel templates",
    excelLine: "Trackers with headings, formulas and 3 made-up sample rows. They open in Excel, Google Sheets and LibreOffice.",
    sops: "SOPs",
    sopsLine: "Standard procedures: who does what, the steps, the controls and the records. Read, print, or download as Word.",
    emails: "Ready emails",
    emailsLine: "For everyday situations. Copy one, fill in the [blanks], and send.",
    download: "Download",
    print: "Print",
    copy: "Copy",
    copied: "Copied",
    openMail: "Open in email",
    cols: (n) => `${n} columns`,
    steps: (n) => `${n} steps`,
    all: "All downloads",
    inEnglish: "In English, like the guide.",
  },
  a: {
    line: "Four levels, from first steps to running a team. Read the topics in order, try the calculators, then test yourself.",
    levels: "Levels",
    level: (n) => `Level ${n}`,
    read: "Read in this order",
    tools: "Calculators to try",
    quiz: "Test yourself",
    qs: (n) => `${n} questions`,
    quizLine: (n) => `${n} questions. Pick an answer to see at once if it is right, and why.`,
    right: "Right",
    wrong: "Not quite. Answer:",
    next: "Next question",
    finish: "See my score",
    score: (a, b) => `${a} of ${b} right`,
    again: "Start again",
    best: (a, b) => `Your best so far: ${a} of ${b}`,
    cases: "Case studies",
    casesLine: "Situations from real work: the facts, the decision, the cost, the risk, how it ended and the lesson.",
    interview: "Interview prep",
    interviewLine: "Common interview questions with model answers.",
    answer: "Model answer",
    question: (i, n) => `Question ${i} of ${n}`,
  },
};

const HN: KitText = {
  nav: { gulf: "Gulf tools", downloads: "Downloads", academy: "Academy" },
  groups: {
    size: { name: "Size aur wazan", line: "CBM, volumetric aur chargeable weight, aur container, pallet ya truck mein kitna aayega." },
    freight: { name: "Freight (bhaada)", line: "LCL aur FCL freight, aur per kg, tonne, carton ya pallet freight." },
    duty: { name: "Duty aur tax", line: "UAE aur India ki duty, VAT aur GST, kisi bhi desh ki duty, aur landed cost." },
    port: { name: "Port aur samay", line: "Demurrage, detention, storage, free time, transit, ETA aur deri ka kharch." },
    money: { name: "Paisa", line: "Bachat, budget ka farq, fuel surcharge aur stock mein ruke paise ka kharch." },
    stock: { name: "Stock aur godown", line: "Stock kitne din chalega, reorder point, safety stock, godown ka bill aur ginti ki sahi-ta." },
    trade: { name: "Trade deal aur Incoterms", line: "Origin (RVC), trade deal se duty ki bachat, aur Incoterms aamne-saamne." },
    decide: { name: "Faisle", line: "Carbon, air ya sea, emergency split, poora kharch (TCO) aur tender scoring." },
    kpi: { name: "Performance (KPI)", line: "OTIF, container kitna bhara, fleet ka istemaal aur truck ka kharch." },
  },
  c: {
    calcs: (n) => `${n} calculator`,
    line: "Size, freight, duty, port ka samay, paisa, stock, trade aur KPI ke calculator. Number likhiye, jawaab saath-saath dikhega. Har ek mein formula aur misaal hai.",
    inEnglish: "Calculator English mein hain, guide ki tarah.",
    calculator: "Calculator",
    answer: "Jawaab",
    tryExample: "Misaal bhariye",
    clear: "Saaf kariye",
    currency: "Currency",
    optional: "zaroori nahin",
    waiting: "Upar number likhiye. Jawaab yahan dikhega.",
    fix: "Upar nishaan wale box dekhiye.",
    how: "Kaise nikalta hai",
    example: "Misaal",
    know: "Dhyaan rakhiye",
    inGuide: "Guide mein padhiye",
    more: "Isi group ke aur",
    all: "Sab calculator",
    gulfLine: "Maal fit hoga ya nahin, Dubai tak ka kharch, raaste ka freight, raaston ka map aur container naap se, is hafte ke rate ke saath.",
  },
  d: {
    line: "Excel tracker, step-by-step SOP aur taiyaar email. Muft hain, apne hisaab se badaliye.",
    excel: "Excel templates",
    excelLine: "Heading, formula aur 3 banawati misaal ki lines ke saath. Excel, Google Sheets aur LibreOffice mein khulte hain.",
    sops: "SOP",
    sopsLine: "Kaam ka tareeka: kaun kya karega, steps, jaanch aur record. Padhiye, print kijiye ya Word mein download kijiye.",
    emails: "Taiyaar email",
    emailsLine: "Roz ke kaam ke liye. Copy kijiye, [khaali jagah] bhariye, aur bhejiye.",
    download: "Download",
    print: "Print",
    copy: "Copy",
    copied: "Copy ho gaya",
    openMail: "Email app mein kholiye",
    cols: (n) => `${n} column`,
    steps: (n) => `${n} step`,
    all: "Sab downloads",
    inEnglish: "English mein, guide ki tarah.",
  },
  a: {
    line: "Chaar level, pehle qadam se team chalane tak. Topic kram se padhiye, calculator chalaiye, phir khud ko jaanchiye.",
    levels: "Level",
    level: (n) => `Level ${n}`,
    read: "Is kram mein padhiye",
    tools: "Ye calculator chalaiye",
    quiz: "Khud ko jaanchiye",
    qs: (n) => `${n} sawaal`,
    quizLine: (n) => `${n} sawaal. Jawaab chuniye, sahi hai ya nahin aur kyon, turant dikhega.`,
    right: "Sahi",
    wrong: "Sahi nahin. Jawab:",
    next: "Agla sawaal",
    finish: "Mera score dekhiye",
    score: (a, b) => `${b} mein se ${a} sahi`,
    again: "Phir se shuru",
    best: (a, b) => `Ab tak ka best: ${b} mein se ${a}`,
    cases: "Case studies",
    casesLine: "Asli kaam jaisi baatein: kya hua, kya faisla hua, kharch, risk, nateeja aur seekh.",
    interview: "Interview ki taiyaari",
    interviewLine: "Interview ke aam sawaal, achhe jawaab ke saath.",
    answer: "Achha jawaab",
    question: (i, n) => `Sawaal ${i} / ${n}`,
  },
};

const HI: KitText = {
  nav: { gulf: "खाड़ी टूल", downloads: "डाउनलोड", academy: "अकादमी" },
  groups: {
    size: { name: "आकार और वज़न", line: "CBM, वॉल्यूमेट्रिक और चार्जेबल वज़न, और कंटेनर, पैलेट या ट्रक में कितना आएगा।" },
    freight: { name: "फ्रेट (भाड़ा)", line: "LCL और FCL फ्रेट, और प्रति किलो, टन, कार्टन या पैलेट फ्रेट।" },
    duty: { name: "ड्यूटी और टैक्स", line: "UAE और भारत की ड्यूटी, VAT और GST, किसी भी देश की ड्यूटी, और लैंडेड कॉस्ट।" },
    port: { name: "पोर्ट और समय", line: "डेमरेज, डिटेंशन, स्टोरेज, फ्री टाइम, ट्रांज़िट, ETA और देरी का ख़र्च।" },
    money: { name: "पैसा", line: "बचत, बजट का अंतर, फ्यूल सरचार्ज और स्टॉक में रुके पैसे का ख़र्च।" },
    stock: { name: "स्टॉक और गोदाम", line: "स्टॉक कितने दिन चलेगा, रीऑर्डर पॉइंट, सेफ्टी स्टॉक, गोदाम का बिल और गिनती की सटीकता।" },
    trade: { name: "ट्रेड डील और Incoterms", line: "ओरिजिन (RVC), ट्रेड डील से ड्यूटी की बचत, और Incoterms आमने-सामने।" },
    decide: { name: "फ़ैसले", line: "कार्बन, हवाई या समुद्री, इमरजेंसी स्प्लिट, कुल ख़र्च (TCO) और टेंडर स्कोरिंग।" },
    kpi: { name: "प्रदर्शन (KPI)", line: "OTIF, कंटेनर कितना भरा, फ्लीट का इस्तेमाल और ट्रक का ख़र्च।" },
  },
  c: {
    calcs: (n) => `${n} कैलकुलेटर`,
    line: "आकार, फ्रेट, ड्यूटी, पोर्ट का समय, पैसा, स्टॉक, ट्रेड और KPI के कैलकुलेटर। नंबर लिखिए, जवाब साथ-साथ दिखेगा। हर एक में फ़ॉर्मूला और उदाहरण है।",
    inEnglish: "कैलकुलेटर अंग्रेज़ी में हैं, गाइड की तरह।",
    calculator: "कैलकुलेटर",
    answer: "जवाब",
    tryExample: "उदाहरण भरें",
    clear: "साफ़ करें",
    currency: "मुद्रा",
    optional: "ज़रूरी नहीं",
    waiting: "ऊपर नंबर लिखिए। जवाब यहाँ दिखेगा।",
    fix: "ऊपर चिह्नित बॉक्स देखिए।",
    how: "कैसे निकलता है",
    example: "उदाहरण",
    know: "ध्यान रखें",
    inGuide: "गाइड में पढ़ें",
    more: "इसी समूह के और",
    all: "सभी कैलकुलेटर",
    gulfLine: "माल फ़िट होगा या नहीं, दुबई तक का ख़र्च, रूट का फ्रेट, रूट का नक्शा और नाप से कंटेनर, इस हफ़्ते के रेट के साथ।",
  },
  d: {
    line: "Excel ट्रैकर, स्टेप-बाय-स्टेप SOP और तैयार ईमेल। मुफ़्त हैं, अपने हिसाब से बदलिए।",
    excel: "Excel टेम्पलेट",
    excelLine: "हेडिंग, फ़ॉर्मूला और 3 नमूना पंक्तियों के साथ। Excel, Google Sheets और LibreOffice में खुलते हैं।",
    sops: "SOP",
    sopsLine: "काम का तरीक़ा: कौन क्या करेगा, स्टेप, जाँच और रिकॉर्ड। पढ़िए, प्रिंट कीजिए या Word में डाउनलोड कीजिए।",
    emails: "तैयार ईमेल",
    emailsLine: "रोज़ के काम के लिए। कॉपी कीजिए, [ख़ाली जगह] भरिए, और भेजिए।",
    download: "डाउनलोड",
    print: "प्रिंट",
    copy: "कॉपी",
    copied: "कॉपी हो गया",
    openMail: "ईमेल ऐप में खोलें",
    cols: (n) => `${n} कॉलम`,
    steps: (n) => `${n} स्टेप`,
    all: "सभी डाउनलोड",
    inEnglish: "अंग्रेज़ी में, गाइड की तरह।",
  },
  a: {
    line: "चार लेवल, पहले क़दम से टीम चलाने तक। टॉपिक क्रम से पढ़िए, कैलकुलेटर चलाइए, फिर ख़ुद को जाँचिए।",
    levels: "लेवल",
    level: (n) => `लेवल ${n}`,
    read: "इस क्रम में पढ़ें",
    tools: "ये कैलकुलेटर चलाएँ",
    quiz: "ख़ुद को जाँचें",
    qs: (n) => `${n} सवाल`,
    quizLine: (n) => `${n} सवाल। जवाब चुनिए, सही है या नहीं और क्यों, तुरंत दिखेगा।`,
    right: "सही",
    wrong: "सही नहीं। जवाब:",
    next: "अगला सवाल",
    finish: "मेरा स्कोर देखें",
    score: (a, b) => `${b} में से ${a} सही`,
    again: "फिर से शुरू करें",
    best: (a, b) => `अब तक का सबसे अच्छा: ${b} में से ${a}`,
    cases: "केस स्टडी",
    casesLine: "असली काम जैसी स्थितियाँ: क्या हुआ, क्या फ़ैसला हुआ, ख़र्च, जोखिम, नतीजा और सीख।",
    interview: "इंटरव्यू की तैयारी",
    interviewLine: "इंटरव्यू के आम सवाल, अच्छे जवाब के साथ।",
    answer: "अच्छा जवाब",
    question: (i, n) => `सवाल ${i} / ${n}`,
  },
};

const MR: KitText = {
  nav: { gulf: "आखाती साधने", downloads: "डाउनलोड", academy: "अकादमी" },
  groups: {
    size: { name: "आकार आणि वजन", line: "CBM, व्हॉल्युमेट्रिक आणि चार्जेबल वजन, आणि कंटेनर, पॅलेट किंवा ट्रकमध्ये किती बसेल." },
    freight: { name: "फ्रेट (भाडे)", line: "LCL आणि FCL फ्रेट, आणि प्रति किलो, टन, कार्टन किंवा पॅलेट फ्रेट." },
    duty: { name: "ड्युटी आणि कर", line: "UAE आणि भारताची ड्युटी, VAT आणि GST, कोणत्याही देशाची ड्युटी, आणि लँडेड कॉस्ट." },
    port: { name: "बंदर आणि वेळ", line: "डेमरेज, डिटेन्शन, स्टोरेज, फ्री टाइम, ट्रान्झिट, ETA आणि उशिराचा खर्च." },
    money: { name: "पैसा", line: "बचत, बजेटमधील फरक, फ्युएल सरचार्ज आणि साठ्यात अडकलेल्या पैशाचा खर्च." },
    stock: { name: "साठा आणि गोदाम", line: "साठा किती दिवस पुरेल, रीऑर्डर पॉइंट, सेफ्टी स्टॉक, गोदामाचे बिल आणि मोजणीची अचूकता." },
    trade: { name: "व्यापार करार आणि Incoterms", line: "ओरिजिन (RVC), व्यापार करारामुळे ड्युटीची बचत, आणि Incoterms समोरासमोर." },
    decide: { name: "निर्णय", line: "कार्बन, विमान की जहाज, इमर्जन्सी स्प्लिट, एकूण खर्च (TCO) आणि टेंडर स्कोरिंग." },
    kpi: { name: "कामगिरी (KPI)", line: "OTIF, कंटेनर किती भरला, ताफ्याचा वापर आणि ट्रकचा खर्च." },
  },
  c: {
    calcs: (n) => `${n} कॅल्क्युलेटर`,
    line: "आकार, फ्रेट, ड्युटी, बंदरातील वेळ, पैसा, साठा, व्यापार आणि KPI चे कॅल्क्युलेटर. आकडे लिहा, उत्तर लगेच दिसेल. प्रत्येकात सूत्र आणि उदाहरण आहे.",
    inEnglish: "कॅल्क्युलेटर इंग्रजीत आहेत, मार्गदर्शकाप्रमाणे.",
    calculator: "कॅल्क्युलेटर",
    answer: "उत्तर",
    tryExample: "उदाहरण भरा",
    clear: "पुसा",
    currency: "चलन",
    optional: "ऐच्छिक",
    waiting: "वर आकडे लिहा. उत्तर इथे दिसेल.",
    fix: "वर खूण केलेले बॉक्स तपासा.",
    how: "कसे काढतात",
    example: "उदाहरण",
    know: "लक्षात ठेवा",
    inGuide: "मार्गदर्शकात वाचा",
    more: "याच गटातील आणखी",
    all: "सर्व कॅल्क्युलेटर",
    gulfLine: "माल बसेल का, दुबईपर्यंतचा खर्च, मार्गानुसार फ्रेट, मार्गांचा नकाशा आणि मापानुसार कंटेनर, या आठवड्याच्या दरांसह.",
  },
  d: {
    line: "Excel ट्रॅकर, टप्प्याटप्प्याने SOP आणि तयार ईमेल. मोफत आहेत, हवे तसे बदला.",
    excel: "Excel टेम्पलेट",
    excelLine: "शीर्षके, सूत्रे आणि 3 नमुना ओळींसह. Excel, Google Sheets आणि LibreOffice मध्ये उघडतात.",
    sops: "SOP",
    sopsLine: "कामाची पद्धत: कोण काय करेल, टप्पे, तपासणी आणि नोंदी. वाचा, प्रिंट करा किंवा Word मध्ये डाउनलोड करा.",
    emails: "तयार ईमेल",
    emailsLine: "रोजच्या कामासाठी. कॉपी करा, [रिकाम्या जागा] भरा, आणि पाठवा.",
    download: "डाउनलोड",
    print: "प्रिंट",
    copy: "कॉपी",
    copied: "कॉपी झाले",
    openMail: "ईमेल ॲपमध्ये उघडा",
    cols: (n) => `${n} स्तंभ`,
    steps: (n) => `${n} टप्पे`,
    all: "सर्व डाउनलोड",
    inEnglish: "इंग्रजीत, मार्गदर्शकाप्रमाणे.",
  },
  a: {
    line: "चार स्तर, पहिल्या पावलापासून टीम चालवण्यापर्यंत. विषय क्रमाने वाचा, कॅल्क्युलेटर वापरा, मग स्वतःला तपासा.",
    levels: "स्तर",
    level: (n) => `स्तर ${n}`,
    read: "या क्रमाने वाचा",
    tools: "हे कॅल्क्युलेटर वापरा",
    quiz: "स्वतःला तपासा",
    qs: (n) => `${n} प्रश्न`,
    quizLine: (n) => `${n} प्रश्न. उत्तर निवडा, बरोबर की चूक आणि का, लगेच दिसेल.`,
    right: "बरोबर",
    wrong: "बरोबर नाही. उत्तर:",
    next: "पुढचा प्रश्न",
    finish: "माझे गुण पाहा",
    score: (a, b) => `${b} पैकी ${a} बरोबर`,
    again: "पुन्हा सुरू करा",
    best: (a, b) => `आतापर्यंतचे सर्वोत्तम: ${b} पैकी ${a}`,
    cases: "केस स्टडी",
    casesLine: "प्रत्यक्ष कामासारख्या परिस्थिती: काय घडले, काय ठरले, खर्च, धोका, निकाल आणि धडा.",
    interview: "मुलाखतीची तयारी",
    interviewLine: "मुलाखतीतील नेहमीचे प्रश्न, चांगल्या उत्तरांसह.",
    answer: "चांगले उत्तर",
    question: (i, n) => `प्रश्न ${i} / ${n}`,
  },
};

const UR: KitText = {
  nav: { gulf: "خلیجی ٹولز", downloads: "ڈاؤن لوڈ", academy: "اکیڈمی" },
  groups: {
    size: { name: "سائز اور وزن", line: "CBM، والیومیٹرک اور چارج ایبل وزن، اور کنٹینر، پیلیٹ یا ٹرک میں کتنا آئے گا۔" },
    freight: { name: "فریٹ (بھاڑا)", line: "LCL اور FCL فریٹ، اور فی کلو، ٹن، کارٹن یا پیلیٹ فریٹ۔" },
    duty: { name: "ڈیوٹی اور ٹیکس", line: "UAE اور بھارت کی ڈیوٹی، VAT اور GST، کسی بھی ملک کی ڈیوٹی، اور لینڈڈ کاسٹ۔" },
    port: { name: "بندرگاہ اور وقت", line: "ڈیمرج، ڈیٹینشن، اسٹوریج، فری ٹائم، ٹرانزٹ، ETA اور تاخیر کا خرچ۔" },
    money: { name: "پیسہ", line: "بچت، بجٹ کا فرق، فیول سرچارج اور اسٹاک میں رکے پیسے کا خرچ۔" },
    stock: { name: "اسٹاک اور گودام", line: "اسٹاک کتنے دن چلے گا، ری آرڈر پوائنٹ، سیفٹی اسٹاک، گودام کا بل اور گنتی کی درستی۔" },
    trade: { name: "تجارتی معاہدے اور Incoterms", line: "اوریجن (RVC)، تجارتی معاہدے سے ڈیوٹی کی بچت، اور Incoterms آمنے سامنے۔" },
    decide: { name: "فیصلے", line: "کاربن، ہوائی یا سمندری، ایمرجنسی اسپلٹ، کل خرچ (TCO) اور ٹینڈر اسکورنگ۔" },
    kpi: { name: "کارکردگی (KPI)", line: "OTIF، کنٹینر کتنا بھرا، فلیٹ کا استعمال اور ٹرک کا خرچ۔" },
  },
  c: {
    calcs: (n) => `${n} کیلکولیٹر`,
    line: "سائز، فریٹ، ڈیوٹی، بندرگاہ کا وقت، پیسہ، اسٹاک، تجارت اور KPI کے کیلکولیٹر۔ نمبر لکھیں، جواب ساتھ ساتھ دکھے گا۔ ہر ایک میں فارمولا اور مثال ہے۔",
    inEnglish: "کیلکولیٹر انگریزی میں ہیں، گائیڈ کی طرح۔",
    calculator: "کیلکولیٹر",
    answer: "جواب",
    tryExample: "مثال بھریں",
    clear: "صاف کریں",
    currency: "کرنسی",
    optional: "ضروری نہیں",
    waiting: "اوپر نمبر لکھیں۔ جواب یہاں دکھے گا۔",
    fix: "اوپر نشان زدہ خانے دیکھیں۔",
    how: "کیسے نکلتا ہے",
    example: "مثال",
    know: "دھیان رکھیں",
    inGuide: "گائیڈ میں پڑھیں",
    more: "اسی گروپ کے اور",
    all: "سب کیلکولیٹر",
    gulfLine: "مال فٹ ہوگا یا نہیں، دبئی تک کا خرچ، روٹ کا فریٹ، روٹ کا نقشہ اور ناپ سے کنٹینر، اس ہفتے کے ریٹ کے ساتھ۔",
  },
  d: {
    line: "Excel ٹریکر، قدم بہ قدم SOP اور تیار ای میل۔ مفت ہیں، اپنے حساب سے بدلیں۔",
    excel: "Excel ٹیمپلیٹ",
    excelLine: "سرخیوں، فارمولوں اور 3 نمونہ قطاروں کے ساتھ۔ Excel، Google Sheets اور LibreOffice میں کھلتے ہیں۔",
    sops: "SOP",
    sopsLine: "کام کا طریقہ: کون کیا کرے گا، مراحل، جانچ اور ریکارڈ۔ پڑھیں، پرنٹ کریں یا Word میں ڈاؤن لوڈ کریں۔",
    emails: "تیار ای میل",
    emailsLine: "روز کے کام کے لیے۔ کاپی کریں، [خالی جگہیں] بھریں، اور بھیجیں۔",
    download: "ڈاؤن لوڈ",
    print: "پرنٹ",
    copy: "کاپی",
    copied: "کاپی ہو گیا",
    openMail: "ای میل ایپ میں کھولیں",
    cols: (n) => `${n} کالم`,
    steps: (n) => `${n} مراحل`,
    all: "سب ڈاؤن لوڈ",
    inEnglish: "انگریزی میں، گائیڈ کی طرح۔",
  },
  a: {
    line: "چار لیول، پہلے قدم سے ٹیم چلانے تک۔ موضوعات ترتیب سے پڑھیں، کیلکولیٹر چلائیں، پھر خود کو جانچیں۔",
    levels: "لیول",
    level: (n) => `لیول ${n}`,
    read: "اس ترتیب سے پڑھیں",
    tools: "یہ کیلکولیٹر چلائیں",
    quiz: "خود کو جانچیں",
    qs: (n) => `${n} سوال`,
    quizLine: (n) => `${n} سوال۔ جواب چنیں، صحیح ہے یا نہیں اور کیوں، فوراً دکھے گا۔`,
    right: "صحیح",
    wrong: "صحیح نہیں۔ جواب:",
    next: "اگلا سوال",
    finish: "میرا اسکور دیکھیں",
    score: (a, b) => `${b} میں سے ${a} صحیح`,
    again: "پھر سے شروع کریں",
    best: (a, b) => `اب تک کا بہترین: ${b} میں سے ${a}`,
    cases: "کیس اسٹڈی",
    casesLine: "اصل کام جیسی صورتیں: کیا ہوا، کیا فیصلہ ہوا، خرچ، خطرہ، نتیجہ اور سبق۔",
    interview: "انٹرویو کی تیاری",
    interviewLine: "انٹرویو کے عام سوال، اچھے جواب کے ساتھ۔",
    answer: "اچھا جواب",
    question: (i, n) => `سوال ${i} / ${n}`,
  },
};

/** Arabic counts: 1, 2, 3 to 10 (plural), 11 and up (singular). */
const arCount = (n: number, one: string, two: string, few: string, many: string) =>
  n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;

const AR: KitText = {
  nav: { gulf: "أدوات الخليج", downloads: "التنزيلات", academy: "الأكاديمية" },
  groups: {
    size: { name: "الحجم والوزن", line: "المتر المكعب، والوزن الحجمي والوزن المحتسب، وما تتسع له الحاوية أو المنصة أو الشاحنة." },
    freight: { name: "أجرة الشحن", line: "شحن LCL وFCL، والأجرة لكل كيلو أو طن أو كرتونة أو منصة." },
    duty: { name: "الرسوم والضرائب", line: "رسوم الإمارات والهند، وضريبة القيمة المضافة وGST، ورسوم أي بلد، والتكلفة الواصلة." },
    port: { name: "الميناء والوقت", line: "غرامات التأخير داخل الميناء وخارجه، والتخزين، والمهلة المجانية، ومدة العبور، وموعد الوصول، وكلفة التأخير." },
    money: { name: "المال", line: "التوفير، وفرق الميزانية، ورسم الوقود، وكلفة المال المجمّد في المخزون." },
    stock: { name: "المخزون والمستودع", line: "كم يكفي المخزون، ونقطة إعادة الطلب، ومخزون الأمان، وفاتورة المستودع، ودقة الجرد." },
    trade: { name: "الاتفاقيات التجارية وIncoterms", line: "قاعدة المنشأ (RVC)، وما توفره الاتفاقية من رسوم، وIncoterms جنبًا إلى جنب." },
    decide: { name: "القرارات", line: "الكربون، وجوًا أم بحرًا، وتقسيم الشحنة الطارئة، والتكلفة الكلية للملكية، وتقييم العطاءات." },
    kpi: { name: "الأداء (KPI)", line: "التسليم في الموعد وكاملًا (OTIF)، وامتلاء الحاوية، واستخدام الأسطول، وكلفة تشغيل الشاحنة." },
  },
  c: {
    calcs: (n) => arCount(n, "حاسبة واحدة", "حاسبتان", "حاسبات", "حاسبة"),
    line: "حاسبات للحجم والشحن والرسوم ووقت الميناء والمال والمخزون والتجارة ومؤشرات الأداء. اكتب أرقامك فيظهر الجواب فورًا. لكل حاسبة معادلتها ومثال محلول.",
    inEnglish: "الحاسبات بالإنجليزية، مثل الدليل.",
    calculator: "الحاسبة",
    answer: "الجواب",
    tryExample: "املأ المثال",
    clear: "امسح",
    currency: "العملة",
    optional: "اختياري",
    waiting: "اكتب الأرقام في الأعلى، ويظهر الجواب هنا.",
    fix: "راجع الخانات المعلَّمة في الأعلى.",
    how: "طريقة الحساب",
    example: "مثال محلول",
    know: "انتبه",
    inGuide: "اقرأ في الدليل",
    more: "المزيد في هذه المجموعة",
    all: "كل الحاسبات",
    gulfLine: "هل تتسع البضاعة، وكلفة وصولها إلى دبي، وأجرة الشحن حسب الخط، وخريطة الخطوط، والحاويات بمقاسها، مع أسعار هذا الأسبوع.",
  },
  d: {
    line: "متتبعات Excel، وإجراءات تشغيل خطوة بخطوة (SOP)، ورسائل بريد جاهزة. مجانية ويمكنك تعديلها.",
    excel: "قوالب Excel",
    excelLine: "مع العناوين والمعادلات و3 صفوف نموذجية. تفتح في Excel وGoogle Sheets وLibreOffice.",
    sops: "إجراءات التشغيل (SOP)",
    sopsLine: "من يفعل ماذا، والخطوات، والضوابط، والسجلات. اقرأها أو اطبعها أو نزّلها بصيغة Word.",
    emails: "رسائل بريد جاهزة",
    emailsLine: "لمواقف العمل اليومية. انسخ الرسالة، واملأ [الفراغات]، وأرسلها.",
    download: "تنزيل",
    print: "طباعة",
    copy: "نسخ",
    copied: "تم النسخ",
    openMail: "افتح في تطبيق البريد",
    cols: (n) => arCount(n, "عمود واحد", "عمودان", "أعمدة", "عمودًا"),
    steps: (n) => arCount(n, "خطوة واحدة", "خطوتان", "خطوات", "خطوة"),
    all: "كل التنزيلات",
    inEnglish: "بالإنجليزية، مثل الدليل.",
  },
  a: {
    line: "أربعة مستويات، من الخطوة الأولى إلى إدارة فريق. اقرأ المواضيع بالترتيب، وجرّب الحاسبات، ثم اختبر نفسك.",
    levels: "المستويات",
    level: (n) => `المستوى ${n}`,
    read: "اقرأ بهذا الترتيب",
    tools: "جرّب هذه الحاسبات",
    quiz: "اختبر نفسك",
    qs: (n) => arCount(n, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا"),
    quizLine: (n) => `${arCount(n, "سؤال واحد", "سؤالان", "أسئلة", "سؤالًا")}. اختر جوابًا لترى فورًا إن كان صحيحًا، ولماذا.`,
    right: "صحيح",
    wrong: "ليس تمامًا. الجواب:",
    next: "السؤال التالي",
    finish: "اعرض نتيجتي",
    score: (a, b) => `${a} من ${b} صحيحة`,
    again: "ابدأ من جديد",
    best: (a, b) => `أفضل نتيجة لك حتى الآن: ${a} من ${b}`,
    cases: "دراسات حالة",
    casesLine: "مواقف من العمل الحقيقي: ماذا حدث، وماذا تقرر، والكلفة، والخطر، والنتيجة، والدرس.",
    interview: "التحضير للمقابلة",
    interviewLine: "أسئلة شائعة في المقابلات مع أجوبة نموذجية.",
    answer: "جواب نموذجي",
    question: (i, n) => `السؤال ${i} من ${n}`,
  },
};

export const KIT: Record<Lang, KitText> = { en: EN, hn: HN, hi: HI, mr: MR, ur: UR, ar: AR };
