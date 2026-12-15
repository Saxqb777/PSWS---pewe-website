import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The PSWS business card: asking for one, and the card's own page, in five languages. The card itself is in English and Marathi. */
export interface CardText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  sample: string;
  ask: string;
  /** before the form: the card is only a contact card; a business is listed in its own place */
  bizNote: string;
  bizGo: string;
  f: {
    name: string;
    nameHint: string;
    nameMr: string;
    title: string;
    titleHint: string;
    titleMr: string;
    business: string;
    phone: string;
    phoneHint: string;
    whatsapp: string;
    email: string;
    wadi: string;
    wadiPick: string;
    city: string;
    cityHint: string;
    note: string;
    noteHint: string;
    optional: string;
    required: string;
    socials: string;
    socialsHint: string;
    socialAdd: string;
    socialRemove: string;
    socialPh: string;
    marathiAuto: string;
    marathiSelf: string;
    businessMr: string;
  };
  send: string;
  sending: string;
  done: string;
  e: { name: string; title: string; phone: string; email: string; wadi: string; note: string; tooMany: string; check: string; social: string };
  page: {
    call: string;
    wa: string;
    save: string;
    share: string;
    image: string;
    print: string;
    english: string;
    marathi: string;
    scan: string;
    shareText: (name: string) => string;
    /** the line the WhatsApp button starts the message with, after the greeting */
    waNote: string;
    askYours: string;
    follow: string;
  };
  guide: Guide;
}

