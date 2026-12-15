import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

export type UvLevel = "low" | "moderate" | "high" | "very_high" | "extreme";

/** The sun's strength on the usual UV scale. */
export function uvLevel(uv: number): UvLevel {
  return uv <= 2 ? "low" : uv <= 5 ? "moderate" : uv <= 7 ? "high" : uv <= 10 ? "very_high" : "extreme";
}

export interface WeatherPageText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  now: string;
  feels: string;
  humidity: string;
  wind: string;
  rain: string;
  next24: string;
  week: string;
  today: string;
  sunrise: string;
  sunset: string;
  uv: string;
  uvLevel: Record<UvLevel, string>;
  world: string;
  worldLine: string;
  high: string;
  low: string;
  air: string;
  times: string;
  airLink: string;
  source: string;
  unavailable: string;
  worldUnavailable: string;
  guide: Guide;
}

/** The weather page in five languages. Never names who makes the forecast. */
export const WEATHER_PAGE: Record<Lang, WeatherPageText> = {
  en: {
    eyebrow: "Pewe · Weather",
    title: "Weather",
    titleEm: "in Pewe and abroad",
    lead: "Pewe's weather now, the next 24 hours and the week, and the weather where Pewe's people are.",
    now: "Now in Pewe",
    feels: "Feels like",
    humidity: "Humidity",
    wind: "Wind",
    rain: "rain",
    next24: "Next 24 hours",
    week: "This week",
    today: "Today",
    sunrise: "Sunrise",
    sunset: "Sunset",
    uv: "Sun strength (UV)",
    uvLevel: { low: "Low", moderate: "Moderate", high: "High: shade at midday", very_high: "Very high: stay in the shade at midday", extreme: "Extreme: avoid the midday sun" },
    world: "Where Pewe's people are",
    worldLine: "Today's weather in the Gulf, Makkah, Africa, Britain and North America.",
    high: "High",
    low: "Low",
    air: "Air",
    times: "Their time and a good time to call",
    airLink: "Air quality in Pewe",
    source: "Forecast from public weather models, updated every half hour.",
    unavailable: "The weather is not available just now. Please look again a little later.",
    worldUnavailable: "The weather abroad is not available just now.",
    guide: {
      title: "How to read the weather page",
      steps: [
        "At the top: the weather in Pewe now, with how warm it feels.",
        "Slide the hours sideways to see the next 24 hours and the chance of rain.",
        "This week shows each day's high and low and the chance of rain.",
        "Lower down: today's weather in the cities where Pewe's people live and work.",
      ],
    },
  },
  hn: {
    eyebrow: "Pewe · Mausam",
    title: "Mausam",
    titleEm: "Pewe aur bahar",
    lead: "Pewe ka abhi ka mausam, agle 24 ghante aur poora hafta, aur jahaan Pewe ke log hain wahaan ka mausam.",
    now: "Abhi Pewe mein",
    feels: "Mehsoos hota hai",
    humidity: "Nami",
    wind: "Hawa",
    rain: "baarish",
    next24: "Agle 24 ghante",
    week: "Is hafte",
    today: "Aaj",
    sunrise: "Suraj nikalna",
    sunset: "Suraj doobna",
    uv: "Dhoop ki taaqat (UV)",
    uvLevel: { low: "Kam", moderate: "Madhyam", high: "Zyada: dopahar mein chhaaon", very_high: "Bahut zyada: dopahar mein chhaaon mein rahiye", extreme: "Sakht: dopahar ki dhoop se bachiye" },
    world: "Jahaan Pewe ke log hain",
    worldLine: "Gulf, Makkah, Africa, Britain aur North America ka aaj ka mausam.",
    high: "Zyada",
    low: "Kam",
    air: "Hawa",
    times: "Unka waqt aur call ka sahi waqt",
    airLink: "Pewe ki hawa ki quality",
    source: "Public mausam ke model se andaaza, har aadhe ghante naya.",
    unavailable: "Abhi mausam ki jaankari nahin mil rahi. Thodi der baad dekhiye.",
    worldUnavailable: "Abhi bahar ka mausam nahin mil raha.",
    guide: {
      title: "Mausam ka page kaise padhein",
      steps: [
        "Upar: Pewe ka abhi ka mausam, aur kitni garmi mehsoos hoti hai.",
        "Ghante side mein khiskaiye: agle 24 ghante aur baarish ka chance.",
        "Is hafte mein har din ka zyada aur kam taapmaan aur baarish ka chance.",
        "Neeche: un shehron ka aaj ka mausam jahaan Pewe ke log rehte aur kaam karte hain.",
      ],
    },
  },
  hi: {
    eyebrow: "पेवे · मौसम",
    title: "मौसम",
    titleEm: "पेवे और बाहर",
    lead: "पेवे का अभी का मौसम, अगले 24 घंटे और पूरा हफ़्ता, और जहाँ पेवे के लोग हैं वहाँ का मौसम।",
    now: "अभी पेवे में",
    feels: "महसूस होता है",
    humidity: "नमी",
    wind: "हवा",
    rain: "बारिश",
    next24: "अगले 24 घंटे",
    week: "इस हफ़्ते",
    today: "आज",
    sunrise: "सूर्योदय",
    sunset: "सूर्यास्त",
    uv: "धूप की तीव्रता (UV)",
    uvLevel: { low: "कम", moderate: "मध्यम", high: "ज़्यादा: दोपहर में छाँव", very_high: "बहुत ज़्यादा: दोपहर में छाँव में रहिए", extreme: "अत्यधिक: दोपहर की धूप से बचिए" },
    world: "जहाँ पेवे के लोग हैं",
    worldLine: "खाड़ी, मक्का, अफ़्रीका, ब्रिटेन और उत्तर अमेरिका का आज का मौसम।",
    high: "अधिकतम",
    low: "न्यूनतम",
    air: "हवा",
    times: "उनका समय और कॉल का सही समय",
    airLink: "पेवे की हवा की गुणवत्ता",
    source: "सार्वजनिक मौसम मॉडल से अनुमान, हर आधे घंटे नया।",
    unavailable: "अभी मौसम की जानकारी नहीं मिल रही। थोड़ी देर बाद देखिए।",
    worldUnavailable: "अभी बाहर का मौसम नहीं मिल रहा।",
    guide: {
      title: "मौसम का पेज कैसे पढ़ें",
      steps: [
        "ऊपर: पेवे का अभी का मौसम, और कितनी गर्मी महसूस होती है।",
        "घंटों को बगल में खिसकाइए: अगले 24 घंटे और बारिश की संभावना।",
        "इस हफ़्ते में हर दिन का अधिकतम और न्यूनतम तापमान और बारिश की संभावना।",
        "नीचे: उन शहरों का आज का मौसम जहाँ पेवे के लोग रहते और काम करते हैं।",
      ],
    },
  },
  mr: {
    eyebrow: "पेवे · हवामान",
    title: "हवामान",
    titleEm: "पेवे आणि बाहेर",
    lead: "पेवेचे आत्ताचे हवामान, पुढचे 24 तास आणि पूर्ण आठवडा, आणि जिथे पेवेचे लोक आहेत तिथले हवामान.",
    now: "आत्ता पेवेत",
    feels: "जाणवते",
    humidity: "आर्द्रता",
    wind: "वारा",
    rain: "पाऊस",
    next24: "पुढचे 24 तास",
    week: "या आठवड्यात",
    today: "आज",
    sunrise: "सूर्योदय",
    sunset: "सूर्यास्त",
    uv: "उन्हाची तीव्रता (UV)",
    uvLevel: { low: "कमी", moderate: "मध्यम", high: "जास्त: दुपारी सावलीत", very_high: "खूप जास्त: दुपारी सावलीतच राहा", extreme: "अतितीव्र: दुपारचे ऊन टाळा" },
    world: "जिथे पेवेचे लोक आहेत",
    worldLine: "आखाती देश, मक्का, आफ्रिका, ब्रिटन आणि उत्तर अमेरिकेचे आजचे हवामान.",
    high: "कमाल",
    low: "किमान",
    air: "हवा",
    times: "त्यांची वेळ आणि फोनसाठी योग्य वेळ",
    airLink: "पेवेची हवेची गुणवत्ता",
    source: "सार्वजनिक हवामान मॉडेलवरून अंदाज, दर अर्ध्या तासाला नवा.",
    unavailable: "आत्ता हवामानाची माहिती मिळत नाही. थोड्या वेळाने पाहा.",
    worldUnavailable: "आत्ता बाहेरचे हवामान मिळत नाही.",
    guide: {
      title: "हवामानाचे पान कसे वाचावे",
      steps: [
        "वर: पेवेचे आत्ताचे हवामान, आणि किती गरम जाणवते.",
        "तास बाजूला सरकवा: पुढचे 24 तास आणि पावसाची शक्यता.",
        "या आठवड्यात प्रत्येक दिवसाचे कमाल आणि किमान तापमान आणि पावसाची शक्यता.",
        "खाली: ज्या शहरांत पेवेचे लोक राहतात आणि काम करतात तिथले आजचे हवामान.",
      ],
    },
  },
  ur: {
    eyebrow: "پیوے · موسم",
    title: "موسم",
    titleEm: "پیوے اور باہر",
    lead: "پیوے کا ابھی کا موسم، اگلے 24 گھنٹے اور پورا ہفتہ، اور جہاں پیوے کے لوگ ہیں وہاں کا موسم۔",
    now: "ابھی پیوے میں",
    feels: "محسوس ہوتا ہے",
    humidity: "نمی",
    wind: "ہوا",
    rain: "بارش",
    next24: "اگلے 24 گھنٹے",
    week: "اس ہفتے",
    today: "آج",
    sunrise: "طلوع آفتاب",
    sunset: "غروب آفتاب",
    uv: "دھوپ کی شدت (UV)",
    uvLevel: { low: "کم", moderate: "درمیانی", high: "زیادہ: دوپہر میں سایہ", very_high: "بہت زیادہ: دوپہر میں سائے میں رہیے", extreme: "شدید: دوپہر کی دھوپ سے بچیے" },
    world: "جہاں پیوے کے لوگ ہیں",
    worldLine: "خلیج، مکہ، افریقہ، برطانیہ اور شمالی امریکہ کا آج کا موسم۔",
    high: "زیادہ سے زیادہ",
    low: "کم سے کم",
    air: "ہوا",
    times: "ان کا وقت اور فون کا صحیح وقت",
    airLink: "پیوے کی ہوا کا معیار",
    source: "عوامی موسمی ماڈل سے اندازہ، ہر آدھے گھنٹے نیا۔",
    unavailable: "ابھی موسم کی معلومات نہیں مل رہی۔ تھوڑی دیر بعد دیکھیے۔",
    worldUnavailable: "ابھی باہر کا موسم نہیں مل رہا۔",
    guide: {
      title: "موسم کا صفحہ کیسے پڑھیں",
      steps: [
        "اوپر: پیوے کا ابھی کا موسم، اور کتنی گرمی محسوس ہوتی ہے۔",
        "گھنٹوں کو ایک طرف کھسکائیے: اگلے 24 گھنٹے اور بارش کا امکان۔",
        "اس ہفتے میں ہر دن کا زیادہ اور کم درجہ حرارت اور بارش کا امکان۔",
        "نیچے: ان شہروں کا آج کا موسم جہاں پیوے کے لوگ رہتے اور کام کرتے ہیں۔",
      ],
    },
  },
  ar: {
    eyebrow: "بيوي · الطقس",
    title: "الطقس",
    titleEm: "في بيوي وخارجها",
    lead: "طقس بيوي الآن، والساعات الـ24 القادمة، والأسبوع، والطقس حيث يعيش أهل بيوي.",
    now: "الآن في بيوي",
    feels: "الإحساس الحراري",
    humidity: "الرطوبة",
    wind: "الرياح",
    rain: "مطر",
    next24: "الساعات الـ24 القادمة",
    week: "هذا الأسبوع",
    today: "اليوم",
    sunrise: "الشروق",
    sunset: "الغروب",
    uv: "قوة الشمس (UV)",
    uvLevel: { low: "منخفضة", moderate: "متوسطة", high: "عالية: الظل وقت الظهيرة", very_high: "عالية جدًا: ابقَ في الظل وقت الظهيرة", extreme: "شديدة: تجنّب شمس الظهيرة" },
    world: "حيث يعيش أهل بيوي",
    worldLine: "طقس اليوم في الخليج ومكة وأفريقيا وبريطانيا وأمريكا الشمالية.",
    high: "العظمى",
    low: "الصغرى",
    air: "الهواء",
    times: "الوقت عندهم، ووقت مناسب للاتصال",
    airLink: "جودة الهواء في بيوي",
    source: "توقعات من نماذج طقس عامة، تُحدَّث كل نصف ساعة.",
    unavailable: "الطقس غير متاح الآن. يرجى النظر مرة أخرى بعد قليل.",
    worldUnavailable: "الطقس في الخارج غير متاح الآن.",
    guide: {
      title: "كيف تقرأ صفحة الطقس",
      steps: [
        "في الأعلى: طقس بيوي الآن، ومدى الإحساس بالحرارة.",
        "اسحب الساعات جانبًا لترى الساعات الـ24 القادمة واحتمال المطر.",
        "يعرض هذا الأسبوع درجتي العظمى والصغرى لكل يوم واحتمال المطر.",
        "في الأسفل: طقس اليوم في المدن التي يعيش ويعمل فيها أهل بيوي.",
      ],
    },
  },
};

/** "2026-12-10T14:00" → "2 pm", as the namaz times are written everywhere on the site. */
export function hourLabel(iso: string): string {
  const h = Number(iso.slice(11, 13));
  if (!Number.isFinite(h)) return iso;
  return `${h % 12 || 12} ${h < 12 ? "am" : "pm"}`;
}

/** "06:58" → "6:58 am". */
export function clockLabel(hhmm: string): string {
  const m = /^(\d{1,2}):(\d{2})/.exec(hhmm);
  if (!m) return hhmm;
  const h = Number(m[1]);
  return `${h % 12 || 12}:${m[2]} ${h < 12 ? "am" : "pm"}`;
}
