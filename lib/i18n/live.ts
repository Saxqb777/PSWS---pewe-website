import type { Lang } from "@/lib/lang";

/**
 * The words of the new front page ("Pewe, live") in five languages: the
 * section names the header counts through, and every label the new parts
 * add. Words the site already had (namaz names, rates, the board, the
 * Islamic day) are read from their own files.
 */
export interface LiveWords {
  /** 01 to 10, as the header's counter names them */
  /** the parts' names, in the order they were made (the Quran and Pewe business came last, and stand after the 3D village) */
  sections: [string, string, string, string, string, string, string, string, string, string, string, string, string];
  skip: string;
  waking: string;
  welcome: string;
  enter: string;
  jamaat: string;
  wait: string;
  go: string;
  inLeft: (left: string) => string;
  windowAlt: string;
  peweTime: string;
  gulfTime: string;
  settings: string;
  /** the footer's heading over sign in, alerts and the greeting */
  account: string;
  language: string;
  textSize: string;
  how: string;
  close: string;
  donate: string;
  menu: string;
  home: string;
  namaz: string;
  board: string;
  help: string;
  pause: string;
  play: string;
  urgent: string;
  putAway: string;
  gold: string;
  air: string;
  busTo: (p: string) => string;
  ramadanIn: (n: number) => string;
  ramadanNow: (n: number) => string;
  today: string;
  now: string;
  nextJamaat: string;
  allNamaz: string;
  busTable: string;
  rates: string;
  allRates: string;
  weather: string;
  forecast: string;
  calendar: string;
  quran: string;
  read: string;
  listen: string;
  kahf: string;
  khatam: string;
  juzRead: (n: number) => string;
  holidays: string;
  banksShut: string;
  noHoliday: string;
  cricket: string;
  music: string;
  musicLine: string;
  boardTitle: string;
  boardLine: string;
  putUp: string;
  seeBoard: string;
  chips: { services: string; market: string; jobs: string; functions: string; help: string };
  pinned: string;
  call: string;
  wa: string;
  nothing: string;
  askTitle: string;
  askLine: string;
  societyTitle: string;
  works: string;
  families: string;
  patients: string;
  since: string;
  zakatTitle: string;
  steps: [string, string, string, string];
  stepLines: [string, string, string, string];
  waiting: string;
  done: string;
  askHelp: string;
  private: string;
  trust: string;
  society: string;
  links: { about: string; history: string; works: string; committee: string; privacy: string };
  storyTitle: string;
  story: [string, string, string];
  village3d: string;
  /** the live 3D band under part 02 */
  village3dTitle: string;
  historyLink: string;
  didYouKnow: string;
  everything: string;
  together: string;
  alerts: string;
  waGroup: string;
  facebook: string;
  map: string;
  newsTabs: string;
  drivers: string;
  emergency: string;
  office: string;
  sms: string;
  address: string;
  membersIn: string;
  officeIn: string;
  greeting: string;
  photo: string;
  placeholder: string;
  top: string;
}

