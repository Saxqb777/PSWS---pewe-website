import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { AreaUnit, LengthUnit } from "@/lib/land";
import type { PlaceGroup } from "@/lib/property";

/** The Property & land page in five languages. */
export interface PropertyText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  land: { title: string; line: string; units: Record<AreaUnit, string>; cheat: string };
  length: { title: string; line: string; units: Record<LengthUnit, string>; ftIn: string };
  plot: {
    title: string;
    line: string;
    length: string;
    width: string;
    feet: string;
    metres: string;
    area: string;
    beside: (g: string) => string;
    oneGuntha: string;
    yours: string;
    rate: string;
    ownRate: string;
    per: Record<"sqft" | "guntha" | "acre", string>;
    worth: string;
    pick: string;
  };
  rates: {
    title: string;
    line: string;
    groups: Record<PlaceGroup, string>;
    checked: (d: string) => string;
    start: string;
    from: string;
    reckoner: string;
    use: string;
    per: Record<"sqft" | "guntha" | "acre", string>;
    oneBhk: (r: string) => string;
  };
  /** row names that differ from English */
  rows: Record<string, string>;
  guide: Guide;
}

const EN_PER = { sqft: "a sq ft", guntha: "a guntha", acre: "an acre" };

export const PROPERTY: Record<Lang, PropertyText> = {
  en: {
    eyebrow: "Pewe · Property and land",
    title: "Property",
    titleEm: "and land",
    lead: "Turn guntha into acres and square feet, work out a plot, and see what land and flats sell for near us and in Mumbai.",
    land: {
      title: "Land converter",
      line: "Type in any box; the others fill in.",
      units: { guntha: "Guntha", acre: "Acre", sqft: "Square feet", sqm: "Square metre", gaj: "Square yard (gaj)", are: "Are (R)", hectare: "Hectare" },
      cheat: "1 guntha = 1,089 sq ft = 101.17 sq m · 40 guntha = 1 acre · 1 hectare = 2.47 acres",
    },
    length: {
      title: "Length converter",
      line: "Feet, inches, metres: type in any box.",
      units: { ft: "Feet", in: "Inch", m: "Metre", cm: "Centimetre", yd: "Yard" },
      ftIn: "In feet and inches",
    },
    plot: {
      title: "Plot calculator",
      line: "Length × width, the area in every unit, and what it is worth.",
      length: "Length",
      width: "Width",
      feet: "Feet",
      metres: "Metres",
      area: "Area",
      beside: (g) => `Your plot is ${g} guntha. The dashed square is one guntha (33 × 33 ft).`,
      oneGuntha: "1 guntha",
      yours: "Your plot",
      rate: "Worth, at a rate",
      ownRate: "Or type a rate",
      per: EN_PER,
      worth: "Worth about",
      pick: "Choose a rate from below",
    },
    rates: {
      title: "Rates near us and in Mumbai",
      line: "Approximate market rates, not the government's ready reckoner. Ask locally before you buy or sell.",
      groups: { pewe: "Pewe and nearby villages", konkan: "Chiplun, Guhagar and nearby towns", mumbai: "Mumbai", thane: "Thane and Mira Road" },
      checked: (d) => `Checked ${d}. Checked again every month.`,
      start: "Figures from December 2026. Checked again every month.",
      from: "From",
      reckoner: "Government ready reckoner rates (IGR Maharashtra)",
      use: "Use",
      per: EN_PER,
      oneBhk: (r) => `1 BHK of 500 sq ft: about ${r}`,
    },
    rows: {},
    guide: {
      title: "How to use Property and land",
      steps: [
        "Land converter: type a number in any unit (guntha, acre, sq ft…); the rest fill in.",
        "Length converter: the same for feet, inches and metres.",
        "Plot calculator: type the length and width; tap a rate below to see what it is worth.",
        "Rates are approximate and checked every month.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Property aur zameen",
    title: "Property",
    titleEm: "aur zameen",
    lead: "Guntha ko acre aur square feet mein badaliye, plot ka hisaab lagaiye, aur dekhiye hamare paas aur Mumbai mein zameen aur flat kis bhaav bikte hain.",
    land: {
      title: "Zameen converter",
      line: "Kisi bhi box mein likhiye; baaki apne aap bhar jaayenge.",
      units: { guntha: "Guntha", acre: "Acre", sqft: "Square feet", sqm: "Square metre", gaj: "Gaj (square yard)", are: "Are (R)", hectare: "Hectare" },
      cheat: "1 guntha = 1,089 sq ft = 101.17 sq m · 40 guntha = 1 acre · 1 hectare = 2.47 acre",
    },
    length: {
      title: "Lambaai converter",
      line: "Feet, inch, metre: kisi bhi box mein likhiye.",
      units: { ft: "Feet", in: "Inch", m: "Metre", cm: "Centimetre", yd: "Yard" },
      ftIn: "Feet aur inch mein",
    },
    plot: {
      title: "Plot calculator",
      line: "Lambaai × chaudaai, har unit mein area, aur keemat.",
      length: "Lambaai",
      width: "Chaudaai",
      feet: "Feet",
      metres: "Metre",
      area: "Area",
      beside: (g) => `Aapka plot ${g} guntha hai. Dotted square ek guntha hai (33 × 33 ft).`,
      oneGuntha: "1 guntha",
      yours: "Aapka plot",
      rate: "Keemat, is bhaav se",
      ownRate: "Ya apna bhaav likhiye",
      per: { sqft: "ek sq ft", guntha: "ek guntha", acre: "ek acre" },
      worth: "Keemat lagbhag",
      pick: "Neeche se bhaav chuniye",
    },
    rates: {
      title: "Hamare paas aur Mumbai ke bhaav",
      line: "Bazaar ke andaazan bhaav, sarkari ready reckoner nahin. Khareedne bechne se pehle local poochiye.",
      groups: { pewe: "Pewe aur aas-paas ke gaon", konkan: "Chiplun, Guhagar aur aas-paas ke shehar", mumbai: "Mumbai", thane: "Thane aur Mira Road" },
      checked: (d) => `${d} ko dekha gaya. Har mahine phir dekha jaata hai.`,
      start: "December 2026 ke aankde. Har mahine phir dekha jaata hai.",
      from: "Kahan se",
      reckoner: "Sarkari ready reckoner bhaav (IGR Maharashtra)",
      use: "Lagaiye",
      per: { sqft: "ek sq ft", guntha: "ek guntha", acre: "ek acre" },
      oneBhk: (r) => `500 sq ft ka 1 BHK: lagbhag ${r}`,
    },
    rows: {
      gaothan: "Gaothan ghar ka plot",
      naPlot: "NA rehaayshi plot",
      bagayat: "Bagayat: aam, kaju, naariyal, supari",
      varkas: "Varkas ya jirayat: pahaadi dhalaan, padeek",
      villageShop: "Gaon ki dukaan ya gala",
      chiplunFlat: "Chiplun shehar: flat",
      guhagarFlat: "Guhagar shehar aur kinaara: flat",
      shringartaliFlat: "Shringartali aur aas-paas: flat",
      konkanShop: "Chiplun aur Guhagar: dukaan",
      konkanPlot: "Chiplun aur Guhagar: NA plot",
      konkanFarm: "Shehar aur kinaare ke paas kheti ki zameen",
    },
    guide: {
      title: "Property aur zameen kaise chalayein",
      steps: [
        "Zameen converter: kisi bhi unit mein number likhiye (guntha, acre, sq ft…); baaki bhar jaayenge.",
        "Lambaai converter: feet, inch aur metre ke liye wahi.",
        "Plot calculator: lambaai chaudaai likhiye; keemat dekhne ke liye neeche bhaav dabaiye.",
        "Bhaav andaazan hain aur har mahine dekhe jaate hain.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · प्रॉपर्टी और ज़मीन",
    title: "प्रॉपर्टी",
    titleEm: "और ज़मीन",
    lead: "गुंठा को एकड़ और वर्ग फ़ुट में बदलिए, प्लॉट का हिसाब लगाइए, और देखिए हमारे पास और मुंबई में ज़मीन और फ़्लैट किस भाव बिकते हैं।",
    land: {
      title: "ज़मीन कन्वर्टर",
      line: "किसी भी बॉक्स में लिखिए; बाक़ी अपने आप भर जाएँगे।",
      units: { guntha: "गुंठा", acre: "एकड़", sqft: "वर्ग फ़ुट", sqm: "वर्ग मीटर", gaj: "गज़ (वर्ग यार्ड)", are: "आर (R)", hectare: "हेक्टेयर" },
      cheat: "1 गुंठा = 1,089 वर्ग फ़ुट = 101.17 वर्ग मीटर · 40 गुंठा = 1 एकड़ · 1 हेक्टेयर = 2.47 एकड़",
    },
    length: {
      title: "लंबाई कन्वर्टर",
      line: "फ़ुट, इंच, मीटर: किसी भी बॉक्स में लिखिए।",
      units: { ft: "फ़ुट", in: "इंच", m: "मीटर", cm: "सेंटीमीटर", yd: "यार्ड" },
      ftIn: "फ़ुट और इंच में",
    },
    plot: {
      title: "प्लॉट कैलकुलेटर",
      line: "लंबाई × चौड़ाई, हर इकाई में क्षेत्रफल, और क़ीमत।",
      length: "लंबाई",
      width: "चौड़ाई",
      feet: "फ़ुट",
      metres: "मीटर",
      area: "क्षेत्रफल",
      beside: (g) => `आपका प्लॉट ${g} गुंठा है। बिंदीदार वर्ग एक गुंठा है (33 × 33 फ़ुट)।`,
      oneGuntha: "1 गुंठा",
      yours: "आपका प्लॉट",
      rate: "क़ीमत, इस भाव से",
      ownRate: "या अपना भाव लिखिए",
      per: { sqft: "प्रति वर्ग फ़ुट", guntha: "प्रति गुंठा", acre: "प्रति एकड़" },
      worth: "क़ीमत लगभग",
      pick: "नीचे से भाव चुनिए",
    },
    rates: {
      title: "हमारे पास और मुंबई के भाव",
      line: "बाज़ार के अनुमानित भाव, सरकारी रेडी रेकनर नहीं। ख़रीदने-बेचने से पहले स्थानीय पूछिए।",
      groups: { pewe: "पेवे और आसपास के गाँव", konkan: "चिपलूण, गुहागर और आसपास के शहर", mumbai: "मुंबई", thane: "ठाणे और मीरा रोड" },
      checked: (d) => `${d} को देखा गया। हर महीने फिर देखा जाता है।`,
      start: "दिसंबर 2026 के आँकड़े। हर महीने फिर देखा जाता है।",
      from: "स्रोत",
      reckoner: "सरकारी रेडी रेकनर भाव (IGR महाराष्ट्र)",
      use: "लगाइए",
      per: { sqft: "प्रति वर्ग फ़ुट", guntha: "प्रति गुंठा", acre: "प्रति एकड़" },
      oneBhk: (r) => `500 वर्ग फ़ुट का 1 BHK: लगभग ${r}`,
    },
    rows: {
      worli: "वरली और दक्षिण मुंबई",
      bandra: "बांद्रा",
      andheri: "अंधेरी",
      goregaon: "गोरेगाँव और मलाड",
      borivali: "बोरीवली और कांदिवली",
      chembur: "चेंबूर और पवई",
      mulund: "मुलुंड, भांडुप और विक्रोली",
      thaneWest: "ठाणे पश्चिम",
      ghodbunder: "घोडबंदर रोड",
      kalwa: "कलवा और मुंब्रा",
      miraRoad: "मीरा रोड",
      gaothan: "गावठाण घर का प्लॉट",
      naPlot: "एनए रिहायशी प्लॉट",
      bagayat: "बागायत: आम, काजू, नारियल, सुपारी",
      varkas: "वरकस या जिरायत: पहाड़ी ढलान, पड़ीक",
      villageShop: "गाँव की दुकान या गाला",
      chiplunFlat: "चिपलूण शहर: फ़्लैट",
      guhagarFlat: "गुहागर शहर और किनारा: फ़्लैट",
      shringartaliFlat: "शृंगारतली और आसपास: फ़्लैट",
      konkanShop: "चिपलूण और गुहागर: दुकानें",
      konkanPlot: "चिपलूण और गुहागर: एनए प्लॉट",
      konkanFarm: "शहर और किनारे के पास खेती की ज़मीन",
    },
    guide: {
      title: "प्रॉपर्टी और ज़मीन कैसे चलाएँ",
      steps: [
        "ज़मीन कन्वर्टर: किसी भी इकाई में संख्या लिखिए (गुंठा, एकड़, वर्ग फ़ुट…); बाक़ी भर जाएँगे।",
        "लंबाई कन्वर्टर: फ़ुट, इंच और मीटर के लिए वही।",
        "प्लॉट कैलकुलेटर: लंबाई-चौड़ाई लिखिए; क़ीमत देखने के लिए नीचे भाव दबाइए।",
        "भाव अनुमानित हैं और हर महीने देखे जाते हैं।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · मालमत्ता आणि जमीन",
    title: "मालमत्ता",
    titleEm: "आणि जमीन",
    lead: "गुंठ्याचे एकर आणि चौरस फूट करा, प्लॉटचा हिशोब करा, आणि आपल्या भागात व मुंबईत जमीन आणि फ्लॅट कोणत्या भावाने विकले जातात ते पाहा.",
    land: {
      title: "जमीन कन्व्हर्टर",
      line: "कोणत्याही चौकटीत लिहा; बाकीच्या आपोआप भरतील.",
      units: { guntha: "गुंठा", acre: "एकर", sqft: "चौरस फूट", sqm: "चौरस मीटर", gaj: "गज (चौरस यार्ड)", are: "आर (R)", hectare: "हेक्टर" },
      cheat: "1 गुंठा = 1,089 चौ. फूट = 101.17 चौ. मीटर · 40 गुंठे = 1 एकर · 1 हेक्टर = 2.47 एकर",
    },
    length: {
      title: "लांबी कन्व्हर्टर",
      line: "फूट, इंच, मीटर: कोणत्याही चौकटीत लिहा.",
      units: { ft: "फूट", in: "इंच", m: "मीटर", cm: "सेंटीमीटर", yd: "यार्ड" },
      ftIn: "फूट आणि इंचात",
    },
    plot: {
      title: "प्लॉट कॅल्क्युलेटर",
      line: "लांबी × रुंदी, प्रत्येक एककात क्षेत्रफळ, आणि किंमत.",
      length: "लांबी",
      width: "रुंदी",
      feet: "फूट",
      metres: "मीटर",
      area: "क्षेत्रफळ",
      beside: (g) => `तुमचा प्लॉट ${g} गुंठे आहे. ठिपक्यांचा चौरस एक गुंठा आहे (33 × 33 फूट).`,
      oneGuntha: "1 गुंठा",
      yours: "तुमचा प्लॉट",
      rate: "किंमत, या भावाने",
      ownRate: "किंवा तुमचा भाव लिहा",
      per: { sqft: "प्रति चौ. फूट", guntha: "प्रति गुंठा", acre: "प्रति एकर" },
      worth: "किंमत सुमारे",
      pick: "खालून भाव निवडा",
    },
    rates: {
      title: "आपल्या भागातील आणि मुंबईचे भाव",
      line: "बाजारातील अंदाजे भाव, सरकारी रेडी रेकनर नाही. खरेदी-विक्रीपूर्वी स्थानिक चौकशी करा.",
      groups: { pewe: "पेवे आणि जवळची गावे", konkan: "चिपळूण, गुहागर आणि जवळची शहरे", mumbai: "मुंबई", thane: "ठाणे आणि मीरा रोड" },
      checked: (d) => `${d} रोजी तपासले. दर महिन्याला पुन्हा तपासले जाते.`,
      start: "डिसेंबर 2026 चे आकडे. दर महिन्याला पुन्हा तपासले जाते.",
      from: "स्रोत",
      reckoner: "सरकारी रेडी रेकनर दर (IGR महाराष्ट्र)",
      use: "वापरा",
      per: { sqft: "प्रति चौ. फूट", guntha: "प्रति गुंठा", acre: "प्रति एकर" },
      oneBhk: (r) => `500 चौ. फुटांचा 1 BHK: सुमारे ${r}`,
    },
    rows: {
      worli: "वरळी आणि दक्षिण मुंबई",
      bandra: "वांद्रे",
      andheri: "अंधेरी",
      goregaon: "गोरेगाव आणि मालाड",
      borivali: "बोरिवली आणि कांदिवली",
      chembur: "चेंबूर आणि पवई",
      mulund: "मुलुंड, भांडुप आणि विक्रोळी",
      thaneWest: "ठाणे पश्चिम",
      ghodbunder: "घोडबंदर रोड",
      kalwa: "कळवा आणि मुंब्रा",
      miraRoad: "मीरा रोड",
      gaothan: "गावठाण घराचा प्लॉट",
      naPlot: "बिगरशेती (NA) निवासी प्लॉट",
      bagayat: "बागायत: आंबा, काजू, नारळ, सुपारी",
      varkas: "वरकस किंवा जिरायत: डोंगरउतार, पडीक",
      villageShop: "गावातील दुकान किंवा गाळा",
      chiplunFlat: "चिपळूण शहर: फ्लॅट",
      guhagarFlat: "गुहागर शहर आणि किनारा: फ्लॅट",
      shringartaliFlat: "शृंगारतळी आणि परिसर: फ्लॅट",
      konkanShop: "चिपळूण आणि गुहागर: दुकाने",
      konkanPlot: "चिपळूण आणि गुहागर: बिगरशेती प्लॉट",
      konkanFarm: "शहर आणि किनाऱ्याजवळची शेतजमीन",
    },
    guide: {
      title: "मालमत्ता आणि जमीन कसे वापरावे",
      steps: [
        "जमीन कन्व्हर्टर: कोणत्याही एककात आकडा लिहा (गुंठा, एकर, चौ. फूट…); बाकीचे भरतील.",
        "लांबी कन्व्हर्टर: फूट, इंच आणि मीटरसाठी तसेच.",
        "प्लॉट कॅल्क्युलेटर: लांबी-रुंदी लिहा; किंमत पाहण्यासाठी खालचा भाव दाबा.",
        "भाव अंदाजे आहेत आणि दर महिन्याला तपासले जातात.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · جائیداد اور زمین",
    title: "جائیداد",
    titleEm: "اور زمین",
    lead: "گنٹھے کو ایکڑ اور مربع فٹ میں بدلیے، پلاٹ کا حساب لگائیے، اور دیکھیے ہمارے پاس اور ممبئی میں زمین اور فلیٹ کس بھاؤ بکتے ہیں۔",
    land: {
      title: "زمین کنورٹر",
      line: "کسی بھی خانے میں لکھیے؛ باقی خود بھر جائیں گے۔",
      units: { guntha: "گنٹھا", acre: "ایکڑ", sqft: "مربع فٹ", sqm: "مربع میٹر", gaj: "گز (مربع یارڈ)", are: "آر (R)", hectare: "ہیکٹر" },
      cheat: "1 گنٹھا = 1,089 مربع فٹ = 101.17 مربع میٹر · 40 گنٹھے = 1 ایکڑ · 1 ہیکٹر = 2.47 ایکڑ",
    },
    length: {
      title: "لمبائی کنورٹر",
      line: "فٹ، انچ، میٹر: کسی بھی خانے میں لکھیے۔",
      units: { ft: "فٹ", in: "انچ", m: "میٹر", cm: "سینٹی میٹر", yd: "یارڈ" },
      ftIn: "فٹ اور انچ میں",
    },
    plot: {
      title: "پلاٹ کیلکولیٹر",
      line: "لمبائی × چوڑائی، ہر اکائی میں رقبہ، اور قیمت۔",
      length: "لمبائی",
      width: "چوڑائی",
      feet: "فٹ",
      metres: "میٹر",
      area: "رقبہ",
      beside: (g) => `آپ کا پلاٹ ${g} گنٹھا ہے۔ نقطے دار مربع ایک گنٹھا ہے (33 × 33 فٹ)۔`,
      oneGuntha: "1 گنٹھا",
      yours: "آپ کا پلاٹ",
      rate: "قیمت، اس بھاؤ سے",
      ownRate: "یا اپنا بھاؤ لکھیے",
      per: { sqft: "فی مربع فٹ", guntha: "فی گنٹھا", acre: "فی ایکڑ" },
      worth: "قیمت تقریباً",
      pick: "نیچے سے بھاؤ چنیے",
    },
    rates: {
      title: "ہمارے پاس اور ممبئی کے بھاؤ",
      line: "بازار کے اندازاً بھاؤ، سرکاری ریڈی ریکنر نہیں۔ خریدنے بیچنے سے پہلے مقامی طور پر پوچھیے۔",
      groups: { pewe: "پیوے اور آس پاس کے گاؤں", konkan: "چپلون، گوہاگر اور آس پاس کے شہر", mumbai: "ممبئی", thane: "تھانے اور میرا روڈ" },
      checked: (d) => `${d} کو دیکھا گیا۔ ہر مہینے پھر دیکھا جاتا ہے۔`,
      start: "دسمبر 2026 کے اعداد۔ ہر مہینے پھر دیکھا جاتا ہے۔",
      from: "ذریعہ",
      reckoner: "سرکاری ریڈی ریکنر بھاؤ (IGR مہاراشٹر)",
      use: "لگائیے",
      per: { sqft: "فی مربع فٹ", guntha: "فی گنٹھا", acre: "فی ایکڑ" },
      oneBhk: (r) => `500 مربع فٹ کا 1 BHK: تقریباً ${r}`,
    },
    rows: {
      worli: "ورلی اور جنوبی ممبئی",
      bandra: "باندرہ",
      andheri: "اندھیری",
      goregaon: "گورےگاؤں اور ملاڈ",
      borivali: "بوریولی اور کاندیولی",
      chembur: "چیمبور اور پوئی",
      mulund: "ملنڈ، بھانڈوپ اور وکھرولی",
      thaneWest: "تھانے مغرب",
      ghodbunder: "گھوڑبندر روڈ",
      kalwa: "کلوا اور ممبرا",
      miraRoad: "میرا روڈ",
      gaothan: "گاؤٹھان گھر کا پلاٹ",
      naPlot: "این اے رہائشی پلاٹ",
      bagayat: "باغایت: آم، کاجو، ناریل، سپاری",
      varkas: "ورکس یا جیرایت: پہاڑی ڈھلان، پڑیک",
      villageShop: "گاؤں کی دکان یا گالا",
      chiplunFlat: "چپلون شہر: فلیٹ",
      guhagarFlat: "گوہاگر شہر اور ساحل: فلیٹ",
      shringartaliFlat: "شرنگارتلی اور آس پاس: فلیٹ",
      konkanShop: "چپلون اور گوہاگر: دکانیں",
      konkanPlot: "چپلون اور گوہاگر: این اے پلاٹ",
      konkanFarm: "شہر اور ساحل کے پاس کھیتی کی زمین",
    },
    guide: {
      title: "جائیداد اور زمین کیسے چلائیں",
      steps: [
        "زمین کنورٹر: کسی بھی اکائی میں عدد لکھیے (گنٹھا، ایکڑ، مربع فٹ…)؛ باقی بھر جائیں گے۔",
        "لمبائی کنورٹر: فٹ، انچ اور میٹر کے لیے وہی۔",
        "پلاٹ کیلکولیٹر: لمبائی چوڑائی لکھیے؛ قیمت دیکھنے کے لیے نیچے بھاؤ دبائیے۔",
        "بھاؤ اندازاً ہیں اور ہر مہینے دیکھے جاتے ہیں۔",
      ],
    },
  },
};
