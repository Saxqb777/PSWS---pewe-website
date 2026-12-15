import type { DirectoryKind } from "@/lib/board";
import type { Lang } from "@/lib/lang";

/** What a directory number is for, in each language (the Pewe numbers page and the board form). */
export const DIRECTORY_IN: Record<Lang, Record<DirectoryKind, string>> = {
  en: {
    panchayat: "Gram Panchayat", police: "Police Patil", government: "Government office", post: "Post office", doctor: "Doctor",
    hospital: "Hospital or clinic", electricity: "Electricity (MSEDCL)", bus: "ST bus depot", konkanbus: "Mumbai–Konkan bus office", transport: "Transport", rto: "Driving school and RTO work", ration: "Ration shop (fair price shop)",
    electrician: "Electrician", plumber: "Plumber", carpenter: "Carpenter", mason: "Mason", mechanic: "Mechanic",
    internet: "Wi-Fi and cable", business: "Shop or business", service: "Other service", other: "Other",
  },
  hn: {
    panchayat: "Gram Panchayat", police: "Police Patil", government: "Sarkari daftar", post: "Daak ghar", doctor: "Doctor",
    hospital: "Hospital ya clinic", electricity: "Bijli (MSEDCL)", bus: "ST bus depot", konkanbus: "Mumbai–Konkan bus waale", transport: "Gaadi, transport", rto: "Driving school aur RTO ka kaam", ration: "Ration ki dukaan",
    electrician: "Electrician", plumber: "Plumber", carpenter: "Carpenter (sutar)", mason: "Mistri", mechanic: "Mechanic",
    internet: "Wi-Fi aur cable", business: "Dukaan, kaarobaar", service: "Aur kaam", other: "Aur",
  },
  hi: {
    panchayat: "ग्राम पंचायत", police: "पुलिस पाटिल", government: "सरकारी दफ़्तर", post: "डाकघर", doctor: "डॉक्टर",
    hospital: "अस्पताल या क्लिनिक", electricity: "बिजली (MSEDCL)", bus: "एसटी बस डिपो", konkanbus: "मुंबई–कोंकण बस ऑफ़िस", transport: "गाड़ी, ट्रांसपोर्ट", rto: "ड्राइविंग स्कूल और आरटीओ का काम", ration: "राशन की दुकान",
    electrician: "इलेक्ट्रीशियन", plumber: "प्लंबर", carpenter: "बढ़ई", mason: "राजमिस्त्री", mechanic: "मैकेनिक",
    internet: "वाई-फ़ाई और केबल", business: "दुकान, कारोबार", service: "अन्य सेवा", other: "अन्य",
  },
  mr: {
    panchayat: "ग्रामपंचायत", police: "पोलीस पाटील", government: "सरकारी कार्यालय", post: "पोस्ट ऑफिस", doctor: "डॉक्टर",
    hospital: "रुग्णालय किंवा दवाखाना", electricity: "वीज (महावितरण)", bus: "एसटी बस आगार", konkanbus: "मुंबई–कोकण बस कार्यालय", transport: "वाहन, प्रवास", rto: "ड्रायव्हिंग स्कूल आणि आरटीओ काम", ration: "रेशन दुकान (स्वस्त धान्य)",
    electrician: "इलेक्ट्रिशियन", plumber: "प्लंबर", carpenter: "सुतार", mason: "गवंडी", mechanic: "मेकॅनिक",
    internet: "वाय-फाय आणि केबल", business: "दुकान, व्यवसाय", service: "इतर सेवा", other: "इतर",
  },
  ur: {
    panchayat: "گرام پنچایت", police: "پولیس پاٹل", government: "سرکاری دفتر", post: "ڈاک خانہ", doctor: "ڈاکٹر",
    hospital: "اسپتال یا کلینک", electricity: "بجلی (MSEDCL)", bus: "ایس ٹی بس ڈپو", konkanbus: "ممبئی–کوکن بس دفتر", transport: "گاڑی، ٹرانسپورٹ", rto: "ڈرائیونگ اسکول اور آر ٹی او کا کام", ration: "راشن کی دکان",
    electrician: "الیکٹریشن", plumber: "پلمبر", carpenter: "بڑھئی", mason: "مستری", mechanic: "مکینک",
    internet: "وائی فائی اور کیبل", business: "دکان، کاروبار", service: "دیگر خدمات", other: "دیگر",
  },
  ar: {
    panchayat: "غرام بانتشايات", police: "بوليس باتيل", government: "مكتب حكومي", post: "مكتب البريد", doctor: "طبيب",
    hospital: "مستشفى أو عيادة", electricity: "الكهرباء (MSEDCL)", bus: "محطة حافلات إس تي", konkanbus: "مكتب حافلات مومباي–كونكان", transport: "سيارات، مواصلات", rto: "مدرسة تعليم القيادة وأعمال آر تي أو", ration: "دكان التموين",
    electrician: "كهربائي", plumber: "سبّاك", carpenter: "نجّار", mason: "بنّاء", mechanic: "ميكانيكي",
    internet: "واي فاي وكيبل", business: "دكان، تجارة", service: "خدمات أخرى", other: "أخرى",
  },
};