export const LIVE: Record<Lang, LiveWords> = {
  en: {
    sections: ["The gate", "Live", "Today in Pewe", "The board", "Ask Pewe", "One by one", "The Society", "Pewe's story", "Everything else", "Together", "Quran", "Pewe business", "My cards"],
    skip: "Skip",
    waking: "Pewe is opening",
    welcome: "Welcome to Pewe",
    enter: "Scroll to enter",
    jamaat: "Jamaat",
    wait: "Wait",
    go: "Go",
    inLeft: (l) => `in ${l}`,
    windowAlt: "Pewe by the Vashishti creek: hills, palms, the masjid and a boat, under today's sky",
    peweTime: "Time in Pewe",
    gulfTime: "Dubai and Riyadh",
    settings: "Language and text size",
    account: "Sign in and alerts",
    language: "Language",
    textSize: "Text size",
    how: "How to use",
    close: "Close",
    donate: "Donate",
    menu: "Menu",
    home: "Home",
    namaz: "Namaz",
    board: "Board",
    help: "Ask for help",
    pause: "Pause",
    play: "Play",
    urgent: "Urgent",
    putAway: "Put away for today",
    gold: "Gold 10 g",
    air: "Air",
    busTo: (p) => `ST bus to ${p}`,
    ramadanIn: (n) => `Ramadan in ${n} days`,
    ramadanNow: (n) => `Ramadan, fast ${n}`,
    today: "Today",
    now: "Now",
    nextJamaat: "Next jamaat",
    allNamaz: "All namaz times",
    busTable: "Bus timetable",
    rates: "This morning's rates",
    allRates: "All rates",
    weather: "Weather",
    forecast: "Full forecast",
    calendar: "Islamic calendar",
    quran: "Quran",
    read: "Read",
    listen: "Listen",
    kahf: "Friday: Surah Al-Kahf",
    khatam: "Village Khatam",
    juzRead: (n) => `${n} of 30 juz read`,
    holidays: "Holidays",
    banksShut: "Banks shut",
    noHoliday: "No holiday soon",
    cricket: "Cricket",
    music: "Music and radio",
    musicLine: "Driver songs, Jhankar, radio",
    boardTitle: "The board",
    boardLine: "What Pewe has put up: posts, marriages, jobs and help.",
    putUp: "Put up a post",
    seeBoard: "See the whole board",
    chips: { services: "Ration and licence", market: "Buy and sell", jobs: "Jobs", functions: "Functions", help: "Schemes and blood donors" },
    pinned: "Pinned",
    call: "Call",
    wa: "WhatsApp",
    nothing: "Nothing new on the board today.",
    askTitle: "Ask Pewe anything",
    askLine: "Namaz, the bus, a number, a rate: type it or say it.",
    societyTitle: "The Society",
    works: "Works done",
    families: "Families helped",
    patients: "Patients helped",
    since: "Serving since",
    zakatTitle: "How your Zakat reaches a family",
    steps: ["You give", "The committee checks", "The family receives", "The accounts are published"],
    stepLines: [
      "Into the Society's own bank account, with a receipt.",
      "Each request is checked by the committee, quietly.",
      "Help reaches the family. Their name is never shown.",
      "Every rupee in and out is on the accounts page.",
    ],
    waiting: "Wait",
    done: "Done",
    askHelp: "Ask for help",
    private: "Private. Only the committee sees it.",
    trust: "Public Trust",
    society: "Society",
    links: { about: "About us", history: "History", works: "Work and accounts", committee: "Committee", privacy: "Privacy" },
    storyTitle: "Pewe's story",
    story: [
      "Until the 1970s, Pewe was reached by boat.",
      "A two to three hour crossing of the Vashishti creek, with the tide deciding when you left.",
      "Then came the road. The creek is still here, and so are we.",
    ],
    village3d: "Walk the 3D village",
    village3dTitle: "Pewe, in 3D",
    historyLink: "Read the history",
    didYouKnow: "Did you know",
    everything: "Everything on Pewe",
    together: "Pewe, together",
    alerts: "Phone alerts",
    waGroup: "WhatsApp group",
    facebook: "Facebook",
    map: "Pewe on the map",
    newsTabs: "News",
    drivers: "Drivers and transport",
    emergency: "Emergency",
    office: "The office",
    sms: "SMS",
    address: "Address",
    membersIn: "Members sign in",
    officeIn: "Office sign in",
    greeting: "Message greeting",
    photo: "Photo",
    placeholder: "Placeholder photo: to be replaced",
    top: "Back to the top",
  },
  hn: {
    sections: ["Darwaza", "Live", "Aaj Pewe mein", "Board", "Pewe se poochhiye", "Ek ek karke", "Society", "Pewe ki kahani", "Baaki sab", "Saath", "Quran Shareef", "Pewe ke kaarobaar", "Mere cards"],
    skip: "Skip",
    waking: "Pewe khul raha hai",
    welcome: "Pewe mein aapka swagat hai",
    enter: "Andar chaliye",
    jamaat: "Jamaat",
    wait: "Ruko",
    go: "Chalo",
    inLeft: (l) => `${l} mein`,
    windowAlt: "Vashishti khaadi ke kinare Pewe: pahaad, naariyal, masjid aur naav, aaj ke aasmaan ke neeche",
    peweTime: "Pewe ka waqt",
    gulfTime: "Dubai aur Riyadh",
    settings: "Bhasha aur akshar",
    account: "Sign in aur alerts",
    language: "Bhasha",
    textSize: "Akshar ka size",
    how: "Kaise use karein",
    close: "Band",
    donate: "Daan",
    menu: "Menu",
    home: "Home",
    namaz: "Namaz",
    board: "Board",
    help: "Madad",
    pause: "Rokiye",
    play: "Chalaiye",
    urgent: "Zaroori",
    putAway: "Aaj ke liye hataiye",
    gold: "Sona 10 g",
    air: "Hawa",
    busTo: (p) => `${p} ki ST bus`,
    ramadanIn: (n) => `Ramzan ${n} din mein`,
    ramadanNow: (n) => `Ramzan, ${n}wa roza`,
    today: "Aaj",
    now: "Abhi",
    nextJamaat: "Agli jamaat",
    allNamaz: "Namaz ke saare waqt",
    busTable: "Bus ka time-table",
    rates: "Aaj subah ke rate",
    allRates: "Sab rate",
    weather: "Mausam",
    forecast: "Poora mausam",
    calendar: "Islami tareekh",
    quran: "Quran",
    read: "Padhiye",
    listen: "Suniye",
    kahf: "Juma: Surah Al-Kahf",
    khatam: "Gaon ka Khatam",
    juzRead: (n) => `30 mein se ${n} juz padhe gaye`,
    holidays: "Chhuttiyan",
    banksShut: "Bank band",
    noHoliday: "Abhi koi chhutti nahin",
    cricket: "Cricket",
    music: "Gaane aur radio",
    musicLine: "Driver gaane, Jhankar, radio",
    boardTitle: "Board",
    boardLine: "Pewe ne kya lagaya hai: post, shaadi, naukri aur madad.",
    putUp: "Post daaliye",
    seeBoard: "Poora board dekhiye",
    chips: { services: "Ration aur licence", market: "Khareed-farokht", jobs: "Naukri", functions: "Function", help: "Yojana aur blood donor" },
    pinned: "Upar laga",
    call: "Call",
    wa: "WhatsApp",
    nothing: "Aaj board par kuch naya nahin.",
    askTitle: "Pewe se kuch bhi poochhiye",
    askLine: "Namaz, bus, number, rate: likhiye ya boliye.",
    societyTitle: "Society",
    works: "Kaam poore",
    families: "Parivaron ki madad",
    patients: "Mareezon ki madad",
    since: "Seva tab se",
    zakatTitle: "Aapki Zakat parivar tak kaise pahunchti hai",
    steps: ["Aap dete hain", "Committee jaanch karti hai", "Parivar ko milta hai", "Hisaab chhapta hai"],
    stepLines: [
      "Society ke apne bank khate mein, raseed ke saath.",
      "Har darkhwaast committee chupchaap jaanchti hai.",
      "Madad parivar tak pahunchti hai. Naam kabhi nahin dikhta.",
      "Har rupaye ka aana-jaana hisaab ke page par hai.",
    ],
    waiting: "Ruko",
    done: "Ho gaya",
    askHelp: "Madad maangiye",
    private: "Private. Sirf committee dekhti hai.",
    trust: "Public Trust",
    society: "Society",
    links: { about: "Hum kaun hain", history: "Tareekh", works: "Kaam aur hisaab", committee: "Committee", privacy: "Privacy" },
    storyTitle: "Pewe ki kahani",
    story: [
      "1970 ke dashak tak Pewe naav se aate the.",
      "Vashishti khaadi par do-teen ghante ka safar, aur jaane ka waqt jwaar tay karta tha.",
      "Phir sadak aayi. Khaadi aaj bhi yahin hai, aur hum bhi.",
    ],
    village3d: "3D gaon mein ghoomiye",
    village3dTitle: "Pewe, 3D mein",
    historyLink: "Tareekh padhiye",
    didYouKnow: "Kya aap jaante hain",
    everything: "Pewe par sab kuch",
    together: "Pewe, saath saath",
    alerts: "Phone alert",
    waGroup: "WhatsApp group",
    facebook: "Facebook",
    map: "Naqshe par Pewe",
    newsTabs: "Khabar",
    drivers: "Driver aur gaadi",
    emergency: "Emergency",
    office: "Daftar",
    sms: "SMS",
    address: "Pata",
    membersIn: "Member login",
    officeIn: "Office login",
    greeting: "Message ka salaam",
    photo: "Photo",
    placeholder: "Abhi ki photo: badalni hai",
    top: "Upar chaliye",
  },
  hi: {
    sections: ["दरवाज़ा", "लाइव", "आज पेवे में", "बोर्ड", "पेवे से पूछिए", "एक-एक करके", "सोसाइटी", "पेवे की कहानी", "बाक़ी सब", "साथ", "क़ुरआन शरीफ़", "पेवे के कारोबार", "मेरे कार्ड"],
    skip: "छोड़ें",
    waking: "पेवे खुल रहा है",
    welcome: "पेवे में आपका स्वागत है",
    enter: "अंदर चलिए",
    jamaat: "जमात",
    wait: "रुकिए",
    go: "चलिए",
    inLeft: (l) => `${l} में`,
    windowAlt: "वाशिष्ठी खाड़ी के किनारे पेवे: पहाड़, नारियल, मस्जिद और नाव, आज के आसमान के नीचे",
    peweTime: "पेवे का समय",
    gulfTime: "दुबई और रियाद",
    settings: "भाषा और अक्षर",
    account: "साइन इन और अलर्ट",
    language: "भाषा",
    textSize: "अक्षर का आकार",
    how: "कैसे इस्तेमाल करें",
    close: "बंद",
    donate: "दान",
    menu: "मेन्यू",
    home: "होम",
    namaz: "नमाज़",
    board: "बोर्ड",
    help: "मदद",
    pause: "रोकिए",
    play: "चलाइए",
    urgent: "ज़रूरी",
    putAway: "आज के लिए हटाइए",
    gold: "सोना 10 ग्राम",
    air: "हवा",
    busTo: (p) => `${p} की एसटी बस`,
    ramadanIn: (n) => `रमज़ान ${n} दिन में`,
    ramadanNow: (n) => `रमज़ान, ${n}वाँ रोज़ा`,
    today: "आज",
    now: "अभी",
    nextJamaat: "अगली जमात",
    allNamaz: "नमाज़ के सभी वक़्त",
    busTable: "बस टाइम-टेबल",
    rates: "आज सुबह के रेट",
    allRates: "सभी रेट",
    weather: "मौसम",
    forecast: "पूरा मौसम",
    calendar: "इस्लामी तारीख़",
    quran: "क़ुरआन",
    read: "पढ़िए",
    listen: "सुनिए",
    kahf: "जुमा: सूरह अल-कहफ़",
    khatam: "गाँव का ख़त्म",
    juzRead: (n) => `30 में से ${n} पारे पढ़े गए`,
    holidays: "छुट्टियाँ",
    banksShut: "बैंक बंद",
    noHoliday: "अभी कोई छुट्टी नहीं",
    cricket: "क्रिकेट",
    music: "गाने और रेडियो",
    musicLine: "ड्राइवर गाने, झंकार, रेडियो",
    boardTitle: "बोर्ड",
    boardLine: "पेवे ने क्या लगाया है: पोस्ट, शादी, नौकरी और मदद।",
    putUp: "पोस्ट डालिए",
    seeBoard: "पूरा बोर्ड देखिए",
    chips: { services: "राशन और लाइसेंस", market: "ख़रीद-बिक्री", jobs: "नौकरी", functions: "समारोह", help: "योजनाएँ और रक्तदाता" },
    pinned: "ऊपर लगा",
    call: "कॉल",
    wa: "व्हाट्सऐप",
    nothing: "आज बोर्ड पर कुछ नया नहीं।",
    askTitle: "पेवे से कुछ भी पूछिए",
    askLine: "नमाज़, बस, नंबर, रेट: लिखिए या बोलिए।",
    societyTitle: "सोसाइटी",
    works: "काम पूरे",
    families: "परिवारों की मदद",
    patients: "मरीज़ों की मदद",
    since: "सेवा तब से",
    zakatTitle: "आपकी ज़कात परिवार तक कैसे पहुँचती है",
    steps: ["आप देते हैं", "कमेटी जाँच करती है", "परिवार को मिलता है", "हिसाब छपता है"],
    stepLines: [
      "सोसाइटी के अपने बैंक खाते में, रसीद के साथ।",
      "हर अर्ज़ी कमेटी चुपचाप जाँचती है।",
      "मदद परिवार तक पहुँचती है। नाम कभी नहीं दिखता।",
      "हर रुपये का आना-जाना हिसाब के पन्ने पर है।",
    ],
    waiting: "रुकिए",
    done: "हो गया",
    askHelp: "मदद माँगिए",
    private: "निजी। सिर्फ़ कमेटी देखती है।",
    trust: "पब्लिक ट्रस्ट",
    society: "सोसाइटी",
    links: { about: "हम कौन हैं", history: "इतिहास", works: "काम और हिसाब", committee: "कमेटी", privacy: "गोपनीयता" },
    storyTitle: "पेवे की कहानी",
    story: [
      "1970 के दशक तक पेवे नाव से पहुँचा जाता था।",
      "वाशिष्ठी खाड़ी पर दो-तीन घंटे का सफ़र, और निकलने का वक़्त ज्वार तय करता था।",
      "फिर सड़क आई। खाड़ी आज भी यहीं है, और हम भी।",
    ],
    village3d: "3D गाँव में घूमिए",
    village3dTitle: "पेवे, 3D में",
    historyLink: "इतिहास पढ़िए",
    didYouKnow: "क्या आप जानते हैं",
    everything: "पेवे पर सब कुछ",
    together: "पेवे, साथ साथ",
    alerts: "फ़ोन अलर्ट",
    waGroup: "व्हाट्सऐप ग्रुप",
    facebook: "फ़ेसबुक",
    map: "नक्शे पर पेवे",
    newsTabs: "ख़बरें",
    drivers: "ड्राइवर और गाड़ी",
    emergency: "आपातकाल",
    office: "दफ़्तर",
    sms: "एसएमएस",
    address: "पता",
    membersIn: "सदस्य लॉगिन",
    officeIn: "दफ़्तर लॉगिन",
    greeting: "संदेश का अभिवादन",
    photo: "फ़ोटो",
    placeholder: "अस्थायी फ़ोटो: बदलनी है",
    top: "ऊपर चलिए",
  },
  mr: {
    sections: ["प्रवेशद्वार", "लाइव्ह", "आज पेवेत", "फलक", "पेवेला विचारा", "एकेक करून", "संस्था", "पेवेची कहाणी", "बाकी सर्व", "एकत्र", "कुरआन शरीफ", "पेवेचे व्यवसाय", "माझी कार्डे"],
    skip: "वगळा",
    waking: "पेवे उघडत आहे",
    welcome: "पेवेत आपले स्वागत आहे",
    enter: "आत या",
    jamaat: "जमात",
    wait: "थांबा",
    go: "चला",
    inLeft: (l) => `${l} मध्ये`,
    windowAlt: "वाशिष्ठी खाडीकाठचे पेवे: डोंगर, माड, मशीद आणि होडी, आजच्या आकाशाखाली",
    peweTime: "पेवेची वेळ",
    gulfTime: "दुबई आणि रियाध",
    settings: "भाषा आणि अक्षरे",
    account: "साइन इन आणि सूचना",
    language: "भाषा",
    textSize: "अक्षरांचा आकार",
    how: "कसे वापरावे",
    close: "बंद",
    donate: "दान",
    menu: "मेनू",
    home: "मुख्यपान",
    namaz: "नमाज",
    board: "फलक",
    help: "मदत",
    pause: "थांबवा",
    play: "चालू करा",
    urgent: "तातडीचे",
    putAway: "आजसाठी बाजूला ठेवा",
    gold: "सोने 10 ग्रॅम",
    air: "हवा",
    busTo: (p) => `${p}साठी एसटी बस`,
    ramadanIn: (n) => `रमजान ${n} दिवसांत`,
    ramadanNow: (n) => `रमजान, ${n}वा रोजा`,
    today: "आज",
    now: "आत्ता",
    nextJamaat: "पुढची जमात",
    allNamaz: "नमाजच्या सर्व वेळा",
    busTable: "बसचे वेळापत्रक",
    rates: "आज सकाळचे दर",
    allRates: "सर्व दर",
    weather: "हवामान",
    forecast: "संपूर्ण अंदाज",
    calendar: "इस्लामी तारीख",
    quran: "कुरआन",
    read: "वाचा",
    listen: "ऐका",
    kahf: "जुमा: सूरह अल-कहफ",
    khatam: "गावाचा खतम",
    juzRead: (n) => `30 पैकी ${n} पारे वाचले`,
    holidays: "सुट्ट्या",
    banksShut: "बँका बंद",
    noHoliday: "सध्या सुट्टी नाही",
    cricket: "क्रिकेट",
    music: "गाणी आणि रेडिओ",
    musicLine: "ड्रायव्हर गाणी, झंकार, रेडिओ",
    boardTitle: "फलक",
    boardLine: "पेवेने काय लावले आहे: पोस्ट, लग्न, नोकरी आणि मदत.",
    putUp: "पोस्ट टाका",
    seeBoard: "संपूर्ण फलक पाहा",
    chips: { services: "रेशन आणि परवाना", market: "खरेदी-विक्री", jobs: "नोकरी", functions: "समारंभ", help: "योजना आणि रक्तदाते" },
    pinned: "वर लावलेले",
    call: "कॉल",
    wa: "व्हॉट्सॲप",
    nothing: "आज फलकावर काही नवे नाही.",
    askTitle: "पेवेला काहीही विचारा",
    askLine: "नमाज, बस, नंबर, दर: लिहा किंवा बोला.",
    societyTitle: "संस्था",
    works: "पूर्ण कामे",
    families: "कुटुंबांना मदत",
    patients: "रुग्णांना मदत",
    since: "सेवा तेव्हापासून",
    zakatTitle: "तुमची जकात कुटुंबापर्यंत कशी पोहोचते",
    steps: ["तुम्ही देता", "समिती तपासते", "कुटुंबाला मिळते", "हिशोब प्रसिद्ध होतो"],
    stepLines: [
      "संस्थेच्या स्वतःच्या बँक खात्यात, पावतीसह.",
      "प्रत्येक अर्ज समिती शांतपणे तपासते.",
      "मदत कुटुंबापर्यंत पोहोचते. नाव कधीही दिसत नाही.",
      "प्रत्येक रुपयाचा हिशोब हिशोबाच्या पानावर आहे.",
    ],
    waiting: "थांबा",
    done: "झाले",
    askHelp: "मदत मागा",
    private: "खाजगी. फक्त समिती पाहते.",
    trust: "पब्लिक ट्रस्ट",
    society: "संस्था",
    links: { about: "आमच्याबद्दल", history: "इतिहास", works: "कामे आणि हिशोब", committee: "समिती", privacy: "गोपनीयता" },
    storyTitle: "पेवेची कहाणी",
    story: [
      "1970 च्या दशकापर्यंत पेवेला होडीने यावे लागे.",
      "वाशिष्ठी खाडीतून दोन-तीन तासांचा प्रवास, आणि निघण्याची वेळ भरती ठरवत असे.",
      "मग रस्ता आला. खाडी आजही इथेच आहे, आणि आम्हीही.",
    ],
    village3d: "3D गावात फिरा",
    village3dTitle: "पेवे, 3D मध्ये",
    historyLink: "इतिहास वाचा",
    didYouKnow: "तुम्हाला माहीत आहे का",
    everything: "पेवेवर सर्व काही",
    together: "पेवे, एकत्र",
    alerts: "फोन सूचना",
    waGroup: "व्हॉट्सॲप ग्रुप",
    facebook: "फेसबुक",
    map: "नकाशावर पेवे",
    newsTabs: "बातम्या",
    drivers: "चालक आणि वाहन",
    emergency: "आणीबाणी",
    office: "कार्यालय",
    sms: "एसएमएस",
    address: "पत्ता",
    membersIn: "सदस्य लॉगिन",
    officeIn: "कार्यालय लॉगिन",
    greeting: "संदेशातील अभिवादन",
    photo: "फोटो",
    placeholder: "तात्पुरता फोटो: बदलायचा आहे",
    top: "वर जा",
  },
  ur: {
    sections: ["دروازہ", "لائیو", "آج پیوے میں", "بورڈ", "پیوے سے پوچھیں", "ایک ایک کرکے", "سوسائٹی", "پیوے کی کہانی", "باقی سب", "ساتھ", "قرآن شریف", "پیوے کے کاروبار", "میرے کارڈ"],
    skip: "چھوڑیں",
    waking: "پیوے کھل رہا ہے",
    welcome: "پیوے میں خوش آمدید",
    enter: "اندر چلیے",
    jamaat: "جماعت",
    wait: "رکیے",
    go: "چلیے",
    inLeft: (l) => `${l} میں`,
    windowAlt: "وششٹی کھاڑی کے کنارے پیوے: پہاڑ، ناریل، مسجد اور کشتی، آج کے آسمان تلے",
    peweTime: "پیوے کا وقت",
    gulfTime: "دبئی اور ریاض",
    settings: "زبان اور حروف",
    account: "سائن اِن اور الرٹ",
    language: "زبان",
    textSize: "حروف کا سائز",
    how: "کیسے استعمال کریں",
    close: "بند",
    donate: "عطیہ",
    menu: "مینو",
    home: "ہوم",
    namaz: "نماز",
    board: "بورڈ",
    help: "مدد",
    pause: "روکیں",
    play: "چلائیں",
    urgent: "ضروری",
    putAway: "آج کے لیے ہٹائیں",
    gold: "سونا 10 گرام",
    air: "ہوا",
    busTo: (p) => `${p} کی ایس ٹی بس`,
    ramadanIn: (n) => `رمضان ${n} دن میں`,
    ramadanNow: (n) => `رمضان، ${n}واں روزہ`,
    today: "آج",
    now: "ابھی",
    nextJamaat: "اگلی جماعت",
    allNamaz: "نماز کے سب اوقات",
    busTable: "بس ٹائم ٹیبل",
    rates: "آج صبح کے ریٹ",
    allRates: "سب ریٹ",
    weather: "موسم",
    forecast: "پورا موسم",
    calendar: "اسلامی تاریخ",
    quran: "قرآن",
    read: "پڑھیں",
    listen: "سنیں",
    kahf: "جمعہ: سورۃ الکہف",
    khatam: "گاؤں کا ختم",
    juzRead: (n) => `30 میں سے ${n} پارے پڑھے گئے`,
    holidays: "چھٹیاں",
    banksShut: "بینک بند",
    noHoliday: "ابھی کوئی چھٹی نہیں",
    cricket: "کرکٹ",
    music: "گانے اور ریڈیو",
    musicLine: "ڈرائیور گانے، جھنکار، ریڈیو",
    boardTitle: "بورڈ",
    boardLine: "پیوے نے کیا لگایا ہے: پوسٹ، شادی، نوکری اور مدد۔",
    putUp: "پوسٹ ڈالیں",
    seeBoard: "پورا بورڈ دیکھیں",
    chips: { services: "راشن اور لائسنس", market: "خرید و فروخت", jobs: "نوکری", functions: "تقریبات", help: "اسکیمیں اور خون دینے والے" },
    pinned: "اوپر لگا",
    call: "کال",
    wa: "واٹس ایپ",
    nothing: "آج بورڈ پر کچھ نیا نہیں۔",
    askTitle: "پیوے سے کچھ بھی پوچھیں",
    askLine: "نماز، بس، نمبر، ریٹ: لکھیں یا بولیں۔",
    societyTitle: "سوسائٹی",
    works: "کام مکمل",
    families: "خاندانوں کی مدد",
    patients: "مریضوں کی مدد",
    since: "خدمت تب سے",
    zakatTitle: "آپ کی زکوٰۃ خاندان تک کیسے پہنچتی ہے",
    steps: ["آپ دیتے ہیں", "کمیٹی جانچتی ہے", "خاندان کو ملتا ہے", "حساب شائع ہوتا ہے"],
    stepLines: [
      "سوسائٹی کے اپنے بینک کھاتے میں، رسید کے ساتھ۔",
      "ہر درخواست کمیٹی خاموشی سے جانچتی ہے۔",
      "مدد خاندان تک پہنچتی ہے۔ نام کبھی نہیں دکھتا۔",
      "ہر روپے کا آنا جانا حساب کے صفحے پر ہے۔",
    ],
    waiting: "رکیے",
    done: "ہو گیا",
    askHelp: "مدد مانگیں",
    private: "نجی۔ صرف کمیٹی دیکھتی ہے۔",
    trust: "پبلک ٹرسٹ",
    society: "سوسائٹی",
    links: { about: "ہم کون ہیں", history: "تاریخ", works: "کام اور حساب", committee: "کمیٹی", privacy: "رازداری" },
    storyTitle: "پیوے کی کہانی",
    story: [
      "1970 کی دہائی تک پیوے کشتی سے پہنچا جاتا تھا۔",
      "وششٹی کھاڑی پر دو تین گھنٹے کا سفر، اور نکلنے کا وقت جوار طے کرتا تھا۔",
      "پھر سڑک آئی۔ کھاڑی آج بھی یہیں ہے، اور ہم بھی۔",
    ],
    village3d: "3D گاؤں میں گھومیں",
    village3dTitle: "پیوے، 3D میں",
    historyLink: "تاریخ پڑھیں",
    didYouKnow: "کیا آپ جانتے ہیں",
    everything: "پیوے پر سب کچھ",
    together: "پیوے، ساتھ ساتھ",
    alerts: "فون الرٹ",
    waGroup: "واٹس ایپ گروپ",
    facebook: "فیس بک",
    map: "نقشے پر پیوے",
    newsTabs: "خبریں",
    drivers: "ڈرائیور اور گاڑی",
    emergency: "ایمرجنسی",
    office: "دفتر",
    sms: "ایس ایم ایس",
    address: "پتہ",
    membersIn: "ممبر لاگ ان",
    officeIn: "دفتر لاگ ان",
    greeting: "پیغام کا سلام",
    photo: "تصویر",
    placeholder: "عارضی تصویر: بدلنی ہے",
    top: "اوپر چلیں",
  },
};

