import type { Lang } from "@/lib/lang";

/**
 * The words of the front page's two newer parts, after the 3D village: the
 * Quran (the day's ayah, read, listen, the village Khatam) and Pewe business
 * (Khalid's transport first, then the businesses on the board).
 */

export interface QuranWords {
  title: string;
  line: string;
  ayah: string;
  friday: string;
  /** the meaning of Bismillah, shown when the day's ayah cannot be fetched */
  bismillah: string;
  /** over the surahs read most, one tap each */
  quick: string;
}

export const QURAN_PART: Record<Lang, QuranWords> = {
  en: {
    title: "Quran",
    line: "Read, listen, and take a juz in the village Khatam.",
    ayah: "Ayah of the day",
    friday: "Jumu'ah",
    bismillah: "In the name of Allah, the Most Gracious, the Most Merciful.",
    quick: "Read now",
  },
  hn: {
    title: "Quran Shareef",
    line: "Padhiye, suniye, aur gaon ke Khatam mein ek juz lijiye.",
    ayah: "Aaj ki ayat",
    friday: "Jumma",
    bismillah: "Allah ke naam se jo bada meherbaan, nihayat reham waala hai.",
    quick: "Abhi padhiye",
  },
  hi: {
    title: "क़ुरआन शरीफ़",
    line: "पढ़िए, सुनिए, और गाँव के ख़त्म में एक पारा लीजिए।",
    ayah: "आज की आयत",
    friday: "जुमा",
    bismillah: "अल्लाह के नाम से जो बड़ा मेहरबान, निहायत रहम वाला है।",
    quick: "अभी पढ़िए",
  },
  mr: {
    title: "कुरआन शरीफ",
    line: "वाचा, ऐका, आणि गावाच्या खत्ममध्ये एक पारा घ्या.",
    ayah: "आजची आयत",
    friday: "जुमा",
    bismillah: "अल्लाहच्या नावाने, जो अत्यंत कृपाळू, परम दयाळू आहे.",
    quick: "आत्ता वाचा",
  },
  ur: {
    title: "قرآن شریف",
    line: "پڑھیے، سنیے، اور گاؤں کے ختم میں ایک پارہ لیجیے۔",
    ayah: "آج کی آیت",
    friday: "جمعہ",
    bismillah: "اللہ کے نام سے جو بڑا مہربان، نہایت رحم والا ہے۔",
    quick: "ابھی پڑھیے",
  },
};

export interface BusinessWords {
  title: string;
  line: string;
  lead: string;
  transport: string;
  allTransport: string;
  all: string;
  put: string;
  none: string;
  hello: string;
}

export const BUSINESS_PART: Record<Lang, BusinessWords> = {
  en: {
    title: "Pewe business",
    line: "Shops, services and trades run by Pewe people. Call or WhatsApp them straight from here.",
    lead: "First on the list",
    transport: "Transport",
    allTransport: "All Pewe transport",
    all: "All businesses",
    put: "Put up your business",
    none: "More businesses are on their way.",
    hello: "I found your business on the Pewe website.",
  },
  hn: {
    title: "Pewe ke kaarobaar",
    line: "Pewe ke logon ki dukaanein, sevaayein aur kaam. Yahin se call ya WhatsApp kijiye.",
    lead: "Sabse pehle",
    transport: "Gaadi, transport",
    allTransport: "Pewe ki saari gaadiyan",
    all: "Saare kaarobaar",
    put: "Apna kaarobaar daaliye",
    none: "Aur kaarobaar jald aa rahe hain.",
    hello: "Maine aapka kaarobaar Pewe website par dekha.",
  },
  hi: {
    title: "पेवे के कारोबार",
    line: "पेवे के लोगों की दुकानें, सेवाएँ और काम। यहीं से कॉल या व्हाट्सऐप कीजिए।",
    lead: "सबसे पहले",
    transport: "गाड़ी, ट्रांसपोर्ट",
    allTransport: "पेवे की सारी गाड़ियाँ",
    all: "सारे कारोबार",
    put: "अपना कारोबार डालिए",
    none: "और कारोबार जल्द आ रहे हैं।",
    hello: "मैंने आपका कारोबार पेवे वेबसाइट पर देखा।",
  },
  mr: {
    title: "पेवेचे व्यवसाय",
    line: "पेवेच्या लोकांची दुकाने, सेवा व धंदे. इथूनच कॉल किंवा व्हॉट्सॲप करा.",
    lead: "सर्वात आधी",
    transport: "वाहन, ट्रान्सपोर्ट",
    allTransport: "पेवेची सर्व वाहने",
    all: "सर्व व्यवसाय",
    put: "तुमचा व्यवसाय टाका",
    none: "आणखी व्यवसाय लवकरच येत आहेत.",
    hello: "मी तुमचा व्यवसाय पेवे वेबसाइटवर पाहिला.",
  },
  ur: {
    title: "پیوے کے کاروبار",
    line: "پیوے کے لوگوں کی دکانیں، خدمات اور کام۔ یہیں سے کال یا واٹس ایپ کیجیے۔",
    lead: "سب سے پہلے",
    transport: "گاڑی، ٹرانسپورٹ",
    allTransport: "پیوے کی ساری گاڑیاں",
    all: "سارے کاروبار",
    put: "اپنا کاروبار ڈالیے",
    none: "اور کاروبار جلد آ رہے ہیں۔",
    hello: "میں نے آپ کا کاروبار پیوے ویب سائٹ پر دیکھا۔",
  },
};
