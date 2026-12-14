import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** The Rates page and its calculator in five languages. Currency names stay in English, as they are on the notes. */
export interface RatesText {
  eyebrow: string;
  title: string;
  titleEm: string;
  today: string;
  aed: string;
  sar: string;
  gold10: string;
  noRates: string;
  calc: {
    title: string;
    money: string;
    gold: string;
    silver: string;
    amount: string;
    from: string;
    to: string;
    weight: string;
    grams: string;
    tola: string;
    carat: string;
    gst: string;
    making: string;
    inIndia: string;
    inDubai: string;
    inGulf: string;
    dearer: (amount: string, pct: string) => string;
    cheaper: (amount: string, pct: string) => string;
    others: string;
    note: string;
  };
  money: string;
  moneyNote: string;
  metals: string;
  k24: string;
  k22: string;
  silver: string;
  per10: string;
  perGram: string;
  perKg: string;
  dubai: string;
  goldNote: string;
  /** the price with GST added, beside each metal's rate */
  withGst: string;
  /** under the metals: what the rate holds and what is added at the shop */
  taxLine: string;
  fuel: (place: string) => string;
  fuelSeen: (d: string) => string;
  nearUs: string;
  mumbai: string;
  fuelBoth: string;
  fuelWait: string;
  guide: Guide;
}

