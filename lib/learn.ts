/**
 * The Learn page's words: everyday English and Arabic, each with its meaning
 * in the reader's language, a picture, and the way to say the Arabic in
 * Roman letters. And the children's games' words. No server code here.
 */

/** ar: for an Arabic reader the meaning is the Arabic word itself. */
type Meaning = { hn: string; hi: string; mr: string; ur: string; ar: string };

export interface Word {
  group: "greet" | "number" | "family" | "every";
  pic: string;
  en: string;
  ar: string;
  /** the Arabic in Roman letters, to read it out */
  say: string;
  m: Meaning;
}

const w = (group: Word["group"], pic: string, en: string, ar: string, say: string, hn: string, hi: string, mr: string, ur: string): Word => ({
  group,
  pic,
  en,
  ar,
  say,
  m: { hn, hi, mr, ur, ar },
});

export const WORDS: Word[] = [
  w("greet", "👋", "Hello", "مَرْحَبًا", "Marhaban", "Salaam, namaste", "नमस्ते", "नमस्कार", "سلام"),
  w("greet", "🕊️", "Peace be upon you", "السَّلَامُ عَلَيْكُمْ", "As-salamu alaykum", "Aap par salaamati ho", "आप पर सलामती हो", "तुमच्यावर शांती असो", "آپ پر سلامتی ہو"),
  w("greet", "🙏", "Thank you", "شُكْرًا", "Shukran", "Shukriya", "धन्यवाद", "धन्यवाद", "شکریہ"),
  w("greet", "✅", "Yes", "نَعَمْ", "Na'am", "Haan", "हाँ", "हो", "ہاں"),
  w("greet", "❌", "No", "لَا", "Laa", "Nahin", "नहीं", "नाही", "نہیں"),
  w("greet", "🤲", "Please", "مِنْ فَضْلِكَ", "Min fadlik", "Meharbani karke", "कृपया", "कृपया", "مہربانی کر کے"),
  w("greet", "😔", "Sorry", "آسِف", "Aasif", "Maaf kijiye", "माफ़ कीजिए", "माफ करा", "معاف کیجیے"),
  w("greet", "🌅", "Good morning", "صَبَاحُ الْخَيْرِ", "Sabah al-khayr", "Subah bakhair", "सुप्रभात", "सुप्रभात", "صبح بخیر"),
  w("greet", "❓", "How are you?", "كَيْفَ حَالُكَ؟", "Kayfa haaluk?", "Aap kaise hain?", "आप कैसे हैं?", "तुम्ही कसे आहात?", "آپ کیسے ہیں؟"),
  w("greet", "🙂", "I am fine", "أَنَا بِخَيْرٍ", "Ana bikhayr", "Main theek hoon", "मैं ठीक हूँ", "मी ठीक आहे", "میں ٹھیک ہوں"),
  w("greet", "📛", "My name is …", "اِسْمِي …", "Ismi …", "Mera naam … hai", "मेरा नाम … है", "माझे नाव … आहे", "میرا نام … ہے"),
  w("greet", "🤝", "Goodbye", "مَعَ السَّلَامَةِ", "Ma'a as-salamah", "Khuda hafiz", "अलविदा", "पुन्हा भेटू", "خدا حافظ"),
  w("number", "1", "One", "وَاحِد", "Waahid", "Ek", "एक", "एक", "ایک"),
  w("number", "2", "Two", "اِثْنَان", "Ithnaan", "Do", "दो", "दोन", "دو"),
  w("number", "3", "Three", "ثَلَاثَة", "Thalaatha", "Teen", "तीन", "तीन", "تین"),
  w("number", "4", "Four", "أَرْبَعَة", "Arba'a", "Chaar", "चार", "चार", "چار"),
  w("number", "5", "Five", "خَمْسَة", "Khamsa", "Paanch", "पाँच", "पाच", "پانچ"),
  w("number", "6", "Six", "سِتَّة", "Sitta", "Chhah", "छह", "सहा", "چھ"),
  w("number", "7", "Seven", "سَبْعَة", "Sab'a", "Saat", "सात", "सात", "سات"),
  w("number", "8", "Eight", "ثَمَانِيَة", "Thamaaniya", "Aath", "आठ", "आठ", "آٹھ"),
  w("number", "9", "Nine", "تِسْعَة", "Tis'a", "Nau", "नौ", "नऊ", "نو"),
  w("number", "10", "Ten", "عَشَرَة", "Ashara", "Das", "दस", "दहा", "دس"),
  w("family", "👩", "Mother", "أُمّ", "Umm", "Maa", "माँ", "आई", "ماں"),
  w("family", "👨", "Father", "أَب", "Ab", "Abba", "पिता", "वडील", "ابو"),
  w("family", "👦", "Brother", "أَخ", "Akh", "Bhai", "भाई", "भाऊ", "بھائی"),
  w("family", "👧", "Sister", "أُخْت", "Ukht", "Behen", "बहन", "बहीण", "بہن"),
  w("family", "🧑‍🤝‍🧑", "Friend", "صَدِيق", "Sadeeq", "Dost", "दोस्त", "मित्र", "دوست"),
  w("family", "🧑‍🏫", "Teacher", "مُعَلِّم", "Mu'allim", "Ustaad", "शिक्षक", "शिक्षक", "استاد"),
  w("every", "💧", "Water", "مَاء", "Maa'", "Paani", "पानी", "पाणी", "پانی"),
  w("every", "🍲", "Food", "طَعَام", "Ta'aam", "Khaana", "खाना", "जेवण", "کھانا"),
  w("every", "🍞", "Bread", "خُبْز", "Khubz", "Roti", "रोटी", "भाकरी", "روٹی"),
  w("every", "🏠", "House", "بَيْت", "Bayt", "Ghar", "घर", "घर", "گھر"),
  w("every", "🏫", "School", "مَدْرَسَة", "Madrasa", "School", "स्कूल", "शाळा", "اسکول"),
  w("every", "📖", "Book", "كِتَاب", "Kitaab", "Kitaab", "किताब", "पुस्तक", "کتاب"),
  w("every", "🖊️", "Pen", "قَلَم", "Qalam", "Qalam", "क़लम", "पेन", "قلم"),
  w("every", "☀️", "Sun", "شَمْس", "Shams", "Suraj", "सूरज", "सूर्य", "سورج"),
  w("every", "🌙", "Moon", "قَمَر", "Qamar", "Chaand", "चाँद", "चंद्र", "چاند"),
  w("every", "🌳", "Tree", "شَجَرَة", "Shajara", "Ped", "पेड़", "झाड", "درخت"),
];

