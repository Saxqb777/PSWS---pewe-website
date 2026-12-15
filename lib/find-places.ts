import type { Lang } from "@/lib/lang";
import { PLACES_NAV, type PlaceKey } from "@/lib/nav";
import { YOJANAS } from "@/lib/yojana";
import { WADIS } from "@/lib/wadis";

/**
 * Every place on the site that someone might be looking for, with the words
 * people use for it in the five languages (and the way the village types
 * them: "sona", "kanda", "naukri"). The search box first matches these on the
 * phone, so the usual questions get an answer at once, with no internet wait.
 */

export interface FindPlace {
  id: string;
  href: string;
  /** shown on the result button */
  name: Record<Lang, string>;
  /** what is there, for the smarter search on the server */
  about: string;
  /** words that point here, lower case; any script */
  words: string[];
}

const nav = (k: PlaceKey) => ({ href: PLACES_NAV[k].href, name: PLACES_NAV[k].name });
const N = (en: string, hn: string, hi: string, mr: string, ur: string, ar: string): Record<Lang, string> => ({ en, hn, hi, mr, ur, ar });

/** The names people use for each scheme, so "ladki bahin" or "kisan ka paisa" finds it. */
const YOJANA_WORDS: Record<string, string[]> = {
  "sanjay-gandhi-niradhar": ["sanjay gandhi", "niradhar", "widow pension", "vidhwa pension", "divyang pension", "disabled pension", "संजय गांधी", "निराधार"],
  "shravanbal-pension": ["shravanbal", "shravan bal", "old age pension", "budhapa pension", "senior pension", "श्रावणबाळ", "वृद्धापकाळ"],
  "indira-gandhi-pensions": ["indira gandhi pension", "old age pension", "widow pension", "nsap", "family benefit", "इंदिरा गांधी"],
  "pmay-gramin": ["pm awas", "awas yojana", "gharkul", "ghar yojana", "pmay", "house scheme", "pakka ghar", "आवास योजना", "घरकुल"],
  "pm-kisan": ["pm kisan", "pm-kisan", "kisan samman", "kisan ka paisa", "6000", "farmer money", "किसान सन्मान", "पीएम किसान"],
  "namo-shetkari": ["namo shetkari", "shetkari", "farmer scheme maharashtra", "नमो शेतकरी"],
  "pm-fasal-bima": ["fasal bima", "crop insurance", "pik vima", "mango insurance", "पीक विमा", "फसल बीमा"],
  "ladki-bahin": ["ladki bahin", "ladki behen", "majhi ladki bahin", "1500", "लाडकी बहीण"],
  "lek-ladki": ["lek ladki", "girl child scheme", "beti scheme", "लेक लाडकी"],
  "pm-matru-vandana": ["matru vandana", "pregnancy scheme", "pregnant", "maternity", "मातृ वंदना"],
  "mahadbt-scholarships": ["mahadbt", "maha dbt", "scholarship", "college fees", "शिष्यवृत्ती", "महाडीबीटी"],
  "nsp-minority-scholarships": ["minority scholarship", "nsp", "national scholarship", "muslim scholarship", "अल्पसंख्याक शिष्यवृत्ती"],
  "health-cover": ["ayushman", "ayushman card", "jan arogya", "mahatma phule", "jeevandayee", "health card", "free treatment", "hospital scheme", "आयुष्मान", "जन आरोग्य"],
  "e-shram": ["e-shram", "eshram", "shram card", "labour card", "majdoor card", "ई-श्रम"],
  "pm-ujjwala": ["ujjwala", "gas connection", "lpg", "cylinder subsidy", "उज्ज्वला", "गॅस"],
  "jan-suraksha": ["jeevan jyoti", "suraksha bima", "pmjjby", "pmsby", "atal pension", "436", "20 rupees insurance", "जीवन ज्योती", "सुरक्षा विमा"],
  "rural-job-card": ["job card", "nrega", "mgnrega", "rozgar", "rojgar hami", "रोजगार हमी", "जॉब कार्ड"],
  "pm-vishwakarma": ["vishwakarma", "artisan", "karigar", "tailor scheme", "carpenter", "विश्वकर्मा"],
  "aaple-sarkar-certificates": ["aaple sarkar", "aapale sarkar", "income certificate", "domicile", "caste certificate", "uttapanna dakhla", "certificate", "आपले सरकार", "उत्पन्न दाखला", "जातीचा दाखला"],
  "pm-matsya-sampada": ["matsya sampada", "fisherman scheme", "fishing scheme", "boat subsidy", "machhimar", "मत्स्य संपदा", "मच्छीमार"],
};

