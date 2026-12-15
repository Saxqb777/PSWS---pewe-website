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
  links: Record<"meri" | "egram" | "aaple" | "rti" | "zp" | "lgd", { name: string; line: string }>;
  /** on a link that refuses connections from outside India */
  indiaOnly: string;
  /** under the links: why a page can open blank abroad */
  abroadNote: string;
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
  meri: { name: "Meri Panchayat", line: "The Panchayat's profile, plan and money. Opens from anywhere" },
  egram: { name: "eGramSwaraj", line: "The Panchayat's plan, the money it got and what it spent" },
  aaple: { name: "Aaple Sarkar", line: "Certificates and other Maharashtra government services online" },
  rti: { name: "RTI Online Maharashtra", line: "RTI to Maharashtra government departments. For the Gram Panchayat, use the RTI letter below" },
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
      "Open meripanchayat.gov.in or the Meri Panchayat app. From an Indian connection, egramswaraj.gov.in works too.",
      "Choose Maharashtra, then Ratnagiri, then Guhagar, then Peve.",
      "Look at the plan for the year and the money received and spent.",
    ],
    fundsTip: "The amounts come only from these official pages. This site does not copy or change them.",
    linksTitle: "Government pages",
    links: LINKS_EN,
    indiaOnly: "Opens only from India",
    abroadNote: "Outside India? Some government sites refuse connections from abroad and show a blank page. Open them on an Indian SIM or Wi-Fi, or use Meri Panchayat, which opens from anywhere.",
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
      "meripanchayat.gov.in ya Meri Panchayat app kholiye. India ke connection se egramswaraj.gov.in bhi chalta hai.",
      "Maharashtra, phir Ratnagiri, phir Guhagar, phir Peve chuniye.",
      "Saal ka plan aur aaya hua aur kharch hua paisa dekhiye.",
    ],
    fundsTip: "Rakam sirf in sarkari pages se aati hai. Yeh site unhe copy ya badalti nahi.",
    linksTitle: "Sarkari pages",
    indiaOnly: "Sirf India se khulta hai",
    abroadNote: "India ke bahar hain? Kuch sarkari sites bahar se nahi khulti aur khaali page dikhati hain. Indian SIM ya Wi-Fi par kholiye, ya Meri Panchayat dekhiye, jo kahin se bhi khulta hai.",
    links: {
      meri: { name: "Meri Panchayat", line: "Panchayat ki jaankari, plan aur paisa. Kahin se bhi khulta hai" },
      egram: { name: "eGramSwaraj", line: "Panchayat ka plan, mila hua paisa aur kharch" },
      aaple: { name: "Aaple Sarkar", line: "Dakhle aur Maharashtra sarkar ki doosri sevayein online" },
      rti: { name: "RTI Online Maharashtra", line: "Maharashtra sarkari vibhagon ko RTI. Gram Panchayat ke liye neeche ka RTI letter" },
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
      "meripanchayat.gov.in या Meri Panchayat ऐप खोलिए। भारत के कनेक्शन से egramswaraj.gov.in भी चलता है।",
      "महाराष्ट्र, फिर रत्नागिरी, फिर गुहागर, फिर पेवे चुनिए।",
      "साल का प्लान और आया हुआ और खर्च हुआ पैसा देखिए।",
    ],
    fundsTip: "रकम सिर्फ़ इन सरकारी पेजों से आती है। यह साइट उन्हें कॉपी या बदलती नहीं।",
    linksTitle: "सरकारी पेज",
    indiaOnly: "सिर्फ़ भारत से खुलता है",
    abroadNote: "भारत के बाहर हैं? कुछ सरकारी साइटें बाहर से नहीं खुलतीं और खाली पेज दिखाती हैं। भारतीय SIM या Wi-Fi पर खोलिए, या Meri Panchayat देखिए, जो कहीं से भी खुलता है।",
    links: {
      meri: { name: "Meri Panchayat", line: "पंचायत की जानकारी, प्लान और पैसा। कहीं से भी खुलता है" },
      egram: { name: "eGramSwaraj", line: "पंचायत का प्लान, मिला हुआ पैसा और खर्च" },
      aaple: { name: "आपले सरकार", line: "दाखले और महाराष्ट्र सरकार की दूसरी सेवाएँ ऑनलाइन" },
      rti: { name: "RTI ऑनलाइन महाराष्ट्र", line: "महाराष्ट्र के सरकारी विभागों को RTI। ग्राम पंचायत के लिए नीचे का RTI पत्र" },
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
      "meripanchayat.gov.in किंवा Meri Panchayat ॲप उघडा. भारतातील कनेक्शनवरून egramswaraj.gov.in सुद्धा चालते.",
      "महाराष्ट्र, मग रत्नागिरी, मग गुहागर, मग पेवे निवडा.",
      "वर्षाचा आराखडा आणि मिळालेला व खर्च झालेला निधी पाहा.",
    ],
    fundsTip: "रकमा फक्त या सरकारी पानांवरून येतात. ही साइट त्या कॉपी करत नाही किंवा बदलत नाही.",
    linksTitle: "सरकारी पाने",
    indiaOnly: "फक्त भारतातून उघडते",
    abroadNote: "भारताबाहेर आहात? काही सरकारी साइट्स परदेशातून उघडत नाहीत आणि रिकामे पान दाखवतात. भारतीय SIM किंवा Wi-Fi वर उघडा, किंवा कुठूनही उघडणारे Meri Panchayat वापरा.",
    links: {
      meri: { name: "Meri Panchayat", line: "ग्रामपंचायतीची माहिती, आराखडा आणि निधी. कुठूनही उघडते" },
      egram: { name: "eGramSwaraj", line: "ग्रामपंचायतीचा आराखडा, मिळालेला निधी आणि खर्च" },
      aaple: { name: "आपले सरकार", line: "दाखले आणि महाराष्ट्र शासनाच्या इतर सेवा ऑनलाइन" },
      rti: { name: "माहितीचा अधिकार ऑनलाइन", line: "महाराष्ट्र शासनाच्या विभागांना RTI. ग्रामपंचायतीसाठी खालील RTI अर्ज वापरा" },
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
      "meripanchayat.gov.in یا Meri Panchayat ایپ کھولیے۔ بھارت کے کنکشن سے egramswaraj.gov.in بھی چلتا ہے۔",
      "مہاراشٹر، پھر رتناگیری، پھر گوہاگر، پھر پیوے چنیے۔",
      "سال کا پلان اور آیا ہوا اور خرچ ہوا پیسہ دیکھیے۔",
    ],
    fundsTip: "رقم صرف ان سرکاری صفحوں سے آتی ہے۔ یہ سائٹ انہیں کاپی یا تبدیل نہیں کرتی۔",
    linksTitle: "سرکاری صفحے",
    indiaOnly: "صرف بھارت سے کھلتا ہے",
    abroadNote: "بھارت سے باہر ہیں؟ کچھ سرکاری سائٹیں باہر سے نہیں کھلتیں اور خالی صفحہ دکھاتی ہیں۔ بھارتی SIM یا Wi-Fi پر کھولیے، یا Meri Panchayat دیکھیے جو کہیں سے بھی کھلتا ہے۔",
    links: {
      meri: { name: "Meri Panchayat", line: "پنچایت کی معلومات، پلان اور پیسہ۔ کہیں سے بھی کھلتا ہے" },
      egram: { name: "eGramSwaraj", line: "پنچایت کا پلان، ملا ہوا پیسہ اور خرچ" },
      aaple: { name: "Aaple Sarkar", line: "داخلے اور مہاراشٹر سرکار کی دوسری خدمات آن لائن" },
      rti: { name: "RTI Online Maharashtra", line: "مہاراشٹر کے سرکاری محکموں کو RTI۔ گرام پنچایت کے لیے نیچے کا RTI خط" },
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
  ar: {
    title: "غرام",
    titleEm: "بانتشايات",
    lead: "غرام بانتشايات بيوي من السجلات الحكومية، وكيف تراجع عملها وأموالها بنفسك، ورسائل جاهزة يمكنك طباعتها وتسليمها في المكتب.",
    notPanchayat: "PSWS ليست الغرام بانتشايات. هذه الصفحة تساعدك فقط في إيجاد المعلومات الرسمية والكتابة إلى البانتشايات بنفسك.",
    factsTitle: "من السجلات الحكومية",
    factsLine: (y) => `السكان والبيوت من تعداد ${y}، وهو أحدث تعداد منشور.`,
    people: "السكان",
    households: "الأسر",
    men: "الرجال",
    women: "النساء",
    villages: "القرى",
    village: "القرية",
    censusName: "الاسم في التعداد",
    code: "رمز القرية",
    lgd: "رمز البانتشايات (LGD)",
    taluka: "التعلقة",
    district: "المنطقة",
    watchOut: (t, c) => `انتبه: توجد غرام بانتشايات أخرى باسم بيوي في تالوكا ${t} (الرمز ${c}). في المواقع الحكومية، اختر دائمًا تالوكا غوهاغار.`,
    teamTitle: "فريق البانتشايات ومكتبها",
    teamLine: "نعرض هذه فقط بعد أن يؤكدها مكتب البانتشايات.",
    team: { sarpanch: "سربانتش", upSarpanch: "نائب السربانتش", gramSevak: "غرام سيفاك", office: "أيام الدوام وأوقاته" },
    waiting: "بانتظار المعلومات الرسمية",
    fundsTitle: "راجع أموال البانتشايات بنفسك",
    fundsSteps: [
      "افتح meripanchayat.gov.in أو تطبيق Meri Panchayat. ومن اتصال هندي يعمل egramswaraj.gov.in أيضًا.",
      "اختر ماهاراشترا، ثم راتناغيري، ثم غوهاغار، ثم بيوي.",
      "انظر إلى خطة السنة، والأموال التي وصلت والتي صُرفت.",
    ],
    fundsTip: "المبالغ تأتي فقط من هذه الصفحات الرسمية. هذا الموقع لا ينسخها ولا يغيّرها.",
    linksTitle: "صفحات حكومية",
    indiaOnly: "يفتح من الهند فقط",
    abroadNote: "خارج الهند؟ بعض المواقع الحكومية ترفض الاتصال من الخارج وتُظهر صفحة فارغة. افتحها على شريحة SIM هندية أو Wi-Fi هندي، أو استخدم Meri Panchayat الذي يفتح من أي مكان.",
    links: {
      meri: { name: "Meri Panchayat", line: "معلومات البانتشايات وخطتها وأموالها. يفتح من أي مكان" },
      egram: { name: "eGramSwaraj", line: "خطة البانتشايات، والأموال التي حصلت عليها، وما صرفته" },
      aaple: { name: "Aaple Sarkar", line: "الشهادات وخدمات حكومة ماهاراشترا الأخرى عبر الإنترنت" },
      rti: { name: "RTI Online Maharashtra", line: "طلبات RTI إلى دوائر حكومة ماهاراشترا. للغرام بانتشايات، استخدم رسالة RTI أدناه" },
      zp: { name: "Zilla Parishad Ratnagiri", line: "هيئة المنطقة التي فوق الغرام بانتشايات، وبانتشايات سميتي غوهاغار" },
      lgd: { name: "Local Government Directory", line: "الأسماء والرموز الرسمية لكل بانتشايات وكل قرية" },
    },
    letterTitle: "اكتب إلى البانتشايات",
    letterLine: "اختر رسالة، واملأ بضعة أسطر، ثم اطبعها أو انسخها. وقّعها وسلّمها في مكتب البانتشايات، واحتفظ بنسخة مختومة بالتاريخ.",
    privateLine: "لا شيء مما تكتبه هنا يغادر هاتفك. الموقع لا يرسل الرسالة ولا يحفظها.",
    kind: { complaint: "شكوى", request: "طلب", rti: "طلب RTI", follow: "تذكير" },
    letterLang: "لغة الرسالة",
    f: {
      name: "اسمك",
      place: "حيّك (الوادي) أو عنوانك",
      placePh: "مثلًا: ورتشا محلة",
      mobile: "الجوال",
      subject: "الموضوع",
      subjectPh: "مثلًا: إنارة الشارع لا تعمل",
      detail: "ماذا حدث، أو ماذا تريد",
      detailPh: "اكتبه بكلماتك",
      earlier: "تاريخ رسالتك الأولى",
    },
    optional: "اختياري",
    copy: "انسخ الرسالة",
    copied: "تم النسخ",
    print: "اطبع",
    guide: {
      title: "كيف تستخدم هذه الصفحة",
      steps: ["المعلومات من السجلات الحكومية فقط. الخانات الفارغة تنتظر مكتب البانتشايات.", "لرؤية أموال البانتشايات، اتبع خطوات eGramSwaraj واختر تالوكا غوهاغار.", "للكتابة إلى البانتشايات، اختر رسالة واملأها، ثم اطبعها أو انسخها وسلّمها في المكتب."],
    },
  },
};