export const RATES: Record<Lang, RatesText> = {
  en: {
    eyebrow: "Rates · Aaj ka bhaav",
    title: "Today's",
    titleEm: "rates",
    today: "Today",
    aed: "1 UAE dirham",
    sar: "1 Saudi riyal",
    gold10: "24 carat gold, 10 g",
    noRates: "The rates could not be reached just now. Please look again in a little while.",
    calc: {
      title: "Calculator",
      money: "Money",
      gold: "Gold",
      silver: "Silver",
      amount: "Amount",
      from: "From",
      to: "To",
      weight: "Weight",
      grams: "grams",
      tola: "tola (11.66 g)",
      carat: "Carat",
      gst: "Add GST (3%)",
      making: "Making charges %",
      inIndia: "In India",
      inDubai: "In Dubai",
      inGulf: "In Gulf money",
      dearer: (a, p) => `India is ${a} (${p}%) dearer than Dubai`,
      cheaper: (a, p) => `India is ${a} (${p}%) cheaper than Dubai`,
      others: "The same amount in other money",
      note: "Approximate. Banks, exchange houses and jewellers give their own rate.",
    },
    money: "Exchange rates",
    moneyNote: "Mid-market rates from an open daily feed. Banks, exchange houses and money-transfer apps give a little less.",
    metals: "Gold and silver rates",
    k24: "24 carat · 999",
    k22: "22 carat · 916, for jewellery",
    silver: "Silver",
    per10: "for 10 grams",
    perGram: "a gram",
    perKg: "for 1 kilo",
    dubai: "Dubai and India · 24 carat, 10 grams",
    goldNote: "Approximate, from today's world gold price, checked each month against the IBJA rate. GST (3%) and making charges are extra. Bringing gold into India has customs limits and duty.",
    withGst: "With 3% GST",
    taxLine: "The rate already includes India's import duty. Buying gold or silver adds 3% GST: that is the price in gold above. Jewellery also has making charges, with GST on them too.",
    fuel: (p) => `Fuel prices in ${p}`,
    fuelSeen: (d) => `Checked ${d}. The price at the pump is final.`,
    nearUs: "Guhagar side",
    mumbai: "Mumbai",
    fuelBoth: "Fuel and gas prices",
    fuelWait: "Fuel prices are checked on the 2nd of each month. The first check is on its way.",
    guide: {
      title: "How to use Rates",
      steps: [
        "Today's dirham, riyal and gold rates are at the top.",
        "Use the Calculator: pick Money, Gold or Silver, then type the amount or the weight.",
        "Money: choose what you have and what you want, for example dirham to rupees.",
        "Gold: choose grams or tola and the carat. It shows the price in India and in Dubai, and the difference.",
        "Below are all the exchange rates, gold, silver and fuel prices.",
      ],
    },
  },
  hn: {
    eyebrow: "Aaj ka bhaav",
    title: "Aaj ka",
    titleEm: "bhaav",
    today: "Aaj",
    aed: "1 UAE dirham",
    sar: "1 Saudi riyal",
    gold10: "24 carat sona, 10 g",
    noRates: "Abhi bhaav nahin mil paaya. Thodi der baad dekhiye.",
    calc: {
      title: "Hisaab lagaiye",
      money: "Paisa",
      gold: "Sona",
      silver: "Chaandi",
      amount: "Rakam",
      from: "Se",
      to: "Mein",
      weight: "Wazan",
      grams: "gram",
      tola: "tola (11.66 g)",
      carat: "Carat",
      gst: "GST jodiye (3%)",
      making: "Making charge %",
      inIndia: "India mein",
      inDubai: "Dubai mein",
      inGulf: "Gulf ke paise mein",
      dearer: (a, p) => `India mein Dubai se ${a} (${p}%) mehenga`,
      cheaper: (a, p) => `India mein Dubai se ${a} (${p}%) sasta`,
      others: "Yahi rakam doosre paison mein",
      note: "Andaaza hai. Bank, exchange aur jeweller apna bhaav dete hain.",
    },
    money: "Exchange rate",
    moneyNote: "Roz ke open feed se beech ka bhaav. Bank, exchange aur money-transfer app thoda kam dete hain.",
    metals: "Sone aur chaandi ka bhaav",
    k24: "24 carat · 999",
    k22: "22 carat · 916, zevar ke liye",
    silver: "Chaandi",
    per10: "10 gram ka",
    perGram: "ek gram",
    perKg: "1 kilo ka",
    dubai: "Dubai aur India · 24 carat, 10 gram",
    goldNote: "Andaaza, aaj ke duniya ke sone ke bhaav se, har mahine IBJA se milaya. GST (3%) aur making charge alag. India mein sona laane par customs ki had aur duty hai.",
    withGst: "3% GST ke saath",
    taxLine: "Bhaav mein India ki import duty pehle se shaamil hai. Sona ya chaandi kharidne par 3% GST judta hai: upar sunehre mein wahi daam hai. Zevar par making charge alag, us par bhi GST.",
    fuel: (p) => `${p} mein petrol-diesel ka bhaav`,
    fuelSeen: (d) => `${d} ko dekha. Pump ka bhaav hi pakka hai.`,
    nearUs: "Guhagar taraf",
    mumbai: "Mumbai",
    fuelBoth: "Petrol, diesel aur gas ka bhaav",
    fuelWait: "Petrol-diesel ka bhaav har mahine ki 2 tareekh ko dekha jaata hai. Pehli baar jald aayega.",
    guide: {
      title: "Bhaav kaise dekhein",
      steps: [
        "Aaj ka dirham, riyal aur sone ka bhaav upar hai.",
        "'Hisaab lagaiye' mein Paisa, Sona ya Chaandi chuniye, phir rakam ya wazan likhiye.",
        "Paisa: kya hai aur kya chahiye chuniye, jaise dirham se rupaye.",
        "Sona: gram ya tola aur carat chuniye. India aur Dubai ka bhaav aur farq dikhta hai.",
        "Neeche saare exchange rate, sona, chaandi aur petrol-diesel ka bhaav.",
      ],
    },
  },
  hi: {
    eyebrow: "आज के भाव",
    title: "आज के",
    titleEm: "भाव",
    today: "आज",
    aed: "1 यूएई दिरहम",
    sar: "1 सऊदी रियाल",
    gold10: "24 कैरेट सोना, 10 ग्राम",
    noRates: "अभी भाव नहीं मिल पाया। थोड़ी देर बाद देखिए।",
    calc: {
      title: "हिसाब लगाइए",
      money: "पैसा",
      gold: "सोना",
      silver: "चाँदी",
      amount: "रक़म",
      from: "से",
      to: "में",
      weight: "वज़न",
      grams: "ग्राम",
      tola: "तोला (11.66 ग्राम)",
      carat: "कैरेट",
      gst: "GST जोड़िए (3%)",
      making: "मेकिंग चार्ज %",
      inIndia: "भारत में",
      inDubai: "दुबई में",
      inGulf: "खाड़ी के पैसों में",
      dearer: (a, p) => `भारत में दुबई से ${a} (${p}%) महँगा`,
      cheaper: (a, p) => `भारत में दुबई से ${a} (${p}%) सस्ता`,
      others: "यही रक़म दूसरे पैसों में",
      note: "अंदाज़ा है। बैंक, एक्सचेंज और ज्वेलर अपना भाव देते हैं।",
    },
    money: "विनिमय दर",
    moneyNote: "रोज़ के खुले फ़ीड से बीच का भाव। बैंक, एक्सचेंज और मनी-ट्रांसफ़र ऐप थोड़ा कम देते हैं।",
    metals: "सोने और चाँदी के भाव",
    k24: "24 कैरेट · 999",
    k22: "22 कैरेट · 916, ज़ेवर के लिए",
    silver: "चाँदी",
    per10: "10 ग्राम का",
    perGram: "एक ग्राम",
    perKg: "1 किलो का",
    dubai: "दुबई और भारत · 24 कैरेट, 10 ग्राम",
    goldNote: "अंदाज़ा, आज के दुनिया के सोने के भाव से, हर महीने IBJA से मिलाया। GST (3%) और मेकिंग चार्ज अलग। भारत में सोना लाने पर कस्टम की सीमा और ड्यूटी है।",
    withGst: "3% GST के साथ",
    taxLine: "भाव में भारत की आयात ड्यूटी पहले से शामिल है। सोना या चाँदी ख़रीदने पर 3% GST जुड़ता है: ऊपर सुनहरे में वही दाम है। ज़ेवर पर बनवाई (मेकिंग चार्ज) अलग, उस पर भी GST।",
    fuel: (p) => `${p} में ईंधन के भाव`,
    fuelSeen: (d) => `${d} को देखा। पंप का भाव ही पक्का है।`,
    nearUs: "गुहागर की ओर",
    mumbai: "मुंबई",
    fuelBoth: "पेट्रोल, डीज़ल और गैस के भाव",
    fuelWait: "ईंधन के भाव हर महीने की 2 तारीख़ को देखे जाते हैं। पहली बार जल्द आएगा।",
    guide: {
      title: "भाव कैसे देखें",
      steps: [
        "आज का दिरहम, रियाल और सोने का भाव ऊपर है।",
        "'हिसाब लगाइए' में पैसा, सोना या चाँदी चुनिए, फिर रक़म या वज़न लिखिए।",
        "पैसा: क्या है और क्या चाहिए चुनिए, जैसे दिरहम से रुपये।",
        "सोना: ग्राम या तोला और कैरेट चुनिए। भारत और दुबई का भाव और फ़र्क़ दिखता है।",
        "नीचे सारे विनिमय दर, सोना, चाँदी और ईंधन के भाव।",
      ],
    },
  },
  mr: {
    eyebrow: "आजचे भाव",
    title: "आजचे",
    titleEm: "भाव",
    today: "आज",
    aed: "1 यूएई दिरहम",
    sar: "1 सौदी रियाल",
    gold10: "24 कॅरेट सोने, 10 ग्रॅम",
    noRates: "आत्ता भाव मिळाले नाहीत. थोड्या वेळाने पाहा.",
    calc: {
      title: "हिशोब करा",
      money: "पैसे",
      gold: "सोने",
      silver: "चांदी",
      amount: "रक्कम",
      from: "पासून",
      to: "मध्ये",
      weight: "वजन",
      grams: "ग्रॅम",
      tola: "तोळा (11.66 ग्रॅम)",
      carat: "कॅरेट",
      gst: "GST जोडा (3%)",
      making: "घडणावळ %",
      inIndia: "भारतात",
      inDubai: "दुबईत",
      inGulf: "आखाती चलनात",
      dearer: (a, p) => `भारतात दुबईपेक्षा ${a} (${p}%) महाग`,
      cheaper: (a, p) => `भारतात दुबईपेक्षा ${a} (${p}%) स्वस्त`,
      others: "हीच रक्कम इतर चलनांत",
      note: "अंदाजे. बँका, एक्सचेंज आणि सराफ आपला भाव देतात.",
    },
    money: "विनिमय दर",
    moneyNote: "रोजच्या खुल्या फीडमधील मधला भाव. बँका, एक्सचेंज आणि मनी-ट्रान्सफर ॲप थोडे कमी देतात.",
    metals: "सोने आणि चांदीचे भाव",
    k24: "24 कॅरेट · 999",
    k22: "22 कॅरेट · 916, दागिन्यांसाठी",
    silver: "चांदी",
    per10: "10 ग्रॅमचे",
    perGram: "एक ग्रॅम",
    perKg: "1 किलोचे",
    dubai: "दुबई आणि भारत · 24 कॅरेट, 10 ग्रॅम",
    goldNote: "अंदाजे, आजच्या जागतिक सोन्याच्या भावावरून, दर महिन्याला IBJA शी जुळवलेले. GST (3%) आणि घडणावळ वेगळी. भारतात सोने आणताना सीमाशुल्काच्या मर्यादा आणि शुल्क आहे.",
    withGst: "3% GST सह",
    taxLine: "भावात भारताचे आयात शुल्क आधीच धरलेले आहे. सोने किंवा चांदी घेताना 3% GST लागतो: वर सोनेरी रंगात तीच किंमत आहे. दागिन्यांची घडणावळ (मेकिंग चार्ज) वेगळी, त्यावरही GST.",
    fuel: (p) => `${p} मधील इंधनाचे भाव`,
    fuelSeen: (d) => `${d} रोजी पाहिले. पंपावरचा भावच अंतिम.`,
    nearUs: "गुहागर भाग",
    mumbai: "मुंबई",
    fuelBoth: "पेट्रोल, डिझेल व गॅसचे भाव",
    fuelWait: "इंधनाचे भाव दर महिन्याच्या 2 तारखेला पाहिले जातात. पहिली तपासणी लवकरच.",
    guide: {
      title: "भाव कसे पाहावे",
      steps: [
        "आजचा दिरहम, रियाल आणि सोन्याचा भाव वर आहे.",
        "'हिशोब करा' मध्ये पैसे, सोने किंवा चांदी निवडा, मग रक्कम किंवा वजन लिहा.",
        "पैसे: तुमच्याकडे काय आहे आणि काय हवे ते निवडा, जसे दिरहम ते रुपये.",
        "सोने: ग्रॅम किंवा तोळा आणि कॅरेट निवडा. भारत आणि दुबईचा भाव आणि फरक दिसतो.",
        "खाली सर्व विनिमय दर, सोने, चांदी आणि इंधनाचे भाव.",
      ],
    },
  },
  ur: {
    eyebrow: "آج کے بھاؤ",
    title: "آج کے",
    titleEm: "بھاؤ",
    today: "آج",
    aed: "1 یو اے ای درہم",
    sar: "1 سعودی ریال",
    gold10: "24 قیراط سونا، 10 گرام",
    noRates: "ابھی بھاؤ نہیں مل سکا۔ تھوڑی دیر بعد دیکھیں۔",
    calc: {
      title: "حساب لگائیں",
      money: "پیسہ",
      gold: "سونا",
      silver: "چاندی",
      amount: "رقم",
      from: "سے",
      to: "میں",
      weight: "وزن",
      grams: "گرام",
      tola: "تولہ (11.66 گرام)",
      carat: "قیراط",
      gst: "GST جوڑیں (3%)",
      making: "میکنگ چارج %",
      inIndia: "بھارت میں",
      inDubai: "دبئی میں",
      inGulf: "خلیجی کرنسی میں",
      dearer: (a, p) => `بھارت میں دبئی سے ${a} (${p}%) مہنگا`,
      cheaper: (a, p) => `بھارت میں دبئی سے ${a} (${p}%) سستا`,
      others: "یہی رقم دوسری کرنسی میں",
      note: "اندازہ ہے۔ بینک، ایکسچینج اور سنار اپنا بھاؤ دیتے ہیں۔",
    },
    money: "زر مبادلہ",
    moneyNote: "روز کے کھلے فیڈ سے درمیانی بھاؤ۔ بینک، ایکسچینج اور منی ٹرانسفر ایپ تھوڑا کم دیتے ہیں۔",
    metals: "سونے اور چاندی کے بھاؤ",
    k24: "24 قیراط · 999",
    k22: "22 قیراط · 916، زیور کے لیے",
    silver: "چاندی",
    per10: "10 گرام کا",
    perGram: "ایک گرام",
    perKg: "1 کلو کا",
    dubai: "دبئی اور بھارت · 24 قیراط، 10 گرام",
    goldNote: "اندازہ، آج کے عالمی سونے کے بھاؤ سے، ہر مہینے IBJA سے ملایا۔ GST (3%) اور میکنگ چارج الگ۔ بھارت میں سونا لانے پر کسٹم کی حد اور ڈیوٹی ہے۔",
    withGst: "3% GST کے ساتھ",
    taxLine: "بھاؤ میں بھارت کی امپورٹ ڈیوٹی پہلے سے شامل ہے۔ سونا یا چاندی خریدنے پر 3% GST لگتا ہے: اوپر سنہرے رنگ میں وہی قیمت ہے۔ زیور پر میکنگ چارج الگ، اس پر بھی GST۔",
    fuel: (p) => `${p} میں ایندھن کے بھاؤ`,
    fuelSeen: (d) => `${d} کو دیکھا۔ پمپ کا بھاؤ ہی پکا ہے۔`,
    nearUs: "گوہاگر کی طرف",
    mumbai: "ممبئی",
    fuelBoth: "پیٹرول، ڈیزل اور گیس کے بھاؤ",
    fuelWait: "ایندھن کے بھاؤ ہر مہینے کی 2 تاریخ کو دیکھے جاتے ہیں۔ پہلی بار جلد آئے گا۔",
    guide: {
      title: "بھاؤ کیسے دیکھیں",
      steps: [
        "آج کا درہم، ریال اور سونے کا بھاؤ اوپر ہے۔",
        "'حساب لگائیں' میں پیسہ، سونا یا چاندی چنیں، پھر رقم یا وزن لکھیں۔",
        "پیسہ: کیا ہے اور کیا چاہیے چنیں، جیسے درہم سے روپے۔",
        "سونا: گرام یا تولہ اور قیراط چنیں۔ بھارت اور دبئی کا بھاؤ اور فرق دکھتا ہے۔",
        "نیچے سارے زر مبادلہ، سونا، چاندی اور ایندھن کے بھاؤ۔",
      ],
    },
  },
};