export const FIND_PLACES: FindPlace[] = [
  { id: "namaz", ...nav("namaz"), about: "Today's namaz times in Pewe, the next namaz, jamaat times, sunrise, Ramadan sehri and iftar", words: ["namaz", "namaaz", "prayer", "salah", "salat", "fajr", "zuhr", "zohar", "asr", "maghrib", "isha", "azan", "azaan", "jamaat", "jumma", "jumuah", "sehri", "sahri", "iftar", "roza", "ramzan", "ramadan", "sunrise", "नमाज़", "नमाज", "अज़ान", "इफ़्तार", "सेहरी", "نماز", "اذان", "افطار", "سحری", "روزہ", "رمضان", "صلاة", "الصلاة", "مواقيت الصلاة", "الفجر", "الظهر", "العصر", "المغرب", "العشاء", "أذان", "الأذان", "الجماعة", "الجمعة", "سحور", "السحور", "إفطار", "الإفطار", "صيام", "الشروق"] },
  { id: "quran", ...nav("quran"), about: "Listen to and read the Quran, with translation; saved surahs for no internet", words: ["quran", "koran", "quraan", "surah", "sura", "ayat", "tilawat", "yasin", "yaseen", "fatiha", "क़ुरआन", "कुरआन", "قرآن", "سورہ", "تلاوت", "القرآن", "سورة", "تلاوة", "يس", "الفاتحة"] },
  { id: "bus", ...nav("bus"), about: "ST bus (Lal Pari) times from Pewe to Guhagar, Chiplun, Pangari, and back", words: ["bus", "st bus", "lal pari", "laal pari", "st", "msrtc", "timing", "time table", "timetable", "guhagar bus", "chiplun bus", "pangari", "tali", "बस", "एसटी", "लाल परी", "बस टाइम", "بس", "ایس ٹی", "حافلة", "باص", "مواعيد الحافلة"] },
  { id: "travel", href: "/travel", name: N("Train, bus, flight", "Train, bus, flight", "ट्रेन, बस, फ़्लाइट", "ट्रेन, बस, विमान", "ٹرین، بس، فلائٹ", "قطار، حافلة، طيران"), about: "Booking: Konkan Railway trains, Mumbai to Konkan private buses (Borivali to Guhagar), flights to the Gulf, Ola, Uber, Rapido", words: ["train", "railway", "konkan railway", "irctc", "ticket", "booking", "book", "pnr", "flight", "plane", "air india", "indigo", "airport", "dubai flight", "mumbai bus", "borivali", "sleeper", "ac bus", "redbus", "ola", "uber", "rapido", "ट्रेन", "रेल", "टिकट", "फ़्लाइट", "विमान", "रेल्वे", "ٹرین", "ٹکٹ", "فلائٹ", "ہوائی", "قطار", "تذكرة", "حجز", "طيران", "رحلة", "مطار"] },
  { id: "transport", ...nav("transport"), about: "Vehicles run by Pewe people: taxi, tempo, rickshaw and trips anywhere in India; the driving school and RTO work; with Call and WhatsApp", words: ["transport", "taxi", "rickshaw", "riksha", "tempo", "jeep", "gaadi", "vehicle", "car hire", "khalid", "driving school", "rto", "licence", "license", "टैक्सी", "टॅक्सी", "रिक्शा", "रिक्षा", "टेम्पो", "गाड़ी", "गाडी", "वाहन", "ٹیکسی", "رکشہ", "ٹیمپو", "گاڑی", "تاكسي", "سيارة أجرة", "ريكشا", "سيارة", "مدرسة القيادة", "رخصة"] },
  { id: "rates", ...nav("rates"), about: "Today's dirham, riyal, dollar rates in rupees, gold and silver, petrol, diesel, CNG, LPG, vegetables, fish, chicken, mutton, eggs, groceries and cooking oil (rice, atta, dal, sugar, milk, tea), and a money calculator", words: ["rate", "rates", "oil", "tel", "tael", "groundnut", "sunflower", "rice", "chawal", "tandul", "atta", "aata", "dal", "daal", "sugar", "cheeni", "sakhar", "milk", "doodh", "dudh", "tea", "chai", "kirana", "grocery", "groceries", "rawas", "boneless", "bhav", "bhaav", "price", "dirham", "aed", "riyal", "sar", "dollar", "usd", "euro", "pound", "currency", "exchange", "gold", "sona", "silver", "chandi", "chaandi", "tola", "petrol", "diesel", "cng", "lpg", "gas", "cylinder", "onion", "kanda", "pyaz", "tomato", "tamatar", "potato", "aloo", "batata", "vegetable", "sabzi", "bhaji", "fish", "machhi", "machli", "pomfret", "surmai", "bangda", "prawns", "chicken", "murgi", "mutton", "gosht", "egg", "anda", "paisa bhejna", "send money", "भाव", "सोना", "चाँदी", "दिरहम", "रियाल", "पेट्रोल", "प्याज़", "कांदा", "सोने", "मटण", "मासे", "بھاؤ", "سونا", "چاندی", "درہم", "ریال", "پیٹرول", "سعر", "أسعار", "درهم", "ريال", "دولار", "ذهب", "فضة", "بنزين", "ديزل", "بصل", "طماطم", "خضار", "سمك", "دجاج", "ضأن", "بيض", "أرز", "سكر", "حليب", "شاي", "زيت"] },
  { id: "rates-calc", href: "/rates#calculator", name: N("Money calculator", "Paisa calculator", "पैसा कैलकुलेटर", "पैसे कॅल्क्युलेटर", "رقم کیلکولیٹر", "حاسبة المال"), about: "Convert dirham, riyal, dollar to rupees and back; gold and silver value", words: ["convert", "conversion", "calculator", "how much rupees", "kitne rupaye", "dirham to rupee", "aed to inr", "रुपये में", "روپے میں", "تحويل", "حاسبة", "كم روبية", "درهم إلى روبية"] },
  { id: "gulf", href: "/logistics/live", name: N("Live: Gulf & Shipping", "Live: Gulf aur shipping", "लाइव: खाड़ी और शिपिंग", "लाइव्ह: आखात आणि शिपिंग", "لائیو: خلیج اور شپنگ", "مباشر: الخليج والشحن"), about: "Live in Shipping & Clearance (it was Gulf & Shipping): the Strait of Hormuz first (ships against normal, ships waiting, the seas, serious news) for families with someone in the Gulf, then the shipping desk below it (see shipping); its World clock tab has the time in Dubai, Riyadh, Doha", words: ["gulf", "hormuz", "gulf and shipping", "gulf shipping", "dubai", "uae", "saudi", "riyadh", "qatar", "doha", "oman", "muscat", "kuwait", "bahrain", "war", "ships", "red sea", "iran", "khaadi", "khaleej", "खाड़ी", "दुबई", "सऊदी", "आखात", "خلیج", "دبئی", "سعودی", "الخليج", "هرمز", "دبي", "الإمارات", "السعودية", "الرياض", "قطر", "الدوحة", "عمان", "مسقط", "الكويت", "البحرين", "سفن", "البحر الأحمر", "إيران"] },
  { id: "world", href: "/world", name: N("World clock and call planner", "Duniya ki ghadi", "दुनिया की घड़ी", "जगाचे घड्याळ", "دنیا کی گھڑی", "ساعة العالم ووقت الاتصال"), about: "The time now in Dubai, Riyadh, London, New York and more, and the good time to call home", words: ["time in", "what time", "kitne baje", "clock", "world clock", "call time", "time difference", "ghadi", "घड़ी", "समय", "वेळ", "گھڑی", "وقت", "الساعة", "كم الساعة", "الوقت", "فرق التوقيت"] },
  { id: "holidays", ...nav("holidays"), about: "Bank holidays, Maharashtra holidays, Ramadan and Eid dates, the Marathi panchang", words: ["holiday", "chhutti", "bank holiday", "bank band", "bank closed", "eid", "diwali", "festival", "tyohar", "calendar", "panchang", "kalnirnay", "saturday", "छुट्टी", "बैंक", "त्योहार", "सुट्टी", "सण", "پنچانگ", "چھٹی", "عید", "عطلة", "إجازة", "عيد", "التقويم", "البنك مغلق"] },
  { id: "board", ...nav("board"), about: "Pewe's notice board: deaths and janaza, marriages, functions, jobs, things lost and found, sale, schemes, blood donors, village work needed", words: ["notice", "board", "post", "death", "janaza", "inteqal", "funeral", "khabar", "announcement", "elaan", "job", "naukri", "vacancy", "lost", "found", "sale", "bechna", "kharidna", "scheme", "scholarship", "blood", "khoon", "सूचना", "जनाज़ा", "नौकरी", "निधन", "नोकरी", "نوٹس", "جنازہ", "نوکری", "انتقال", "إعلانات", "وفاة", "جنازة", "وظيفة", "مفقود", "للبيع", "تبرع بالدم"] },
  { id: "marriages", href: "/board/marriages", name: N("Marriage dates", "Shaadi ki tareekhen", "शादी की तारीख़ें", "लग्नाच्या तारखा", "شادی کی تاریخیں", "تواريخ الأعراس"), about: "Which dates already have a marriage in Pewe, and putting up a marriage date", words: ["marriage", "shaadi", "shadi", "nikah", "wedding", "date free", "lagna", "लग्न", "शादी", "निकाह", "شادی", "نکاح", "زواج", "عرس", "نكاح", "زفاف"] },
  { id: "send", href: "/board/send", name: N("Put up a post", "Post daaliye", "पोस्ट डालिए", "पोस्ट टाका", "پوسٹ ڈالیں", "انشر منشورًا"), about: "Send a notice to the board: a death, a marriage, a function, a job, lost and found; one committee member approves", words: ["put up", "post daalna", "add post", "send notice", "announce", "advertise", "ad", "पोस्ट", "پوسٹ", "انشر", "منشور", "إعلان"] },
  { id: "numbers", ...nav("numbers"), about: "Important phone numbers for Pewe with Call and WhatsApp: gram panchayat, doctor, police patil, post, electricity, transport, shops; emergency 108, 112, 101", words: ["number", "phone", "contact", "call", "doctor", "hospital", "ambulance", "108", "112", "101", "police", "fire", "electricity", "light bill", "msedcl", "mahavitaran", "panchayat", "talathi", "post office", "plumber", "electrician", "carpenter", "rickshaw", "नंबर", "डॉक्टर", "पुलिस", "बिजली", "نمبر", "ڈاکٹر", "پولیس", "بجلی", "رقم", "هاتف", "اتصال", "طبيب", "مستشفى", "إسعاف", "شرطة", "كهرباء"] },
  { id: "business", ...nav("business"), about: "Businesses run by Pewe people, in Pewe, Guhagar, Chiplun, Mumbai, the rest of India and abroad: shops, services and trades, with Call and WhatsApp; put up your own business", words: ["business", "businesses", "kaarobaar", "karobar", "karobaar", "kaarobar", "vyavsay", "vyapar", "vyapaar", "dhanda", "dhandha", "dukaan", "dukan", "shops", "pewe business", "apna business", "कारोबार", "व्यवसाय", "व्यापार", "धंदा", "दुकानें", "کاروبار", "دکانیں", "تجارة", "أعمال", "محل", "محلات", "دكان"] },
  { id: "work", ...nav("work"), about: "Tell the committee about village work needed: a road light out, water supply, a broken road, a drain or gutter, cleaning, a repair", words: ["complaint", "shikayat", "repair", "marammat", "gutter", "nali", "drain", "safai", "kachra", "cleaning", "light kharab", "street light kharab", "road kharab", "paani nahi", "village work", "gaon ka kaam", "शिकायत", "मरम्मत", "दुरुस्ती", "गटार", "नाली", "सफाई", "کچرا", "شکایت", "مرمت", "صفائی", "شكوى", "إصلاح", "صيانة", "تنظيف", "قمامة", "مجاري"] },
  { id: "request", ...nav("request"), about: "Ask the Society for help: hospital bill, school or college fees, monthly stipend, livelihood, emergency; anyone can ask, the office rings back", words: ["help", "madad", "madat", "hospital bill", "treatment", "ilaaj", "fees", "school fees", "college fees", "stipend", "loan", "emergency", "aafat", "poor", "garib", "zakat chahiye", "मदद", "इलाज", "फ़ीस", "मदत", "مدد", "علاج", "فیس", "مساعدة", "رسوم", "رسوم المدرسة", "قرض", "طوارئ"] },
  { id: "give", ...nav("give"), about: "Donate Zakat, donation (atiya) or village work to PSWS by UPI, GPay, PhonePe, bank transfer, cheque or cash; receipts", words: ["donate", "donation", "daan", "atiya", "zakat dena", "give zakat", "pay zakat", "upi", "gpay", "phonepe", "bank details", "account number", "ifsc", "receipt", "raseed", "sadqa", "sadaqah", "दान", "ज़कात देना", "देणगी", "عطیہ", "زکوٰۃ دینا", "صدقہ", "تبرع", "تبرعات", "إخراج الزكاة", "صدقة", "إيصال"] },
  { id: "zakat", ...nav("zakat"), about: "Zakat calculator: gold, silver, cash, bank, business; nisab by silver or gold; how much Zakat is due", words: ["zakat", "zakaat", "nisab", "calculate", "hisaab", "kitni zakat", "how much zakat", "ज़कात", "जकात", "زکوٰۃ", "زکات", "نصاب", "زكاة", "الزكاة", "النصاب", "كم الزكاة"] },
  { id: "news", ...nav("news"), about: "Pewe news from the board, Guhagar and Ratnagiri highlights, and the newspapers: Times of India, Inquilab, Kokan Katta, Lokmat, Sakal", words: ["news", "khabar", "akhbar", "newspaper", "paper", "guhagar news", "ratnagiri news", "kokan", "konkan news", "times of india", "inquilab", "lokmat", "sakal", "pudhari", "ख़बर", "अख़बार", "बातमी", "वर्तमानपत्र", "خبر", "اخبار", "أخبار", "جريدة", "صحيفة"] },
  { id: "social", href: "/social", name: N("Social media", "Social media", "सोशल मीडिया", "सोशल मीडिया", "سوشل میڈیا", "وسائل التواصل الاجتماعي"), about: "PSWS WhatsApp group, Facebook page, YouTube videos, Pewe's own pages and groups", words: ["whatsapp group", "facebook", "youtube", "instagram", "video", "social", "group join", "follow", "व्हाट्सएप", "फ़ेसबुक", "واٹس ایپ", "فیس بک", "واتساب", "فيسبوك", "يوتيوب", "انستغرام"] },
  { id: "chat", href: "/chat", name: N("Pewe chat", "Pewe chat", "पेवे चैट", "पेवे चॅट", "پیوے چیٹ", "دردشة بيوي"), about: "Pewe's open chat: talk with everyone, with rules and moderators", words: ["chat", "baat", "baatein", "gupshup", "talk", "discussion", "चैट", "बात", "गप्पा", "چیٹ", "بات", "دردشة", "محادثة"] },
  { id: "cricket", ...nav("cricket"), about: "Today's cricket matches, India's next match, live scores, guess the winner, Pewe tournaments, and the big football news (no football scores)", words: ["cricket", "football", "footbal", "futbol", "soccer", "fifa", "premier league", "champions league", "real madrid", "barcelona", "messi", "ronaldo", "फ़ुटबॉल", "फुटबॉल", "فٹبال", "فٹ بال", "match", "score", "india match", "ipl", "world cup", "tournament", "क्रिकेट", "मैच", "سکور", "کرکٹ", "میچ", "كريكيت", "كرة القدم", "مباراة", "كأس العالم"] },
  { id: "music", ...nav("music"), about: "Live radio (Akashvani, Vividh Bharati) and songs: driver songs, jhankar, Bollywood", words: ["music", "song", "gaana", "gaane", "radio", "akashvani", "vividh bharati", "fm", "bollywood", "jhankar", "गाना", "रेडियो", "गाणी", "گانا", "ریڈیو", "أغاني", "أغنية", "راديو", "إذاعة"] },
  { id: "learn", ...nav("learn"), about: "Learn English and Arabic words with sound, games for children, school books", words: ["learn", "seekhna", "english", "arabic", "words", "children", "bachche", "school book", "study", "padhai", "सीखना", "अंग्रेज़ी", "शिका", "سیکھنا", "انگریزی", "عربی", "تعلم", "الإنجليزية", "العربية", "أطفال", "دراسة"] },
  { id: "history", ...nav("history"), about: "History of Pewe from the 1497 royal grant (firman), Dabhol port, the Portuguese, Shivaji, the British, the bus and the light", words: ["history", "itihas", "tareekh", "old", "1497", "firman", "grant", "dabhol", "purana", "इतिहास", "तारीख़", "تاریخ", "فرمان", "تاريخ", "التاريخ"] },
  { id: "property", ...nav("property"), about: "Property and land: guntha, acre, square feet converters, plot calculator, land and flat rates near Pewe and in Mumbai", words: ["property", "land", "zameen", "jameen", "guntha", "acre", "sq ft", "square feet", "plot", "flat", "house price", "ghar", "rate per sq ft", "ज़मीन", "गुंठा", "जमीन", "زمین", "پلاٹ", "أرض", "عقار", "قطعة أرض", "شقة", "قدم مربع"] },
  {
    id: "wadi",
    href: "/panchayat#wadi",
    name: N("Find your wadi", "Apni wadi", "अपनी वाडी", "तुमची वाडी", "اپنی واڑی", "حيّك (الوادي)"),
    about: `Every wadi and mohalla of Pewe and its Gram Panchayat: ${WADIS.map((w) => w.en).join(", ")}`,
    words: ["wadi", "vadi", "mohalla", "ward", "वाडी", "मोहल्ला", "واڑی", "محلہ", ...WADIS.flatMap((w) => [w.en.toLowerCase(), w.mr]), "حي", "واري", "وادي", "محلة"],
  },
  {
    id: "rti",
    href: "/panchayat#rti",
    name: N("RTI: Right to Information", "RTI: Soochna ka Adhikaar", "सूचना का अधिकार (RTI)", "माहितीचा अधिकार (RTI)", "حقِ معلومات (RTI)", "حق الحصول على المعلومات (RTI)"),
    about: "How to use the Right to Information Act 2005 with the Gram Panchayat: the RTI application, ₹10 fee, 30 days, first appeal at Panchayat Samiti Guhagar, second appeal to the State Information Commission Konkan bench; ready RTI and appeal letters",
    words: ["rti", "right to information", "rti application", "first appeal", "second appeal", "appeal", "information commission", "pio", "soochna adhikar", "माहितीचा अधिकार", "माहिती अधिकार", "सूचना का अधिकार", "अपील", "حق معلومات", "اپیل", "حق المعلومات", "طلب معلومات", "استئناف"],
  },
  {
    id: "shares",
    href: "/rates#shares",
    name: N("Shares and crypto", "Share aur crypto", "शेयर और क्रिप्टो", "शेअर आणि क्रिप्टो", "شیئر اور کرپٹو", "الأسهم والعملات الرقمية"),
    about: "Sensex and Nifty, and the US's Nasdaq, Dow Jones and S&P 500, the last price; Bitcoin, Ethereum, Tether, BNB, Solana and XRP in rupees with the 24 hour change. Prices only, not advice",
    words: ["sensex", "nifty", "share", "shares", "share market", "stock", "stock market", "crypto", "bitcoin", "btc", "ethereum", "usdt", "nasdaq", "dow", "dow jones", "s&p", "s&p 500", "sp500", "us market", "american market", "wall street", "नैस्डैक", "शेयर", "सेंसेक्स", "निफ्टी", "शेअर बाजार", "क्रिप्टो", "बिटकॉइन", "شیئر", "کرپٹو", "بٹ کوائن", "أسهم", "سوق الأسهم", "عملات رقمية", "بيتكوين"],
  },
  {
    id: "shipping",
    href: "/logistics",
    name: N("Shipping & Clearance", "Shipping aur clearance", "शिपिंग और क्लीयरेंस", "शिपिंग आणि क्लिअरन्स", "شپنگ اور کلیئرنس", "الشحن والتخليص"),
    about: "Shipping & Clearance, the PSWS Global Shipping & Logistics Knowledge Centre: 250 numbered topics in 12 sections (start here, shipping and transport, Incoterms and trade, documents, customs and duty, special cargo, warehouse and 3PL, costs and buying, operations, technology and green, rules and standards), 20 country guides (UAE, Saudi Arabia, Oman, Qatar, Kuwait, Bahrain, India, Bangladesh, Pakistan, EU, Türkiye, USA, Canada, China, Indonesia, Malaysia, Singapore, Australia, Egypt, Africa) with their official sites, about 280 short forms, official links and a search. Live has the shipping desk under the Hormuz watch: this week's bunker fuel (VLSFO, HSFO, MGO at Singapore, Fujairah, Rotterdam), the container index and sea freight from Nhava Sheva to Jebel Ali, Dammam, Jeddah, Hamad, Kuwait, Sohar and Bahrain, live Brent and US crude, shipping shares, the dollar and dirham in rupees. Tools: how many boxes fit in a container, Dubai duty and VAT (landed cost), sea freight for a load, a route map with days at sea, the containers drawn to scale",
    words: ["shipping", "cargo", "container", "freight", "customs", "custom", "customs clearance", "clearance", "export", "import", "bill of lading", "bill of entry", "shipping bill", "icegate", "iec", "cha", "jebel ali", "nhava sheva", "gri", "vlsfo", "incoterms", "fob", "cif", "bunker", "bunker price", "bunker rate", "hsfo", "mgo", "fujairah", "baf", "thc", "freight rate", "dubai customs", "dubai clearance", "uae customs", "cepa", "certificate of origin", "dammam", "jeddah", "doha", "kuwait", "oman", "bahrain", "free zone", "jafza", "acronym", "short form", "abbreviation", "brent", "crude", "crude oil", "landed cost", "cbm", "container calculator", "sea route", "logistics", "logistic", "supply chain", "warehouse", "3pl", "dangerous goods", "hs code", "vgm", "demurrage", "detention", "letter of credit", "isf", "eori", "zatca", "fasah", "saber", "landed", "freight forwarder", "forwarder", "nvocc", "customs broker", "clearing agent", "लॉजिस्टिक्स", "گودام", "لاجسٹکس", "शिपिंग", "कंटेनर", "कस्टम", "निर्यात", "आयात", "बंकर", "दुबई कस्टम", "شپنگ", "کنٹینر", "کسٹم", "بنکر", "دبئی کسٹم", "شحن", "حاوية", "جمارك", "تخليص", "تصدير", "استيراد", "بوليصة الشحن", "جبل علي", "لوجستيات", "مستودع"],
  },
  { id: "panchayat", ...nav("panchayat"), about: "Pewe Gram Panchayat (Peve), Taluka Guhagar, LGD code 187734: villages Pewe and Kharyachakond, census 2011 people and households, how to check the Panchayat plan and funds on eGramSwaraj, government links, and ready letters to the Panchayat: complaint, request, RTI application, reminder", words: ["panchayat", "gram panchayat", "grampanchayat", "sarpanch", "gram sevak", "gramsevak", "rti", "right to information", "complaint letter", "arji", "application", "egramswaraj", "panchayat fund", "census", "population", "ग्रामपंचायत", "ग्राम पंचायत", "पंचायत", "सरपंच", "ग्रामसेवक", "तक्रार", "माहिती अधिकार", "پنچایت", "سرپنچ", "بانتشايات", "سربانتش"] },
  { id: "docs", ...nav("docs"), about: "Free document tools on your phone: photos to PDF, join PDFs, arrange or split pages, make a file smaller (100 KB, 200 KB, 1 MB), form photo and signature to size, PDF to photos, lock or unlock a PDF, send on WhatsApp. Files stay on the phone.", words: ["pdf", "photo to pdf", "scan", "merge pdf", "join pdf", "split pdf", "compress", "reduce size", "kb", "resize photo", "passport photo", "signature", "sign", "form photo", "lock pdf", "unlock pdf", "password", "jpg", "दस्तावेज़", "फ़ोटो", "हस्ताक्षर", "कागदपत्र", "सही", "پی ڈی ایف", "دستخط", "دستاویز", "مستند", "صورة", "توقيع", "تصغير الحجم"] },
  { id: "yojana", ...nav("yojana"), about: "Sarkari yojana: government schemes for Pewe families with who can get them, what you get, papers and where to apply: pensions, PM-KISAN, Namo Shetkari, crop insurance, Ladki Bahin, Lek Ladki, PM Awas, Ujjwala gas, scholarships, Ayushman health card, e-Shram, job card, PM Vishwakarma, certificates, fishing", words: ["yojana", "sarkari yojana", "government scheme", "scheme", "sarkari", "subsidy", "pension", "scholarship", "certificate", "dakhla", "आवास", "योजना", "सरकारी योजना", "पेन्शन", "शिष्यवृत्ती", "दाखला", "یوجنا", "اسکیم", "پنشن", "اسکالرشپ", "مخطط حكومي", "خطة حكومية", "معاش", "منحة دراسية", "شهادة"] },
  ...YOJANAS.map((y) => ({
    id: `yojana-${y.id}`,
    href: `/yojana#${y.id}`,
    name: N(y.en, y.en, y.mr, y.mr, y.en, y.en),
    about: `${y.en}: ${y.who} ${y.gets}`.slice(0, 400),
    words: YOJANA_WORDS[y.id] ?? [],
  })),
  { id: "food", ...nav("food"), about: "Kokani khana: what to cook today (breakfast, lunch, evening chai, dinner), a meal idea for every day of the week, and Kokani dishes like ghavan, amboli, fish saalan, dalcha, satpadi, kharvas, sheer khurma", words: ["food", "khana", "kokani khana", "konkani food", "menu", "today menu", "aaj kya banaye", "recipe", "dish", "nashta", "breakfast", "lunch", "dinner", "ghavan", "amboli", "bhakri", "saalan", "fish curry", "biryani", "dalcha", "satpadi", "kharvas", "sheer khurma", "खाना", "जेवण", "पदार्थ", "کھانا", "پکوان", "طعام", "أكل", "طبخ", "وصفة", "فطور", "غداء", "عشاء", "برياني"] },
  { id: "walk", ...nav("walk"), about: "Walk & Fitness: count steps, distance and calories walked, daily goal, streak; gentle daily exercises with a timer (no equipment, knee-friendly, for elders: neck turns, shoulder rolls, ankle circles, leg straightening, wall push-ups, sit to stand, heel raises, deep breathing); walk together in groups with a leaderboard; walker of the month", words: ["walk", "steps", "kadam", "walking", "exercise", "exercises", "health", "chalna", "fitness", "fit", "kasrat", "vyayam", "vyaayam", "workout", "stretch", "stretching", "calorie", "calories", "kcal", "knee pain", "ghutna", "ghutne ka dard", "elders exercise", "old age exercise", "sehat", "sehat ke liye", "breathing", "saans","सैर", "कदम", "चालणे", "कसरत", "व्यायाम", "फ़िटनेस", "फिटनेस", "कैलोरी", "कॅलरी", "घुटना", "सेहत", "سیر", "قدم", "ورزش", "فٹنس", "کیلوری", "صحت", "مشي", "خطوات", "رياضة", "لياقة", "تمارين", "سعرات", "صحة", "ألم الركبة"] },
  { id: "card", ...nav("card"), about: "Ask for a PSWS business card (visiting card) with your name, work and phone, in English and Marathi", words: ["pewe card", "business card", "visiting card", "card", "my card", "पेवे कार्ड", "پیوے کارڈ", "व्हिजिटिंग कार्ड", "कार्ड", "کارڈ", "بطاقة", "بطاقة عمل", "كرت"] },
  { id: "about", ...nav("about"), about: "About PSWS: the trust, registration, the elected committee and office bearers, the committee chart, contact and address", words: ["about", "psws", "society", "trust", "committee", "president", "secretary", "treasurer", "members", "office", "address", "contact office", "registration", "कमेटी", "समिती", "अध्यक्ष", "کمیٹی", "صدر", "الجمعية", "اللجنة", "الرئيس", "العنوان"] },
  { id: "committee", href: "/about#committee", name: N("The committee", "Committee", "कमेटी", "समिती", "کمیٹی", "اللجنة"), about: "The management committee: president, general secretary, treasurer, heads of the Zakat, Development and Advisory committees, the members, as a chart", words: ["committee chart", "organogram", "organization chart", "who is president", "office bearers", "management committee"] },
  { id: "works", ...nav("works"), about: "Village works since 2015: water supply, community building, roads, street lights, boundary walls, wells; and the Society's accounts", words: ["work", "kaam", "water", "paani", "road", "sadak", "street light", "well", "kuan", "development", "projects", "काम", "पानी", "सड़क", "پانی", "سڑک", "ماء", "مياه", "طريق", "بئر", "مشاريع"] },
  { id: "accounts", href: "/accounts", name: N("Accounts", "Hisaab", "हिसाब", "हिशोब", "حساب", "الحسابات"), about: "The Society's accounts: what went out, by head, audited statements", words: ["accounts", "hisaab", "hisab", "audit", "statement", "where money went", "expenses", "kharcha", "हिसाब", "हिशोब", "حساب", "حسابات", "تدقيق", "مصاريف"] },
  { id: "members", ...nav("members"), about: "Members sign in with Google to see the Pewe account (balance, money received and given out); the committee signs in to the office", words: ["login", "sign in", "member", "portal", "passbook", "password", "लॉगिन", "لاگ ان", "تسجيل الدخول", "عضو"] },
  { id: "village", ...nav("village"), about: "Pewe in 3D: a living model of the village with a tour", words: ["3d", "map", "village map", "naksha", "tour", "नक्शा", "نقشہ", "خريطة", "جولة"] },
  { id: "weather", ...nav("weather"), about: "Weather in Pewe now, the next 24 hours and the week (rain chance, sunrise, sunset, UV), and today's weather in Dubai, Abu Dhabi, Riyadh, Jeddah, Makkah, Doha, Muscat, Kuwait, Bahrain, Dar es Salaam, Kigali, London, New York, Toronto", words: ["weather", "mausam", "rain", "baarish", "paus", "temperature", "garmi", "thand", "forecast", "dubai weather", "riyadh weather", "मौसम", "बारिश", "हवामान", "पाऊस", "موسم", "بارش", "الطقس", "طقس", "مطر", "حرارة"] },
  { id: "air", ...nav("air"), about: "Air quality in Pewe on India's AQI scale: today's level, what it means for health, the last 24 hours and tomorrow", words: ["air", "aqi", "air quality", "pollution", "hawa", "dhool", "dust", "smog", "pradushan", "हवा", "प्रदूषण", "धूल", "हवेची गुणवत्ता", "प्रदूषण", "ہوا", "آلودگی", "الهواء", "جودة الهواء", "تلوث", "غبار"] },
];

const clean = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[?!.,;:'"()\[\]{}|/\\+*_=<>~`@#$%^&-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * The places a question points to, best first, from the words alone: a word
 * of the question that is one of a place's words (or a phrase of the place
 * found in the question) counts; the longer the match, the more it counts.
 */
export function findLocally(q: string): { place: FindPlace; score: number }[] {
  const text = ` ${clean(q)} `;
  if (text.trim().length < 2) return [];
  const tokens = new Set(text.trim().split(" "));
  const out: { place: FindPlace; score: number }[] = [];
  for (const place of FIND_PLACES) {
    let score = 0;
    for (const w of place.words) {
      const word = clean(w);
      if (!word) continue;
      if (word.includes(" ")) {
        if (text.includes(` ${word} `)) score += 3 + word.length / 6;
      } else if (tokens.has(word)) {
        score += 2 + word.length / 8;
      } else if (word.length >= 5 && [...tokens].some((t) => t.length >= 4 && (t.startsWith(word) || word.startsWith(t)))) {
        // "namazein", "rates", "zakaat": the start of the word is enough for longer words
        score += 1;
      }
    }
    if (clean(place.name.en) === text.trim()) score += 5;
    if (score > 0) out.push({ place, score });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 4);
}