/** The letter maker's newer words: the address, the PDF, and signing on the screen. */
export interface LetterExtra {
  /** over the two address choices */
  where: string;
  inPewe: string;
  elsewhere: string;
  country: string;
  state: string;
  district: string;
  taluka: string;
  choose: string;
  /** the last choice in a taluka list, for a taluka that is not there */
  notListed: string;
  /** outside India */
  region: string;
  city: string;
  area: string;
  areaPh: string;
  /** which Gram Panchayat the letter is to: Pewe's, or another village's */
  toGp: string;
  toPewe: string;
  toOther: string;
  village: string;
  /** the sender's own village, or town */
  villageOrTown: string;
  /** the last line of a village list: not there, so type it */
  notInList: string;
  typeIt: string;
  /** under the village list: where it comes from */
  listFrom: string;
  /** under the places picked: the Gram Panchayat the letter will be to */
  toNote: (gp: string) => string;
  loading: string;
  savePdf: string;
  sendPdf: string;
  making: string;
  pdfSaved: string;
  pdfFailed: string;
  sign: {
    title: string;
    line: string;
    open: string;
    pad: string;
    clear: string;
    done: string;
    again: string;
    remove: string;
    alt: string;
    /** no signature drawn: `mark` is the letter's own "(Signature)" line */
    pen: (mark: string) => string;
    stays: string;
  };
}

