import type { Lang } from "@/lib/lang";
import type { Sky } from "@/lib/erp/weather";

/** The front page's newer parts in five languages: the rates box, the two holidays, deaths, local transport and the map. */
export interface Home2Text {
  rates: string;
  dirham: string;
  dollar: string;
  euro: string;
  gold: string;
  petrol: string;
  diesel: string;
  cng: string;
  lpg: string;
  onion: string;
  tomato: string;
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
  radioLine: string;
  work: string;
  workLine: string;
  weather: string;
  papers: { title: string; all: string; read: string };
  today: string;
  rain: string;
  sky: Record<Sky, string>;
  festival: string;
  learn: string;
  learnLine: string;
  guess: string;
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
    cng: "CNG, 1 kg",
    lpg: "LPG cylinder, home",
    onion: "Onion, 1 kg",
    tomato: "Tomato, 1 kg",
    soon: "Coming soon",
    holidays: "Holidays",
    bankShut: "Banks shut",
    bankOnly: "banks only, not a public holiday",
    publicHoliday: "Next public holiday",
    live: "Live",
    death: "Inna lillahi wa inna ilayhi raji'un",
    transport: "Local transport and driving school",
    transportLine: "Talwal, Chikli-Pata, Shringartali, Guhagar, Chiplun, Khed and nearby",
    call: "Call",
    wa: "WhatsApp",
    map: "Pewe on the map",
    openMap: "Open in Google Maps",
    quran: "Quran",
    quranLine: "Listen and read · works offline",
    music: "Music",
    musicLine: "Driver, Jhankar, Bollywood",
    radioLine: "● Live radio: Akashvani Ratnagiri",
    work: "Village work needed?",
    workLine: "Road light, water, a repair: tell the committee",
    weather: "Weather in Pewe, Guhagar",
    papers: { title: "Today's news", all: "All the papers", read: "Read today's paper" },
    today: "Today",
    rain: "Rain",
    sky: { clear: "Clear sky", partly: "Some clouds", cloudy: "Cloudy", mist: "Mist", drizzle: "Light rain", rain: "Rain", storm: "Thunderstorm" },
    festival: "Next festival",
    learn: "Learn",
    learnLine: "English and Arabic, games for children, school books",
    guess: "Who will win? Guess now",
  },
  hn: {
    rates: "Aaj ka bhaav",
    dirham: "1 UAE dirham",
    dollar: "1 US dollar",
    euro: "1 euro",
    gold: "Sona 24K, 10 g",
    petrol: "Petrol, 1 litre",
    diesel: "Diesel, 1 litre",
    cng: "CNG, 1 kg",
    lpg: "LPG cylinder, ghar ka",
    onion: "Pyaaz, 1 kg",
    tomato: "Tamatar, 1 kg",
    soon: "Jald aayega",
    holidays: "Chhuttiyan",
    bankShut: "Bank band",
    bankOnly: "sirf bank, sarkari chhutti nahin",
    publicHoliday: "Agli sarkari chhutti",
    live: "Live",
    death: "Inna lillahi wa inna ilayhi raji'un",
    transport: "Gaon ki gaadi aur driving school",
    transportLine: "Talwal, Chikli-Pata, Shringartali, Guhagar, Chiplun, Khed aur aas-paas",
    call: "Call",
    wa: "WhatsApp",
    map: "Naqshe par Pewe",
    openMap: "Google Maps mein kholiye",
    quran: "Quran Shareef",
    quranLine: "Suniye aur padhiye · bina internet bhi",
    music: "Gaane",
    musicLine: "Driver, Jhankar, Bollywood",
    radioLine: "● Live radio: Akashvani Ratnagiri",
    work: "Gaon mein kaam chahiye?",
    workLine: "Road light, paani, marammat: committee ko bataiye",
    weather: "Pewe (Guhagar) ka mausam",
    papers: { title: "Aaj ki khabrein", all: "Saare akhbaar", read: "Aaj ka akhbaar padhiye" },
    today: "Aaj",
    rain: "Baarish",
    sky: { clear: "Saaf aasmaan", partly: "Thode baadal", cloudy: "Baadal", mist: "Dhund", drizzle: "Halki baarish", rain: "Baarish", storm: "Toofaan" },
    festival: "Agla tyohaar",
    learn: "Seekhiye",
    learnLine: "English aur Arabi, bachchon ke khel, school ki kitaabein",
    guess: "Kaun jeetega? Abhi bataiye",
  },
  hi: {
    rates: "आज के भाव",
    dirham: "1 यूएई दिरहम",
    dollar: "1 अमेरिकी डॉलर",
    euro: "1 यूरो",
    gold: "सोना 24K, 10 ग्राम",
    petrol: "पेट्रोल, 1 लीटर",
    diesel: "डीज़ल, 1 लीटर",
    cng: "CNG, 1 किलो",
    lpg: "LPG सिलेंडर, घरेलू",
    onion: "प्याज़, 1 किलो",
    tomato: "टमाटर, 1 किलो",
    soon: "जल्द आएगा",
    holidays: "छुट्टियाँ",
    bankShut: "बैंक बंद",
    bankOnly: "सिर्फ़ बैंक, सरकारी छुट्टी नहीं",
    publicHoliday: "अगली सरकारी छुट्टी",
    live: "लाइव",
    death: "इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन",
    transport: "गाँव की गाड़ी और ड्राइविंग स्कूल",
    transportLine: "तळवळ, चिखली-पाटा, शृंगारतळी, गुहागर, चिपलूण, खेड और आस-पास",
    call: "कॉल",
    wa: "व्हाट्सऐप",
    map: "नक़्शे पर पेवे",
    openMap: "गूगल मैप्स में खोलिए",
    quran: "क़ुरआन शरीफ़",
    quranLine: "सुनिए और पढ़िए · बिना इंटरनेट भी",
    music: "गाने",
    musicLine: "ड्राइवर, झंकार, बॉलीवुड",
    radioLine: "● लाइव रेडियो: आकाशवाणी रत्नागिरी",
    work: "गाँव में काम चाहिए?",
    workLine: "रोड लाइट, पानी, मरम्मत: कमेटी को बताइए",
    weather: "पेवे (गुहागर) का मौसम",
    papers: { title: "आज की ख़बरें", all: "सारे अख़बार", read: "आज का अख़बार पढ़िए" },
    today: "आज",
    rain: "बारिश",
    sky: { clear: "साफ़ आसमान", partly: "थोड़े बादल", cloudy: "बादल", mist: "धुंध", drizzle: "हल्की बारिश", rain: "बारिश", storm: "तूफ़ान" },
    festival: "अगला त्योहार",
    learn: "सीखिए",
    learnLine: "अंग्रेज़ी और अरबी, बच्चों के खेल, स्कूल की किताबें",
    guess: "कौन जीतेगा? अभी बताइए",
  },
  mr: {
    rates: "आजचे भाव",
    dirham: "1 यूएई दिरहम",
    dollar: "1 अमेरिकन डॉलर",
    euro: "1 युरो",
    gold: "सोने 24K, 10 ग्रॅम",
    petrol: "पेट्रोल, 1 लिटर",
    diesel: "डिझेल, 1 लिटर",
    cng: "CNG, 1 किलो",
    lpg: "LPG सिलिंडर, घरगुती",
    onion: "कांदा, 1 किलो",
    tomato: "टोमॅटो, 1 किलो",
    soon: "लवकरच",
    holidays: "सुट्ट्या",
    bankShut: "बँका बंद",
    bankOnly: "फक्त बँका, सार्वजनिक सुट्टी नाही",
    publicHoliday: "पुढील सार्वजनिक सुट्टी",
    live: "थेट",
    death: "इन्ना लिल्लाहि व इन्ना इलैहि राजिऊन",
    transport: "गावचे वाहन व ड्रायव्हिंग स्कूल",
    transportLine: "तळवळ, चिखली-पाटा, शृंगारतळी, गुहागर, चिपळूण, खेड आणि जवळपास",
    call: "कॉल",
    wa: "व्हॉट्सॲप",
    map: "नकाशावर पेवे",
    openMap: "गूगल मॅप्समध्ये उघडा",
    quran: "कुरआन शरीफ",
    quranLine: "ऐका आणि वाचा · इंटरनेटशिवायही",
    music: "गाणी",
    musicLine: "ड्रायव्हर, झंकार, बॉलीवुड",
    radioLine: "● थेट रेडिओ: आकाशवाणी रत्नागिरी",
    work: "गावात काम हवे?",
    workLine: "रस्त्यावरील दिवा, पाणी, दुरुस्ती: समितीला सांगा",
    weather: "पेवे (गुहागर) हवामान",
    papers: { title: "आजच्या बातम्या", all: "सर्व वृत्तपत्रे", read: "आजचे वृत्तपत्र वाचा" },
    today: "आज",
    rain: "पाऊस",
    sky: { clear: "निरभ्र आकाश", partly: "थोडे ढग", cloudy: "ढगाळ", mist: "धुके", drizzle: "रिमझिम", rain: "पाऊस", storm: "वादळ" },
    festival: "पुढचा सण",
    learn: "शिका",
    learnLine: "इंग्रजी व अरबी, मुलांचे खेळ, शाळेची पुस्तके",
    guess: "कोण जिंकणार? आत्ता सांगा",
  },
  ur: {
    rates: "آج کے بھاؤ",
    dirham: "1 یو اے ای درہم",
    dollar: "1 امریکی ڈالر",
    euro: "1 یورو",
    gold: "سونا 24K، 10 گرام",
    petrol: "پیٹرول، 1 لیٹر",
    diesel: "ڈیزل، 1 لیٹر",
    cng: "CNG، 1 کلو",
    lpg: "LPG سلنڈر، گھریلو",
    onion: "پیاز، 1 کلو",
    tomato: "ٹماٹر، 1 کلو",
    soon: "جلد آئے گا",
    holidays: "چھٹیاں",
    bankShut: "بینک بند",
    bankOnly: "صرف بینک، سرکاری چھٹی نہیں",
    publicHoliday: "اگلی سرکاری چھٹی",
    live: "لائیو",
    death: "إِنَّا لِلَّٰهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ",
    transport: "گاؤں کی گاڑی اور ڈرائیونگ اسکول",
    transportLine: "تلوال، چکھلی پاٹا، شرنگارتلی، گوہاگر، چپلون، کھیڈ اور آس پاس",
    call: "کال",
    wa: "واٹس ایپ",
    map: "نقشے پر پیوے",
    openMap: "گوگل میپس میں کھولیں",
    quran: "قرآن شریف",
    quranLine: "سنیے اور پڑھیے · بغیر انٹرنیٹ بھی",
    music: "گانے",
    musicLine: "ڈرائیور، جھنکار، بالی وڈ",
    radioLine: "● لائیو ریڈیو: آکاش وانی رتناگری",
    work: "گاؤں میں کام چاہیے؟",
    workLine: "روڈ لائٹ، پانی، مرمت: کمیٹی کو بتائیے",
    weather: "پیوے (گوہاگر) کا موسم",
    papers: { title: "آج کی خبریں", all: "سارے اخبار", read: "آج کا اخبار پڑھیے" },
    today: "آج",
    rain: "بارش",
    sky: { clear: "صاف آسمان", partly: "کچھ بادل", cloudy: "بادل", mist: "دھند", drizzle: "ہلکی بارش", rain: "بارش", storm: "طوفان" },
    festival: "اگلا تہوار",
    learn: "سیکھیے",
    learnLine: "انگریزی اور عربی، بچوں کے کھیل، اسکول کی کتابیں",
    guess: "کون جیتے گا؟ ابھی بتائیے",
  },
};