/** The Arabic letters in order, with their names. */
export const ARABIC_LETTERS: [string, string][] = [
  ["ا", "Alif"], ["ب", "Baa"], ["ت", "Taa"], ["ث", "Thaa"], ["ج", "Jeem"], ["ح", "Haa"], ["خ", "Khaa"],
  ["د", "Daal"], ["ذ", "Dhaal"], ["ر", "Raa"], ["ز", "Zaay"], ["س", "Seen"], ["ش", "Sheen"], ["ص", "Saad"],
  ["ض", "Daad"], ["ط", "Taa"], ["ظ", "Dhaa"], ["ع", "Ayn"], ["غ", "Ghayn"], ["ف", "Faa"], ["ق", "Qaaf"],
  ["ك", "Kaaf"], ["ل", "Laam"], ["م", "Meem"], ["ن", "Noon"], ["ه", "Haa"], ["و", "Waaw"], ["ي", "Yaa"],
];

/** A for Apple: the English letters with a word and a picture. */
export const ENGLISH_LETTERS: [string, string, string][] = [
  ["A", "Apple", "🍎"], ["B", "Ball", "⚽"], ["C", "Cat", "🐱"], ["D", "Dog", "🐶"], ["E", "Egg", "🥚"], ["F", "Fish", "🐟"],
  ["G", "Grapes", "🍇"], ["H", "House", "🏠"], ["I", "Ice cream", "🍦"], ["J", "Juice", "🧃"], ["K", "Kite", "🪁"], ["L", "Lion", "🦁"],
  ["M", "Mango", "🥭"], ["N", "Nest", "🪺"], ["O", "Orange", "🍊"], ["P", "Parrot", "🦜"], ["Q", "Queen", "👸"], ["R", "Rain", "🌧️"],
  ["S", "Sun", "☀️"], ["T", "Tree", "🌳"], ["U", "Umbrella", "☂️"], ["V", "Van", "🚐"], ["W", "Watch", "⌚"], ["X", "Xylophone", "🎼"],
  ["Y", "Yak", "🐂"], ["Z", "Zebra", "🦓"],
];

