import type { Lang } from "@/lib/lang";
import type { PortStatus } from "@/lib/erp/sea-lanes";
import type { IndiaPort } from "@/lib/erp/shipping-check";

/** Port and berthing delays on Gulf & Shipping, and the lines the shipping desk adds when the weekly check filled it. Port names stay in English. */
export interface PortWords {
  jump: string;
  title: string;
  line: string;
  cols: { port: string; waiting: string; now: string; usual: string };
  status: Record<PortStatus, string>;
  /** a wait in hours, shown as hours under two days and as days above */
  wait: (h: number) => string;
  calls: (p: number) => string;
  clear: string;
  updated: (t: string) => string;
  callsOn: (d: string) => string;
  from: string;
  india: string;
  indiaLine: string;
  indiaPort: Record<IndiaPort, string>;
  /** days for a berth; a range when the report gave one */
  indiaDays: (d: number, max: number | null) => string;
  indiaOn: (d: string) => string;
  /** the shipping desk: some numbers came from the weekly check of published prices */
  deskAuto: (d: string) => string;
  /** under the world container lines: the two biggest have no shares */
  privateLines: string;
}

const days = (h: number) => (h / 24).toFixed(1).replace(/\.0$/, "");
/** Arabic counting: 1, 2, 3 to 10 and 11 up each take their own form. */
const arCount = (n: number, one: string, two: string, few: string, many: string) =>
  n === 1 ? one : n === 2 ? two : n >= 3 && n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const arDays = (d: string) => (d.includes(".") ? `${d} يوم` : arCount(Number(d), "يوم واحد", "يومان", "أيام", "يومًا"));

