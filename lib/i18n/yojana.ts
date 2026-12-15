import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { YojanaGroup } from "@/lib/yojana";

/** The Sarkari yojana page and its poster, in five languages. The schemes themselves are in lib/yojana.ts (English and Marathi). */
export interface YojanaText {
  title: string;
  titleEm: string;
  lead: string;
  checked: (d: string) => string;
  noMoney: string;
  group: Record<YojanaGroup, string>;
  who: string;
  gets: string;
  papers: string;
  where: string;
  online: string;
  know: string;
  sources: string;
  poster: string;
  posterLine: string;
  print: string;
  scan: string;
  guide: Guide;
}

export const YOJANA: Record<Lang, YojanaText> = {
  en: {
    title: "Sarkari",
    titleEm: "yojana",
    lead: "Government schemes a Pewe family may get: who can get each one, what you get, where to apply and the papers to take.",
    checked: (d) => `Checked on ${d} from government pages. Rules change often, so confirm at the office before you apply.`,
    noMoney: "PSWS does not take applications or any money for these schemes. Applying is free; never pay an agent.",
    group: { pension: "Pension and insurance", home: "Home and gas", farm: "Farmers", fish: "Fishing", women: "Women and girls", students: "Students", health: "Health", work: "Work and trades", papers: "Certificates" },
    who: "Who can get it",
    gets: "What you get",
    papers: "Papers to take",
    where: "Where to apply",
    online: "Apply online",
    know: "Good to know",
    sources: "Checked from",
    poster: "Poster for the notice board",
    posterLine: "Print it and put it up: anyone can scan the code to open this page.",
    print: "Print",
    scan: "Scan to see who can get what, and how to apply",
    guide: {
      title: "How to use Sarkari yojana",
      steps: [
        "Tap a group (pension, farmers, women, students...) to jump to it.",
        "Each scheme says who can get it, what you get, the papers and where to apply.",
        "Good to know lists what changed lately or was not confirmed. Always ask at the office first.",
      ],
    },
  },
  hn: {
    title: "Sarkari",
    titleEm: "yojana",
    lead: "Sarkari yojanaayein jo Pewe ke parivaaron ko mil sakti hain: kise milti hai, kya milta hai, kahan apply karein aur kaunse kaagaz chahiye.",
    checked: (d) => `${d} ko sarkari pages se check kiya. Niyam badalte rehte hain, apply karne se pehle office mein pooch lijiye.`,
    noMoney: "PSWS in yojanaon ke liye na form leta hai na koi paisa. Apply karna free hai; kisi agent ko paisa mat dijiye.",
    group: { pension: "Pension aur bima", home: "Ghar aur gas", farm: "Kisan", fish: "Machhimaari", women: "Auratein aur betiyan", students: "Padhai", health: "Sehat", work: "Kaam aur hunar", papers: "Certificate" },
    who: "Kise milti hai",
    gets: "Kya milta hai",
    papers: "Kaagaz",
    where: "Kahan apply karein",
    online: "Online apply",
    know: "Dhyan rakhiye",
    sources: "Yahan se check kiya",
    poster: "Notice board ke liye poster",
    posterLine: "Print karke lagaiye: koi bhi code scan karke yeh page khol sakta hai.",
    print: "Print",
    scan: "Scan kariye: kise kya milta hai aur kaise apply karein",
    guide: {
      title: "Sarkari yojana kaise dekhein",
      steps: [
        "Group dabaiye (pension, kisan, auratein, padhai...) wahan pahunch jaayenge.",
        "Har yojana mein likha hai kise milti hai, kya milta hai, kaagaz aur kahan apply karein.",
        "Dhyan rakhiye mein naye badlaav likhe hain. Pehle office mein zaroor poochiye.",
      ],
    },
  },
  hi: {
    title: "सरकारी",
    titleEm: "योजनाएँ",
    lead: "सरकारी योजनाएँ जो पेवे के परिवारों को मिल सकती हैं: किसे मिलती है, क्या मिलता है, कहाँ आवेदन करें और कौन से काग़ज़ चाहिए।",
    checked: (d) => `${d} को सरकारी पन्नों से जाँचा गया। नियम बदलते रहते हैं, आवेदन से पहले दफ़्तर में पूछ लीजिए।`,
    noMoney: "PSWS इन योजनाओं के लिए न आवेदन लेता है न कोई पैसा। आवेदन मुफ़्त है; किसी एजेंट को पैसा मत दीजिए।",
    group: { pension: "पेंशन और बीमा", home: "घर और गैस", farm: "किसान", fish: "मछली पालन", women: "महिलाएँ और बेटियाँ", students: "पढ़ाई", health: "सेहत", work: "काम और हुनर", papers: "प्रमाणपत्र" },
    who: "किसे मिलती है",
    gets: "क्या मिलता है",
    papers: "काग़ज़",
    where: "कहाँ आवेदन करें",
    online: "ऑनलाइन आवेदन",
    know: "ध्यान रखिए",
    sources: "यहाँ से जाँचा",
    poster: "सूचना पट के लिए पोस्टर",
    posterLine: "प्रिंट करके लगाइए: कोई भी कोड स्कैन करके यह पन्ना खोल सकता है।",
    print: "प्रिंट",
    scan: "स्कैन कीजिए: किसे क्या मिलता है और आवेदन कैसे करें",
    guide: {
      title: "सरकारी योजनाएँ कैसे देखें",
      steps: [
        "समूह दबाइए (पेंशन, किसान, महिलाएँ, पढ़ाई...) वहाँ पहुँच जाएँगे।",
        "हर योजना में लिखा है किसे मिलती है, क्या मिलता है, काग़ज़ और कहाँ आवेदन करें।",
        "ध्यान रखिए में नए बदलाव लिखे हैं। पहले दफ़्तर में ज़रूर पूछिए।",
      ],
    },
  },
  mr: {
    title: "सरकारी",
    titleEm: "योजना",
    lead: "पेवेतील कुटुंबांना मिळू शकतील अशा सरकारी योजना: कोणाला मिळते, काय मिळते, अर्ज कुठे करायचा आणि कोणती कागदपत्रे लागतात.",
    checked: (d) => `${d} रोजी सरकारी पानांवरून तपासले. नियम बदलत असतात, अर्ज करण्यापूर्वी कार्यालयात विचारा.`,
    noMoney: "PSWS या योजनांसाठी अर्ज किंवा कोणतेही पैसे घेत नाही. अर्ज मोफत आहे; कोणत्याही एजंटला पैसे देऊ नका.",
    group: { pension: "पेन्शन आणि विमा", home: "घर आणि गॅस", farm: "शेतकरी", fish: "मासेमारी", women: "महिला आणि मुली", students: "विद्यार्थी", health: "आरोग्य", work: "काम आणि कारागीर", papers: "दाखले" },
    who: "कोणाला मिळते",
    gets: "काय मिळते",
    papers: "कागदपत्रे",
    where: "अर्ज कुठे करावा",
    online: "ऑनलाइन अर्ज",
    know: "लक्षात ठेवा",
    sources: "येथून तपासले",
    poster: "सूचना फलकासाठी पोस्टर",
    posterLine: "प्रिंट करून लावा: कोणीही कोड स्कॅन करून हे पान उघडू शकतो.",
    print: "प्रिंट",
    scan: "स्कॅन करा: कोणाला काय मिळते आणि अर्ज कसा करावा",
    guide: {
      title: "सरकारी योजना कशा पाहाव्यात",
      steps: [
        "गट दाबा (पेन्शन, शेतकरी, महिला, विद्यार्थी...) तिथे पोहोचाल.",
        "प्रत्येक योजनेत कोणाला मिळते, काय मिळते, कागदपत्रे आणि अर्ज कुठे करावा हे दिले आहे.",
        "लक्षात ठेवा मध्ये नवे बदल दिले आहेत. आधी कार्यालयात नक्की विचारा.",
      ],
    },
  },
  ur: {
    title: "سرکاری",
    titleEm: "یوجنا",
    lead: "سرکاری اسکیمیں جو پیوے کے خاندانوں کو مل سکتی ہیں: کسے ملتی ہے، کیا ملتا ہے، کہاں درخواست دیں اور کون سے کاغذات چاہییں۔",
    checked: (d) => `${d} کو سرکاری صفحات سے جانچا گیا۔ قواعد بدلتے رہتے ہیں، درخواست سے پہلے دفتر میں پوچھ لیں۔`,
    noMoney: "PSWS ان اسکیموں کے لیے نہ درخواست لیتی ہے نہ کوئی پیسہ۔ درخواست مفت ہے؛ کسی ایجنٹ کو پیسے نہ دیں۔",
    group: { pension: "پنشن اور بیمہ", home: "گھر اور گیس", farm: "کسان", fish: "ماہی گیری", women: "خواتین اور بیٹیاں", students: "طلبہ", health: "صحت", work: "کام اور ہنر", papers: "سرٹیفکیٹ" },
    who: "کسے ملتی ہے",
    gets: "کیا ملتا ہے",
    papers: "کاغذات",
    where: "کہاں درخواست دیں",
    online: "آن لائن درخواست",
    know: "دھیان رکھیں",
    sources: "یہاں سے جانچا",
    poster: "نوٹس بورڈ کے لیے پوسٹر",
    posterLine: "پرنٹ کر کے لگائیں: کوئی بھی کوڈ اسکین کر کے یہ صفحہ کھول سکتا ہے۔",
    print: "پرنٹ",
    scan: "اسکین کریں: کسے کیا ملتا ہے اور درخواست کیسے دیں",
    guide: {
      title: "سرکاری یوجنا کیسے دیکھیں",
      steps: [
        "گروپ دبائیں (پنشن، کسان، خواتین، طلبہ...) وہاں پہنچ جائیں گے۔",
        "ہر اسکیم میں لکھا ہے کسے ملتی ہے، کیا ملتا ہے، کاغذات اور کہاں درخواست دیں۔",
        "دھیان رکھیں میں نئی تبدیلیاں لکھی ہیں۔ پہلے دفتر میں ضرور پوچھیں۔",
      ],
    },
  },
  ar: {
    title: "البرامج الحكومية",
    titleEm: "(ساركاري يوجنا)",
    lead: "برامج حكومية قد تحصل عليها أسرة من بيوي: من يستحق كل برنامج، وماذا تحصل، وأين تقدّم الطلب، والأوراق التي تأخذها معك.",
    checked: (d) => `رُوجعت في ${d} من الصفحات الحكومية. القواعد تتغير كثيرًا، فتأكّد في المكتب قبل أن تقدّم الطلب.`,
    noMoney: "لا تقبل PSWS طلبات ولا أي مال لهذه البرامج. تقديم الطلب مجاني؛ لا تدفع لأي وسيط أبدًا.",
    group: { pension: "المعاش والتأمين", home: "السكن والغاز", farm: "المزارعون", fish: "صيد السمك", women: "النساء والبنات", students: "الطلاب", health: "الصحة", work: "العمل والحِرف", papers: "الشهادات" },
    who: "من يستحق",
    gets: "ماذا تحصل",
    papers: "الأوراق المطلوبة",
    where: "أين تقدّم الطلب",
    online: "قدّم عبر الإنترنت",
    know: "من المفيد أن تعرف",
    sources: "رُوجع من",
    poster: "ملصق للوحة الإعلانات",
    posterLine: "اطبعه وعلّقه: يستطيع أي شخص مسح الرمز لفتح هذه الصفحة.",
    print: "طباعة",
    scan: "امسح الرمز لترى من يستحق ماذا، وكيف تقدّم الطلب",
    guide: {
      title: "كيف تستعمل صفحة البرامج الحكومية",
      steps: [
        "اضغط على مجموعة (المعاش، المزارعون، النساء، الطلاب...) للانتقال إليها.",
        "كل برنامج يذكر من يستحقه، وماذا تحصل، والأوراق، وأين تقدّم الطلب.",
        "قسم «من المفيد أن تعرف» يذكر ما تغيّر مؤخرًا أو ما لم يتأكّد. اسأل في المكتب أولًا دائمًا.",
      ],
    },
  },
};
