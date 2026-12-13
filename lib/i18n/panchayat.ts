import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** the first four letters; the two RTI appeals' names are in panchayat-more */
export type BaseKind = "complaint" | "rti" | "request" | "follow";
export type LetterKind = BaseKind | "appeal1" | "appeal2";
export const LETTER_KINDS: LetterKind[] = ["complaint", "request", "rti", "appeal1", "appeal2", "follow"];

export interface PanchayatText {
  title: string;
  titleEm: string;
  lead: string;
  notPanchayat: string;
  factsTitle: string;
  factsLine: (year: number) => string;
  people: string;
  households: string;
  men: string;
  women: string;
  villages: string;
  village: string;
  censusName: string;
  code: string;
  lgd: string;
  taluka: string;
  district: string;
  watchOut: (taluka: string, lgd: string) => string;
  teamTitle: string;
  teamLine: string;
  team: { sarpanch: string; upSarpanch: string; gramSevak: string; office: string };
  waiting: string;
  fundsTitle: string;
  fundsSteps: string[];
  fundsTip: string;
  linksTitle: string;
  links: Record<"egram" | "aaple" | "zp" | "lgd", { name: string; line: string }>;
  letterTitle: string;
  letterLine: string;
  privateLine: string;
  kind: Record<BaseKind, string>;
  letterLang: string;
  f: { name: string; place: string; placePh: string; mobile: string; subject: string; subjectPh: string; detail: string; detailPh: string; earlier: string };
  optional: string;
  copy: string;
  copied: string;
  print: string;
  guide: Guide;
}

const LINKS_EN = {
  egram: { name: "eGramSwaraj", line: "The Panchayat's plan, the money it got and what it spent" },
  aaple: { name: "Aaple Sarkar", line: "Certificates and other Maharashtra government services online" },
  zp: { name: "Zilla Parishad Ratnagiri", line: "The district body above the Gram Panchayat, and Guhagar Panchayat Samiti" },
  lgd: { name: "Local Government Directory", line: "Official names and codes of every Panchayat and village" },
};