export const PORT_DELAYS: Record<Lang, PortWords> = {
  en: {
    jump: "Port and berthing delays",
    title: "Port and berthing delays",
    line: "Container ships waiting for a berth at the Gulf's main container terminals: how many, how long they wait now, and how long they usually wait. A long wait means goods arrive later.",
    cols: { port: "Port", waiting: "Ships waiting", now: "Wait now", usual: "Usual wait" },
    status: { clear: "No queue", some: "Some wait", long: "Long wait" },
    wait: (h) => (h < 48 ? `${Math.max(1, Math.round(h))} hours` : `${days(h)} days`),
    calls: (p) => `Ship calls: ${p}% of normal`,
    clear: "No ships waiting now:",
    updated: (t) => `Updated ${t} India time.`,
    callsOn: (d) => `Ship calls: a week to ${d}, against the year before the crisis.`,
    from: "Live from Sea Lanes Watch. Ship calls from IMF PortWatch data (CC BY 4.0).",
    india: "India: Nhava Sheva and Mundra",
    indiaLine: "From port and shipping news, checked once a week.",
    indiaPort: { nsa: "Nhava Sheva (JNPT)", mundra: "Mundra" },
    indiaDays: (d, max) => (max ? `about ${d}–${max} days for a berth` : `about ${d} ${d === 1 ? "day" : "days"} for a berth`),
    indiaOn: (d) => `reported for ${d}`,
    deskAuto: (d) => `Numbers not typed by the office are from published prices, checked on ${d}.`,
    privateLines: "MSC and CMA CGM, two of the biggest lines, are family-owned: they have no shares to show.",
  },
  hn: {
    jump: "Port aur berth ki deri",
    title: "Port aur berth ki deri",
    line: "Gulf ke bade container terminals par berth ke liye ruke container jahaz: kitne hain, abhi kitna intezaar hai, aur aam taur par kitna hota hai. Lamba intezaar matlab maal der se pahunchega.",
    cols: { port: "Port", waiting: "Ruke jahaz", now: "Abhi intezaar", usual: "Aam intezaar" },
    status: { clear: "Koi line nahin", some: "Thoda intezaar", long: "Lamba intezaar" },
    wait: (h) => (h < 48 ? `${Math.max(1, Math.round(h))} ghante` : `${days(h)} din`),
    calls: (p) => `Jahazon ka aana: aam ka ${p}%`,
    clear: "Abhi koi jahaz nahin ruka:",
    updated: (t) => `Bharat ke ${t} baje tak.`,
    callsOn: (d) => `Jahazon ka aana: ${d} tak ka hafta, crisis se pehle ke saal ke muqable.`,
    from: "Sea Lanes Watch se live. Jahazon ka aana IMF PortWatch data se (CC BY 4.0).",
    india: "Bharat: Nhava Sheva aur Mundra",
    indiaLine: "Port aur shipping ki khabron se, hafte mein ek baar dekha jaata hai.",
    indiaPort: { nsa: "Nhava Sheva (JNPT)", mundra: "Mundra" },
    indiaDays: (d, max) => `berth ke liye lagbhag ${max ? `${d}–${max}` : d} din`,
    indiaOn: (d) => `${d} ki khabar`,
    deskAuto: (d) => `Jo number office ne nahin likhe, woh chhape hue daam se hain, ${d} ko dekhe gaye.`,
    privateLines: "MSC aur CMA CGM, sabse badi lines mein se do, family companies hain: inke shares nahin hote.",
  },
  hi: {
    jump: "बंदरगाह और बर्थ की देरी",
    title: "बंदरगाह और बर्थ की देरी",
    line: "खाड़ी के बड़े कंटेनर टर्मिनलों पर बर्थ के लिए रुके कंटेनर जहाज़: कितने हैं, अभी कितना इंतज़ार है, और आम तौर पर कितना होता है। लंबा इंतज़ार मतलब माल देर से पहुँचेगा।",
    cols: { port: "बंदरगाह", waiting: "रुके जहाज़", now: "अभी इंतज़ार", usual: "आम इंतज़ार" },
    status: { clear: "कोई क़तार नहीं", some: "थोड़ा इंतज़ार", long: "लंबा इंतज़ार" },
    wait: (h) => (h < 48 ? `${Math.max(1, Math.round(h))} घंटे` : `${days(h)} दिन`),
    calls: (p) => `जहाज़ों का आना: आम का ${p}%`,
    clear: "अभी कोई जहाज़ नहीं रुका:",
    updated: (t) => `भारत के समय ${t} तक।`,
    callsOn: (d) => `जहाज़ों का आना: ${d} तक का हफ़्ता, संकट से पहले के साल के मुक़ाबले।`,
    from: "Sea Lanes Watch से लाइव। जहाज़ों का आना IMF PortWatch डेटा से (CC BY 4.0)।",
    india: "भारत: न्हावा शेवा और मुंद्रा",
    indiaLine: "बंदरगाह और शिपिंग की ख़बरों से, हफ़्ते में एक बार देखा जाता है।",
    indiaPort: { nsa: "Nhava Sheva (JNPT)", mundra: "Mundra" },
    indiaDays: (d, max) => `बर्थ के लिए लगभग ${max ? `${d}–${max}` : d} दिन`,
    indiaOn: (d) => `${d} की ख़बर`,
    deskAuto: (d) => `जो आँकड़े ऑफ़िस ने नहीं लिखे, वे छपे हुए दामों से हैं, ${d} को देखे गए।`,
    privateLines: "MSC और CMA CGM, सबसे बड़ी लाइनों में से दो, पारिवारिक कंपनियाँ हैं: इनके शेयर नहीं होते।",
  },
  mr: {
    jump: "बंदर आणि बर्थचा विलंब",
    title: "बंदर आणि बर्थचा विलंब",
    line: "आखातातील मोठ्या कंटेनर टर्मिनलवर बर्थसाठी थांबलेली कंटेनर जहाजे: किती आहेत, आता किती प्रतीक्षा आहे, आणि सहसा किती असते. जास्त प्रतीक्षा म्हणजे माल उशिरा पोहोचेल.",
    cols: { port: "बंदर", waiting: "थांबलेली जहाजे", now: "आताची प्रतीक्षा", usual: "नेहमीची प्रतीक्षा" },
    status: { clear: "रांग नाही", some: "थोडी प्रतीक्षा", long: "मोठी प्रतीक्षा" },
    wait: (h) => (h < 48 ? `${Math.max(1, Math.round(h))} तास` : `${days(h)} दिवस`),
    calls: (p) => `जहाजांचे येणे: नेहमीच्या ${p}%`,
    clear: "आता एकही जहाज थांबलेले नाही:",
    updated: (t) => `भारतीय वेळ ${t} पर्यंत.`,
    callsOn: (d) => `जहाजांचे येणे: ${d} पर्यंतचा आठवडा, संकटापूर्वीच्या वर्षाच्या तुलनेत.`,
    from: "Sea Lanes Watch वरून थेट. जहाजांचे येणे IMF PortWatch डेटावरून (CC BY 4.0).",
    india: "भारत: न्हावा शेवा आणि मुंद्रा",
    indiaLine: "बंदर आणि शिपिंगच्या बातम्यांवरून, आठवड्यातून एकदा पाहिले जाते.",
    indiaPort: { nsa: "Nhava Sheva (JNPT)", mundra: "Mundra" },
    indiaDays: (d, max) => `बर्थसाठी सुमारे ${max ? `${d}–${max}` : d} दिवस`,
    indiaOn: (d) => `${d} ची बातमी`,
    deskAuto: (d) => `जे आकडे कार्यालयाने लिहिले नाहीत, ते प्रसिद्ध दरांवरून आहेत, ${d} रोजी पाहिले.`,
    privateLines: "MSC आणि CMA CGM, सर्वात मोठ्या लाइन्सपैकी दोन, कौटुंबिक कंपन्या आहेत: त्यांचे शेअर नसतात.",
  },
  ur: {
    jump: "بندرگاہ اور برتھ کی تاخیر",
    title: "بندرگاہ اور برتھ کی تاخیر",
    line: "خلیج کے بڑے کنٹینر ٹرمینلز پر برتھ کے لیے رکے کنٹینر جہاز: کتنے ہیں، ابھی کتنا انتظار ہے، اور عام طور پر کتنا ہوتا ہے۔ لمبا انتظار یعنی مال دیر سے پہنچے گا۔",
    cols: { port: "بندرگاہ", waiting: "رکے جہاز", now: "ابھی انتظار", usual: "عام انتظار" },
    status: { clear: "کوئی قطار نہیں", some: "تھوڑا انتظار", long: "لمبا انتظار" },
    wait: (h) => (h < 48 ? `${Math.max(1, Math.round(h))} گھنٹے` : `${days(h)} دن`),
    calls: (p) => `جہازوں کی آمد: عام کا ${p}%`,
    clear: "ابھی کوئی جہاز نہیں رکا:",
    updated: (t) => `بھارت کے وقت ${t} تک۔`,
    callsOn: (d) => `جہازوں کی آمد: ${d} تک کا ہفتہ، بحران سے پہلے کے سال کے مقابلے میں۔`,
    from: "Sea Lanes Watch سے لائیو۔ جہازوں کی آمد IMF PortWatch ڈیٹا سے (CC BY 4.0)۔",
    india: "بھارت: نھاوا شیوا اور مندرا",
    indiaLine: "بندرگاہ اور شپنگ کی خبروں سے، ہفتے میں ایک بار دیکھا جاتا ہے۔",
    indiaPort: { nsa: "Nhava Sheva (JNPT)", mundra: "Mundra" },
    indiaDays: (d, max) => `برتھ کے لیے تقریباً ${max ? `${d}–${max}` : d} دن`,
    indiaOn: (d) => `${d} کی خبر`,
    deskAuto: (d) => `جو اعداد دفتر نے نہیں لکھے، وہ شائع شدہ داموں سے ہیں، ${d} کو دیکھے گئے۔`,
    privateLines: "MSC اور CMA CGM، سب سے بڑی لائنوں میں سے دو، خاندانی کمپنیاں ہیں: ان کے شیئرز نہیں ہوتے۔",
  },
  ar: {
    jump: "تأخير الموانئ والرسو",
    title: "تأخير الموانئ والرسو",
    line: "سفن الحاويات التي تنتظر رصيفًا في أكبر محطات الحاويات في الخليج: كم عددها، وكم تنتظر الآن، وكم تنتظر عادةً. الانتظار الطويل يعني أن البضائع تصل متأخرة.",
    cols: { port: "الميناء", waiting: "سفن تنتظر", now: "الانتظار الآن", usual: "الانتظار المعتاد" },
    status: { clear: "لا طابور", some: "انتظار قليل", long: "انتظار طويل" },
    wait: (h) => (h < 48 ? arCount(Math.max(1, Math.round(h)), "ساعة واحدة", "ساعتان", "ساعات", "ساعة") : arDays(days(h))),
    calls: (p) => `وصول السفن: ${p}% من المعتاد`,
    clear: "لا سفن تنتظر الآن:",
    updated: (t) => `تم التحديث ${t} بتوقيت الهند.`,
    callsOn: (d) => `وصول السفن: أسبوع حتى ${d}، مقارنة بالسنة التي سبقت الأزمة.`,
    from: "مباشر من Sea Lanes Watch. وصول السفن من بيانات IMF PortWatch (CC BY 4.0).",
    india: "الهند: نهافا شيفا وموندرا",
    indiaLine: "من أخبار الموانئ والشحن، تُراجع مرة في الأسبوع.",
    indiaPort: { nsa: "Nhava Sheva (JNPT)", mundra: "Mundra" },
    indiaDays: (d, max) => (max ? `${d}–${max} ${max <= 10 ? "أيام" : "يومًا"} تقريبًا للرسو` : `${arDays(String(d))} تقريبًا للرسو`),
    indiaOn: (d) => `حسب خبر ${d}`,
    deskAuto: (d) => `الأرقام التي لم يكتبها المكتب مأخوذة من الأسعار المنشورة، وقد رُوجعت في ${d}.`,
    privateLines: "MSC وCMA CGM، وهما من أكبر الخطوط، شركتان عائليتان: لا أسهم لهما لعرضها.",
  },
};
