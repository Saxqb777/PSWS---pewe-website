import type { Lang } from "@/lib/lang";

/** The front page's newer parts in five languages: the rates box, the two holidays, deaths, local transport and the map. */
export interface Home2Text {
  rates: string;
  dirham: string;
  dollar: string;
  euro: string;
  gold: string;
  petrol: string;
  diesel: string;
  soon: string;
  holidays: string;
  bankShut: string;
  bankOnly: string;
  publicHoliday: string;
  live: string;
  death: string;
  transport: string;
  transportLine: string;
  call: string;
  wa: string;
  map: string;
  openMap: string;
  quran: string;
  quranLine: string;
  music: string;
  musicLine: string;
  work: string;
  workLine: string;
}

export const HOME2: Record<Lang, Home2Text> = {
  en: {
    rates: "Today's rates",
    dirham: "1 UAE dirham",
    dollar: "1 US dollar",
    euro: "1 euro",
    gold: "Gold 24K, 10 g",
    petrol: "Petrol, 1 litre",
    diesel: "Diesel, 1 litre",
    soon: "Coming soon",
    holidays: "Holidays",
    bankShut: "Banks shut",
    bankOnly: "banks only, not a public holiday",
    publicHoliday: "Next public holiday",
    live: "Live",
    death: "Inna lillahi wa inna ilayhi raji'un",
    transport: "Local transport",
    transportLine: "Talwal, Chikli-Pata, Shringartali, Guhagar, Chiplun, Khed and nearby",
    call: "Call",
    wa: "WhatsApp",
    map: "Pewe on the map",
    openMap: "Open in Google Maps",
    quran: "Quran",
    quranLine: "Listen and read · works offline",
    music: "Music",
    musicLine: "Driver, Jhankar, Bollywood",
    work: "Village work needed?",
    workLine: "Road light, water, a repair: tell the committee",
  },
  hn: {
    rates: "Aaj ka bhaav",
    dirham: "1 UAE dirham",
    dollar: "1 US dollar",
    euro: "1 euro",
    gold: "Sona 24K, 10 g",
    petrol: "Petrol, 1 litre",
    diesel: "Diesel, 1 litre",
    soon: "Jald aayega",
    holidays: "Chhuttiyan",
    bankShut: "Bank band",
    bankOnly: "sirf bank, sarkari chhutti nahin",
    publicHoliday: "Agli sarkari chhutti",
    live: "Live",
    death: "Inna lillahi wa inna ilayhi raji'un",
    transport: "Gaon ki gaadi",
    transportLine: "Talwal, Chikli-Pata, Shringartali, Guhagar, Chiplun, Khed aur aas-paas",
    call: "Call",
    wa: "WhatsApp",
    map: "Naqshe par Pewe",
    openMap: "Google Maps mein kholiye",
    quran: "Quran Shareef",
    quranLine: "Suniye aur padhiye · bina internet bhi",
    music: "Gaane",
    musicLine: "Driver, Jhankar, Bollywood",
    work: "Gaon mein kaam chahiye?",
    workLine: "Road light, paani, marammat: committee ko bataiye",
  },
  hi: {
    rates: "आज के भाव",
    dirham: "1 यूएई दिरहम",
    dollar: "1 अमेरिकी डॉलर",
    euro: "1 यूरो",
    gold: "सोना 24K, 10 ग्राम",
    petrol: "पेट्रोल, 1 लीटर",
    diesel: "डीज़ल, 1 लीटर",
    soon: "जल्द आएगा",
    holidays: "छुट्टियाँ",
    bankShut: "बैंक बंद",
    bankOnly: "सिर्फ़ बैंक, सरकारी छुट्टी नहीं",
    publicHoliday: "अगली सरकारी छुट्टी",
    live: "लाइव",
    death: "इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन",
    transport: "गाँव की गाड़ी",
    transportLine: "तळवळ, चिखली-पाटा, शृंगारतळी, गुहागर, चिपलूण, खेड और आस-पास",
    call: "कॉल",
    wa: "व्हाट्सऐप",
    map: "नक़्शे पर पेवे",
    openMap: "गूगल मैप्स में खोलिए",
    quran: "क़ुरआन शरीफ़",
    quranLine: "सुनिए और पढ़िए · बिना इंटरनेट भी",
    music: "गाने",
    musicLine: "ड्राइवर, झंकार, बॉलीवुड",
    work: "गाँव में काम चाहिए?",
    workLine: "रोड लाइट, पानी, मरम्मत: कमेटी को बताइए",
  },
  mr: {
    rates: "आजचे भाव",
    dirham: "1 यूएई दिरहम",
    dollar: "1 अमेरिकन डॉलर",
    euro: "1 युरो",
    gold: "सोने 24K, 10 ग्रॅम",
    petrol: "पेट्रोल, 1 लिटर",
    diesel: "डिझेल, 1 लिटर",
    soon: "लवकरच",
    holidays: "सुट्ट्या",
    bankShut: "बँका बंद",
    bankOnly: "फक्त बँका, सार्वजनिक सुट्टी नाही",
    publicHoliday: "पुढील सार्वजनिक सुट्टी",
    live: "थेट",
    death: "इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन",
    transport: "गावचे वाहन",
    transportLine: "तळवळ, चिखली-पाटा, शृंगारतळी, गुहागर, चिपळूण, खेड आणि जवळपास",
    call: "कॉल",
    wa: "व्हॉट्सॲप",
    map: "नकाशावर पेवे",
    openMap: "गूगल मॅप्समध्ये उघडा",
    quran: "कुरआन शरीफ",
    quranLine: "ऐका आणि वाचा · इंटरनेटशिवायही",
    music: "गाणी",
    musicLine: "ड्रायव्हर, झंकार, बॉलीवुड",
    work: "गावात काम हवे?",
    workLine: "रस्त्यावरील दिवा, पाणी, दुरुस्ती: समितीला सांगा",
  },
  ur: {
    rates: "آج کے بھاؤ",
    dirham: "1 یو اے ای درہم",
    dollar: "1 امریکی ڈالر",
    euro: "1 یورو",
    gold: "سونا 24K، 10 گرام",
    petrol: "پیٹرول، 1 لیٹر",
    diesel: "ڈیزل، 1 لیٹر",
    soon: "جلد آئے گا",
    holidays: "چھٹیاں",
    bankShut: "بینک بند",
    bankOnly: "صرف بینک، سرکاری چھٹی نہیں",
    publicHoliday: "اگلی سرکاری چھٹی",
    live: "لائیو",
    death: "إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
    transport: "گاؤں کی گاڑی",
    transportLine: "تلوال، چکھلی پاٹا، شرنگارتلی، گوہاگر، چپلون، کھیڈ اور آس پاس",
    call: "کال",
    wa: "واٹس ایپ",
    map: "نقشے پر پیوے",
    openMap: "گوگل میپس میں کھولیں",
    quran: "قرآن شریف",
    quranLine: "سنیے اور پڑھیے · بغیر انٹرنیٹ بھی",
    music: "گانے",
    musicLine: "ڈرائیور، جھنکار، بالی وڈ",
    work: "گاؤں میں کام چاہیے؟",
    workLine: "روڈ لائٹ، پانی، مرمت: کمیٹی کو بتائیے",
  },
};
