import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { FuelKey } from "@/lib/rates";
import type { CheckPlace } from "@/lib/market";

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
  /** each fuel's name and unit, in the page's language */
  fuelNames: Record<FuelKey, string>;
  fuelUnit: { litre: string; kg: string; cylinder: string };
  /** under the fuel table: petrol and diesel each morning, the rest each month */
  fuelDaily: (d: string) => string;
  fuelMonthly: (d: string) => string;
  /** small, under a price from an older day */
  priceFrom: (d: string) => string;
  /** beside "Today" when the money feed's day is a few days old */
  oldRates: (d: string) => string;
  noGold: string;
  dubaiName: string;
  indiaName: string;
  goldDearer: (amount: string, pct: string) => string;
  goldCheaper: (amount: string, pct: string) => string;
  goldCustoms: string;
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
    fuelWait: "Fuel prices are checked every morning. The first check is on its way.",
    fuelNames: {
      petrol: "Petrol",
      power_petrol: "Premium petrol (Power, Speed, XP95)",
      diesel: "Diesel",
      cng: "CNG",
      lpg_domestic: "LPG cylinder for the home (14.2 kg)",
      lpg_commercial: "LPG cylinder for shops (19 kg)",
    },
    fuelUnit: { litre: "a litre", kg: "a kg", cylinder: "a cylinder" },
    fuelDaily: (d) => `Petrol and diesel: checked every morning, last on ${d}.`,
    fuelMonthly: (d) => `CNG and gas: checked each month, last on ${d}. The price at the pump is final.`,
    priceFrom: (d) => `from ${d}`,
    oldRates: (d) => `Not updated since ${d}: these may be out of date.`,
    noGold: "The gold rate could not be reached just now.",
    dubaiName: "Dubai",
    indiaName: "India",
    goldDearer: (a, p) => `Gold in India is ${a} (${p}%) dearer than in Dubai for 10 grams, before GST, VAT and making charges.`,
    goldCheaper: (a, p) => `Gold in India is ${a} (${p}%) cheaper than in Dubai for 10 grams, before GST, VAT and making charges.`,
    goldCustoms: "Bringing gold into India has customs limits and duty: check the rules before you buy.",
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
    fuelWait: "Petrol-diesel ka bhaav roz subah dekha jaata hai. Pehli baar jald aayega.",
    fuelNames: {
      petrol: "Petrol",
      power_petrol: "Premium petrol (Power, Speed, XP95)",
      diesel: "Diesel",
      cng: "CNG",
      lpg_domestic: "Ghar ka LPG cylinder (14.2 kg)",
      lpg_commercial: "Dukaan ka LPG cylinder (19 kg)",
    },
    fuelUnit: { litre: "ek litre", kg: "ek kilo", cylinder: "ek cylinder" },
    fuelDaily: (d) => `Petrol aur diesel: roz subah dekha jaata hai, aakhri baar ${d}.`,
    fuelMonthly: (d) => `CNG aur gas: har mahine dekha jaata hai, aakhri baar ${d}. Pump ka bhaav hi pakka hai.`,
    priceFrom: (d) => `${d} ka bhaav`,
    oldRates: (d) => `${d} se naya bhaav nahin aaya: yeh purana ho sakta hai.`,
    noGold: "Abhi sone ka bhaav nahin mil paaya.",
    dubaiName: "Dubai",
    indiaName: "India",
    goldDearer: (a, p) => `India mein sona Dubai se ${a} (${p}%) mehenga hai 10 gram par, GST, VAT aur making charge se pehle.`,
    goldCheaper: (a, p) => `India mein sona Dubai se ${a} (${p}%) sasta hai 10 gram par, GST, VAT aur making charge se pehle.`,
    goldCustoms: "India mein sona laane par customs ki had aur duty hai: kharidne se pehle niyam dekh lijiye.",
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
    fuelWait: "ईंधन के भाव रोज़ सुबह देखे जाते हैं। पहली बार जल्द आएगा।",
    fuelNames: {
      petrol: "पेट्रोल",
      power_petrol: "प्रीमियम पेट्रोल (Power, Speed, XP95)",
      diesel: "डीज़ल",
      cng: "CNG",
      lpg_domestic: "घर का LPG सिलेंडर (14.2 किलो)",
      lpg_commercial: "दुकान का LPG सिलेंडर (19 किलो)",
    },
    fuelUnit: { litre: "प्रति लीटर", kg: "प्रति किलो", cylinder: "प्रति सिलेंडर" },
    fuelDaily: (d) => `पेट्रोल और डीज़ल: रोज़ सुबह देखा जाता है, आख़िरी बार ${d}।`,
    fuelMonthly: (d) => `CNG और गैस: हर महीने देखा जाता है, आख़िरी बार ${d}। पंप का भाव ही पक्का है।`,
    priceFrom: (d) => `${d} का भाव`,
    oldRates: (d) => `${d} के बाद नया भाव नहीं आया: यह पुराना हो सकता है।`,
    noGold: "अभी सोने का भाव नहीं मिल पाया।",
    dubaiName: "दुबई",
    indiaName: "भारत",
    goldDearer: (a, p) => `भारत में सोना दुबई से ${a} (${p}%) महँगा है 10 ग्राम पर, GST, VAT और मेकिंग चार्ज से पहले।`,
    goldCheaper: (a, p) => `भारत में सोना दुबई से ${a} (${p}%) सस्ता है 10 ग्राम पर, GST, VAT और मेकिंग चार्ज से पहले।`,
    goldCustoms: "भारत में सोना लाने पर कस्टम की सीमा और ड्यूटी है: ख़रीदने से पहले नियम देख लीजिए।",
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
    fuelWait: "इंधनाचे भाव रोज सकाळी तपासले जातात. पहिली तपासणी लवकरच.",
    fuelNames: {
      petrol: "पेट्रोल",
      power_petrol: "प्रीमियम पेट्रोल (Power, Speed, XP95)",
      diesel: "डिझेल",
      cng: "CNG",
      lpg_domestic: "घरगुती LPG सिलिंडर (14.2 किलो)",
      lpg_commercial: "व्यावसायिक LPG सिलिंडर (19 किलो)",
    },
    fuelUnit: { litre: "प्रति लिटर", kg: "प्रति किलो", cylinder: "प्रति सिलिंडर" },
    fuelDaily: (d) => `पेट्रोल आणि डिझेल: रोज सकाळी तपासले जाते, शेवटचे ${d} रोजी.`,
    fuelMonthly: (d) => `CNG आणि गॅस: दर महिन्याला तपासले जाते, शेवटचे ${d} रोजी. पंपावरचा भावच अंतिम.`,
    priceFrom: (d) => `${d} चा भाव`,
    oldRates: (d) => `${d} नंतर नवा भाव आलेला नाही: तो जुना असू शकतो.`,
    noGold: "आत्ता सोन्याचा भाव मिळाला नाही.",
    dubaiName: "दुबई",
    indiaName: "भारत",
    goldDearer: (a, p) => `भारतात सोने दुबईपेक्षा ${a} (${p}%) महाग आहे 10 ग्रॅमसाठी, GST, VAT आणि घडणावळीपूर्वी.`,
    goldCheaper: (a, p) => `भारतात सोने दुबईपेक्षा ${a} (${p}%) स्वस्त आहे 10 ग्रॅमसाठी, GST, VAT आणि घडणावळीपूर्वी.`,
    goldCustoms: "भारतात सोने आणताना सीमाशुल्काच्या मर्यादा आणि शुल्क आहे: घेण्यापूर्वी नियम पाहा.",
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
    fuelWait: "ایندھن کے بھاؤ روز صبح دیکھے جاتے ہیں۔ پہلی بار جلد آئے گا۔",
    fuelNames: {
      petrol: "پیٹرول",
      power_petrol: "پریمیم پیٹرول (Power, Speed, XP95)",
      diesel: "ڈیزل",
      cng: "CNG",
      lpg_domestic: "گھر کا LPG سلنڈر (14.2 کلو)",
      lpg_commercial: "دکان کا LPG سلنڈر (19 کلو)",
    },
    fuelUnit: { litre: "فی لیٹر", kg: "فی کلو", cylinder: "فی سلنڈر" },
    fuelDaily: (d) => `پیٹرول اور ڈیزل: روز صبح دیکھا جاتا ہے، آخری بار ${d}۔`,
    fuelMonthly: (d) => `CNG اور گیس: ہر مہینے دیکھا جاتا ہے، آخری بار ${d}۔ پمپ کا بھاؤ ہی پکا ہے۔`,
    priceFrom: (d) => `${d} کا بھاؤ`,
    oldRates: (d) => `${d} کے بعد نیا بھاؤ نہیں آیا: یہ پرانا ہو سکتا ہے۔`,
    noGold: "ابھی سونے کا بھاؤ نہیں مل سکا۔",
    dubaiName: "دبئی",
    indiaName: "بھارت",
    goldDearer: (a, p) => `بھارت میں سونا دبئی سے ${a} (${p}%) مہنگا ہے 10 گرام پر، GST، VAT اور میکنگ چارج سے پہلے۔`,
    goldCheaper: (a, p) => `بھارت میں سونا دبئی سے ${a} (${p}%) سستا ہے 10 گرام پر، GST، VAT اور میکنگ چارج سے پہلے۔`,
    goldCustoms: "بھارت میں سونا لانے پر کسٹم کی حد اور ڈیوٹی ہے: خریدنے سے پہلے قوانین دیکھ لیں۔",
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
  ar: {
    eyebrow: "أسعار اليوم",
    title: "أسعار",
    titleEm: "اليوم",
    today: "اليوم",
    aed: "1 درهم إماراتي",
    sar: "1 ريال سعودي",
    gold10: "ذهب عيار 24، 10 غرامات",
    noRates: "تعذّر الوصول إلى الأسعار الآن. يُرجى النظر مرة أخرى بعد قليل.",
    calc: {
      title: "الحاسبة",
      money: "العملات",
      gold: "الذهب",
      silver: "الفضة",
      amount: "المبلغ",
      from: "من",
      to: "إلى",
      weight: "الوزن",
      grams: "غرام",
      tola: "تولة (11.66 غرامًا)",
      carat: "العيار",
      gst: "أضف GST (3%)",
      making: "أجرة الصياغة %",
      inIndia: "في الهند",
      inDubai: "في دبي",
      inGulf: "بعملة الخليج",
      dearer: (a, p) => `الهند أغلى من دبي بـ ${a} (${p}%)`,
      cheaper: (a, p) => `الهند أرخص من دبي بـ ${a} (${p}%)`,
      others: "المبلغ نفسه بعملات أخرى",
      note: "تقريبي. البنوك ومحلات الصرافة والصاغة يعطون سعرهم الخاص.",
    },
    money: "أسعار الصرف",
    moneyNote: "أسعار متوسط السوق من مصدر يومي مفتوح. البنوك ومحلات الصرافة وتطبيقات تحويل الأموال تعطي أقل قليلًا.",
    metals: "أسعار الذهب والفضة",
    k24: "عيار 24 · 999",
    k22: "عيار 22 · 916، للمجوهرات",
    silver: "الفضة",
    per10: "لكل 10 غرامات",
    perGram: "للغرام",
    perKg: "لكل 1 كيلو",
    dubai: "دبي والهند · عيار 24، 10 غرامات",
    goldNote: "تقريبي، من سعر الذهب العالمي اليوم، ويُقارن كل شهر بسعر IBJA. ضريبة GST (3%) وأجرة الصياغة إضافية. وإدخال الذهب إلى الهند له حدود جمركية ورسوم.",
    withGst: "مع GST بنسبة 3%",
    taxLine: "السعر يشمل رسوم الاستيراد في الهند. شراء الذهب أو الفضة تُضاف إليه ضريبة GST بنسبة 3%: وهذا هو السعر باللون الذهبي في الأعلى. والمجوهرات عليها أيضًا أجرة صياغة، وعليها GST كذلك.",
    fuel: (p) => `أسعار الوقود في ${p}`,
    fuelSeen: (d) => `رُوجعت في ${d}. سعر المضخة هو السعر النهائي.`,
    nearUs: "جهة غوهاغار",
    mumbai: "مومباي",
    fuelBoth: "أسعار الوقود والغاز",
    fuelWait: "أسعار الوقود تُراجع كل صباح. وأول مراجعة في الطريق.",
    fuelNames: {
      petrol: "بنزين",
      power_petrol: "بنزين ممتاز (Power, Speed, XP95)",
      diesel: "ديزل",
      cng: "CNG",
      lpg_domestic: "أسطوانة غاز LPG للبيت (14.2 كيلو)",
      lpg_commercial: "أسطوانة غاز LPG للمحلات (19 كيلو)",
    },
    fuelUnit: { litre: "للتر", kg: "للكيلو", cylinder: "للأسطوانة" },
    fuelDaily: (d) => `البنزين والديزل: يُراجعان كل صباح، آخر مرة في ${d}.`,
    fuelMonthly: (d) => `CNG والغاز: يُراجعان كل شهر، آخر مرة في ${d}. سعر المضخة هو السعر النهائي.`,
    priceFrom: (d) => `سعر ${d}`,
    oldRates: (d) => `لم تُحدَّث منذ ${d}: قد تكون قديمة.`,
    noGold: "تعذّر الوصول إلى سعر الذهب الآن.",
    dubaiName: "دبي",
    indiaName: "الهند",
    goldDearer: (a, p) => `الذهب في الهند أغلى منه في دبي بـ ${a} (${p}%) لكل 10 غرامات، قبل GST وVAT وأجرة الصياغة.`,
    goldCheaper: (a, p) => `الذهب في الهند أرخص منه في دبي بـ ${a} (${p}%) لكل 10 غرامات، قبل GST وVAT وأجرة الصياغة.`,
    goldCustoms: "إدخال الذهب إلى الهند له حدود جمركية ورسوم: راجع القواعد قبل أن تشتري.",
    guide: {
      title: "كيف تستعمل صفحة الأسعار",
      steps: [
        "أسعار الدرهم والريال والذهب اليوم في الأعلى.",
        "استعمل «الحاسبة»: اختر العملات أو الذهب أو الفضة، ثم اكتب المبلغ أو الوزن.",
        "العملات: اختر ما عندك وما تريده، مثلًا من الدرهم إلى الروبية.",
        "الذهب: اختر الغرام أو التولة والعيار. تظهر لك الأسعار في الهند وفي دبي، والفرق بينهما.",
        "في الأسفل كل أسعار الصرف، وأسعار الذهب والفضة والوقود.",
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
  ar: {
    plate: "الفضة، 1 كيلو",
    s999: "الفضة · 999، خالصة",
    s925: "الفضة · 925، إسترليني، للمجوهرات",
    dubai: "دبي والهند · فضة 999، 1 كيلو",
    dearer: (a, p) => `الفضة في الهند أغلى منها في دبي بـ ${a} (${p}%) لكل 1 كيلو، قبل GST وأجرة الصياغة.`,
    cheaper: (a, p) => `الفضة في الهند أرخص منها في دبي بـ ${a} (${p}%) لكل 1 كيلو، قبل GST وأجرة الصياغة.`,
    note: "تقريبي، من سعر الفضة العالمي اليوم مع رسوم الاستيراد في الهند. ضريبة GST (3%) وأجرة الصياغة إضافية. سعر الصائغ هو السعر النهائي.",
  },
};

/** The market rates' extra words: where and when the office asked a price, an older price's day, and Mumbai's oil. */
export const MARKET_MORE: Record<
  Lang,
  { checkedAt: (place: string, d: string) => string; from: (d: string) => string; places: Record<CheckPlace, string>; oilSeen: (d: string) => string }
> = {
  en: {
    checkedAt: (p, d) => `Checked at ${p} on ${d}`,
    from: (d) => `from ${d}`,
    places: { guhagar: "Guhagar market", pewe: "Pewe", chiplun: "Chiplun market", ratnagiri: "Ratnagiri market", mumbai: "Mumbai" },
    oilSeen: (d) => `Cooking oil in Mumbai: a common brand's shop price for a litre, checked ${d}, again every three days.`,
  },
  hn: {
    checkedAt: (p, d) => `${p} mein ${d} ko dekha`,
    from: (d) => `${d} ka bhaav`,
    places: { guhagar: "Guhagar bazaar", pewe: "Pewe", chiplun: "Chiplun bazaar", ratnagiri: "Ratnagiri bazaar", mumbai: "Mumbai" },
    oilSeen: (d) => `Mumbai mein khaane ka tel: aam brand ka dukaan ka bhaav, ek litre ka; ${d} ko dekha, har teen din phir.`,
  },
  hi: {
    checkedAt: (p, d) => `${p} में ${d} को देखा`,
    from: (d) => `${d} का भाव`,
    places: { guhagar: "गुहागर बाज़ार", pewe: "पेवे", chiplun: "चिपळूण बाज़ार", ratnagiri: "रत्नागिरी बाज़ार", mumbai: "मुंबई" },
    oilSeen: (d) => `मुंबई में खाने का तेल: आम ब्रांड का दुकान का भाव, एक लीटर का; ${d} को देखा, हर तीन दिन फिर।`,
  },
  mr: {
    checkedAt: (p, d) => `${p} येथे ${d} रोजी तपासले`,
    from: (d) => `${d} चा भाव`,
    places: { guhagar: "गुहागर बाजार", pewe: "पेवे", chiplun: "चिपळूण बाजार", ratnagiri: "रत्नागिरी बाजार", mumbai: "मुंबई" },
    oilSeen: (d) => `मुंबईतील खाद्यतेल: नेहमीच्या ब्रँडचा दुकानातील भाव, एका लिटरचा; ${d} रोजी तपासले, दर तीन दिवसांनी पुन्हा.`,
  },
  ur: {
    checkedAt: (p, d) => `${p} میں ${d} کو دیکھا`,
    from: (d) => `${d} کا بھاؤ`,
    places: { guhagar: "گوہاگر بازار", pewe: "پیوے", chiplun: "چپلون بازار", ratnagiri: "رتناگیری بازار", mumbai: "ممبئی" },
    oilSeen: (d) => `ممبئی میں کھانے کا تیل: عام برانڈ کا دکان کا بھاؤ، ایک لیٹر کا؛ ${d} کو دیکھا، ہر تین دن پھر۔`,
  },
  ar: {
    checkedAt: (p, d) => `رُوجع في ${p} بتاريخ ${d}`,
    from: (d) => `سعر ${d}`,
    places: { guhagar: "سوق غوهاغار", pewe: "بيوي", chiplun: "سوق تشيبلون", ratnagiri: "سوق راتناغيري", mumbai: "مومباي" },
    oilSeen: (d) => `زيت الطبخ في مومباي: سعر لتر من علامة تجارية شائعة في المحل؛ رُوجع في ${d}، ويُراجع كل ثلاثة أيام.`,
  },
};

/** The world crude oil card beside fuel: Brent in dollars, and roughly in rupees. */
export const CRUDE: Record<
  Lang,
  { title: string; barrel: string; inRupees: (barrel: string, litre: string) => string; usd: (r: string) => string; note: string; at: (t: string) => string }
> = {
  en: {
    title: "World crude oil",
    barrel: "a barrel (159 litres)",
    inRupees: (b, l) => `About ${b} a barrel, ${l} a litre`,
    usd: (r) => `at 1 US dollar = ${r}`,
    note: "Raw oil, before refining, freight and taxes. It moves petrol and diesel prices over months, not each day.",
    at: (t) => `Last price ${t} India time. It can be 15 minutes or more behind.`,
  },
  hn: {
    title: "Duniya ka kachcha tel",
    barrel: "ek barrel (159 litre)",
    inRupees: (b, l) => `Lagbhag ${b} ek barrel, ${l} ek litre`,
    usd: (r) => `1 US dollar = ${r} ke hisaab se`,
    note: "Kachcha tel, refinery, bhaade aur tax se pehle. Isse petrol-diesel ka bhaav mahinon mein badalta hai, roz nahin.",
    at: (t) => `Aakhri bhaav ${t}, India ke time se. Yeh 15 minute ya zyada peeche ho sakta hai.`,
  },
  hi: {
    title: "दुनिया का कच्चा तेल",
    barrel: "प्रति बैरल (159 लीटर)",
    inRupees: (b, l) => `लगभग ${b} प्रति बैरल, ${l} प्रति लीटर`,
    usd: (r) => `1 अमेरिकी डॉलर = ${r} के हिसाब से`,
    note: "कच्चा तेल, रिफ़ाइनरी, भाड़े और टैक्स से पहले। इससे पेट्रोल-डीज़ल के भाव महीनों में बदलते हैं, रोज़ नहीं।",
    at: (t) => `आख़िरी भाव ${t}, भारत के समय से। यह 15 मिनट या ज़्यादा पीछे हो सकता है।`,
  },
  mr: {
    title: "जागतिक कच्चे तेल",
    barrel: "प्रति बॅरल (159 लिटर)",
    inRupees: (b, l) => `सुमारे ${b} प्रति बॅरल, ${l} प्रति लिटर`,
    usd: (r) => `1 अमेरिकन डॉलर = ${r} या दराने`,
    note: "कच्चे तेल, शुद्धीकरण, वाहतूक आणि करांपूर्वी. यामुळे पेट्रोल-डिझेलचे भाव महिन्यांत बदलतात, रोज नाही.",
    at: (t) => `शेवटचा भाव ${t}, भारतीय वेळ. तो 15 मिनिटे किंवा जास्त मागे असू शकतो.`,
  },
  ur: {
    title: "عالمی خام تیل",
    barrel: "فی بیرل (159 لیٹر)",
    inRupees: (b, l) => `تقریباً ${b} فی بیرل، ${l} فی لیٹر`,
    usd: (r) => `1 امریکی ڈالر = ${r} کے حساب سے`,
    note: "خام تیل، ریفائنری، کرائے اور ٹیکس سے پہلے۔ اس سے پیٹرول ڈیزل کے بھاؤ مہینوں میں بدلتے ہیں، روز نہیں۔",
    at: (t) => `آخری بھاؤ ${t}، بھارت کے وقت سے۔ یہ 15 منٹ یا زیادہ پیچھے ہو سکتا ہے۔`,
  },
  ar: {
    title: "النفط الخام العالمي",
    barrel: "للبرميل (159 لترًا)",
    inRupees: (b, l) => `حوالي ${b} للبرميل، ${l} للتر`,
    usd: (r) => `على أساس 1 دولار أمريكي = ${r}`,
    note: "نفط خام، قبل التكرير وأجرة النقل والضرائب. يغيّر أسعار البنزين والديزل على مدى أشهر، لا كل يوم.",
    at: (t) => `آخر سعر ${t} بتوقيت الهند. قد يتأخر 15 دقيقة أو أكثر.`,
  },
};