/** Silver, the way gold is shown: fine and sterling, by the gram and the kilo, and Dubai against India. */
export const SILVER: Record<Lang, { plate: string; s999: string; s925: string; dubai: string; dearer: (a: string, p: string) => string; cheaper: (a: string, p: string) => string; note: string }> = {
  en: {
    plate: "Silver, 1 kilo",
    s999: "Silver · 999, fine",
    s925: "Silver · 925, sterling, for jewellery",
    dubai: "Dubai and India · silver 999, 1 kilo",
    dearer: (a, p) => `Silver in India is ${a} (${p}%) dearer than in Dubai for 1 kilo, before GST and making charges.`,
    cheaper: (a, p) => `Silver in India is ${a} (${p}%) cheaper than in Dubai for 1 kilo, before GST and making charges.`,
    note: "Approximate, from today's world silver price with India's import duty. GST (3%) and making charges are extra. Your jeweller's rate is final.",
  },
  hn: {
    plate: "Chaandi, 1 kilo",
    s999: "Chaandi · 999, khaalis",
    s925: "Chaandi · 925, zevar ke liye",
    dubai: "Dubai aur India · chaandi 999, 1 kilo",
    dearer: (a, p) => `India mein chaandi Dubai se ${a} (${p}%) mehengi hai 1 kilo par, GST aur making charge se pehle.`,
    cheaper: (a, p) => `India mein chaandi Dubai se ${a} (${p}%) sasti hai 1 kilo par, GST aur making charge se pehle.`,
    note: "Andaaza, aaj ke duniya ke chaandi ke bhaav aur India ki import duty se. GST (3%) aur making charge alag. Jeweller ka bhaav hi pakka.",
  },
  hi: {
    plate: "चाँदी, 1 किलो",
    s999: "चाँदी · 999, शुद्ध",
    s925: "चाँदी · 925, ज़ेवर के लिए",
    dubai: "दुबई और भारत · चाँदी 999, 1 किलो",
    dearer: (a, p) => `भारत में चाँदी दुबई से ${a} (${p}%) महँगी है 1 किलो पर, GST और मेकिंग चार्ज से पहले।`,
    cheaper: (a, p) => `भारत में चाँदी दुबई से ${a} (${p}%) सस्ती है 1 किलो पर, GST और मेकिंग चार्ज से पहले।`,
    note: "अंदाज़ा, आज के दुनिया के चाँदी के भाव और भारत की इम्पोर्ट ड्यूटी से। GST (3%) और मेकिंग चार्ज अलग। ज्वेलर का भाव ही पक्का।",
  },
  mr: {
    plate: "चांदी, 1 किलो",
    s999: "चांदी · 999, शुद्ध",
    s925: "चांदी · 925, दागिन्यांसाठी",
    dubai: "दुबई आणि भारत · चांदी 999, 1 किलो",
    dearer: (a, p) => `भारतात चांदी दुबईपेक्षा ${a} (${p}%) महाग आहे 1 किलोसाठी, GST आणि घडणावळीपूर्वी.`,
    cheaper: (a, p) => `भारतात चांदी दुबईपेक्षा ${a} (${p}%) स्वस्त आहे 1 किलोसाठी, GST आणि घडणावळीपूर्वी.`,
    note: "अंदाजे, आजच्या जागतिक चांदीच्या भावावरून आणि भारताच्या आयात शुल्कासह. GST (3%) आणि घडणावळ वेगळी. सराफाचा भावच अंतिम.",
  },
  ur: {
    plate: "چاندی، 1 کلو",
    s999: "چاندی · 999، خالص",
    s925: "چاندی · 925، زیور کے لیے",
    dubai: "دبئی اور بھارت · چاندی 999، 1 کلو",
    dearer: (a, p) => `بھارت میں چاندی دبئی سے ${a} (${p}%) مہنگی ہے 1 کلو پر، GST اور میکنگ چارج سے پہلے۔`,
    cheaper: (a, p) => `بھارت میں چاندی دبئی سے ${a} (${p}%) سستی ہے 1 کلو پر، GST اور میکنگ چارج سے پہلے۔`,
    note: "اندازہ، آج کے عالمی چاندی کے بھاؤ اور بھارت کی امپورٹ ڈیوٹی سے۔ GST (3%) اور میکنگ چارج الگ۔ سنار کا بھاؤ ہی پکا۔",
  },
};