export const LETTER_EXTRA: Record<Lang, LetterExtra> = {
  en: {
    where: "Your address",
    inPewe: "In Pewe",
    elsewhere: "Somewhere else",
    country: "Country",
    state: "State / UT",
    district: "District",
    taluka: "Taluka / Tehsil",
    choose: "Choose…",
    notListed: "Not in the list",
    region: "State, province or emirate",
    city: "City or town",
    area: "House, street and area",
    areaPh: "For example: Flat 4, Sai Nagar",
    toGp: "Which Gram Panchayat is the letter to?",
    toPewe: "Pewe",
    toOther: "Other village",
    village: "Village",
    villageOrTown: "Village or town",
    notInList: "Not in the list: type it",
    typeIt: "Type the village name",
    listFrom: "Villages from the government's official list. Not there? Pick the last line and type it.",
    toNote: (gp) => `The letter goes to: Gram Panchayat ${gp}`,
    loading: "Getting the list…",
    savePdf: "Save PDF",
    sendPdf: "Send PDF",
    making: "Making the PDF…",
    pdfSaved: "The PDF is in your downloads.",
    pdfFailed: "The PDF could not be made here. Tap Print and choose Save as PDF.",
    sign: {
      title: "How to sign?",
      line: "Sign here on the screen with your finger, or sign with a pen after you print.",
      open: "Sign on the screen",
      pad: "Sign inside this box with your finger or the mouse",
      clear: "Clear",
      done: "Done",
      again: "Sign again",
      remove: "Remove the signature",
      alt: "Your signature",
      pen: (m) => `Not signing here? The letter keeps the ${m} line, so sign there with a pen after you print.`,
      stays: "Your signature stays on this phone only. It is not sent or saved.",
    },
  },
  hn: {
    where: "Aapka pata",
    inPewe: "Pewe mein",
    elsewhere: "Kahin aur",
    country: "Desh",
    state: "Rajya / UT",
    district: "Zilla",
    taluka: "Taluka / Tehsil",
    choose: "Chuniye…",
    notListed: "List mein nahi hai",
    region: "Rajya, province ya emirate",
    city: "Shehar ya gaon",
    area: "Ghar, gali aur ilaka",
    areaPh: "Jaise: Flat 4, Sai Nagar",
    toGp: "Letter kis Gram Panchayat ko hai?",
    toPewe: "Pewe",
    toOther: "Doosra gaon",
    village: "Gaon",
    villageOrTown: "Gaon ya shahar",
    notInList: "List mein nahi: khud likhiye",
    typeIt: "Gaon ka naam likhiye",
    listFrom: "Gaon sarkari list se. Nahi mila? Aakhri line chuniye aur likhiye.",
    toNote: (gp) => `Letter jayega: Gram Panchayat ${gp}`,
    loading: "List aa rahi hai…",
    savePdf: "PDF save karo",
    sendPdf: "PDF bhejo",
    making: "PDF ban raha hai…",
    pdfSaved: "PDF aapke downloads mein hai.",
    pdfFailed: "Yahan PDF nahi ban paya. Print dabaiye aur Save as PDF chuniye.",
    sign: {
      title: "Sign kaise karein?",
      line: "Yahin screen par ungli se sign kijiye, ya print ke baad pen se.",
      open: "Screen par sign karo",
      pad: "Is box mein ungli ya mouse se sign kijiye",
      clear: "Mitao",
      done: "Ho gaya",
      again: "Phir se sign karo",
      remove: "Sign hatao",
      alt: "Aapka sign",
      pen: (m) => `Yahan sign nahi kiya? Letter mein ${m} wali line rahegi, print ke baad wahan pen se sign kijiye.`,
      stays: "Sign sirf is phone par rehta hai. Na bheja jaata hai na rakha jaata hai.",
    },
  },
  hi: {
    where: "आपका पता",
    inPewe: "पेवे में",
    elsewhere: "कहीं और",
    country: "देश",
    state: "राज्य",
    district: "ज़िला",
    taluka: "तालुका / तहसील",
    choose: "चुनिए…",
    notListed: "सूची में नहीं है",
    region: "राज्य, प्रांत या अमीरात",
    city: "शहर या गाँव",
    area: "घर, गली और इलाका",
    areaPh: "जैसे: फ़्लैट 4, साई नगर",
    toGp: "पत्र किस ग्राम पंचायत को है?",
    toPewe: "पेवे",
    toOther: "दूसरा गाँव",
    village: "गाँव",
    villageOrTown: "गाँव या शहर",
    notInList: "सूची में नहीं: खुद लिखिए",
    typeIt: "गाँव का नाम लिखिए",
    listFrom: "गाँव सरकारी सूची से। नहीं मिला? आख़िरी पंक्ति चुनिए और लिखिए।",
    toNote: (gp) => `पत्र जाएगा: ग्राम पंचायत ${gp}`,
    loading: "सूची आ रही है…",
    savePdf: "PDF सेव करें",
    sendPdf: "PDF भेजें",
    making: "PDF बन रहा है…",
    pdfSaved: "PDF आपके डाउनलोड में है।",
    pdfFailed: "यहाँ PDF नहीं बन पाया। प्रिंट दबाइए और Save as PDF चुनिए।",
    sign: {
      title: "साइन कैसे करें?",
      line: "यहीं स्क्रीन पर उँगली से साइन कीजिए, या प्रिंट के बाद पेन से।",
      open: "स्क्रीन पर साइन करें",
      pad: "इस बॉक्स में उँगली या माउस से साइन कीजिए",
      clear: "मिटाएँ",
      done: "हो गया",
      again: "फिर से साइन करें",
      remove: "साइन हटाएँ",
      alt: "आपका साइन",
      pen: (m) => `यहाँ साइन नहीं किया? पत्र में ${m} वाली लाइन रहेगी, प्रिंट के बाद वहाँ पेन से साइन कीजिए।`,
      stays: "साइन सिर्फ़ इसी फ़ोन पर रहता है। न भेजा जाता है, न रखा जाता है।",
    },
  },
  mr: {
    where: "तुमचा पत्ता",
    inPewe: "पेवेमध्ये",
    elsewhere: "दुसरीकडे",
    country: "देश",
    state: "राज्य",
    district: "जिल्हा",
    taluka: "तालुका",
    choose: "निवडा…",
    notListed: "यादीत नाही",
    region: "राज्य, प्रांत किंवा अमिरात",
    city: "शहर किंवा गाव",
    area: "घर, रस्ता आणि परिसर",
    areaPh: "उदा.: फ्लॅट 4, साई नगर",
    toGp: "पत्र कोणत्या ग्रामपंचायतीला?",
    toPewe: "पेवे",
    toOther: "दुसरे गाव",
    village: "गाव",
    villageOrTown: "गाव किंवा शहर",
    notInList: "यादीत नाही: स्वतः लिहा",
    typeIt: "गावाचे नाव लिहा",
    listFrom: "गावे शासनाच्या अधिकृत यादीतून. सापडले नाही? शेवटची ओळ निवडा आणि लिहा.",
    toNote: (gp) => `पत्र जाईल: ग्रामपंचायत ${gp}`,
    loading: "यादी येत आहे…",
    savePdf: "PDF सेव्ह करा",
    sendPdf: "PDF पाठवा",
    making: "PDF तयार होत आहे…",
    pdfSaved: "PDF तुमच्या डाउनलोडमध्ये आहे.",
    pdfFailed: "इथे PDF तयार झाली नाही. 'छापा' दाबा आणि Save as PDF निवडा.",
    sign: {
      title: "सही कशी करायची?",
      line: "इथेच स्क्रीनवर बोटाने सही करा, किंवा छापल्यावर पेनने करा.",
      open: "स्क्रीनवर सही करा",
      pad: "या चौकटीत बोटाने किंवा माउसने सही करा",
      clear: "पुसा",
      done: "झाले",
      again: "पुन्हा सही करा",
      remove: "सही काढा",
      alt: "तुमची सही",
      pen: (m) => `इथे सही केली नाही? पत्रात ${m} ही ओळ राहील, छापल्यावर तिथे पेनने सही करा.`,
      stays: "सही फक्त याच फोनवर राहते. ती पाठवली जात नाही, ठेवलीही जात नाही.",
    },
  },
  ur: {
    where: "آپ کا پتہ",
    inPewe: "پیوے میں",
    elsewhere: "کہیں اور",
    country: "ملک",
    state: "ریاست",
    district: "ضلع",
    taluka: "تعلقہ / تحصیل",
    choose: "چنیے…",
    notListed: "فہرست میں نہیں ہے",
    region: "ریاست، صوبہ یا امارت",
    city: "شہر یا گاؤں",
    area: "گھر، گلی اور علاقہ",
    areaPh: "جیسے: فلیٹ 4، سائی نگر",
    toGp: "خط کس گرام پنچایت کو ہے؟",
    toPewe: "پیوے",
    toOther: "دوسرا گاؤں",
    village: "گاؤں",
    villageOrTown: "گاؤں یا شہر",
    notInList: "فہرست میں نہیں: خود لکھیے",
    typeIt: "گاؤں کا نام لکھیے",
    listFrom: "گاؤں سرکاری فہرست سے۔ نہیں ملا؟ آخری سطر چنیے اور لکھیے۔",
    toNote: (gp) => `خط جائے گا: گرام پنچایت ${gp}`,
    loading: "فہرست آ رہی ہے…",
    savePdf: "PDF محفوظ کریں",
    sendPdf: "PDF بھیجیں",
    making: "PDF بن رہی ہے…",
    pdfSaved: "PDF آپ کے ڈاؤن لوڈ میں ہے۔",
    pdfFailed: "یہاں PDF نہیں بن سکی۔ پرنٹ دبائیں اور Save as PDF چنیں۔",
    sign: {
      title: "دستخط کیسے کریں؟",
      line: "یہیں اسکرین پر انگلی سے دستخط کیجیے، یا پرنٹ کے بعد قلم سے۔",
      open: "اسکرین پر دستخط کریں",
      pad: "اس خانے میں انگلی یا ماؤس سے دستخط کیجیے",
      clear: "مٹائیں",
      done: "ہو گیا",
      again: "پھر سے دستخط کریں",
      remove: "دستخط ہٹائیں",
      alt: "آپ کے دستخط",
      pen: (m) => `یہاں دستخط نہیں کیے؟ خط میں ${m} والی لائن رہے گی، پرنٹ کے بعد وہاں قلم سے دستخط کیجیے۔`,
      stays: "دستخط صرف اسی فون پر رہتے ہیں۔ نہ بھیجے جاتے ہیں، نہ رکھے جاتے ہیں۔",
    },
  },
  ar: {
    where: "عنوانك",
    inPewe: "في بيوي",
    elsewhere: "مكان آخر",
    country: "الدولة",
    state: "الولاية / الإقليم الاتحادي",
    district: "المنطقة",
    taluka: "التعلقة / التحصيل",
    choose: "اختر…",
    notListed: "غير موجود في القائمة",
    region: "الولاية أو المقاطعة أو الإمارة",
    city: "المدينة أو البلدة",
    area: "البيت والشارع والحي",
    areaPh: "مثلًا: شقة 4، ساي ناغار",
    toGp: "إلى أي غرام بانتشايات الرسالة؟",
    toPewe: "بيوي",
    toOther: "قرية أخرى",
    village: "القرية",
    villageOrTown: "القرية أو البلدة",
    notInList: "غير موجود في القائمة: اكتبه",
    typeIt: "اكتب اسم القرية",
    listFrom: "القرى من القائمة الرسمية للحكومة. لم تجدها؟ اختر السطر الأخير واكتبها.",
    toNote: (gp) => `ستذهب الرسالة إلى: غرام بانتشايات ${gp}`,
    loading: "جارٍ جلب القائمة…",
    savePdf: "احفظ PDF",
    sendPdf: "أرسل PDF",
    making: "جارٍ إنشاء ملف PDF…",
    pdfSaved: "ملف PDF في التنزيلات.",
    pdfFailed: "تعذّر إنشاء ملف PDF هنا. اضغط «اطبع» واختر Save as PDF.",
    sign: {
      title: "كيف توقّع؟",
      line: "وقّع هنا على الشاشة بإصبعك، أو وقّع بالقلم بعد الطباعة.",
      open: "وقّع على الشاشة",
      pad: "وقّع داخل هذا المربع بإصبعك أو بالفأرة",
      clear: "امسح",
      done: "تم",
      again: "وقّع من جديد",
      remove: "احذف التوقيع",
      alt: "توقيعك",
      pen: (m) => `لن توقّع هنا؟ يبقى في الرسالة سطر ${m}، فوقّع هناك بالقلم بعد الطباعة.`,
      stays: "توقيعك يبقى على هذا الهاتف فقط. لا يُرسل ولا يُحفظ.",
    },
  },
};

