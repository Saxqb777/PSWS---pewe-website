import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/** Gulf & Shipping in five languages: the Hormuz watch first, then the shipping desk. News headlines stay in English, as published. */
export interface GulfText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  traffic: string;
  ofNormal: (p: number) => string;
  perDay: (n: string, base: string) => string;
  waiting: string;
  crossed: string;
  seas: string;
  zones: Record<string, string>;
  levels: Record<string, string>;
  news: string;
  newsLine: string;
  ago: (h: number) => string;
  open: string;
  monitor: string;
  live: string;
  liveLine: string;
  from: string;
  notAdvice: string;
  down: string;
  updated: (t: string) => string;
  /** the jump buttons under the strait's card, to the parts further down */
  jumps: { label: string; seas: string; map: string; shipping: string };
  /** the browser tab and the search engines */
  meta: { title: string; description: string };
  guide: Guide;
}

const ZONES_EN = { hormuz: "Strait of Hormuz", gulf: "Arabian Gulf", redsea: "Red Sea", aden: "Gulf of Aden", somalia: "Somali coast" };

export const GULF: Record<Lang, GulfText> = {
  en: {
    eyebrow: "Pewe · Gulf and shipping",
    title: "Gulf",
    titleEm: "& Shipping",
    lead: "For families with someone in the Gulf: what is happening at the Strait of Hormuz and the Gulf's ports, from live shipping data.",
    traffic: "Ships through Hormuz",
    ofNormal: (p) => `${p}% of normal`,
    perDay: (n, b) => `${n} a day this week, against ${b} a day before the crisis.`,
    waiting: "Ships waiting near the strait",
    crossed: "Crossed in the last 24 hours",
    seas: "The seas around the Gulf",
    zones: ZONES_EN,
    levels: { critical: "Critical", high: "High", elevated: "Raised", guarded: "Guarded", low: "Low" },
    news: "Latest serious reports",
    newsLine: "Headlines as published, in English.",
    ago: (h) => (h < 1 ? "within the hour" : h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`),
    open: "Open Sea Lanes Watch: the live map",
    monitor: "Hormuz Strait Monitor",
    live: "The live map, here",
    liveLine: "Loads only when you tap: it is large.",
    from: "Live data: Sea Lanes Watch (hormuz.now, CC BY 4.0; IMF PortWatch).",
    notAdvice: "Shipping data, not travel advice. For travel, follow your airline and the Indian embassy.",
    down: "The live data is not answering just now. Open the full sites below.",
    updated: (t) => `Updated ${t}`,
    jumps: { label: "On this page", seas: "The seas and news", map: "The live map", shipping: "Shipping: freight and fuel" },
    meta: { title: "Gulf & Shipping", description: "The Strait of Hormuz against normal, ships waiting, the seas around the Gulf and the latest serious reports; then the shipping desk: bunker fuel by port, freight to Gulf ports, live oil and shipping shares, calculators and customs clearance." },
    guide: { title: "How to read Gulf & Shipping", steps: ["The bar shows how many ships cross Hormuz now, against before the crisis.", "Below: ships waiting, each sea's level, and the latest serious reports.", "Tap Open Sea Lanes Watch for the full live map.", "Further down, the shipping desk: this week's fuel and freight, live prices, calculators, and how customs clearance works."] },
  },
  hn: {
    eyebrow: "Pewe · Gulf aur shipping",
    title: "Gulf",
    titleEm: "aur shipping",
    lead: "Jin gharon ka koi Gulf mein hai unke liye: Hormuz ki khaadi aur Gulf ke bandargaahon par kya ho raha hai, live jahaaz data se.",
    traffic: "Hormuz se guzarne wale jahaaz",
    ofNormal: (p) => `aam ka ${p}%`,
    perDay: (n, b) => `Is hafte roz ${n}, jabki crisis se pehle roz ${b}.`,
    waiting: "Khaadi ke paas ruke jahaaz",
    crossed: "Pichhle 24 ghante mein guzre",
    seas: "Gulf ke aas-paas ke samandar",
    zones: { hormuz: "Hormuz ki khaadi", gulf: "Arabian Gulf", redsea: "Laal samandar", aden: "Aden ki khaadi", somalia: "Somalia ka kinaara" },
    levels: { critical: "Bahut gambhir", high: "Gambhir", elevated: "Badha hua", guarded: "Saavdhaan", low: "Kam" },
    news: "Taaza gambhir khabrein",
    newsLine: "Khabrein jaise chhapi, angrezi mein.",
    ago: (h) => (h < 1 ? "ghante bhar mein" : h < 24 ? `${h} ghante pehle` : `${Math.round(h / 24)} din pehle`),
    open: "Sea Lanes Watch kholiye: live naksha",
    monitor: "Hormuz Strait Monitor",
    live: "Live naksha, yahin",
    liveLine: "Dabaane par hi khulta hai: bada hai.",
    from: "Live data: Sea Lanes Watch (hormuz.now, CC BY 4.0; IMF PortWatch).",
    notAdvice: "Yeh jahaazon ka data hai, safar ki salaah nahin. Safar ke liye airline aur Bharatiya embassy ki suniye.",
    down: "Live data abhi jawaab nahin de raha. Neeche poori sites kholiye.",
    updated: (t) => `${t} ko naya`,
    jumps: { label: "Is page par", seas: "Samandar aur khabrein", map: "Live naksha", shipping: "Shipping: bhaada aur fuel" },
    meta: { title: "Gulf aur shipping", description: "Hormuz ki khaadi aam ke muqaable, ruke jahaaz, Gulf ke aas-paas ke samandar aur taaza gambhir khabrein; phir shipping desk: port ke hisaab se bunker fuel, Gulf ke port tak bhaada, tel aur shipping shares ke live daam, calculator aur customs clearance." },
    guide: { title: "Gulf aur shipping kaise padhein", steps: ["Patti dikhati hai ab kitne jahaaz Hormuz se guzarte hain, crisis se pehle ke muqaable.", "Neeche: ruke jahaaz, har samandar ka haal, aur taaza gambhir khabrein.", "Poora live naksha dekhne ke liye Sea Lanes Watch kholiye.", "Aur neeche shipping desk: is hafte ka fuel aur bhaada, live daam, calculator, aur customs clearance kaise hota hai."] },
  },
  hi: {
    eyebrow: "पेवे · खाड़ी और शिपिंग",
    title: "खाड़ी",
    titleEm: "और शिपिंग",
    lead: "जिन घरों का कोई खाड़ी देशों में है उनके लिए: होर्मुज़ जलडमरूमध्य और खाड़ी के बंदरगाहों पर क्या हो रहा है, लाइव जहाज़ डेटा से।",
    traffic: "होर्मुज़ से गुज़रने वाले जहाज़",
    ofNormal: (p) => `सामान्य का ${p}%`,
    perDay: (n, b) => `इस हफ़्ते रोज़ ${n}, जबकि संकट से पहले रोज़ ${b}।`,
    waiting: "जलडमरूमध्य के पास रुके जहाज़",
    crossed: "पिछले 24 घंटे में गुज़रे",
    seas: "खाड़ी के आसपास के समुद्र",
    zones: { hormuz: "होर्मुज़ जलडमरूमध्य", gulf: "अरब की खाड़ी", redsea: "लाल सागर", aden: "अदन की खाड़ी", somalia: "सोमालिया का तट" },
    levels: { critical: "अति गंभीर", high: "गंभीर", elevated: "बढ़ा हुआ", guarded: "सावधान", low: "कम" },
    news: "ताज़ा गंभीर ख़बरें",
    newsLine: "ख़बरें जैसी छपीं, अंग्रेज़ी में।",
    ago: (h) => (h < 1 ? "घंटे भर में" : h < 24 ? `${h} घंटे पहले` : `${Math.round(h / 24)} दिन पहले`),
    open: "Sea Lanes Watch खोलिए: लाइव नक़्शा",
    monitor: "Hormuz Strait Monitor",
    live: "लाइव नक़्शा, यहीं",
    liveLine: "दबाने पर ही खुलता है: बड़ा है।",
    from: "लाइव डेटा: Sea Lanes Watch (hormuz.now, CC BY 4.0; IMF PortWatch)।",
    notAdvice: "यह जहाज़ों का डेटा है, यात्रा सलाह नहीं। यात्रा के लिए एयरलाइन और भारतीय दूतावास की सुनिए।",
    down: "लाइव डेटा अभी जवाब नहीं दे रहा। नीचे पूरी साइटें खोलिए।",
    updated: (t) => `${t} को नया`,
    jumps: { label: "इस पन्ने पर", seas: "समुद्र और ख़बरें", map: "लाइव नक़्शा", shipping: "शिपिंग: भाड़ा और ईंधन" },
    meta: { title: "खाड़ी और शिपिंग", description: "होर्मुज़ जलडमरूमध्य सामान्य के मुक़ाबले, रुके जहाज़, खाड़ी के आसपास के समुद्र और ताज़ा गंभीर ख़बरें; फिर शिपिंग डेस्क: बंदरगाह के हिसाब से बंकर ईंधन, खाड़ी के बंदरगाहों तक भाड़ा, तेल और शिपिंग शेयरों के लाइव दाम, कैलकुलेटर और कस्टम क्लीयरेंस।" },
    guide: { title: "खाड़ी और शिपिंग कैसे पढ़ें", steps: ["पट्टी दिखाती है अब कितने जहाज़ होर्मुज़ से गुज़रते हैं, संकट से पहले के मुक़ाबले।", "नीचे: रुके जहाज़, हर समुद्र का हाल, और ताज़ा गंभीर ख़बरें।", "पूरा लाइव नक़्शा देखने के लिए Sea Lanes Watch खोलिए।", "और नीचे शिपिंग डेस्क: इस हफ़्ते का ईंधन और भाड़ा, लाइव दाम, कैलकुलेटर, और कस्टम क्लीयरेंस कैसे होता है।"] },
  },
  mr: {
    eyebrow: "पेवे · आखात आणि शिपिंग",
    title: "आखात",
    titleEm: "आणि शिपिंग",
    lead: "ज्या घरांतील कोणी आखाती देशांत आहे त्यांच्यासाठी: होर्मुझची सामुद्रधुनी आणि आखाती बंदरांवर काय चालले आहे, थेट जहाज माहितीवरून.",
    traffic: "होर्मुझमधून जाणारी जहाजे",
    ofNormal: (p) => `नेहमीच्या ${p}%`,
    perDay: (n, b) => `या आठवड्यात दिवसाला ${n}, संकटापूर्वी दिवसाला ${b}.`,
    waiting: "सामुद्रधुनीजवळ थांबलेली जहाजे",
    crossed: "गेल्या 24 तासांत पार केली",
    seas: "आखाताभोवतीचे समुद्र",
    zones: { hormuz: "होर्मुझची सामुद्रधुनी", gulf: "अरबी आखात", redsea: "तांबडा समुद्र", aden: "एडनचे आखात", somalia: "सोमालियाचा किनारा" },
    levels: { critical: "अतिगंभीर", high: "गंभीर", elevated: "वाढलेला", guarded: "सावध", low: "कमी" },
    news: "ताज्या गंभीर बातम्या",
    newsLine: "बातम्या जशा प्रसिद्ध झाल्या, इंग्रजीत.",
    ago: (h) => (h < 1 ? "तासाभरात" : h < 24 ? `${h} तासांपूर्वी` : `${Math.round(h / 24)} दिवसांपूर्वी`),
    open: "Sea Lanes Watch उघडा: थेट नकाशा",
    monitor: "Hormuz Strait Monitor",
    live: "थेट नकाशा, इथेच",
    liveLine: "दाबल्यावरच उघडतो: मोठा आहे.",
    from: "थेट माहिती: Sea Lanes Watch (hormuz.now, CC BY 4.0; IMF PortWatch).",
    notAdvice: "ही जहाजांची माहिती आहे, प्रवासाचा सल्ला नाही. प्रवासासाठी विमान कंपनी आणि भारतीय दूतावासाचे ऐका.",
    down: "थेट माहिती आत्ता उत्तर देत नाही. खाली पूर्ण साइट उघडा.",
    updated: (t) => `${t} ला अद्ययावत`,
    jumps: { label: "या पानावर", seas: "समुद्र आणि बातम्या", map: "थेट नकाशा", shipping: "शिपिंग: भाडे आणि इंधन" },
    meta: { title: "आखात आणि शिपिंग", description: "होर्मुझची सामुद्रधुनी नेहमीच्या तुलनेत, थांबलेली जहाजे, आखाताभोवतीचे समुद्र आणि ताज्या गंभीर बातम्या; मग शिपिंग डेस्क: बंदरानुसार बंकर इंधन, आखाती बंदरांपर्यंतचे भाडे, तेल आणि शिपिंग शेअरचे थेट भाव, कॅल्क्युलेटर आणि कस्टम क्लिअरन्स." },
    guide: { title: "आखात आणि शिपिंग कसे वाचावे", steps: ["पट्टी दाखवते आता किती जहाजे होर्मुझमधून जातात, संकटापूर्वीच्या तुलनेत.", "खाली: थांबलेली जहाजे, प्रत्येक समुद्राची स्थिती, आणि ताज्या गंभीर बातम्या.", "पूर्ण थेट नकाशासाठी Sea Lanes Watch उघडा.", "आणखी खाली शिपिंग डेस्क: या आठवड्याचे इंधन आणि भाडे, थेट भाव, कॅल्क्युलेटर, आणि कस्टम क्लिअरन्स कसे होते."] },
  },
  ur: {
    eyebrow: "پیوے · خلیج اور شپنگ",
    title: "خلیج",
    titleEm: "اور شپنگ",
    lead: "جن گھروں کا کوئی خلیج میں ہے ان کے لیے: آبنائے ہرمز اور خلیج کی بندرگاہوں پر کیا ہو رہا ہے، لائیو جہاز ڈیٹا سے۔",
    traffic: "ہرمز سے گزرنے والے جہاز",
    ofNormal: (p) => `عام کا ${p}٪`,
    perDay: (n, b) => `اس ہفتے روز ${n}، جبکہ بحران سے پہلے روز ${b}۔`,
    waiting: "آبنائے کے پاس رکے جہاز",
    crossed: "پچھلے 24 گھنٹے میں گزرے",
    seas: "خلیج کے آس پاس کے سمندر",
    zones: { hormuz: "آبنائے ہرمز", gulf: "خلیج عرب", redsea: "بحیرہ احمر", aden: "خلیج عدن", somalia: "صومالیہ کا ساحل" },
    levels: { critical: "انتہائی سنگین", high: "سنگین", elevated: "بڑھا ہوا", guarded: "محتاط", low: "کم" },
    news: "تازہ سنگین خبریں",
    newsLine: "خبریں جیسی چھپیں، انگریزی میں۔",
    ago: (h) => (h < 1 ? "گھنٹے بھر میں" : h < 24 ? `${h} گھنٹے پہلے` : `${Math.round(h / 24)} دن پہلے`),
    open: "Sea Lanes Watch کھولیے: لائیو نقشہ",
    monitor: "Hormuz Strait Monitor",
    live: "لائیو نقشہ، یہیں",
    liveLine: "دبانے پر ہی کھلتا ہے: بڑا ہے۔",
    from: "لائیو ڈیٹا: Sea Lanes Watch (hormuz.now، CC BY 4.0؛ IMF PortWatch)۔",
    notAdvice: "یہ جہازوں کا ڈیٹا ہے، سفر کا مشورہ نہیں۔ سفر کے لیے ایئرلائن اور بھارتی سفارت خانے کی سنیے۔",
    down: "لائیو ڈیٹا ابھی جواب نہیں دے رہا۔ نیچے پوری سائٹیں کھولیے۔",
    updated: (t) => `${t} کو نیا`,
    jumps: { label: "اس صفحے پر", seas: "سمندر اور خبریں", map: "لائیو نقشہ", shipping: "شپنگ: کرایہ اور ایندھن" },
    meta: { title: "خلیج اور شپنگ", description: "آبنائے ہرمز عام کے مقابلے میں، رکے جہاز، خلیج کے آس پاس کے سمندر اور تازہ سنگین خبریں؛ پھر شپنگ ڈیسک: بندرگاہ کے حساب سے بنکر ایندھن، خلیجی بندرگاہوں تک کرایہ، تیل اور شپنگ شیئرز کے لائیو دام، کیلکولیٹر اور کسٹم کلیئرنس۔" },
    guide: { title: "خلیج اور شپنگ کیسے پڑھیں", steps: ["پٹی دکھاتی ہے اب کتنے جہاز ہرمز سے گزرتے ہیں، بحران سے پہلے کے مقابلے میں۔", "نیچے: رکے جہاز، ہر سمندر کا حال، اور تازہ سنگین خبریں۔", "پورا لائیو نقشہ دیکھنے کے لیے Sea Lanes Watch کھولیے۔", "اور نیچے شپنگ ڈیسک: اس ہفتے کا ایندھن اور کرایہ، لائیو دام، کیلکولیٹر، اور کسٹم کلیئرنس کیسے ہوتا ہے۔"] },
  },
  ar: {
    eyebrow: "بيوي · الخليج والشحن",
    title: "الخليج",
    titleEm: "والشحن",
    lead: "للأسر التي لها أحد في الخليج: ما يحدث في مضيق هرمز وموانئ الخليج، من بيانات الشحن المباشرة.",
    traffic: "السفن العابرة لهرمز",
    ofNormal: (p) => `${p}٪ من المعتاد`,
    perDay: (n, b) => `${n} يوميًا هذا الأسبوع، مقابل ${b} يوميًا قبل الأزمة.`,
    waiting: "سفن تنتظر قرب المضيق",
    crossed: "عبرت في آخر 24 ساعة",
    seas: "البحار حول الخليج",
    zones: { hormuz: "مضيق هرمز", gulf: "الخليج العربي", redsea: "البحر الأحمر", aden: "خليج عدن", somalia: "الساحل الصومالي" },
    levels: { critical: "حرج", high: "مرتفع", elevated: "متزايد", guarded: "حذر", low: "منخفض" },
    news: "آخر الأخبار المهمة",
    newsLine: "العناوين كما نُشرت، بالإنجليزية.",
    ago: (h) => {
      if (h < 1) return "خلال الساعة";
      if (h < 24) return h === 1 ? "قبل ساعة" : h === 2 ? "قبل ساعتين" : h <= 10 ? `قبل ${h} ساعات` : `قبل ${h} ساعة`;
      const d = Math.round(h / 24);
      return d === 1 ? "قبل يوم" : d === 2 ? "قبل يومين" : d <= 10 ? `قبل ${d} أيام` : `قبل ${d} يومًا`;
    },
    open: "افتح Sea Lanes Watch: الخريطة المباشرة",
    monitor: "Hormuz Strait Monitor",
    live: "الخريطة المباشرة، هنا",
    liveLine: "تُفتح فقط عند الضغط: حجمها كبير.",
    from: "البيانات المباشرة: Sea Lanes Watch (hormuz.now، CC BY 4.0؛ IMF PortWatch).",
    notAdvice: "هذه بيانات شحن، وليست نصيحة سفر. للسفر، اتبع شركة الطيران والسفارة الهندية.",
    down: "البيانات المباشرة لا تستجيب الآن. افتح المواقع الكاملة في الأسفل.",
    updated: (t) => `حُدّث ${t}`,
    jumps: { label: "في هذه الصفحة", seas: "البحار والأخبار", map: "الخريطة المباشرة", shipping: "الشحن: الأجرة والوقود" },
    meta: { title: "الخليج والشحن", description: "مضيق هرمز مقارنة بالمعتاد، والسفن المنتظرة، والبحار حول الخليج، وآخر الأخبار المهمة؛ ثم مكتب الشحن: وقود السفن حسب الميناء، وأجرة الشحن إلى موانئ الخليج، وأسعار النفط وأسهم الشحن المباشرة، والحاسبات، والتخليص الجمركي." },
    guide: { title: "كيف تقرأ صفحة الخليج والشحن", steps: ["الشريط يبيّن كم سفينة تعبر هرمز الآن، مقارنة بما قبل الأزمة.", "في الأسفل: السفن المنتظرة، ومستوى كل بحر، وآخر الأخبار المهمة.", "اضغط «افتح Sea Lanes Watch» لترى الخريطة المباشرة كاملة.", "وفي الأسفل أكثر، مكتب الشحن: وقود هذا الأسبوع وأجرة الشحن، والأسعار المباشرة، والحاسبات، وكيف يتم التخليص الجمركي."] },
  },
};