/** "PEWE, TOGETHER" in the five, for the closing (shown to everyone, each in its own script). */
export const TOGETHER_ALL: { lang: Lang; text: string }[] = [
  { lang: "en", text: "Pewe, together" },
  { lang: "hi", text: "पेवे, साथ साथ" },
  { lang: "mr", text: "पेवे, एकत्र" },
  { lang: "ur", text: "پیوے، ساتھ ساتھ" },
  { lang: "hn", text: "Pewe, saath saath" },
];

/**
 * "How to use", brought up to the new front page: the steps that changed
 * (the bottom bar, Donate, the language button) by their place in the old
 * guide (lib/i18n/home.ts); the others stay as they were.
 */
export const LIVE_GUIDE_STEPS: Record<Lang, Record<number, string>> = {
  en: {
    1: "The bar at the bottom of the screen takes you Home, to the Namaz times, Donate and Ask for help, and opens the Menu with every page, the Notice board too.",
    3: "To give Zakat or a donation, tap Donate: at the top on a computer, in the bar at the bottom on a phone.",
    4: "The globe button at the top changes the language (English, Hinglish, Hindi, Marathi or Urdu) and makes the letters bigger.",
  },
  hn: {
    1: "Neeche ki patti se Home, Namaz, Daan aur Madad khulte hain, aur Menu mein Notice board samet saare pages hain.",
    3: "Zakat ya daan dene ke liye 'Daan' dabaiye: computer par upar, phone par neeche ki patti mein.",
    4: "Upar globe wala button bhasha badalta hai (English, Hinglish, Hindi, Marathi ya Urdu) aur akshar bade karta hai.",
  },
  hi: {
    1: "नीचे की पट्टी से होम, नमाज़, दान और मदद खुलते हैं, और मेन्यू में सूचना पट समेत सारे पेज हैं।",
    3: "ज़कात या दान देने के लिए 'दान' दबाइए: कंप्यूटर पर ऊपर, फ़ोन पर नीचे की पट्टी में।",
    4: "ऊपर ग्लोब वाला बटन भाषा बदलता है (English, Hinglish, हिन्दी, मराठी या اردو) और अक्षर बड़े करता है।",
  },
  mr: {
    1: "खालच्या पट्टीतून मुख्यपान, नमाज, दान आणि मदत उघडतात, आणि मेनूमध्ये सूचना फलकासह सगळी पाने आहेत.",
    3: "जकात किंवा दान देण्यासाठी 'दान' दाबा: संगणकावर वर, फोनवर खालच्या पट्टीत.",
    4: "वरचे ग्लोबचे बटण भाषा बदलते (English, Hinglish, हिन्दी, मराठी किंवा اردو) आणि अक्षरे मोठी करते.",
  },
  ur: {
    1: "نیچے کی پٹی سے ہوم، نماز، عطیہ اور مدد کھلتے ہیں، اور مینو میں نوٹس بورڈ سمیت سارے صفحے ہیں۔",
    3: "زکوٰۃ یا عطیہ دینے کے لیے 'عطیہ' دبائیں: کمپیوٹر پر اوپر، فون پر نیچے کی پٹی میں۔",
    4: "اوپر گلوب والا بٹن زبان بدلتا ہے (English، Hinglish، हिन्दी، मराठी یا اردو) اور حروف بڑے کرتا ہے۔",
  },
};