export const PANCHAYAT_T: Record<Lang, PanchayatText> = {
  en: {
    title: "Gram",
    titleEm: "Panchayat",
    lead: "Pewe Gram Panchayat from government records, how to check its work and money yourself, and ready letters you can print and give at the office.",
    notPanchayat: "PSWS is not the Gram Panchayat. This page only helps you find official information and write to the Panchayat yourself.",
    factsTitle: "From government records",
    factsLine: (y) => `People and homes are from the ${y} census, the latest one published.`,
    people: "people",
    households: "households",
    men: "men",
    women: "women",
    villages: "villages",
    village: "Village",
    censusName: "Census name",
    code: "Village code",
    lgd: "Panchayat code (LGD)",
    taluka: "Taluka",
    district: "District",
    watchOut: (t, c) => `Watch out: another Peve Gram Panchayat is in ${t} taluka (code ${c}). On government sites, always pick Guhagar taluka.`,
    teamTitle: "Panchayat team and office",
    teamLine: "We show these only after the Panchayat office confirms them.",
    team: { sarpanch: "Sarpanch", upSarpanch: "Up-Sarpanch", gramSevak: "Gram Sevak", office: "Office days and timings" },
    waiting: "Waiting for official info",
    fundsTitle: "Check the Panchayat's money yourself",
    fundsSteps: [
      "Open egramswaraj.gov.in, or the Meri Panchayat app from the Play Store.",
      "Choose Maharashtra, then Ratnagiri, then Guhagar, then Peve.",
      "Look at the plan for the year and the money received and spent.",
    ],
    fundsTip: "The amounts come only from these official pages. This site does not copy or change them.",
    linksTitle: "Government pages",
    links: LINKS_EN,
    letterTitle: "Write to the Panchayat",
    letterLine: "Pick a letter, fill in a few lines, then print it or copy it. Sign it and give it at the Panchayat office, and keep a copy with the date stamped.",
    privateLine: "Nothing you type here leaves your phone. The site does not send or save the letter.",
    kind: { complaint: "Complaint", request: "Request", rti: "RTI application", follow: "Reminder" },
    letterLang: "Letter in",
    f: {
      name: "Your name",
      place: "Your wadi or address",
      placePh: "For example: Varcha Mohalla",
      mobile: "Mobile",
      subject: "About what",
      subjectPh: "For example: street light not working",
      detail: "What happened, or what you want",
      detailPh: "Write it in your own words",
      earlier: "Date of your first letter",
    },
    optional: "optional",
    copy: "Copy the letter",
    copied: "Copied",
    print: "Print",
    guide: {
      title: "How to use this page",
      steps: ["Facts come only from government records. Empty boxes wait for the Panchayat office.", "To see the Panchayat's money, follow the eGramSwaraj steps and pick Guhagar taluka.", "To write to the Panchayat, pick a letter, fill it in, then print or copy it and give it at the office."],
    },
  },
  hn: {
    title: "Gram",
    titleEm: "Panchayat",
    lead: "Sarkari records se Pewe Gram Panchayat, uska kaam aur paisa khud kaise dekhein, aur tayyar letter jo aap print karke office mein de sakte hain.",
    notPanchayat: "PSWS Gram Panchayat nahi hai. Yeh page sirf sarkari jaankari dhoondhne aur Panchayat ko khud likhne mein madad karta hai.",
    factsTitle: "Sarkari records se",
    factsLine: (y) => `Log aur ghar ${y} ki census se hain, jo sabse nayi chhapi hui hai.`,
    people: "log",
    households: "ghar",
    men: "mard",
    women: "auratein",
    villages: "gaon",
    village: "Gaon",
    censusName: "Census mein naam",
    code: "Gaon code",
    lgd: "Panchayat code (LGD)",
    taluka: "Taluka",
    district: "Zilla",
    watchOut: (t, c) => `Dhyan dein: ek aur Peve Gram Panchayat ${t} taluka mein hai (code ${c}). Sarkari site par hamesha Guhagar taluka chunein.`,
    teamTitle: "Panchayat team aur office",
    teamLine: "Yeh tab dikhayenge jab Panchayat office pakka karega.",
    team: { sarpanch: "Sarpanch", upSarpanch: "Up-Sarpanch", gramSevak: "Gram Sevak", office: "Office ke din aur time" },
    waiting: "Sarkari jaankari ka intezaar",
    fundsTitle: "Panchayat ka paisa khud dekhiye",
    fundsSteps: [
      "egramswaraj.gov.in kholiye, ya Play Store se Meri Panchayat app.",
      "Maharashtra, phir Ratnagiri, phir Guhagar, phir Peve chuniye.",
      "Saal ka plan aur aaya hua aur kharch hua paisa dekhiye.",
    ],
    fundsTip: "Rakam sirf in sarkari pages se aati hai. Yeh site unhe copy ya badalti nahi.",
    linksTitle: "Sarkari pages",
    links: {
      egram: { name: "eGramSwaraj", line: "Panchayat ka plan, mila hua paisa aur kharch" },
      aaple: { name: "Aaple Sarkar", line: "Dakhle aur Maharashtra sarkar ki doosri sevayein online" },
      zp: { name: "Zilla Parishad Ratnagiri", line: "Gram Panchayat ke upar ki zilla sanstha, aur Guhagar Panchayat Samiti" },
      lgd: { name: "Local Government Directory", line: "Har Panchayat aur gaon ke sarkari naam aur code" },
    },
    letterTitle: "Panchayat ko likhiye",
    letterLine: "Letter chuniye, kuch lines bhariye, phir print ya copy kijiye. Sign karke Panchayat office mein dijiye, aur tareekh ke thappe wali copy apne paas rakhiye.",
    privateLine: "Yahan likha kuch bhi aapke phone se bahar nahi jaata. Site letter na bhejti hai na rakhti hai.",
    kind: { complaint: "Shikayat", request: "Darkhwast", rti: "RTI arzi", follow: "Yaad-dihani" },
    letterLang: "Letter ki bhasha",
    f: {
      name: "Aapka naam",
      place: "Aapki wadi ya pata",
      placePh: "Jaise: Varcha Mohalla",
      mobile: "Mobile",
      subject: "Kis baare mein",
      subjectPh: "Jaise: street light band hai",
      detail: "Kya hua, ya aap kya chahte hain",
      detailPh: "Apne shabdon mein likhiye",
      earlier: "Pehle letter ki tareekh",
    },
    optional: "zaroori nahi",
    copy: "Letter copy karo",
    copied: "Copy ho gaya",
    print: "Print",
    guide: {
      title: "Yeh page kaise use karein",
      steps: ["Jaankari sirf sarkari records se hai. Khaali box Panchayat office ka intezaar karte hain.", "Panchayat ka paisa dekhne ke liye eGramSwaraj ke steps follow kijiye aur Guhagar taluka chuniye.", "Panchayat ko likhne ke liye letter chuniye, bhariye, phir print ya copy karke office mein dijiye."],
    },
  },
  hi: {
    title: "ग्राम",
    titleEm: "पंचायत",
    lead: "सरकारी रिकॉर्ड से पेवे ग्राम पंचायत, उसका काम और पैसा खुद कैसे देखें, और तैयार पत्र जो आप प्रिंट करके दफ़्तर में दे सकते हैं।",
    notPanchayat: "PSWS ग्राम पंचायत नहीं है। यह पेज सिर्फ़ सरकारी जानकारी ढूँढने और पंचायत को खुद लिखने में मदद करता है।",
    factsTitle: "सरकारी रिकॉर्ड से",
    factsLine: (y) => `लोग और घर ${y} की जनगणना से हैं, जो सबसे नई छपी हुई है।`,
    people: "लोग",
    households: "घर",
    men: "पुरुष",
    women: "महिलाएँ",
    villages: "गाँव",
    village: "गाँव",
    censusName: "जनगणना में नाम",
    code: "गाँव कोड",
    lgd: "पंचायत कोड (LGD)",
    taluka: "तालुका",
    district: "ज़िला",
    watchOut: (t, c) => `ध्यान दें: एक और पेवे ग्राम पंचायत ${t} तालुका में है (कोड ${c})। सरकारी साइट पर हमेशा गुहागर तालुका चुनें।`,
    teamTitle: "पंचायत टीम और दफ़्तर",
    teamLine: "ये तभी दिखाएँगे जब पंचायत दफ़्तर पक्का करेगा।",
    team: { sarpanch: "सरपंच", upSarpanch: "उप-सरपंच", gramSevak: "ग्राम सेवक", office: "दफ़्तर के दिन और समय" },
    waiting: "सरकारी जानकारी का इंतज़ार",
    fundsTitle: "पंचायत का पैसा खुद देखिए",
    fundsSteps: [
      "egramswaraj.gov.in खोलिए, या Play Store से Meri Panchayat ऐप।",
      "महाराष्ट्र, फिर रत्नागिरी, फिर गुहागर, फिर पेवे चुनिए।",
      "साल का प्लान और आया हुआ और खर्च हुआ पैसा देखिए।",
    ],
    fundsTip: "रकम सिर्फ़ इन सरकारी पेजों से आती है। यह साइट उन्हें कॉपी या बदलती नहीं।",
    linksTitle: "सरकारी पेज",
    links: {
      egram: { name: "eGramSwaraj", line: "पंचायत का प्लान, मिला हुआ पैसा और खर्च" },
      aaple: { name: "आपले सरकार", line: "दाखले और महाराष्ट्र सरकार की दूसरी सेवाएँ ऑनलाइन" },
      zp: { name: "ज़िला परिषद रत्नागिरी", line: "ग्राम पंचायत के ऊपर की ज़िला संस्था, और गुहागर पंचायत समिति" },
      lgd: { name: "Local Government Directory", line: "हर पंचायत और गाँव के सरकारी नाम और कोड" },
    },
    letterTitle: "पंचायत को लिखिए",
    letterLine: "पत्र चुनिए, कुछ लाइनें भरिए, फिर प्रिंट या कॉपी कीजिए। साइन करके पंचायत दफ़्तर में दीजिए, और तारीख़ की मुहर वाली कॉपी अपने पास रखिए।",
    privateLine: "यहाँ लिखा कुछ भी आपके फ़ोन से बाहर नहीं जाता। साइट पत्र न भेजती है न रखती है।",
    kind: { complaint: "शिकायत", request: "विनती", rti: "RTI अर्ज़ी", follow: "याद-दिहानी" },
    letterLang: "पत्र की भाषा",
    f: {
      name: "आपका नाम",
      place: "आपकी वाड़ी या पता",
      placePh: "जैसे: वरचा मोहल्ला",
      mobile: "मोबाइल",
      subject: "किस बारे में",
      subjectPh: "जैसे: स्ट्रीट लाइट बंद है",
      detail: "क्या हुआ, या आप क्या चाहते हैं",
      detailPh: "अपने शब्दों में लिखिए",
      earlier: "पहले पत्र की तारीख़",
    },
    optional: "ज़रूरी नहीं",
    copy: "पत्र कॉपी करें",
    copied: "कॉपी हो गया",
    print: "प्रिंट",
    guide: {
      title: "यह पेज कैसे इस्तेमाल करें",
      steps: ["जानकारी सिर्फ़ सरकारी रिकॉर्ड से है। खाली बॉक्स पंचायत दफ़्तर का इंतज़ार करते हैं।", "पंचायत का पैसा देखने के लिए eGramSwaraj के स्टेप फ़ॉलो कीजिए और गुहागर तालुका चुनिए।", "पंचायत को लिखने के लिए पत्र चुनिए, भरिए, फिर प्रिंट या कॉपी करके दफ़्तर में दीजिए।"],
    },
  },
  mr: {
    title: "ग्राम",
    titleEm: "पंचायत",
    lead: "सरकारी नोंदींमधून पेवे ग्रामपंचायत, तिचे काम आणि पैसा स्वतः कसा पाहायचा, आणि छापून कार्यालयात देता येतील अशी तयार पत्रे.",
    notPanchayat: "PSWS ही ग्रामपंचायत नाही. हे पान फक्त सरकारी माहिती शोधायला आणि ग्रामपंचायतीला स्वतः लिहायला मदत करते.",
    factsTitle: "सरकारी नोंदींमधून",
    factsLine: (y) => `लोकसंख्या आणि घरे ${y} च्या जनगणनेतून आहेत, जी सर्वात नवी प्रसिद्ध झालेली आहे.`,
    people: "लोक",
    households: "कुटुंबे",
    men: "पुरुष",
    women: "स्त्रिया",
    villages: "गावे",
    village: "गाव",
    censusName: "जनगणनेतील नाव",
    code: "गाव कोड",
    lgd: "ग्रामपंचायत कोड (LGD)",
    taluka: "तालुका",
    district: "जिल्हा",
    watchOut: (t, c) => `लक्ष द्या: पेवे नावाची दुसरी ग्रामपंचायत ${t} तालुक्यात आहे (कोड ${c}). सरकारी साइटवर नेहमी गुहागर तालुका निवडा.`,
    teamTitle: "ग्रामपंचायत सदस्य आणि कार्यालय",
    teamLine: "ग्रामपंचायत कार्यालयाने खात्री केल्यावरच हे दाखवले जाईल.",
    team: { sarpanch: "सरपंच", upSarpanch: "उपसरपंच", gramSevak: "ग्रामसेवक", office: "कार्यालयाचे दिवस आणि वेळ" },
    waiting: "अधिकृत माहितीची प्रतीक्षा",
    fundsTitle: "ग्रामपंचायतीचा निधी स्वतः पाहा",
    fundsSteps: [
      "egramswaraj.gov.in उघडा, किंवा Play Store मधून Meri Panchayat ॲप.",
      "महाराष्ट्र, मग रत्नागिरी, मग गुहागर, मग पेवे निवडा.",
      "वर्षाचा आराखडा आणि मिळालेला व खर्च झालेला निधी पाहा.",
    ],
    fundsTip: "रकमा फक्त या सरकारी पानांवरून येतात. ही साइट त्या कॉपी करत नाही किंवा बदलत नाही.",
    linksTitle: "सरकारी पाने",
    links: {
      egram: { name: "eGramSwaraj", line: "ग्रामपंचायतीचा आराखडा, मिळालेला निधी आणि खर्च" },
      aaple: { name: "आपले सरकार", line: "दाखले आणि महाराष्ट्र शासनाच्या इतर सेवा ऑनलाइन" },
      zp: { name: "जिल्हा परिषद रत्नागिरी", line: "ग्रामपंचायतीवरील जिल्हा संस्था, आणि गुहागर पंचायत समिती" },
      lgd: { name: "Local Government Directory", line: "प्रत्येक ग्रामपंचायत आणि गावाची अधिकृत नावे व कोड" },
    },
    letterTitle: "ग्रामपंचायतीला पत्र लिहा",
    letterLine: "पत्र निवडा, काही ओळी भरा, मग छापा किंवा कॉपी करा. सही करून ग्रामपंचायत कार्यालयात द्या, आणि तारखेचा शिक्का असलेली प्रत स्वतःकडे ठेवा.",
    privateLine: "इथे लिहिलेले काहीही तुमच्या फोनबाहेर जात नाही. साइट पत्र पाठवत नाही किंवा ठेवत नाही.",
    kind: { complaint: "तक्रार", request: "विनंती अर्ज", rti: "माहिती अधिकार अर्ज", follow: "स्मरणपत्र" },
    letterLang: "पत्राची भाषा",
    f: {
      name: "तुमचे नाव",
      place: "तुमची वाडी किंवा पत्ता",
      placePh: "उदा.: वरचा मोहल्ला",
      mobile: "मोबाइल",
      subject: "कशाबद्दल",
      subjectPh: "उदा.: पथदिवा बंद आहे",
      detail: "काय झाले, किंवा तुम्हाला काय हवे",
      detailPh: "तुमच्या शब्दांत लिहा",
      earlier: "पहिल्या पत्राची तारीख",
    },
    optional: "ऐच्छिक",
    copy: "पत्र कॉपी करा",
    copied: "कॉपी झाले",
    print: "छापा",
    guide: {
      title: "हे पान कसे वापरायचे",
      steps: ["माहिती फक्त सरकारी नोंदींमधून आहे. रिकाम्या जागा ग्रामपंचायत कार्यालयाच्या माहितीची वाट पाहतात.", "ग्रामपंचायतीचा निधी पाहण्यासाठी eGramSwaraj च्या पायऱ्या वापरा आणि गुहागर तालुका निवडा.", "ग्रामपंचायतीला लिहिण्यासाठी पत्र निवडा, भरा, मग छापा किंवा कॉपी करून कार्यालयात द्या."],
    },
  },
  ur: {
    title: "گرام",
    titleEm: "پنچایت",
    lead: "سرکاری ریکارڈ سے پیوے گرام پنچایت، اس کا کام اور پیسہ خود کیسے دیکھیں، اور تیار خط جو آپ پرنٹ کر کے دفتر میں دے سکتے ہیں۔",
    notPanchayat: "PSWS گرام پنچایت نہیں ہے۔ یہ صفحہ صرف سرکاری معلومات ڈھونڈنے اور پنچایت کو خود لکھنے میں مدد کرتا ہے۔",
    factsTitle: "سرکاری ریکارڈ سے",
    factsLine: (y) => `لوگ اور گھر ${y} کی مردم شماری سے ہیں، جو سب سے نئی شائع شدہ ہے۔`,
    people: "لوگ",
    households: "گھر",
    men: "مرد",
    women: "عورتیں",
    villages: "گاؤں",
    village: "گاؤں",
    censusName: "مردم شماری میں نام",
    code: "گاؤں کوڈ",
    lgd: "پنچایت کوڈ (LGD)",
    taluka: "تعلقہ",
    district: "ضلع",
    watchOut: (t, c) => `دھیان دیں: ایک اور پیوے گرام پنچایت ${t} تعلقہ میں ہے (کوڈ ${c})۔ سرکاری سائٹ پر ہمیشہ گوہاگر تعلقہ چنیں۔`,
    teamTitle: "پنچایت ٹیم اور دفتر",
    teamLine: "یہ تب دکھائیں گے جب پنچایت دفتر پکا کرے گا۔",
    team: { sarpanch: "سرپنچ", upSarpanch: "اپ سرپنچ", gramSevak: "گرام سیوک", office: "دفتر کے دن اور وقت" },
    waiting: "سرکاری معلومات کا انتظار",
    fundsTitle: "پنچایت کا پیسہ خود دیکھیے",
    fundsSteps: [
      "egramswaraj.gov.in کھولیے، یا Play Store سے Meri Panchayat ایپ۔",
      "مہاراشٹر، پھر رتناگیری، پھر گوہاگر، پھر پیوے چنیے۔",
      "سال کا پلان اور آیا ہوا اور خرچ ہوا پیسہ دیکھیے۔",
    ],
    fundsTip: "رقم صرف ان سرکاری صفحوں سے آتی ہے۔ یہ سائٹ انہیں کاپی یا تبدیل نہیں کرتی۔",
    linksTitle: "سرکاری صفحے",
    links: {
      egram: { name: "eGramSwaraj", line: "پنچایت کا پلان، ملا ہوا پیسہ اور خرچ" },
      aaple: { name: "Aaple Sarkar", line: "داخلے اور مہاراشٹر سرکار کی دوسری خدمات آن لائن" },
      zp: { name: "Zilla Parishad Ratnagiri", line: "گرام پنچایت کے اوپر کا ضلعی ادارہ، اور گوہاگر پنچایت سمیتی" },
      lgd: { name: "Local Government Directory", line: "ہر پنچایت اور گاؤں کے سرکاری نام اور کوڈ" },
    },
    letterTitle: "پنچایت کو لکھیے",
    letterLine: "خط چنیے، چند لائنیں بھریے، پھر پرنٹ یا کاپی کیجیے۔ دستخط کر کے پنچایت دفتر میں دیجیے، اور تاریخ کی مہر والی کاپی اپنے پاس رکھیے۔",
    privateLine: "یہاں لکھا کچھ بھی آپ کے فون سے باہر نہیں جاتا۔ سائٹ خط نہ بھیجتی ہے نہ رکھتی ہے۔",
    kind: { complaint: "شکایت", request: "درخواست", rti: "RTI درخواست", follow: "یاد دہانی" },
    letterLang: "خط کی زبان",
    f: {
      name: "آپ کا نام",
      place: "آپ کی واڑی یا پتہ",
      placePh: "جیسے: ورچا محلہ",
      mobile: "موبائل",
      subject: "کس بارے میں",
      subjectPh: "جیسے: اسٹریٹ لائٹ بند ہے",
      detail: "کیا ہوا، یا آپ کیا چاہتے ہیں",
      detailPh: "اپنے لفظوں میں لکھیے",
      earlier: "پہلے خط کی تاریخ",
    },
    optional: "ضروری نہیں",
    copy: "خط کاپی کریں",
    copied: "کاپی ہو گیا",
    print: "پرنٹ",
    guide: {
      title: "یہ صفحہ کیسے استعمال کریں",
      steps: ["معلومات صرف سرکاری ریکارڈ سے ہیں۔ خالی خانے پنچایت دفتر کا انتظار کرتے ہیں۔", "پنچایت کا پیسہ دیکھنے کے لیے eGramSwaraj کے مرحلے اپنائیں اور گوہاگر تعلقہ چنیں۔", "پنچایت کو لکھنے کے لیے خط چنیں، بھریں، پھر پرنٹ یا کاپی کر کے دفتر میں دیں۔"],
    },
  },
};
