import type { Lang } from "@/lib/lang";

/**
 * The Gram Panchayat page's newer parts: finding your wadi, the Right to
 * Information steps with the two appeals, and tidying a letter's words.
 * Fees and time limits: the RTI Act 2005 and the Maharashtra RTI Rules of
 * July 2026 (₹10 to apply, ₹2 a page, ₹20 an appeal).
 */
export interface PanchayatMore {
  wadiTitle: string;
  wadiLine: string;
  wadiFind: string;
  wadiNone: string;
  /** {n} is the number found */
  wadiCount: string;
  wadiGp: string;
  wadiGpName: string;
  wadiWard: string;
  wadiWaiting: string;
  wadiWrite: string;

  rtiTitle: string;
  rtiWhat: string;
  rtiSteps: { head: string; text: string }[];
  rtiFacts: { k: string; v: string }[];
  rtiNote: string;
  rtiWrite: { rti: string; appeal1: string; appeal2: string };

  kind: { appeal1: string; appeal2: string };
  f: { rtiDate: string; appealDate: string; period: string; periodPh: string; asked: string; why: string; whyPh: string };
  privateLine: string;
  tidy: { en: string; mr: string; busy: string; undo: string; done: string; failed: string; busyLimit: string; sends: string };
}

const SIC_EN = "State Information Commission, Konkan Bench, 5th Floor, Konkan Bhavan, CBD Belapur, Navi Mumbai 400614";
const SIC_MR = "राज्य माहिती आयोग, कोकण खंडपीठ, ५ वा मजला, कोकण भवन, सी.बी.डी. बेलापूर, नवी मुंबई ४००६१४";