export const CARD: Record<Lang, CardText> = {
  en: {
    eyebrow: "For Pewe's people",
    title: "Pewe",
    titleEm: "card",
    lead: "A business card with the Society's name, in English and Marathi. Share it on WhatsApp, save it in a phone, or print it. Only for people of Pewe: the committee checks, then makes it.",
    sample: "How it looks",
    ask: "Ask for your card",
    bizNote: "Selling something or offering a service? This card is only a contact card. To be shown in Pewe business, apply there.",
    bizGo: "List my business",
    f: {
      name: "Your name",
      nameHint: "As it should show on the card",
      nameMr: "Your name in Marathi",
      title: "What you do",
      titleHint: "For example: Electrician, Teacher, Driver, Shop owner, Student",
      titleMr: "What you do, in Marathi",
      business: "Where you work or study",
      phone: "Mobile on the card",
      phoneHint: "Pick the country, then type the number",
      whatsapp: "WhatsApp number, if different",
      email: "Email",
      wadi: "Your wadi in Pewe",
      wadiPick: "Choose your wadi",
      city: "Where you live or work now",
      cityHint: "For example: Mumbai, Chiplun, Dubai",
      note: "Whose family are you?",
      noteHint: "For the committee only, to check you are from Pewe. Not on the card.",
      optional: "Optional",
      required: "Needed",
      socials: "Social media",
      socialsHint: "Instagram, Facebook, YouTube or a website. Add one or more.",
      socialAdd: "+ Add another",
      socialRemove: "Remove",
      socialPh: "@name or the link",
      marathiAuto: "No Marathi keyboard? No problem. Write in English: the Marathi side of the card is written for you, and the committee checks it.",
      marathiSelf: "I want to type the Marathi myself",
      businessMr: "Company or shop, in Marathi",
    },
    send: "Ask for my card",
    sending: "Sending…",
    done: "Received. A committee member will check and make your card, and send you its link on WhatsApp.",
    e: {
      name: "Write your name.",
      title: "Write what you do, in a few words.",
      phone: "Pick the country, then type the mobile number (India: 10 digits).",
      email: "Check the email.",
      wadi: "Choose your wadi.",
      note: "Say whose family you are, so the committee can check.",
      tooMany: "Too many requests from this connection today. Try again tomorrow.",
      check: "Please check the boxes marked in red.",
      social: "Check the social media handle or link.",
    },
    page: {
      call: "Call",
      wa: "WhatsApp",
      save: "Save contact",
      share: "Share",
      image: "Save as picture",
      print: "Print or PDF",
      english: "English",
      marathi: "मराठी",
      scan: "Scan to open this card",
      shareText: (n) => `${n}: PSWS business card`,
      waNote: "I have your PSWS card.",
      askYours: "Ask for your own PSWS card",
      follow: "Follow",
    },
    guide: {
      title: "How the card works",
      steps: [
        "Fill in your name, what you do and your mobile.",
        "Say whose family you are: only the committee sees this.",
        "The committee checks you are from Pewe and makes the card.",
        "You get its link on WhatsApp: share it, save it as a picture, or print it.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe ke logon ke liye",
    title: "Pewe",
    titleEm: "card",
    lead: "Society ke naam wala business card, English aur Marathi mein. WhatsApp par bhejiye, phone mein save kariye, ya print kariye. Sirf Pewe ke logon ke liye: committee check karke banati hai.",
    sample: "Aisa dikhega",
    ask: "Apna card maangiye",
    bizNote: "Kuch bechte hain ya koi seva dete hain? Yeh card sirf contact card hai. Pewe business mein dikhne ke liye wahan apply kijiye.",
    bizGo: "Apna business daaliye",
    f: {
      name: "Aapka naam",
      nameHint: "Jaisa card par dikhna chahiye",
      nameMr: "Marathi mein naam",
      title: "Aap kya kaam karte hain",
      titleHint: "Jaise: Electrician, Teacher, Driver, Dukaan, Student",
      titleMr: "Kaam, Marathi mein",
      business: "Kahan kaam ya padhai karte hain",
      phone: "Card par mobile",
      phoneHint: "Pehle desh chuniye, phir number likhiye",
      whatsapp: "WhatsApp number, agar alag ho",
      email: "Email",
      wadi: "Pewe mein aapki wadi",
      wadiPick: "Wadi chuniye",
      city: "Ab kahan rehte ya kaam karte hain",
      cityHint: "Jaise: Mumbai, Chiplun, Dubai",
      note: "Aap kis ke parivaar se hain?",
      noteHint: "Sirf committee ke liye, Pewe ke hain yeh check karne ko. Card par nahin.",
      optional: "Zaroori nahin",
      required: "Zaroori",
      socials: "Social media",
      socialsHint: "Instagram, Facebook, YouTube ya website. Ek ya zyada daaliye.",
      socialAdd: "+ Aur daaliye",
      socialRemove: "Hataiye",
      socialPh: "@naam ya link",
      marathiAuto: "Marathi keyboard nahin hai? Koi baat nahin. English mein likhiye: card ki Marathi side hum likh denge, committee check karegi.",
      marathiSelf: "Marathi main khud likhna chahta hoon",
      businessMr: "Company ya dukaan, Marathi mein",
    },
    send: "Mera card maangiye",
    sending: "Bhej rahe hain…",
    done: "Mil gaya. Committee check karke aapka card banayegi aur uska link WhatsApp par bhejegi.",
    e: {
      name: "Apna naam likhiye.",
      title: "Kaam do-chaar shabdon mein likhiye.",
      phone: "Desh chuniye, phir mobile number likhiye (India: 10 ank).",
      email: "Email check kariye.",
      wadi: "Apni wadi chuniye.",
      note: "Kis parivaar se hain likhiye, taaki committee check kar sake.",
      tooMany: "Aaj is connection se bahut darkhwast. Kal phir try kariye.",
      check: "Laal wale box dekhiye.",
      social: "Social media ka naam ya link check kijiye.",
    },
    page: {
      call: "Call",
      wa: "WhatsApp",
      save: "Contact save kariye",
      share: "Bhejiye",
      image: "Photo save kariye",
      print: "Print ya PDF",
      english: "English",
      marathi: "मराठी",
      scan: "Yeh card kholne ke liye scan kariye",
      shareText: (n) => `${n}: PSWS business card`,
      waNote: "Mere paas aapka PSWS card hai.",
      askYours: "Apna PSWS card maangiye",
      follow: "Follow kijiye",
    },
    guide: {
      title: "Card kaise milta hai",
      steps: [
        "Naam, kaam aur mobile likhiye.",
        "Kis parivaar se hain bataiye: yeh sirf committee dekhti hai.",
        "Committee check karti hai ki aap Pewe ke hain, phir card banati hai.",
        "Link WhatsApp par aata hai: bhejiye, photo save kariye ya print kariye.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे के लोगों के लिए",
    title: "पेवे",
    titleEm: "कार्ड",
    lead: "सोसाइटी के नाम वाला बिज़नेस कार्ड, अंग्रेज़ी और मराठी में। व्हाट्सऐप पर भेजिए, फ़ोन में सेव कीजिए, या प्रिंट कीजिए। सिर्फ़ पेवे के लोगों के लिए: कमेटी जाँच कर बनाती है।",
    sample: "ऐसा दिखेगा",
    ask: "अपना कार्ड माँगिए",
    bizNote: "कुछ बेचते हैं या कोई सेवा देते हैं? यह कार्ड सिर्फ़ संपर्क कार्ड है। पेवे बिज़नेस में दिखने के लिए वहाँ आवेदन कीजिए।",
    bizGo: "अपना बिज़नेस डालिए",
    f: {
      name: "आपका नाम",
      nameHint: "जैसा कार्ड पर दिखना चाहिए",
      nameMr: "मराठी में नाम",
      title: "आप क्या काम करते हैं",
      titleHint: "जैसे: इलेक्ट्रीशियन, शिक्षक, ड्राइवर, दुकान, विद्यार्थी",
      titleMr: "काम, मराठी में",
      business: "आप कहाँ काम या पढ़ाई करते हैं",
      phone: "कार्ड पर मोबाइल",
      phoneHint: "पहले देश चुनें, फिर नंबर लिखें",
      whatsapp: "व्हाट्सऐप नंबर, अगर अलग हो",
      email: "ईमेल",
      wadi: "पेवे में आपकी वाड़ी",
      wadiPick: "वाड़ी चुनिए",
      city: "अब कहाँ रहते या काम करते हैं",
      cityHint: "जैसे: मुंबई, चिपलूण, दुबई",
      note: "आप किसके परिवार से हैं?",
      noteHint: "सिर्फ़ कमेटी के लिए, पेवे के हैं यह जाँचने को। कार्ड पर नहीं।",
      optional: "ज़रूरी नहीं",
      required: "ज़रूरी",
      socials: "सोशल मीडिया",
      socialsHint: "Instagram, Facebook, YouTube या वेबसाइट। एक या ज़्यादा डालिए।",
      socialAdd: "+ और डालिए",
      socialRemove: "हटाइए",
      socialPh: "@नाम या लिंक",
      marathiAuto: "मराठी कीबोर्ड नहीं है? कोई बात नहीं। अंग्रेज़ी में लिखिए: कार्ड की मराठी तरफ़ हम लिख देंगे, कमेटी जाँचेगी।",
      marathiSelf: "मराठी मैं खुद लिखना चाहता हूँ",
      businessMr: "कंपनी या दुकान, मराठी में",
    },
    send: "मेरा कार्ड माँगिए",
    sending: "भेज रहे हैं…",
    done: "मिल गया। कमेटी जाँच कर आपका कार्ड बनाएगी और उसका लिंक व्हाट्सऐप पर भेजेगी।",
    e: {
      name: "अपना नाम लिखिए।",
      title: "काम कुछ शब्दों में लिखिए।",
      phone: "देश चुनें, फिर मोबाइल नंबर लिखें (भारत: 10 अंक)।",
      email: "ईमेल जाँचिए।",
      wadi: "अपनी वाड़ी चुनिए।",
      note: "किस परिवार से हैं लिखिए, ताकि कमेटी जाँच सके।",
      tooMany: "आज इस कनेक्शन से बहुत अर्ज़ियाँ। कल फिर कोशिश कीजिए।",
      check: "लाल वाले बॉक्स देखिए।",
      social: "सोशल मीडिया का नाम या लिंक जाँचिए।",
    },
    page: {
      call: "कॉल",
      wa: "व्हाट्सऐप",
      save: "संपर्क सेव कीजिए",
      share: "भेजिए",
      image: "फ़ोटो सेव कीजिए",
      print: "प्रिंट या PDF",
      english: "English",
      marathi: "मराठी",
      scan: "यह कार्ड खोलने के लिए स्कैन कीजिए",
      shareText: (n) => `${n}: PSWS बिज़नेस कार्ड`,
      waNote: "मेरे पास आपका PSWS कार्ड है।",
      askYours: "अपना PSWS कार्ड माँगिए",
      follow: "फ़ॉलो कीजिए",
    },
    guide: {
      title: "कार्ड कैसे मिलता है",
      steps: [
        "नाम, काम और मोबाइल लिखिए।",
        "किस परिवार से हैं बताइए: यह सिर्फ़ कमेटी देखती है।",
        "कमेटी जाँचती है कि आप पेवे के हैं, फिर कार्ड बनाती है।",
        "लिंक व्हाट्सऐप पर आता है: भेजिए, फ़ोटो सेव कीजिए या प्रिंट कीजिए।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवेच्या लोकांसाठी",
    title: "पेवे",
    titleEm: "कार्ड",
    lead: "संस्थेच्या नावाचे व्हिजिटिंग कार्ड, इंग्रजी आणि मराठीत. व्हॉट्सॲपवर पाठवा, फोनमध्ये सेव्ह करा, किंवा प्रिंट करा. फक्त पेवेच्या लोकांसाठी: समिती तपासून बनवते.",
    sample: "असे दिसेल",
    ask: "तुमचे कार्ड मागा",
    bizNote: "काही विकता किंवा एखादी सेवा देता? हे कार्ड फक्त संपर्क कार्ड आहे. पेवे बिझनेसमध्ये दिसण्यासाठी तिथे अर्ज करा.",
    bizGo: "माझा बिझनेस टाका",
    f: {
      name: "तुमचे नाव",
      nameHint: "कार्डवर जसे दिसावे तसे",
      nameMr: "मराठीत नाव",
      title: "तुम्ही काय काम करता",
      titleHint: "उदा.: इलेक्ट्रिशियन, शिक्षक, ड्रायव्हर, दुकान, विद्यार्थी",
      titleMr: "काम, मराठीत",
      business: "तुम्ही कुठे काम किंवा शिक्षण घेता",
      phone: "कार्डवरचा मोबाइल",
      phoneHint: "आधी देश निवडा, मग नंबर लिहा",
      whatsapp: "व्हॉट्सॲप नंबर, वेगळा असल्यास",
      email: "ईमेल",
      wadi: "पेवेतील तुमची वाडी",
      wadiPick: "वाडी निवडा",
      city: "आता कुठे राहता किंवा काम करता",
      cityHint: "उदा.: मुंबई, चिपळूण, दुबई",
      note: "तुम्ही कोणाच्या कुटुंबातील आहात?",
      noteHint: "फक्त समितीसाठी, तुम्ही पेवेचे आहात हे तपासण्यासाठी. कार्डवर नाही.",
      optional: "ऐच्छिक",
      required: "आवश्यक",
      socials: "सोशल मीडिया",
      socialsHint: "Instagram, Facebook, YouTube किंवा वेबसाइट. एक किंवा जास्त टाका.",
      socialAdd: "+ आणखी टाका",
      socialRemove: "काढा",
      socialPh: "@नाव किंवा लिंक",
      marathiAuto: "मराठी कीबोर्ड नाही? हरकत नाही. इंग्रजीत लिहा: कार्डची मराठी बाजू आम्ही लिहून देऊ, समिती तपासेल.",
      marathiSelf: "मराठी मी स्वतः लिहीन",
      businessMr: "कंपनी किंवा दुकान, मराठीत",
    },
    send: "माझे कार्ड मागा",
    sending: "पाठवत आहे…",
    done: "मिळाले. समिती तपासून तुमचे कार्ड बनवेल आणि त्याची लिंक व्हॉट्सॲपवर पाठवेल.",
    e: {
      name: "तुमचे नाव लिहा.",
      title: "काम थोडक्यात लिहा.",
      phone: "देश निवडा, मग मोबाइल नंबर लिहा (भारत: 10 अंक).",
      email: "ईमेल तपासा.",
      wadi: "तुमची वाडी निवडा.",
      note: "कोणाच्या कुटुंबातील आहात ते लिहा, म्हणजे समिती तपासू शकेल.",
      tooMany: "आज या कनेक्शनवरून खूप विनंत्या. उद्या पुन्हा प्रयत्न करा.",
      check: "लाल खुणा केलेले बॉक्स पाहा.",
      social: "सोशल मीडियाचे नाव किंवा लिंक तपासा.",
    },
    page: {
      call: "कॉल",
      wa: "व्हॉट्सॲप",
      save: "संपर्क सेव्ह करा",
      share: "पाठवा",
      image: "फोटो सेव्ह करा",
      print: "प्रिंट किंवा PDF",
      english: "English",
      marathi: "मराठी",
      scan: "हे कार्ड उघडण्यासाठी स्कॅन करा",
      shareText: (n) => `${n}: PSWS व्हिजिटिंग कार्ड`,
      waNote: "माझ्याकडे तुमचे PSWS कार्ड आहे.",
      askYours: "तुमचे स्वतःचे PSWS कार्ड मागा",
      follow: "फॉलो करा",
    },
    guide: {
      title: "कार्ड कसे मिळते",
      steps: [
        "नाव, काम आणि मोबाइल लिहा.",
        "कोणाच्या कुटुंबातील आहात ते सांगा: हे फक्त समिती पाहते.",
        "तुम्ही पेवेचे आहात हे समिती तपासते, मग कार्ड बनवते.",
        "लिंक व्हॉट्सॲपवर येते: पाठवा, फोटो सेव्ह करा किंवा प्रिंट करा.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے کے لوگوں کے لیے",
    title: "پیوے",
    titleEm: "کارڈ",
    lead: "سوسائٹی کے نام والا بزنس کارڈ، انگریزی اور مراٹھی میں۔ واٹس ایپ پر بھیجیے، فون میں محفوظ کیجیے، یا پرنٹ کیجیے۔ صرف پیوے کے لوگوں کے لیے: کمیٹی جانچ کر بناتی ہے۔",
    sample: "ایسا دکھے گا",
    ask: "اپنا کارڈ مانگیے",
    bizNote: "کچھ بیچتے ہیں یا کوئی خدمت دیتے ہیں؟ یہ کارڈ صرف رابطے کا کارڈ ہے۔ پیوے بزنس میں دکھنے کے لیے وہاں درخواست دیجیے۔",
    bizGo: "اپنا بزنس ڈالیے",
    f: {
      name: "آپ کا نام",
      nameHint: "جیسا کارڈ پر دکھنا چاہیے",
      nameMr: "مراٹھی میں نام",
      title: "آپ کیا کام کرتے ہیں",
      titleHint: "جیسے: الیکٹریشین، ٹیچر، ڈرائیور، دکان، طالب علم",
      titleMr: "کام، مراٹھی میں",
      business: "آپ کہاں کام یا پڑھائی کرتے ہیں",
      phone: "کارڈ پر موبائل",
      phoneHint: "پہلے ملک چنیں، پھر نمبر لکھیں",
      whatsapp: "واٹس ایپ نمبر، اگر الگ ہو",
      email: "ای میل",
      wadi: "پیوے میں آپ کی واڑی",
      wadiPick: "واڑی چنیے",
      city: "اب کہاں رہتے یا کام کرتے ہیں",
      cityHint: "جیسے: ممبئی، چپلون، دبئی",
      note: "آپ کس کے خاندان سے ہیں؟",
      noteHint: "صرف کمیٹی کے لیے، آپ پیوے کے ہیں یہ جانچنے کو۔ کارڈ پر نہیں۔",
      optional: "ضروری نہیں",
      required: "ضروری",
      socials: "سوشل میڈیا",
      socialsHint: "Instagram، Facebook، YouTube یا ویب سائٹ۔ ایک یا زیادہ ڈالیں۔",
      socialAdd: "+ اور ڈالیں",
      socialRemove: "ہٹائیں",
      socialPh: "@نام یا لنک",
      marathiAuto: "مراٹھی کی بورڈ نہیں ہے؟ کوئی بات نہیں۔ انگریزی میں لکھیں: کارڈ کی مراٹھی طرف ہم لکھ دیں گے، کمیٹی دیکھے گی۔",
      marathiSelf: "مراٹھی میں خود لکھنا چاہتا ہوں",
      businessMr: "کمپنی یا دکان، مراٹھی میں",
    },
    send: "میرا کارڈ مانگیے",
    sending: "بھیج رہے ہیں…",
    done: "مل گیا۔ کمیٹی جانچ کر آپ کا کارڈ بنائے گی اور اس کا لنک واٹس ایپ پر بھیجے گی۔",
    e: {
      name: "اپنا نام لکھیے۔",
      title: "کام چند لفظوں میں لکھیے۔",
      phone: "ملک چنیں، پھر موبائل نمبر لکھیں (بھارت: 10 ہندسے)۔",
      email: "ای میل جانچیے۔",
      wadi: "اپنی واڑی چنیے۔",
      note: "کس خاندان سے ہیں لکھیے، تاکہ کمیٹی جانچ سکے۔",
      tooMany: "آج اس کنکشن سے بہت درخواستیں۔ کل پھر کوشش کیجیے۔",
      check: "لال والے خانے دیکھیے۔",
      social: "سوشل میڈیا کا نام یا لنک دیکھیں۔",
    },
    page: {
      call: "کال",
      wa: "واٹس ایپ",
      save: "رابطہ محفوظ کیجیے",
      share: "بھیجیے",
      image: "تصویر محفوظ کیجیے",
      print: "پرنٹ یا PDF",
      english: "English",
      marathi: "मराठी",
      scan: "یہ کارڈ کھولنے کے لیے اسکین کیجیے",
      shareText: (n) => `${n}: PSWS بزنس کارڈ`,
      waNote: "میرے پاس آپ کا PSWS کارڈ ہے۔",
      askYours: "اپنا PSWS کارڈ مانگیے",
      follow: "فالو کریں",
    },
    guide: {
      title: "کارڈ کیسے ملتا ہے",
      steps: [
        "نام، کام اور موبائل لکھیے۔",
        "کس خاندان سے ہیں بتائیے: یہ صرف کمیٹی دیکھتی ہے۔",
        "کمیٹی جانچتی ہے کہ آپ پیوے کے ہیں، پھر کارڈ بناتی ہے۔",
        "لنک واٹس ایپ پر آتا ہے: بھیجیے، تصویر محفوظ کیجیے یا پرنٹ کیجیے۔",
      ],
    },
  },
};