/** The letter maker's one-line box, the words put right on their own, and the date and place filled in. */
export interface LetterAuto {
  /** over the one-line box at the top */
  askLabel: string;
  askPh: string;
  write: string;
  writing: string;
  /** `kind` is the letter's name, as on its button */
  filled: (kind: string) => string;
  /** the line says too little to write a letter from */
  short: string;
  failed: string;
  busyLimit: string;
  /** what is sent, and what never is */
  sends: string;
  /** between the one-line box and the letter buttons */
  orPick: string;
  undo: string;
  correcting: string;
  corrected: string;
  changing: string;
  inMr: string;
  inEn: string;
  fixFailed: string;
  date: string;
  place: string;
  /** beside the date and the place */
  auto: string;
}

export const LETTER_AUTO: Record<Lang, LetterAuto> = {
  en: {
    askLabel: "Tell us in one line what you want",
    askPh: "For example: the road near our wadi has had potholes for two months, please repair it",
    write: "Write my letter",
    writing: "Writing your letter…",
    filled: (k) => `Filled in below as “${k}”. Read it, and change anything you like.`,
    short: "Please write a little more: what is wrong or what you want, and where.",
    failed: "The letter could not be written just now. Your line is kept. Fill in the boxes below yourself, or try again in a minute.",
    busyLimit: "Too many tries for now. Please wait a few minutes, or fill in the boxes below yourself.",
    sends: "Only this line, the subject and the details are sent, to write and correct the letter. Your name, address, mobile and signature stay on your phone. Nothing is saved.",
    orPick: "Or pick the letter and fill it in yourself:",
    undo: "Undo",
    correcting: "Correcting…",
    corrected: "Corrected",
    changing: "Changing the language…",
    inMr: "Written in Marathi",
    inEn: "Written in English",
    fixFailed: "Could not correct it just now. Your words are kept as you wrote them.",
    date: "Date",
    place: "Place",
    auto: "filled in for you",
  },
  hn: {
    askLabel: "Ek line mein bataiye aap kya chahte hain",
    askPh: "Jaise: hamari wadi ke paas ki sadak mein do mahine se gaddhe hain, theek karwani hai",
    write: "Mera letter likho",
    writing: "Aapka letter likh rahe hain…",
    filled: (k) => `Neeche “${k}” ke roop mein bhar diya. Padh lijiye, kuch bhi badal sakte hain.`,
    short: "Thoda aur likhiye: kya kharab hai ya aap kya chahte hain, aur kahan.",
    failed: "Abhi letter nahi likh paye. Aapki line rakhi hai. Neeche ke box khud bhariye, ya ek minute baad phir try kijiye.",
    busyLimit: "Abhi bahut baar try hua. Kuch minute rukiye, ya neeche ke box khud bhariye.",
    sends: "Sirf yeh line, vishay aur baat bheje jaate hain, letter likhne aur theek karne ke liye. Aapka naam, pata, mobile aur sign phone par hi rehte hain. Kuch save nahi hota.",
    orPick: "Ya letter khud chuniye aur bhariye:",
    undo: "Wapas",
    correcting: "Theek ho raha hai…",
    corrected: "Theek kar diya",
    changing: "Bhasha badal rahe hain…",
    inMr: "Marathi mein likh diya",
    inEn: "English mein likh diya",
    fixFailed: "Abhi theek nahi ho paya. Aapke shabd waise hi rakhe hain.",
    date: "Tareekh",
    place: "Jagah",
    auto: "apne aap bhara",
  },
  hi: {
    askLabel: "एक लाइन में बताइए आप क्या चाहते हैं",
    askPh: "जैसे: हमारी वाड़ी के पास की सड़क में दो महीने से गड्ढे हैं, ठीक करवानी है",
    write: "मेरा पत्र लिखो",
    writing: "आपका पत्र लिख रहे हैं…",
    filled: (k) => `नीचे “${k}” के रूप में भर दिया। पढ़ लीजिए, कुछ भी बदल सकते हैं।`,
    short: "थोड़ा और लिखिए: क्या खराब है या आप क्या चाहते हैं, और कहाँ।",
    failed: "अभी पत्र नहीं लिख पाए। आपकी लाइन रखी है। नीचे के बॉक्स खुद भरिए, या एक मिनट बाद फिर कोशिश कीजिए।",
    busyLimit: "अभी बहुत बार कोशिश हुई। कुछ मिनट रुकिए, या नीचे के बॉक्स खुद भरिए।",
    sends: "सिर्फ़ यह लाइन, विषय और बात भेजे जाते हैं, पत्र लिखने और ठीक करने के लिए। आपका नाम, पता, मोबाइल और साइन फ़ोन पर ही रहते हैं। कुछ सेव नहीं होता।",
    orPick: "या पत्र खुद चुनिए और भरिए:",
    undo: "वापस",
    correcting: "ठीक हो रहा है…",
    corrected: "ठीक कर दिया",
    changing: "भाषा बदल रहे हैं…",
    inMr: "मराठी में लिख दिया",
    inEn: "अंग्रेज़ी में लिख दिया",
    fixFailed: "अभी ठीक नहीं हो पाया। आपके शब्द वैसे ही रखे हैं।",
    date: "तारीख़",
    place: "स्थान",
    auto: "अपने आप भरा",
  },
  mr: {
    askLabel: "तुम्हाला काय हवे ते एका ओळीत सांगा",
    askPh: "उदा.: आमच्या वाडीजवळच्या रस्त्यावर दोन महिन्यांपासून खड्डे आहेत, दुरुस्ती हवी आहे",
    write: "माझे पत्र लिहा",
    writing: "तुमचे पत्र लिहीत आहोत…",
    filled: (k) => `खाली “${k}” म्हणून भरले आहे. वाचा, आणि हवे ते बदला.`,
    short: "थोडे अजून लिहा: काय बिघडले आहे किंवा काय हवे आहे, आणि कुठे.",
    failed: "आत्ता पत्र लिहिता आले नाही. तुमची ओळ तशीच ठेवली आहे. खालच्या जागा स्वतः भरा, किंवा एका मिनिटाने पुन्हा प्रयत्न करा.",
    busyLimit: "आत्ता खूप वेळा प्रयत्न झाला. काही मिनिटे थांबा, किंवा खालच्या जागा स्वतः भरा.",
    sends: "फक्त ही ओळ, विषय आणि तपशील पाठवले जातात, पत्र लिहिण्यासाठी आणि दुरुस्त करण्यासाठी. तुमचे नाव, पत्ता, मोबाइल आणि सही फोनवरच राहतात. काहीही जतन केले जात नाही.",
    orPick: "किंवा पत्र स्वतः निवडा आणि भरा:",
    undo: "पूर्ववत",
    correcting: "दुरुस्त होत आहे…",
    corrected: "दुरुस्त केले",
    changing: "भाषा बदलत आहोत…",
    inMr: "मराठीत लिहिले",
    inEn: "इंग्रजीत लिहिले",
    fixFailed: "आत्ता दुरुस्त करता आले नाही. तुमचे शब्द जसे लिहिले तसेच ठेवले आहेत.",
    date: "दिनांक",
    place: "ठिकाण",
    auto: "आपोआप भरले",
  },
  ur: {
    askLabel: "ایک لائن میں بتائیے آپ کیا چاہتے ہیں",
    askPh: "جیسے: ہماری واڑی کے پاس کی سڑک میں دو مہینے سے گڑھے ہیں، ٹھیک کروانی ہے",
    write: "میرا خط لکھیں",
    writing: "آپ کا خط لکھ رہے ہیں…",
    filled: (k) => `نیچے “${k}” کے طور پر بھر دیا۔ پڑھ لیں، اور جو چاہیں بدل لیں۔`,
    short: "تھوڑا اور لکھیے: کیا خراب ہے یا آپ کیا چاہتے ہیں، اور کہاں۔",
    failed: "ابھی خط نہیں لکھ سکے۔ آپ کی لائن رکھی ہے۔ نیچے کے خانے خود بھریں، یا ایک منٹ بعد پھر کوشش کریں۔",
    busyLimit: "ابھی بہت بار کوشش ہوئی۔ چند منٹ رکیں، یا نیچے کے خانے خود بھریں۔",
    sends: "صرف یہ لائن، موضوع اور تفصیل بھیجی جاتی ہے، خط لکھنے اور درست کرنے کے لیے۔ آپ کا نام، پتہ، موبائل اور دستخط فون پر ہی رہتے ہیں۔ کچھ محفوظ نہیں ہوتا۔",
    orPick: "یا خط خود چنیں اور بھریں:",
    undo: "واپس",
    correcting: "درست ہو رہا ہے…",
    corrected: "درست کر دیا",
    changing: "زبان بدل رہے ہیں…",
    inMr: "مراٹھی میں لکھ دیا",
    inEn: "انگریزی میں لکھ دیا",
    fixFailed: "ابھی درست نہیں ہو سکا۔ آپ کے الفاظ ویسے ہی رکھے ہیں۔",
    date: "تاریخ",
    place: "جگہ",
    auto: "خود بخود بھرا",
  },
  ar: {
    askLabel: "أخبرنا في سطر واحد بما تريد",
    askPh: "مثلًا: الطريق قرب حيّنا فيه حفر منذ شهرين، نرجو إصلاحه",
    write: "اكتب رسالتي",
    writing: "نكتب رسالتك…",
    filled: (k) => `مُلئت أدناه بوصفها “${k}”. اقرأها، وغيّر ما تشاء.`,
    short: "اكتب أكثر قليلًا من فضلك: ما المشكلة أو ماذا تريد، وأين.",
    failed: "تعذّرت كتابة الرسالة الآن. سطرك محفوظ. املأ الخانات أدناه بنفسك، أو حاول مرة أخرى بعد دقيقة.",
    busyLimit: "محاولات كثيرة الآن. انتظر بضع دقائق، أو املأ الخانات أدناه بنفسك.",
    sends: "يُرسل هذا السطر والموضوع والتفاصيل فقط، لكتابة الرسالة وتصحيحها. اسمك وعنوانك وجوالك وتوقيعك تبقى على هاتفك. لا يُحفظ شيء.",
    orPick: "أو اختر الرسالة واملأها بنفسك:",
    undo: "تراجع",
    correcting: "جارٍ التصحيح…",
    corrected: "تم التصحيح",
    changing: "جارٍ تغيير اللغة…",
    inMr: "مكتوبة بالماراثية",
    inEn: "مكتوبة بالإنجليزية",
    fixFailed: "تعذّر التصحيح الآن. كلماتك محفوظة كما كتبتها.",
    date: "التاريخ",
    place: "المكان",
    auto: "مُلئ تلقائيًا",
  },
};