export const PANCHAYAT_MORE: Record<Lang, PanchayatMore> = {
  en: {
    wadiTitle: "Find your wadi",
    wadiLine: "Every wadi and mohalla of Pewe, in Marathi and English. Type a few letters.",
    wadiFind: "Type a wadi, for example Sheri",
    wadiNone: "No wadi by that name. Try fewer letters.",
    wadiCount: "{n} found",
    wadiGp: "Gram Panchayat",
    wadiGpName: "Pewe (Peve), Taluka Guhagar",
    wadiWard: "Ward",
    wadiWaiting: "waiting for the Panchayat office",
    wadiWrite: "Write a letter from this wadi",

    rtiTitle: "Right to Information (RTI)",
    rtiWhat:
      "RTI is a central law of 2005, for all of India. Any citizen can ask a government office, the Gram Panchayat too, for information it holds: bills, work orders, muster rolls, the plan, meeting minutes. You do not have to say why. If the information is not given, the law makes the officer give it.",
    rtiSteps: [
      { head: "Write it", text: "Use the RTI application below. One subject, in about 150 words. Ask for papers and copies, not opinions." },
      { head: "Pay ₹10", text: "Stick a ₹10 court fee stamp on it, or pay cash at the office and take a receipt. Below the poverty line: no fee; attach a copy of your BPL card." },
      { head: "Give it in", text: "To the Public Information Officer at the Gram Panchayat office, usually the Gram Sevak. Get the date stamped on your copy, or send it by registered post and keep the slip." },
      { head: "Wait 30 days", text: "The answer must come within 30 days (48 hours if a life or someone's freedom is at stake). Copies cost ₹2 a page. If the answer is late, the copies are free." },
      { head: "First appeal", text: "No answer, or a wrong or half answer? Within 30 days, appeal to the officer above the information officer, at Panchayat Samiti Guhagar. Fee ₹20. It must be decided in 30 days, 45 at most." },
      { head: "Second appeal", text: "Still nothing? Within 90 days, appeal to the State Information Commission, Konkan bench, in Navi Mumbai. Fee ₹20. The Commission can fine the officer ₹250 a day, up to ₹25,000." },
    ],
    rtiFacts: [
      { k: "Who answers", v: "The Public Information Officer of the Gram Panchayat. Their name and the appeal officer's must be on a board at the Panchayat office." },
      { k: "Second appeal", v: SIC_EN },
      { k: "Online", v: "rtionline.maharashtra.gov.in is for state offices. For the Gram Panchayat, give it on paper." },
    ],
    rtiNote: "Fees from the Maharashtra RTI Rules, July 2026. If the office asks for more, ask them to show the rule in writing.",
    rtiWrite: { rti: "Write the RTI application", appeal1: "Write the first appeal", appeal2: "Write the second appeal" },

    kind: { appeal1: "RTI first appeal", appeal2: "RTI second appeal" },
    f: {
      rtiDate: "Date of your RTI application",
      appealDate: "Date of your first appeal",
      period: "For which period",
      periodPh: "For example: April 2024 to March 2025",
      asked: "The information you asked for",
      why: "Why you are appealing",
      whyPh: "For example: no answer in 30 days, or only half the papers were given",
    },
    privateLine: "Your name, wadi and mobile never leave your phone. The site does not send or save the letter.",
    tidy: {
      en: "Correct my English",
      mr: "Write it in proper Marathi",
      busy: "Working on it…",
      undo: "Undo",
      done: "Done. Read it, and change anything you like.",
      failed: "That did not work just now. Please try again in a minute.",
      busyLimit: "Too many tries. Please wait a few minutes.",
      sends: "Only the subject and the details are sent, to tidy the words. Nothing is saved.",
    },
  },
  hn: {
    wadiTitle: "Apni wadi dhoondhiye",
    wadiLine: "Pewe ki har wadi aur mohalla, Marathi aur English mein. Kuch akshar likhiye.",
    wadiFind: "Wadi likhiye, jaise Sheri",
    wadiNone: "Is naam ki wadi nahi mili. Kam akshar likh kar dekhiye.",
    wadiCount: "{n} mile",
    wadiGp: "Gram Panchayat",
    wadiGpName: "Pewe (Peve), Taluka Guhagar",
    wadiWard: "Ward",
    wadiWaiting: "Panchayat office ka intezaar",
    wadiWrite: "Is wadi se letter likhiye",

    rtiTitle: "Soochna ka Adhikaar (RTI)",
    rtiWhat:
      "RTI 2005 ka central kanoon hai, poore Bharat ke liye. Koi bhi nagrik sarkari office se, Gram Panchayat se bhi, uske paas ki jaankari maang sakta hai: bill, work order, muster roll, plan, meeting ke minutes. Kyun chahiye, yeh batana zaroori nahi. Jaankari na mile to kanoon officer se dilwata hai.",
    rtiSteps: [
      { head: "Likhiye", text: "Neeche ki RTI arzi use kijiye. Ek vishay, lagbhag 150 shabd. Kagaz aur copies maangiye, raay nahi." },
      { head: "₹10 bhariye", text: "₹10 ka court fee stamp lagaiye, ya office mein cash dekar raseed lijiye. Garibi rekha ke neeche (BPL): fee nahi; BPL card ki copy lagaiye." },
      { head: "Jama kijiye", text: "Gram Panchayat office mein Jan Soochna Adhikari ko, aksar Gram Sevak. Apni copy par tareekh ka thappa lijiye, ya registered post se bhejiye aur raseed rakhiye." },
      { head: "30 din rukiye", text: "Jawab 30 din mein aana chahiye (jaan ya aazadi ka sawal ho to 48 ghante). Copy ₹2 ek page. Jawab der se aaye to copies muft." },
      { head: "Pehli appeal", text: "Jawab nahi, ya galat ya adhoora? 30 din mein Panchayat Samiti Guhagar mein soochna adhikari ke upar ke officer ko appeal kijiye. Fee ₹20. Faisla 30 din mein, zyada se zyada 45." },
      { head: "Doosri appeal", text: "Phir bhi kuch nahi? 90 din mein Rajya Soochna Aayog, Konkan bench, Navi Mumbai ko appeal kijiye. Fee ₹20. Aayog officer par ₹250 roz, ₹25,000 tak jurmana laga sakta hai." },
    ],
    rtiFacts: [
      { k: "Jawab kaun deta hai", v: "Gram Panchayat ka Jan Soochna Adhikari. Unka aur appeal officer ka naam Panchayat office ke board par hona chahiye." },
      { k: "Doosri appeal", v: SIC_EN },
      { k: "Online", v: "rtionline.maharashtra.gov.in rajya ke offices ke liye hai. Gram Panchayat ke liye kagaz par dijiye." },
    ],
    rtiNote: "Fees Maharashtra RTI Rules, July 2026 se. Office zyada maange to likhit mein niyam dikhane ko kahiye.",
    rtiWrite: { rti: "RTI arzi likhiye", appeal1: "Pehli appeal likhiye", appeal2: "Doosri appeal likhiye" },

    kind: { appeal1: "RTI pehli appeal", appeal2: "RTI doosri appeal" },
    f: {
      rtiDate: "RTI arzi ki tareekh",
      appealDate: "Pehli appeal ki tareekh",
      period: "Kis samay ki jaankari",
      periodPh: "Jaise: April 2024 se March 2025",
      asked: "Aapne kya jaankari maangi thi",
      why: "Appeal kyun kar rahe hain",
      whyPh: "Jaise: 30 din mein jawab nahi aaya, ya aadhe kagaz hi diye",
    },
    privateLine: "Aapka naam, wadi aur mobile aapke phone se bahar nahi jaate. Site letter na bhejti hai na rakhti hai.",
    tidy: {
      en: "Meri English theek karo",
      mr: "Achhi Marathi mein likho",
      busy: "Ho raha hai…",
      undo: "Wapas",
      done: "Ho gaya. Padh lijiye, kuch bhi badal sakte hain.",
      failed: "Abhi nahi hua. Ek minute baad phir try kijiye.",
      busyLimit: "Bahut baar try hua. Kuch minute rukiye.",
      sends: "Sirf vishay aur baat bheji jaati hai, shabd theek karne ke liye. Kuch save nahi hota.",
    },
  },
  hi: {
    wadiTitle: "अपनी वाडी ढूँढिए",
    wadiLine: "पेवे की हर वाडी और मोहल्ला, मराठी और अंग्रेज़ी में। कुछ अक्षर लिखिए।",
    wadiFind: "वाडी लिखिए, जैसे शेरी",
    wadiNone: "इस नाम की वाडी नहीं मिली। कम अक्षर लिखकर देखिए।",
    wadiCount: "{n} मिले",
    wadiGp: "ग्राम पंचायत",
    wadiGpName: "पेवे, तालुका गुहागर",
    wadiWard: "वार्ड",
    wadiWaiting: "पंचायत दफ़्तर का इंतज़ार",
    wadiWrite: "इस वाडी से पत्र लिखिए",

    rtiTitle: "सूचना का अधिकार (RTI)",
    rtiWhat:
      "RTI 2005 का केंद्रीय क़ानून है, पूरे भारत के लिए। कोई भी नागरिक किसी सरकारी दफ़्तर से, ग्राम पंचायत से भी, उसके पास की जानकारी माँग सकता है: बिल, वर्क ऑर्डर, मस्टर रोल, योजना, बैठक के कार्यवृत्त। क्यों चाहिए, यह बताना ज़रूरी नहीं। जानकारी न मिले तो क़ानून अधिकारी से दिलवाता है।",
    rtiSteps: [
      { head: "लिखिए", text: "नीचे दिया RTI आवेदन इस्तेमाल कीजिए। एक विषय, लगभग 150 शब्द। काग़ज़ और प्रतियाँ माँगिए, राय नहीं।" },
      { head: "₹10 भरिए", text: "₹10 का कोर्ट फ़ी स्टैम्प लगाइए, या दफ़्तर में नक़द देकर रसीद लीजिए। ग़रीबी रेखा से नीचे (BPL): फ़ीस नहीं; BPL कार्ड की प्रति लगाइए।" },
      { head: "जमा कीजिए", text: "ग्राम पंचायत दफ़्तर में जन सूचना अधिकारी को, अक्सर ग्राम सेवक। अपनी प्रति पर तारीख़ की मुहर लीजिए, या रजिस्टर्ड डाक से भेजिए और रसीद रखिए।" },
      { head: "30 दिन रुकिए", text: "जवाब 30 दिन में आना चाहिए (जान या आज़ादी का सवाल हो तो 48 घंटे)। प्रति ₹2 एक पेज। जवाब देर से आए तो प्रतियाँ मुफ़्त।" },
      { head: "पहली अपील", text: "जवाब नहीं, या ग़लत या अधूरा? 30 दिन में पंचायत समिति गुहागर में सूचना अधिकारी के ऊपर के अधिकारी को अपील कीजिए। फ़ीस ₹20। फ़ैसला 30 दिन में, ज़्यादा से ज़्यादा 45।" },
      { head: "दूसरी अपील", text: "फिर भी कुछ नहीं? 90 दिन में राज्य सूचना आयोग, कोकण खंडपीठ, नवी मुंबई को अपील कीजिए। फ़ीस ₹20। आयोग अधिकारी पर ₹250 रोज़, ₹25,000 तक जुर्माना लगा सकता है।" },
    ],
    rtiFacts: [
      { k: "जवाब कौन देता है", v: "ग्राम पंचायत का जन सूचना अधिकारी। उनका और अपील अधिकारी का नाम पंचायत दफ़्तर के बोर्ड पर होना चाहिए।" },
      { k: "दूसरी अपील", v: SIC_MR },
      { k: "ऑनलाइन", v: "rtionline.maharashtra.gov.in राज्य के दफ़्तरों के लिए है। ग्राम पंचायत के लिए काग़ज़ पर दीजिए।" },
    ],
    rtiNote: "फ़ीस महाराष्ट्र RTI नियम, जुलाई 2026 से। दफ़्तर ज़्यादा माँगे तो लिखित में नियम दिखाने को कहिए।",
    rtiWrite: { rti: "RTI आवेदन लिखिए", appeal1: "पहली अपील लिखिए", appeal2: "दूसरी अपील लिखिए" },

    kind: { appeal1: "RTI पहली अपील", appeal2: "RTI दूसरी अपील" },
    f: {
      rtiDate: "RTI आवेदन की तारीख़",
      appealDate: "पहली अपील की तारीख़",
      period: "किस समय की जानकारी",
      periodPh: "जैसे: अप्रैल 2024 से मार्च 2025",
      asked: "आपने क्या जानकारी माँगी थी",
      why: "अपील क्यों कर रहे हैं",
      whyPh: "जैसे: 30 दिन में जवाब नहीं आया, या आधे काग़ज़ ही दिए",
    },
    privateLine: "आपका नाम, वाडी और मोबाइल आपके फ़ोन से बाहर नहीं जाते। साइट पत्र न भेजती है न रखती है।",
    tidy: {
      en: "मेरी अंग्रेज़ी ठीक करो",
      mr: "अच्छी मराठी में लिखो",
      busy: "हो रहा है…",
      undo: "वापस",
      done: "हो गया। पढ़ लीजिए, कुछ भी बदल सकते हैं।",
      failed: "अभी नहीं हुआ। एक मिनट बाद फिर कोशिश कीजिए।",
      busyLimit: "बहुत बार कोशिश हुई। कुछ मिनट रुकिए।",
      sends: "सिर्फ़ विषय और बात भेजी जाती है, शब्द ठीक करने के लिए। कुछ सेव नहीं होता।",
    },
  },
  mr: {
    wadiTitle: "तुमची वाडी शोधा",
    wadiLine: "पेवेतील प्रत्येक वाडी आणि मोहल्ला, मराठी आणि इंग्रजीत. काही अक्षरे लिहा.",
    wadiFind: "वाडी लिहा, उदा. शेरी",
    wadiNone: "या नावाची वाडी सापडली नाही. कमी अक्षरे लिहून पाहा.",
    wadiCount: "{n} सापडल्या",
    wadiGp: "ग्रामपंचायत",
    wadiGpName: "पेवे, ता. गुहागर",
    wadiWard: "प्रभाग",
    wadiWaiting: "ग्रामपंचायत कार्यालयाची प्रतीक्षा",
    wadiWrite: "या वाडीतून पत्र लिहा",

    rtiTitle: "माहितीचा अधिकार (RTI)",
    rtiWhat:
      "माहितीचा अधिकार हा २००५ चा केंद्रीय कायदा आहे, संपूर्ण भारतासाठी. कोणताही नागरिक सरकारी कार्यालयाकडे, ग्रामपंचायतीकडेही, त्यांच्याकडील माहिती मागू शकतो: बिले, कार्यारंभ आदेश, हजेरीपत्रक, आराखडा, सभेचे इतिवृत्त. कारण सांगण्याची गरज नाही. माहिती दिली नाही तर कायदा अधिकाऱ्याला ती द्यायला लावतो.",
    rtiSteps: [
      { head: "लिहा", text: "खालील माहिती अधिकार अर्ज वापरा. एक विषय, सुमारे १५० शब्दांत. कागदपत्रे आणि प्रती मागा, मत नाही." },
      { head: "₹१० भरा", text: "₹१० चा कोर्ट फी स्टॅम्प लावा, किंवा कार्यालयात रोख भरून पावती घ्या. दारिद्र्यरेषेखालील (BPL): शुल्क नाही; BPL कार्डची प्रत जोडा." },
      { head: "जमा करा", text: "ग्रामपंचायत कार्यालयातील जन माहिती अधिकाऱ्याकडे, सहसा ग्रामसेवक. तुमच्या प्रतीवर तारखेचा शिक्का घ्या, किंवा नोंदणीकृत पोस्टाने पाठवा आणि पावती ठेवा." },
      { head: "३० दिवस थांबा", text: "उत्तर ३० दिवसांत यायला हवे (जीव किंवा स्वातंत्र्याचा प्रश्न असेल तर ४८ तास). प्रत ₹२ एक पान. उत्तर उशिरा आले तर प्रती विनामूल्य." },
      { head: "प्रथम अपील", text: "उत्तर नाही, किंवा चुकीचे किंवा अपूर्ण? ३० दिवसांत पंचायत समिती गुहागर येथील माहिती अधिकाऱ्याच्या वरिष्ठ अधिकाऱ्याकडे अपील करा. शुल्क ₹२०. निर्णय ३० दिवसांत, जास्तीत जास्त ४५." },
      { head: "द्वितीय अपील", text: "तरीही काही नाही? ९० दिवसांत राज्य माहिती आयोग, कोकण खंडपीठ, नवी मुंबई येथे अपील करा. शुल्क ₹२०. आयोग अधिकाऱ्याला दररोज ₹२५०, ₹२५,००० पर्यंत दंड करू शकतो." },
    ],
    rtiFacts: [
      { k: "उत्तर कोण देतो", v: "ग्रामपंचायतीचे जन माहिती अधिकारी. त्यांचे आणि अपिलीय अधिकाऱ्यांचे नाव ग्रामपंचायत कार्यालयातील फलकावर असायला हवे." },
      { k: "द्वितीय अपील", v: SIC_MR },
      { k: "ऑनलाइन", v: "rtionline.maharashtra.gov.in राज्याच्या कार्यालयांसाठी आहे. ग्रामपंचायतीसाठी कागदावर अर्ज द्या." },
    ],
    rtiNote: "शुल्क महाराष्ट्र माहिती अधिकार नियम, जुलै २०२६ नुसार. कार्यालयाने जास्त मागितल्यास लेखी नियम दाखवण्यास सांगा.",
    rtiWrite: { rti: "माहिती अधिकार अर्ज लिहा", appeal1: "प्रथम अपील लिहा", appeal2: "द्वितीय अपील लिहा" },

    kind: { appeal1: "RTI प्रथम अपील", appeal2: "RTI द्वितीय अपील" },
    f: {
      rtiDate: "माहिती अधिकार अर्जाचा दिनांक",
      appealDate: "प्रथम अपिलाचा दिनांक",
      period: "कोणत्या कालावधीची माहिती",
      periodPh: "उदा. एप्रिल २०२४ ते मार्च २०२५",
      asked: "तुम्ही मागितलेली माहिती",
      why: "अपील का करत आहात",
      whyPh: "उदा. ३० दिवसांत उत्तर आले नाही, किंवा अर्धीच कागदपत्रे दिली",
    },
    privateLine: "तुमचे नाव, वाडी आणि मोबाइल तुमच्या फोनबाहेर जात नाहीत. साइट पत्र पाठवत नाही किंवा ठेवत नाही.",
    tidy: {
      en: "माझे इंग्रजी दुरुस्त करा",
      mr: "चांगल्या मराठीत लिहा",
      busy: "होत आहे…",
      undo: "पूर्ववत",
      done: "झाले. वाचा, हवे ते बदला.",
      failed: "आत्ता झाले नाही. एका मिनिटाने पुन्हा प्रयत्न करा.",
      busyLimit: "खूप वेळा प्रयत्न झाला. काही मिनिटे थांबा.",
      sends: "फक्त विषय आणि तपशील पाठवला जातो, शब्द नीट करण्यासाठी. काहीही जतन केले जात नाही.",
    },
  },
  ur: {
    wadiTitle: "اپنی واڑی ڈھونڈیں",
    wadiLine: "پیوے کی ہر واڑی اور محلہ، مراٹھی اور انگریزی میں۔ چند حروف لکھیں۔",
    wadiFind: "واڑی لکھیں، جیسے Sheri",
    wadiNone: "اس نام کی واڑی نہیں ملی۔ کم حروف لکھ کر دیکھیں۔",
    wadiCount: "{n} ملے",
    wadiGp: "گرام پنچایت",
    wadiGpName: "پیوے، تعلقہ گوہاگر",
    wadiWard: "وارڈ",
    wadiWaiting: "پنچایت دفتر کا انتظار",
    wadiWrite: "اس واڑی سے خط لکھیں",

    rtiTitle: "حقِ معلومات (RTI)",
    rtiWhat:
      "RTI سنہ 2005 کا مرکزی قانون ہے، پورے ہندوستان کے لیے۔ کوئی بھی شہری کسی سرکاری دفتر سے، گرام پنچایت سے بھی، اس کے پاس کی معلومات مانگ سکتا ہے: بل، ورک آرڈر، مسٹر رول، منصوبہ، میٹنگ کی کارروائی۔ وجہ بتانا ضروری نہیں۔ معلومات نہ ملے تو قانون افسر سے دلواتا ہے۔",
    rtiSteps: [
      { head: "لکھیں", text: "نیچے دی گئی RTI درخواست استعمال کریں۔ ایک موضوع، تقریباً 150 الفاظ۔ کاغذات اور نقلیں مانگیں، رائے نہیں۔" },
      { head: "₹10 ادا کریں", text: "₹10 کا کورٹ فیس اسٹامپ لگائیں، یا دفتر میں نقد دے کر رسید لیں۔ غربت کی لکیر سے نیچے (BPL): فیس نہیں؛ BPL کارڈ کی نقل لگائیں۔" },
      { head: "جمع کریں", text: "گرام پنچایت دفتر میں پبلک انفارمیشن آفیسر کو، اکثر گرام سیوک۔ اپنی نقل پر تاریخ کی مہر لیں، یا رجسٹرڈ ڈاک سے بھیجیں اور رسید رکھیں۔" },
      { head: "30 دن رکیں", text: "جواب 30 دن میں آنا چاہیے (جان یا آزادی کا سوال ہو تو 48 گھنٹے)۔ نقل ₹2 فی صفحہ۔ جواب دیر سے آئے تو نقلیں مفت۔" },
      { head: "پہلی اپیل", text: "جواب نہیں، یا غلط یا ادھورا؟ 30 دن میں پنچایت سمیتی گوہاگر میں انفارمیشن آفیسر کے اوپر کے افسر کو اپیل کریں۔ فیس ₹20۔ فیصلہ 30 دن میں، زیادہ سے زیادہ 45۔" },
      { head: "دوسری اپیل", text: "پھر بھی کچھ نہیں؟ 90 دن میں ریاستی انفارمیشن کمیشن، کوکن بینچ، نوی ممبئی کو اپیل کریں۔ فیس ₹20۔ کمیشن افسر پر روزانہ ₹250، ₹25,000 تک جرمانہ لگا سکتا ہے۔" },
    ],
    rtiFacts: [
      { k: "جواب کون دیتا ہے", v: "گرام پنچایت کا پبلک انفارمیشن آفیسر۔ ان کا اور اپیل افسر کا نام پنچایت دفتر کے بورڈ پر ہونا چاہیے۔" },
      { k: "دوسری اپیل", v: SIC_EN },
      { k: "آن لائن", v: "rtionline.maharashtra.gov.in ریاستی دفاتر کے لیے ہے۔ گرام پنچایت کے لیے کاغذ پر دیں۔" },
    ],
    rtiNote: "فیس مہاراشٹر RTI قواعد، جولائی 2026 کے مطابق۔ دفتر زیادہ مانگے تو تحریری قاعدہ دکھانے کو کہیں۔",
    rtiWrite: { rti: "RTI درخواست لکھیں", appeal1: "پہلی اپیل لکھیں", appeal2: "دوسری اپیل لکھیں" },

    kind: { appeal1: "RTI پہلی اپیل", appeal2: "RTI دوسری اپیل" },
    f: {
      rtiDate: "RTI درخواست کی تاریخ",
      appealDate: "پہلی اپیل کی تاریخ",
      period: "کس مدت کی معلومات",
      periodPh: "جیسے: اپریل 2024 سے مارچ 2025",
      asked: "آپ نے کیا معلومات مانگی تھی",
      why: "اپیل کیوں کر رہے ہیں",
      whyPh: "جیسے: 30 دن میں جواب نہیں آیا، یا آدھے کاغذات ہی دیے",
    },
    privateLine: "آپ کا نام، واڑی اور موبائل آپ کے فون سے باہر نہیں جاتے۔ سائٹ خط نہ بھیجتی ہے نہ رکھتی ہے۔",
    tidy: {
      en: "میری انگریزی درست کریں",
      mr: "اچھی مراٹھی میں لکھیں",
      busy: "ہو رہا ہے…",
      undo: "واپس",
      done: "ہو گیا۔ پڑھ لیں، جو چاہیں بدل لیں۔",
      failed: "ابھی نہیں ہوا۔ ایک منٹ بعد پھر کوشش کریں۔",
      busyLimit: "بہت بار کوشش ہوئی۔ چند منٹ رکیں۔",
      sends: "صرف موضوع اور تفصیل بھیجی جاتی ہے، الفاظ درست کرنے کے لیے۔ کچھ محفوظ نہیں ہوتا۔",
    },
  },
  ar: {
    wadiTitle: "ابحث عن الوادي (الحي)",
    wadiLine: "كل وادٍ ومحلّة في بيوي، بالماراثية والإنجليزية. اكتب بضعة أحرف.",
    wadiFind: "اكتب اسم الوادي، مثل Sheri",
    wadiNone: "لا يوجد وادٍ بهذا الاسم. جرّب أحرفًا أقل.",
    wadiCount: "عُثر على {n}",
    wadiGp: "غرام بانتشايات",
    wadiGpName: "بيوي، تالوكا غوهاغار",
    wadiWard: "الدائرة",
    wadiWaiting: "بانتظار مكتب البانتشايت",
    wadiWrite: "اكتب رسالة من هذا الوادي",

    rtiTitle: "الحق في الحصول على المعلومات (RTI)",
    rtiWhat:
      "RTI قانون مركزي صدر سنة 2005، لكل الهند. يحق لأي مواطن أن يطلب من أي مكتب حكومي، ومنه الغرام بانتشايت، المعلومات التي لديه: الفواتير، وأوامر العمل، وكشوف حضور العمال، والخطة، ومحاضر الاجتماعات. لا يلزمك ذكر السبب. وإن لم تُعطَ المعلومات، يُلزم القانونُ الموظفَ بتقديمها.",
    rtiSteps: [
      { head: "اكتبه", text: "استخدم طلب RTI أدناه. موضوع واحد، في نحو 150 كلمة. اطلب أوراقًا ونُسخًا، لا آراء." },
      { head: "ادفع ₹10", text: "الصق عليه طابع رسوم محكمة بقيمة ₹10، أو ادفع نقدًا في المكتب وخذ إيصالًا. لمن هم تحت خط الفقر (BPL): بلا رسوم؛ أرفق نسخة من بطاقة BPL." },
      { head: "سلّمه", text: "إلى موظف المعلومات العامة في مكتب الغرام بانتشايت، وهو غالبًا الغرام سيفاك. اطلب ختم التاريخ على نسختك، أو أرسله بالبريد المسجل واحتفظ بالإيصال." },
      { head: "انتظر 30 يومًا", text: "يجب أن يأتي الجواب خلال 30 يومًا (48 ساعة إن كانت حياة أحد أو حريته في خطر). النسخ بـ ₹2 للصفحة. وإن تأخر الجواب، فالنسخ مجانية." },
      { head: "الاستئناف الأول", text: "لا جواب، أو جواب خاطئ أو ناقص؟ خلال 30 يومًا، استأنف لدى الموظف الأعلى من موظف المعلومات، في بانتشايت ساميتي غوهاغار. الرسوم ₹20. يجب البتّ فيه خلال 30 يومًا، و45 يومًا على الأكثر." },
      { head: "الاستئناف الثاني", text: "ما زال لا شيء؟ خلال 90 يومًا، استأنف لدى لجنة المعلومات في الولاية، فرع كونكان، في نافي مومباي. الرسوم ₹20. يمكن للجنة أن تغرّم الموظف ₹250 عن كل يوم، حتى ₹25,000." },
    ],
    rtiFacts: [
      { k: "من يجيب", v: "موظف المعلومات العامة في الغرام بانتشايت. يجب أن يكون اسمه واسم موظف الاستئناف على لوحة في مكتب البانتشايت." },
      { k: "الاستئناف الثاني", v: SIC_EN },
      { k: "عبر الإنترنت", v: "rtionline.maharashtra.gov.in مخصص لمكاتب الولاية. أما للغرام بانتشايت، فقدّمه على الورق." },
    ],
    rtiNote: "الرسوم حسب قواعد RTI في ماهاراشترا، يوليو 2026. إن طلب المكتب أكثر، فاطلب أن يُريك القاعدة مكتوبة.",
    rtiWrite: { rti: "اكتب طلب RTI", appeal1: "اكتب الاستئناف الأول", appeal2: "اكتب الاستئناف الثاني" },

    kind: { appeal1: "استئناف RTI الأول", appeal2: "استئناف RTI الثاني" },
    f: {
      rtiDate: "تاريخ طلب RTI",
      appealDate: "تاريخ الاستئناف الأول",
      period: "عن أي فترة",
      periodPh: "مثلًا: أبريل 2024 إلى مارس 2025",
      asked: "المعلومات التي طلبتها",
      why: "لماذا تستأنف",
      whyPh: "مثلًا: لا جواب خلال 30 يومًا، أو أُعطيت نصف الأوراق فقط",
    },
    privateLine: "اسمك والوادي ورقم جوالك لا تخرج من هاتفك أبدًا. الموقع لا يرسل الرسالة ولا يحفظها.",
    tidy: {
      en: "صحّح لغتي الإنجليزية",
      mr: "اكتبها بماراثية سليمة",
      busy: "جارٍ العمل…",
      undo: "تراجع",
      done: "تم. اقرأها، وغيّر ما تشاء.",
      failed: "لم ينجح ذلك الآن. يُرجى المحاولة بعد دقيقة.",
      busyLimit: "محاولات كثيرة. يُرجى الانتظار بضع دقائق.",
      sends: "يُرسَل الموضوع والتفاصيل فقط، لتحسين الكلمات. لا يُحفظ شيء.",
    },
  },
};
