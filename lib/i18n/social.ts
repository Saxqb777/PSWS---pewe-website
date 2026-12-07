import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The Social media page in five languages. */
export interface SocialText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  official: string;
  fbLine: string;
  fbFollow: string;
  waTitle: string;
  waNote: string;
  waJoin: string;
  updates: string;
  updatesLine: string;
  ago: (hours: number) => string;
  seeLatest: (platform: string) => string;
  latestPosts: string;
  newest: string;
  pages: string;
  pagesLine: string;
  pagesNone: string;
  open: string;
  play: string;
  allSocial: string;
  add: string;
  addLine: string;
  platform: string;
  pageName: string;
  pageNameHint: string;
  link: string;
  linkHint: string;
  wadi: string;
  wadiNone: string;
  whose: string;
  mine: string;
  other: string;
  yourName: string;
  yourMobile: string;
  mobileHint: string;
  send: string;
  sending: string;
  done: string;
  e: { platform: string; name: string; link: (p: string) => string; yourName: string; mobile: string; many: string };
  guide: Guide;
}

export const SOCIAL: Record<Lang, SocialText> = {
  en: {
    eyebrow: "Pewe · Social media",
    title: "Social media",
    titleEm: "of Pewe",
    lead: "PSWS's own pages, the latest videos, and the pages, channels and groups of Pewe's people, in one place.",
    official: "PSWS",
    fbLine: "News, photos and work of the Society.",
    fbFollow: "Follow on Facebook",
    waTitle: "The PSWS WhatsApp group",
    waNote: "This group is only for the people of Pewe. Each request to join is approved by the group's admin.",
    waJoin: "Ask to join the group",
    updates: "Latest videos",
    updatesLine: "The newest from the channels the office follows: roads, travel and news that matter to Pewe. They update by themselves.",
    ago: (h) => (h < 1 ? "just now" : h < 24 ? `${h} h ago` : h < 48 ? "yesterday" : `${Math.round(h / 24)} days ago`),
    seeLatest: (p) => `See the latest on ${p}`,
    latestPosts: "See the latest posts",
    newest: "Newest",
    pages: "Pewe on social media",
    pagesLine: "Pages, channels and groups of Pewe's people and wadis. The office checks each one before it shows here.",
    pagesNone: "No pages yet. Add the first one below.",
    open: "Open",
    play: "Play",
    allSocial: "All of Pewe's social media",
    add: "Add a page",
    addLine: "Your own page, or someone else's from Pewe. It shows here once the office has checked it.",
    platform: "Where is it?",
    pageName: "Name of the page",
    pageNameHint: "As it shows on the page or channel",
    link: "Link",
    linkHint: "Copy it with the app's Share button",
    wadi: "Which wadi?",
    wadiNone: "The whole village",
    whose: "Whose page is it?",
    mine: "Mine",
    other: "Someone else's",
    yourName: "Your name",
    yourMobile: "Your mobile",
    mobileHint: "For the office only; never shown",
    send: "Send for checking",
    sending: "Sending…",
    done: "Thank you. The office will check it, and it will show here once approved.",
    e: {
      platform: "Pick where the page is.",
      name: "Write the page's name.",
      link: (p) => `Paste the page's ${p} link (it starts with https://).`,
      yourName: "Write your name.",
      mobile: "Write an Indian mobile number.",
      many: "Too many pages sent today from here. Please try tomorrow.",
    },
    guide: {
      title: "How to use Social media",
      steps: [
        "Follow PSWS on Facebook, and ask to join the PSWS WhatsApp group (for the people of Pewe).",
        "Watch the latest videos the office has picked.",
        "Find the pages and groups of Pewe's people and wadis, and open them.",
        "Add a page: yours or someone else's. The office checks it first.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Social media",
    title: "Social media",
    titleEm: "Pewe ka",
    lead: "PSWS ke apne pages, naye videos, aur Pewe ke logon ke pages, channel aur groups, ek jagah.",
    official: "PSWS",
    fbLine: "Society ki khabrein, photos aur kaam.",
    fbFollow: "Facebook par follow kariye",
    waTitle: "PSWS ka WhatsApp group",
    waNote: "Yeh group sirf Pewe ke logon ke liye hai. Join ki har request group ke admin dekh kar manzoor karte hain.",
    waJoin: "Group join karne ki request bhejiye",
    updates: "Naye videos",
    updatesLine: "Office jin channels ko follow karta hai unke naye video: sadak, safar aur Pewe ke kaam ki khabrein. Apne aap naye aate hain.",
    ago: (h) => (h < 1 ? "abhi" : h < 24 ? `${h} ghante pehle` : h < 48 ? "kal" : `${Math.round(h / 24)} din pehle`),
    seeLatest: (p) => `${p} par naya dekhiye`,
    latestPosts: "Naye post dekhiye",
    newest: "Naya",
    pages: "Social media par Pewe",
    pagesLine: "Pewe ke logon aur waadiyon ke pages, channel aur groups. Har ek office dekhne ke baad yahan dikhta hai.",
    pagesNone: "Abhi koi page nahin. Neeche pehla page jodiye.",
    open: "Kholiye",
    play: "Chalaiye",
    allSocial: "Pewe ka poora social media",
    add: "Page jodiye",
    addLine: "Apna page, ya Pewe ke kisi aur ka. Office dekhne ke baad yahan dikhega.",
    platform: "Kahan hai?",
    pageName: "Page ka naam",
    pageNameHint: "Jaise page ya channel par likha hai",
    link: "Link",
    linkHint: "App ke Share button se copy kariye",
    wadi: "Kaunsi waadi?",
    wadiNone: "Poora gaon",
    whose: "Kiska page hai?",
    mine: "Mera",
    other: "Kisi aur ka",
    yourName: "Aapka naam",
    yourMobile: "Aapka mobile",
    mobileHint: "Sirf office ke liye; kabhi dikhaya nahin jaata",
    send: "Dekhne ke liye bhejiye",
    sending: "Bhej rahe hain…",
    done: "Shukriya. Office ise dekhega, aur manzoori ke baad yahan dikhega.",
    e: {
      platform: "Page kahan hai, chuniye.",
      name: "Page ka naam likhiye.",
      link: (p) => `${p} ka link daaliye (https:// se shuru).`,
      yourName: "Apna naam likhiye.",
      mobile: "Bharat ka mobile number likhiye.",
      many: "Yahan se aaj bahut pages aa chuke. Kal bhejiye.",
    },
    guide: {
      title: "Social media page kaise use karein",
      steps: [
        "Facebook par PSWS ko follow kariye, aur PSWS WhatsApp group mein judne ki request bhejiye (Pewe ke logon ke liye).",
        "Office ke chune hue naye videos dekhiye.",
        "Pewe ke logon aur waadiyon ke pages aur groups dhoondhiye aur kholiye.",
        "Page jodiye: apna ya kisi aur ka. Office pehle dekhega.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · सोशल मीडिया",
    title: "सोशल मीडिया",
    titleEm: "पेवे का",
    lead: "PSWS के अपने पेज, नए वीडियो, और पेवे के लोगों के पेज, चैनल और ग्रुप, एक जगह।",
    official: "PSWS",
    fbLine: "सोसाइटी की ख़बरें, फ़ोटो और काम।",
    fbFollow: "फ़ेसबुक पर फ़ॉलो कीजिए",
    waTitle: "PSWS का व्हाट्सऐप ग्रुप",
    waNote: "यह ग्रुप केवल पेवे के लोगों के लिए है। जुड़ने का हर अनुरोध ग्रुप के एडमिन की स्वीकृति से होता है।",
    waJoin: "ग्रुप से जुड़ने का अनुरोध भेजिए",
    updates: "नए वीडियो",
    updatesLine: "दफ़्तर जिन चैनलों को फ़ॉलो करता है उनके नए वीडियो: सड़क, यात्रा और पेवे के काम की ख़बरें। अपने आप नए आते हैं।",
    ago: (h) => (h < 1 ? "अभी" : h < 24 ? `${h} घंटे पहले` : h < 48 ? "कल" : `${Math.round(h / 24)} दिन पहले`),
    seeLatest: (p) => `${p} पर नया देखिए`,
    latestPosts: "नई पोस्ट देखिए",
    newest: "नया",
    pages: "सोशल मीडिया पर पेवे",
    pagesLine: "पेवे के लोगों और वाड़ियों के पेज, चैनल और ग्रुप। हर एक दफ़्तर की जाँच के बाद यहाँ दिखता है।",
    pagesNone: "अभी कोई पेज नहीं। नीचे पहला पेज जोड़िए।",
    open: "खोलिए",
    play: "चलाइए",
    allSocial: "पेवे का पूरा सोशल मीडिया",
    add: "पेज जोड़िए",
    addLine: "अपना पेज, या पेवे के किसी और का। दफ़्तर की जाँच के बाद यहाँ दिखेगा।",
    platform: "कहाँ है?",
    pageName: "पेज का नाम",
    pageNameHint: "जैसा पेज या चैनल पर लिखा है",
    link: "लिंक",
    linkHint: "ऐप के शेयर बटन से कॉपी कीजिए",
    wadi: "कौन सी वाड़ी?",
    wadiNone: "पूरा गाँव",
    whose: "किसका पेज है?",
    mine: "मेरा",
    other: "किसी और का",
    yourName: "आपका नाम",
    yourMobile: "आपका मोबाइल",
    mobileHint: "सिर्फ़ दफ़्तर के लिए; कभी दिखाया नहीं जाता",
    send: "जाँच के लिए भेजिए",
    sending: "भेज रहे हैं…",
    done: "धन्यवाद। दफ़्तर इसे देखेगा, और स्वीकृति के बाद यह यहाँ दिखेगा।",
    e: {
      platform: "पेज कहाँ है, चुनिए।",
      name: "पेज का नाम लिखिए।",
      link: (p) => `${p} का लिंक डालिए (https:// से शुरू)।`,
      yourName: "अपना नाम लिखिए।",
      mobile: "भारत का मोबाइल नंबर लिखिए।",
      many: "यहाँ से आज बहुत पेज आ चुके। कल भेजिए।",
    },
    guide: {
      title: "सोशल मीडिया पेज कैसे इस्तेमाल करें",
      steps: [
        "फ़ेसबुक पर PSWS को फ़ॉलो कीजिए, और PSWS व्हाट्सऐप ग्रुप से जुड़ने का अनुरोध भेजिए (पेवे के लोगों के लिए)।",
        "दफ़्तर के चुने नए वीडियो देखिए।",
        "पेवे के लोगों और वाड़ियों के पेज और ग्रुप ढूँढिए और खोलिए।",
        "पेज जोड़िए: अपना या किसी और का। दफ़्तर पहले जाँचेगा।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · सोशल मीडिया",
    title: "सोशल मीडिया",
    titleEm: "पेवेचे",
    lead: "PSWS ची स्वतःची पाने, नवे व्हिडिओ, आणि पेवेच्या लोकांची पाने, चॅनेल व ग्रुप, एकाच ठिकाणी.",
    official: "PSWS",
    fbLine: "संस्थेच्या बातम्या, फोटो आणि काम.",
    fbFollow: "फेसबुकवर फॉलो करा",
    waTitle: "PSWS चा व्हॉट्सॲप ग्रुप",
    waNote: "हा ग्रुप फक्त पेवेच्या लोकांसाठी आहे. सामील होण्याची प्रत्येक विनंती ग्रुपच्या ॲडमिनच्या मंजुरीने होते.",
    waJoin: "ग्रुपमध्ये सामील होण्याची विनंती पाठवा",
    updates: "नवे व्हिडिओ",
    updatesLine: "कार्यालय फॉलो करते त्या चॅनेलचे नवे व्हिडिओ: रस्ते, प्रवास आणि पेवेच्या उपयोगाच्या बातम्या. आपोआप नवे येतात.",
    ago: (h) => (h < 1 ? "आत्ताच" : h < 24 ? `${h} तासांपूर्वी` : h < 48 ? "काल" : `${Math.round(h / 24)} दिवसांपूर्वी`),
    seeLatest: (p) => `${p} वर नवे पाहा`,
    latestPosts: "नव्या पोस्ट पाहा",
    newest: "नवा",
    pages: "सोशल मीडियावर पेवे",
    pagesLine: "पेवेच्या लोकांची आणि वाड्यांची पाने, चॅनेल व ग्रुप. प्रत्येक पान कार्यालयाच्या तपासणीनंतर येथे दिसते.",
    pagesNone: "अजून एकही पान नाही. खाली पहिले पान जोडा.",
    open: "उघडा",
    play: "सुरू करा",
    allSocial: "पेवेचा सगळा सोशल मीडिया",
    add: "पान जोडा",
    addLine: "तुमचे स्वतःचे पान, किंवा पेवेतील दुसऱ्याचे. कार्यालयाच्या तपासणीनंतर येथे दिसेल.",
    platform: "कुठे आहे?",
    pageName: "पानाचे नाव",
    pageNameHint: "पानावर किंवा चॅनेलवर लिहिल्याप्रमाणे",
    link: "लिंक",
    linkHint: "ॲपच्या शेअर बटणाने कॉपी करा",
    wadi: "कोणती वाडी?",
    wadiNone: "संपूर्ण गाव",
    whose: "कोणाचे पान आहे?",
    mine: "माझे",
    other: "दुसऱ्याचे",
    yourName: "तुमचे नाव",
    yourMobile: "तुमचा मोबाइल",
    mobileHint: "फक्त कार्यालयासाठी; कधीही दाखवला जात नाही",
    send: "तपासणीसाठी पाठवा",
    sending: "पाठवत आहे…",
    done: "धन्यवाद. कार्यालय ते तपासेल, आणि मंजुरीनंतर ते येथे दिसेल.",
    e: {
      platform: "पान कुठे आहे ते निवडा.",
      name: "पानाचे नाव लिहा.",
      link: (p) => `${p} ची लिंक टाका (https:// ने सुरू).`,
      yourName: "तुमचे नाव लिहा.",
      mobile: "भारतातील मोबाइल नंबर लिहा.",
      many: "येथून आज खूप पाने आली आहेत. उद्या पाठवा.",
    },
    guide: {
      title: "सोशल मीडिया पान कसे वापरावे",
      steps: [
        "फेसबुकवर PSWS ला फॉलो करा, आणि PSWS व्हॉट्सॲप ग्रुपमध्ये सामील होण्याची विनंती पाठवा (पेवेच्या लोकांसाठी).",
        "कार्यालयाने निवडलेले नवे व्हिडिओ पाहा.",
        "पेवेच्या लोकांची आणि वाड्यांची पाने व ग्रुप शोधा आणि उघडा.",
        "पान जोडा: तुमचे किंवा दुसऱ्याचे. कार्यालय आधी तपासेल.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · سوشل میڈیا",
    title: "سوشل میڈیا",
    titleEm: "پیوے کا",
    lead: "PSWS کے اپنے پیج، نئی ویڈیوز، اور پیوے کے لوگوں کے پیج، چینل اور گروپ، ایک جگہ۔",
    official: "PSWS",
    fbLine: "سوسائٹی کی خبریں، تصویریں اور کام۔",
    fbFollow: "فیس بک پر فالو کیجیے",
    waTitle: "PSWS کا واٹس ایپ گروپ",
    waNote: "یہ گروپ صرف پیوے کے لوگوں کے لیے ہے۔ شامل ہونے کی ہر درخواست گروپ کے ایڈمن کی منظوری سے ہوتی ہے۔",
    waJoin: "گروپ میں شامل ہونے کی درخواست بھیجیے",
    updates: "نئی ویڈیوز",
    updatesLine: "دفتر جن چینلوں کو فالو کرتا ہے ان کی نئی ویڈیو: سڑک، سفر اور پیوے کے کام کی خبریں۔ خود بخود نئی آتی ہیں۔",
    ago: (h) => (h < 1 ? "ابھی" : h < 24 ? `${h} گھنٹے پہلے` : h < 48 ? "کل" : `${Math.round(h / 24)} دن پہلے`),
    seeLatest: (p) => `${p} پر نیا دیکھیے`,
    latestPosts: "نئی پوسٹ دیکھیے",
    newest: "نیا",
    pages: "سوشل میڈیا پر پیوے",
    pagesLine: "پیوے کے لوگوں اور واڑیوں کے پیج، چینل اور گروپ۔ ہر ایک دفتر کی جانچ کے بعد یہاں دکھتا ہے۔",
    pagesNone: "ابھی کوئی پیج نہیں۔ نیچے پہلا پیج جوڑیے۔",
    open: "کھولیے",
    play: "چلائیے",
    allSocial: "پیوے کا پورا سوشل میڈیا",
    add: "پیج جوڑیے",
    addLine: "اپنا پیج، یا پیوے کے کسی اور کا۔ دفتر کی جانچ کے بعد یہاں دکھے گا۔",
    platform: "کہاں ہے؟",
    pageName: "پیج کا نام",
    pageNameHint: "جیسا پیج یا چینل پر لکھا ہے",
    link: "لنک",
    linkHint: "ایپ کے شیئر بٹن سے کاپی کیجیے",
    wadi: "کون سی واڑی؟",
    wadiNone: "پورا گاؤں",
    whose: "کس کا پیج ہے؟",
    mine: "میرا",
    other: "کسی اور کا",
    yourName: "آپ کا نام",
    yourMobile: "آپ کا موبائل",
    mobileHint: "صرف دفتر کے لیے؛ کبھی دکھایا نہیں جاتا",
    send: "جانچ کے لیے بھیجیے",
    sending: "بھیج رہے ہیں…",
    done: "شکریہ۔ دفتر اسے دیکھے گا، اور منظوری کے بعد یہ یہاں دکھے گا۔",
    e: {
      platform: "پیج کہاں ہے، چنیے۔",
      name: "پیج کا نام لکھیے۔",
      link: (p) => `${p} کا لنک ڈالیے (https:// سے شروع)۔`,
      yourName: "اپنا نام لکھیے۔",
      mobile: "بھارت کا موبائل نمبر لکھیے۔",
      many: "یہاں سے آج بہت پیج آ چکے۔ کل بھیجیے۔",
    },
    guide: {
      title: "سوشل میڈیا صفحہ کیسے استعمال کریں",
      steps: [
        "فیس بک پر PSWS کو فالو کیجیے، اور PSWS واٹس ایپ گروپ میں شامل ہونے کی درخواست بھیجیے (پیوے کے لوگوں کے لیے)۔",
        "دفتر کی چنی ہوئی نئی ویڈیوز دیکھیے۔",
        "پیوے کے لوگوں اور واڑیوں کے پیج اور گروپ ڈھونڈیے اور کھولیے۔",
        "پیج جوڑیے: اپنا یا کسی اور کا۔ دفتر پہلے جانچے گا۔",
      ],
    },
  },
};