/** The picture quiz: what is this? */
export const PICTURES: [string, string][] = [
  ["🍎", "Apple"], ["🍌", "Banana"], ["🐱", "Cat"], ["🐶", "Dog"], ["🐄", "Cow"], ["🐟", "Fish"], ["🐦", "Bird"],
  ["🌳", "Tree"], ["☀️", "Sun"], ["🌙", "Moon"], ["⭐", "Star"], ["🏠", "House"], ["🚗", "Car"], ["🚌", "Bus"],
  ["⚽", "Ball"], ["📖", "Book"], ["🌸", "Flower"], ["🥭", "Mango"], ["⛵", "Boat"], ["🐘", "Elephant"],
];

/** Free, official places to study. */
export const STUDY_LINKS: { name: string; href: string; line: Record<"en" | "hn" | "hi" | "mr" | "ur" | "ar", string> }[] = [
  {
    name: "Balbharati e-books",
    href: "https://www.ebalbharati.in",
    line: { en: "Maharashtra board school books, free", hn: "Maharashtra board ki school kitaabein, muft", hi: "महाराष्ट्र बोर्ड की स्कूल किताबें, मुफ़्त", mr: "महाराष्ट्र बोर्डाची शालेय पुस्तके, मोफत", ur: "مہاراشٹر بورڈ کی اسکول کتابیں، مفت", ar: "كتب مدرسية لمجلس ماهاراشترا التعليمي، مجانًا" },
  },
  {
    name: "NCERT textbooks",
    href: "https://ncert.nic.in/textbook.php",
    line: { en: "Books for class 1 to 12, free", hn: "Class 1 se 12 ki kitaabein, muft", hi: "कक्षा 1 से 12 की किताबें, मुफ़्त", mr: "इयत्ता 1 ते 12 ची पुस्तके, मोफत", ur: "جماعت 1 سے 12 کی کتابیں، مفت", ar: "كتب الصفوف من 1 إلى 12، مجانًا" },
  },
  {
    name: "DIKSHA",
    href: "https://diksha.gov.in",
    line: { en: "Lessons and videos for your class", hn: "Aapki class ke lessons aur video", hi: "आपकी कक्षा के पाठ और वीडियो", mr: "तुमच्या इयत्तेचे धडे व व्हिडिओ", ur: "آپ کی جماعت کے سبق اور ویڈیو", ar: "دروس وفيديوهات لصفّك" },
  },
  {
    name: "Khan Academy",
    href: "https://www.khanacademy.org",
    line: { en: "Free lessons in maths and science", hn: "Maths aur science ke muft lessons", hi: "गणित और विज्ञान के मुफ़्त पाठ", mr: "गणित व विज्ञानाचे मोफत धडे", ur: "ریاضی اور سائنس کے مفت سبق", ar: "دروس مجانية في الرياضيات والعلوم" },
  },
  {
    name: "SSC and HSC results",
    href: "https://mahresult.nic.in",
    line: { en: "Maharashtra board results", hn: "Maharashtra board ke result", hi: "महाराष्ट्र बोर्ड के परिणाम", mr: "महाराष्ट्र बोर्डाचे निकाल", ur: "مہاراشٹر بورڈ کے نتائج", ar: "نتائج مجلس ماهاراشترا التعليمي" },
  },
  {
    name: "National Scholarship Portal",
    href: "https://scholarships.gov.in",
    line: { en: "Scholarships from the Government of India", hn: "Bharat sarkar ki scholarship", hi: "भारत सरकार की छात्रवृत्तियाँ", mr: "भारत सरकारच्या शिष्यवृत्त्या", ur: "حکومتِ ہند کی اسکالرشپ", ar: "منح دراسية من حكومة الهند" },
  },
  {
    name: "MahaDBT",
    href: "https://mahadbt.maharashtra.gov.in",
    line: { en: "Maharashtra scholarships and schemes", hn: "Maharashtra ki scholarship aur yojana", hi: "महाराष्ट्र की छात्रवृत्तियाँ और योजनाएँ", mr: "महाराष्ट्राच्या शिष्यवृत्त्या व योजना", ur: "مہاراشٹر کی اسکالرشپ اور اسکیمیں", ar: "منح ماهاراشترا الدراسية وبرامجها الحكومية" },
  },
];
