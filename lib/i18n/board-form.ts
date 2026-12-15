import type { Degree, PostKind, WorkKind } from "@/lib/board";
import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/**
 * "Send a post" in five languages: what each kind is called, its boxes, the
 * form's own words, what goes wrong, and the page around it. The office's
 * form stays in English.
 */

type Box = { title: string; titleHint: string; date?: string; field?: string; file?: string };

export interface BoardFormText {
  kinds: Record<PostKind, string>;
  boxes: Record<PostKind, Box>;
  degrees: Record<Degree, string>;
  workKinds: Record<WorkKind, string>;
  w: {
    what: string;
    pickOne: string;
    required: string;
    optional: string;
    more: string;
    fewLines: string;
    village: string;
    show: string;
    theNumber: string;
    numNeeded: string;
    numOptional: string;
    fileOpt: string;
    fileHint: string;
    addFile: string;
    morePhoto: string;
    morePhotoHint: string;
    another: string;
    remove: string;
    cv: string;
    cvHint: string;
    addCv: string;
    name: string;
    nameHint: string;
    mobile: string;
    mobileHint: string;
    addMore: string;
    change: string;
    send: string;
    sending: string;
    taken: (day: string) => string;
    takenList: (days: string) => string;
    noneTaken: string;
    email: string;
    emailHint: string;
    where: string;
    whereHint: string;
    note: string;
  };
  e: {
    kind: string;
    title: (box: string) => string;
    datePick: string;
    dateNeeded: (box: string) => string;
    past: string;
    notFuture: string;
    schemeGone: string;
    fieldPick: (box: string) => string;
    fieldWrite: (box: string) => string;
    contactDir: string;
    mobile: string;
    contactNeeded: string;
    name: string;
    phoneNeeded: string;
    big: string;
    file: string;
    marriageTaken: (day: string, title: string) => string;
    tooMany: string;
    email: string;
    where: string;
  };
  page: {
    eyebrow: string;
    title: string;
    titleEm: string;
    received: string;
    receivedLine: string;
    another: string;
    board: string;
    home: string;
    facts: [string, string][];
    office: string;
    guide: Guide;
  };
}

const en: BoardFormText = {
  kinds: {
    marriage: "Marriage / Nikah", death: "Death", function: "Function or meeting", news: "Pewe news", vacancy: "Job vacancy",
    seeking: "Looking for work", graduate: "Graduated or passed", sale: "For sale", wanted: "Wanted or need help",
    directory: "A number for the directory", lost: "Lost and found", scheme: "Scheme or scholarship", blood: "Blood donor",
    tournament: "Pewe tournament or match", work: "Village work needed",
    ration: "Ration shop notice", licence: "Driving licence and RTO", business: "Pewe business",
  },
  boxes: {
    marriage: { title: "Names of the bride and groom", titleHint: "As on the wedding card", date: "Marriage date", field: "Hall or place", file: "The wedding card" },
    death: { title: "Who has passed away", titleHint: "Name, and whose father, mother, son…", date: "Date", field: "Funeral (janaza): where and when" },
    function: { title: "What is it", titleHint: "A function, a jalsa, a meeting", date: "Date", field: "Where", file: "The invitation or a poster" },
    news: { title: "Headline", titleHint: "One line", file: "A photo" },
    vacancy: { title: "What job", titleHint: "The post, and where", field: "Company or place", file: "The job notice" },
    seeking: { title: "Your name", titleHint: "The person looking for work", field: "What work" },
    graduate: { title: "Name and what was passed", titleHint: "Name, degree, and the college", field: "Became", file: "A photo" },
    sale: { title: "What is for sale", titleHint: "Mangoes, land, a vehicle…", file: "A photo" },
    wanted: { title: "What is needed", titleHint: "A tenant, a driver, a carpenter…", file: "A photo" },
    directory: { title: "Name", titleHint: "The person, the office or the shop", field: "What it is" },
    lost: { title: "What was lost or found", titleHint: "A phone, papers, a bag, an animal…", date: "When", field: "Where", file: "A photo" },
    scheme: { title: "Which scheme or scholarship", titleHint: "Its name, and who can apply", date: "Last date to apply", field: "Where to apply", file: "The notice or the form" },
    blood: { title: "Donor's name", titleHint: "The person ready to give blood", field: "Blood group" },
    tournament: { title: "Which tournament or match", titleHint: "Cricket, football, kabaddi; who is playing", date: "Date", field: "Ground", file: "The poster" },
    work: { title: "What needs doing", titleHint: "A broken road light near the school, a leaking water pipe…", field: "What kind of work", file: "A photo of it" },
    ration: { title: "What is the news", titleHint: "Ration has come, the distribution days, an e-KYC camp…", date: "From which day", field: "Where and what time", file: "The notice or a photo" },
    licence: { title: "What is it", titleHint: "A learning licence camp, licence renewal, vehicle papers…", date: "Date", field: "Where", file: "The poster or the notice" },
    business: { title: "The business", titleHint: "The shop or service, and whose it is", field: "What it does, and where", file: "The visiting card or a photo" },
  },
  workKinds: { light: "Road light", water: "Water supply", road: "Road", drain: "Drain or gutter", repair: "Something broken: repair", cleaning: "Cleaning", other: "Other: carpets, mats or anything else" },
  degrees: {
    doctor: "Doctor (MBBS, BUMS, BAMS, BDS, BHMS)", engineer: "Engineer", nurse: "Nurse or pharmacist", teacher: "Teacher (B.Ed, D.Ed)",
    other: "Other degree or diploma", school: "SSC or HSC",
  },
  w: {
    what: "What is it?", pickOne: "Pick one", required: "Required", optional: "Optional", more: "More about it", fewLines: "Optional. A few lines",
    village: "Village or town", show: "Number to show on the post", theNumber: "The number", numNeeded: "Required. Indian numbers only",
    numOptional: "Optional. Indian numbers only. Empty: people ask the office", fileOpt: "(optional)",
    fileHint: "A photo or a PDF. Shown on the post once it is up", morePhoto: "Another photo", morePhotoHint: "Up to 4 photos in all: the shop, the work, the menu or price list", addFile: "Add a photo or a PDF", another: "Choose another", remove: "Remove",
    cv: "Your CV", cvHint: "Optional. A photo or a PDF. Only the committee sees it", addCv: "Add your CV", name: "Your name",
    nameHint: "Shown on the post as Sent by", mobile: "Your mobile", mobileHint: "Required. Not shown: the committee rings this if needed",
    addMore: "Add more (optional)", change: "Change", send: "Send to the committee", sending: "Sending…",
    taken: (d) => `${d} is already taken. Please choose another day.`,
    takenList: (l) => `Dates already taken: ${l}. Only one marriage is put up for each day.`,
    noneTaken: "No dates are taken yet. Only one marriage is put up for each day.",
    email: "Your email", emailHint: "Optional. For the committee's reply", where: "Where exactly", whereHint: "Required. The wadi, and near what",
    note: "All requests are approved by the management after checking. We reply on WhatsApp and by email.",
  },
  e: {
    kind: "What is it? Pick one.", title: (b) => `${b}: write it in a line.`, datePick: "Pick the date from the calendar.",
    dateNeeded: (b) => `${b}: pick it from the calendar.`, past: "This date has passed. Choose today or a later date.",
    notFuture: "Pick today or a day before.", schemeGone: "This last date has gone.", fieldPick: (b) => `${b}: pick one.`,
    fieldWrite: (b) => `${b}: write it in a few words.`, contactDir: "An Indian number: a 10-digit mobile, or a landline with its STD code.",
    mobile: "An Indian mobile number, 10 digits.", contactNeeded: "The number to list.", name: "Your name, so the committee knows who sent it.",
    phoneNeeded: "Your mobile, so the committee can ring you before it goes up.", big: "This file is too big (3 MB at most). Add a photo of it instead.",
    file: "Choose a photo or a PDF.",
    marriageTaken: (d, t) => `${d} already has a marriage on the board (${t}). Please pick another date, or talk to the office.`,
    tooMany: "Ten posts have come from here today. Please send more tomorrow.",
    email: "Write the email in full, like name@gmail.com.", where: "Where exactly: the wadi, and near what.",
  },
  page: {
    eyebrow: "Pewe board · Send a post", title: "Send a post", titleEm: "to the notice board", received: "Received.",
    receivedLine: "A committee member will check it before it is shown on the notice board. If anything needs checking, they will call you.",
    another: "Send another", board: "The notice board", home: "The front page",
    facts: [
      ["What can be posted", "Marriages, deaths, functions and meetings, Pewe's news, jobs, people looking for work, graduates, things for sale or needed, village work needed (a road light, water, a repair), and numbers for the directory, ration shop and driving licence notices, and our people's businesses."],
      ["Who checks it", "A committee member checks every post before it is shown."],
      ["What is shown", "What you write, your name as Sent by, and a number only if you give one to show. Your own mobile is never shown."],
      ["Marriage dates", "Only one marriage is put up for each day, so a date already taken cannot be used again."],
    ],
    office: "Or tell the office:",
    guide: {
      title: "How to send a post",
      steps: [
        "Pick what it is: a marriage, a death, a job, something for sale…",
        "Fill in the boxes. Only a few are needed; the rest are optional.",
        "Add a photo or a PDF if you have one, like a wedding card or a poster.",
        "Write your name and mobile. Your mobile is never shown.",
        "Tap Send to the committee. A committee member checks it and puts it up.",
      ],
    },
  },
};

const hn: BoardFormText = {
  kinds: {
    marriage: "Shaadi / Nikah", death: "Inteqal", function: "Function ya meeting", news: "Pewe ki khabar", vacancy: "Naukri khaali hai",
    seeking: "Kaam dhoondh rahe hain", graduate: "Degree / pass hue", sale: "Bechna hai", wanted: "Chahiye / madad",
    directory: "Directory ke liye number", lost: "Kho gaya / mila", scheme: "Yojana ya scholarship", blood: "Blood donor",
    tournament: "Pewe tournament ya match", work: "Gaon ka kaam chahiye",
    ration: "Ration dukaan ki khabar", licence: "Driving licence aur RTO", business: "Pewe ka kaarobaar",
  },
  boxes: {
    marriage: { title: "Dulhan aur dulhe ke naam", titleHint: "Jaise shaadi ke card par hain", date: "Shaadi ki tareekh", field: "Hall ya jagah", file: "Shaadi ka card" },
    death: { title: "Kiska inteqal hua", titleHint: "Naam, aur kis ke walid, walida, bete…", date: "Tareekh", field: "Janaza: kahan aur kab" },
    function: { title: "Kya hai", titleHint: "Function, jalsa, meeting", date: "Tareekh", field: "Kahan", file: "Daawatnama ya poster" },
    news: { title: "Khabar ki surkhi", titleHint: "Ek line", file: "Ek photo" },
    vacancy: { title: "Kaunsi naukri", titleHint: "Post, aur kahan", field: "Company ya jagah", file: "Naukri ka notice" },
    seeking: { title: "Aapka naam", titleHint: "Jo kaam dhoondh rahe hain", field: "Kaunsa kaam" },
    graduate: { title: "Naam aur kya pass kiya", titleHint: "Naam, degree, aur college", field: "Kya bane", file: "Ek photo" },
    sale: { title: "Kya bechna hai", titleHint: "Aam, zameen, gaadi…", file: "Ek photo" },
    wanted: { title: "Kya chahiye", titleHint: "Kirayedaar, driver, carpenter…", file: "Ek photo" },
    directory: { title: "Naam", titleHint: "Aadmi, daftar ya dukaan", field: "Kya hai" },
    lost: { title: "Kya khoya ya mila", titleHint: "Phone, kaagaz, bag, jaanwar…", date: "Kab", field: "Kahan", file: "Ek photo" },
    scheme: { title: "Kaunsi yojana ya scholarship", titleHint: "Naam, aur kaun apply kar sakta hai", date: "Apply ki aakhri tareekh", field: "Kahan apply karein", file: "Notice ya form" },
    blood: { title: "Donor ka naam", titleHint: "Jo khoon dene ke liye taiyaar hain", field: "Blood group" },
    tournament: { title: "Kaunsa tournament ya match", titleHint: "Cricket, football, kabaddi; kaun khel raha hai", date: "Tareekh", field: "Maidaan", file: "Poster" },
    work: { title: "Kya kaam karna hai", titleHint: "School ke paas road light kharab, paani ki pipe leak…", field: "Kaam ki kism", file: "Uski photo" },
    ration: { title: "Kya khabar hai", titleHint: "Ration aaya, vitran ke din, e-KYC camp…", date: "Kis din se", field: "Kahan aur kitne baje", file: "Notice ya photo" },
    licence: { title: "Kya hai", titleHint: "Learning licence camp, licence renewal, gaadi ke kaagaz…", date: "Tareekh", field: "Kahan", file: "Poster ya notice" },
    business: { title: "Kaarobaar", titleHint: "Dukaan ya kaam, aur kiska hai", field: "Kya karte hain, aur kahan", file: "Visiting card ya photo" },
  },
  workKinds: { light: "Road light", water: "Paani", road: "Rasta", drain: "Naali / gutter", repair: "Toota hai: marammat", cleaning: "Safai", other: "Kuch aur: carpet, chatai ya aur kuch" },
  degrees: {
    doctor: "Doctor (MBBS, BUMS, BAMS, BDS, BHMS)", engineer: "Engineer", nurse: "Nurse ya pharmacist", teacher: "Teacher (B.Ed, D.Ed)",
    other: "Doosri degree ya diploma", school: "SSC ya HSC",
  },
  w: {
    what: "Kya hai?", pickOne: "Ek chuniye", required: "Zaroori", optional: "Agar chahein", more: "Aur jaankari", fewLines: "Agar chahein. Kuch lines",
    village: "Gaon ya shehar", show: "Post par dikhane wala number", theNumber: "Number", numNeeded: "Zaroori. Sirf Indian number",
    numOptional: "Agar chahein. Sirf Indian number. Khaali: log office se poochhenge", fileOpt: "(agar chahein)",
    fileHint: "Photo ya PDF. Post lagne ke baad dikhegi", morePhoto: "Ek aur photo", morePhotoHint: "Kul 4 photo tak: dukaan, kaam, menu ya rate list", addFile: "Photo ya PDF lagaiye", another: "Doosri chuniye", remove: "Hataiye",
    cv: "Aapka CV", cvHint: "Agar chahein. Photo ya PDF. Sirf committee dekhegi", addCv: "Apna CV lagaiye", name: "Aapka naam",
    nameHint: "Post par 'Bheja' mein dikhega", mobile: "Aapka mobile", mobileHint: "Zaroori. Dikhega nahin: zaroorat ho to committee call karegi",
    addMore: "Aur jodiye (agar chahein)", change: "Badliye", send: "Committee ko bhejiye", sending: "Bhej rahe hain…",
    taken: (d) => `${d} pehle se le li gayi hai. Koi doosra din chuniye.`,
    takenList: (l) => `Yeh tareekhen le li gayi hain: ${l}. Ek din mein ek hi shaadi lagti hai.`,
    noneTaken: "Abhi koi tareekh nahin li gayi. Ek din mein ek hi shaadi lagti hai.",
    email: "Aapka email", emailHint: "Agar chahein. Committee ke jawab ke liye", where: "Theek kahan", whereHint: "Zaroori. Wadi, aur kis ke paas",
    note: "Har darkhwast management check karke manzoor karta hai. Jawab WhatsApp aur email par diya jaata hai.",
  },
  e: {
    kind: "Kya hai? Ek chuniye.", title: (b) => `${b}: ek line mein likhiye.`, datePick: "Calendar se tareekh chuniye.",
    dateNeeded: (b) => `${b}: calendar se chuniye.`, past: "Yeh tareekh guzar gayi. Aaj ya aage ki tareekh chuniye.",
    notFuture: "Aaj ya pehle ka din chuniye.", schemeGone: "Yeh aakhri tareekh guzar gayi.", fieldPick: (b) => `${b}: ek chuniye.`,
    fieldWrite: (b) => `${b}: kuch shabdon mein likhiye.`, contactDir: "Indian number: 10 ank ka mobile, ya STD code ke saath landline.",
    mobile: "Indian mobile number, 10 ank.", contactNeeded: "Directory ka number.", name: "Aapka naam, taaki committee ko pata ho kisne bheja.",
    phoneNeeded: "Aapka mobile, taaki post lagne se pehle committee call kar sake.", big: "Yeh file bahut badi hai (zyada se zyada 3 MB). Iski photo lagaiye.",
    file: "Photo ya PDF chuniye.",
    marriageTaken: (d, t) => `${d} ko board par pehle se ek shaadi hai (${t}). Doosri tareekh chuniye, ya office se baat kijiye.`,
    tooMany: "Yahan se aaj das post aa chuke hain. Baaki kal bhejiye.",
    email: "Email poora likhiye, jaise name@gmail.com.", where: "Theek kahan: wadi, aur kis ke paas.",
  },
  page: {
    eyebrow: "Pewe board · Post bhejiye", title: "Post bhejiye", titleEm: "notice board par", received: "Mil gaya.",
    receivedLine: "Notice board par lagane se pehle committee ka ek member ise dekhega. Kuch poochhna ho to woh aapko call karenge.",
    another: "Ek aur bhejiye", board: "Notice board", home: "Pehla page",
    facts: [
      ["Kya bhej sakte hain", "Shaadi, inteqal, function aur meeting, Pewe ki khabar, naukri, kaam dhoondhne wale, pass hone wale, bechne ya chahiye wali cheezein, gaon ka kaam (road light, paani, marammat), aur directory ke number, ration dukaan aur driving licence ki khabar, aur hamare logon ka kaarobaar."],
      ["Kaun dekhta hai", "Har post lagne se pehle committee ka ek member dekhta hai."],
      ["Kya dikhta hai", "Jo aap likhte hain, 'Bheja' mein aapka naam, aur number sirf tab jab aap dikhane ke liye dein. Aapka apna mobile kabhi nahin dikhta."],
      ["Shaadi ki tareekhen", "Ek din mein ek hi shaadi lagti hai, isliye li hui tareekh dobara nahin li ja sakti."],
    ],
    office: "Ya office ko bataiye:",
    guide: {
      title: "Post kaise bhejein",
      steps: [
        "Chuniye kya hai: shaadi, inteqal, naukri, bechne ki cheez…",
        "Dabbe bhariye. Sirf kuch zaroori hain, baaki agar chahein.",
        "Photo ya PDF ho to lagaiye, jaise shaadi ka card ya poster.",
        "Apna naam aur mobile likhiye. Aapka mobile kabhi nahin dikhta.",
        "'Committee ko bhejiye' dabaiye. Committee ka ek member dekh kar lagayega.",
      ],
    },
  },
};

const hi: BoardFormText = {
  kinds: {
    marriage: "शादी / निकाह", death: "इंतक़ाल", function: "समारोह या बैठक", news: "पेवे की ख़बर", vacancy: "नौकरी ख़ाली है",
    seeking: "काम की तलाश", graduate: "डिग्री / पास हुए", sale: "बेचना है", wanted: "चाहिए / मदद", directory: "डायरेक्टरी के लिए नंबर",
    lost: "खोया / मिला", scheme: "योजना या छात्रवृत्ति", blood: "रक्तदाता", tournament: "पेवे टूर्नामेंट या मैच", work: "गाँव का काम चाहिए",
    ration: "राशन दुकान की सूचना", licence: "ड्राइविंग लाइसेंस और RTO", business: "पेवे का कारोबार",
  },
  boxes: {
    marriage: { title: "दुल्हन और दूल्हे के नाम", titleHint: "जैसे शादी के कार्ड पर हैं", date: "शादी की तारीख़", field: "हॉल या जगह", file: "शादी का कार्ड" },
    death: { title: "किसका इंतक़ाल हुआ", titleHint: "नाम, और किसके पिता, माँ, बेटे…", date: "तारीख़", field: "जनाज़ा: कहाँ और कब" },
    function: { title: "क्या है", titleHint: "समारोह, जलसा, बैठक", date: "तारीख़", field: "कहाँ", file: "निमंत्रण या पोस्टर" },
    news: { title: "ख़बर की सुर्ख़ी", titleHint: "एक पंक्ति", file: "एक फ़ोटो" },
    vacancy: { title: "कौन सी नौकरी", titleHint: "पद, और कहाँ", field: "कंपनी या जगह", file: "नौकरी का नोटिस" },
    seeking: { title: "आपका नाम", titleHint: "जो काम ढूँढ रहे हैं", field: "कौन सा काम" },
    graduate: { title: "नाम और क्या पास किया", titleHint: "नाम, डिग्री, और कॉलेज", field: "क्या बने", file: "एक फ़ोटो" },
    sale: { title: "क्या बेचना है", titleHint: "आम, ज़मीन, गाड़ी…", file: "एक फ़ोटो" },
    wanted: { title: "क्या चाहिए", titleHint: "किरायेदार, ड्राइवर, बढ़ई…", file: "एक फ़ोटो" },
    directory: { title: "नाम", titleHint: "व्यक्ति, दफ़्तर या दुकान", field: "क्या है" },
    lost: { title: "क्या खोया या मिला", titleHint: "फ़ोन, काग़ज़, बैग, जानवर…", date: "कब", field: "कहाँ", file: "एक फ़ोटो" },
    scheme: { title: "कौन सी योजना या छात्रवृत्ति", titleHint: "उसका नाम, और कौन आवेदन कर सकता है", date: "आवेदन की आख़िरी तारीख़", field: "कहाँ आवेदन करें", file: "नोटिस या फ़ॉर्म" },
    blood: { title: "रक्तदाता का नाम", titleHint: "जो ख़ून देने के लिए तैयार हैं", field: "ब्लड ग्रुप" },
    tournament: { title: "कौन सा टूर्नामेंट या मैच", titleHint: "क्रिकेट, फ़ुटबॉल, कबड्डी; कौन खेल रहा है", date: "तारीख़", field: "मैदान", file: "पोस्टर" },
    work: { title: "क्या काम करना है", titleHint: "स्कूल के पास रोड लाइट ख़राब, पानी का पाइप लीक…", field: "काम की क़िस्म", file: "उसकी फ़ोटो" },
    ration: { title: "क्या सूचना है", titleHint: "राशन आया, वितरण के दिन, ई-केवाईसी कैंप…", date: "किस दिन से", field: "कहाँ और कितने बजे", file: "सूचना या फ़ोटो" },
    licence: { title: "क्या है", titleHint: "लर्निंग लाइसेंस कैंप, लाइसेंस नवीनीकरण, गाड़ी के काग़ज़…", date: "तारीख़", field: "कहाँ", file: "पोस्टर या सूचना" },
    business: { title: "कारोबार", titleHint: "दुकान या सेवा, और किसकी है", field: "क्या करते हैं, और कहाँ", file: "विज़िटिंग कार्ड या फ़ोटो" },
  },
  workKinds: { light: "रोड लाइट", water: "पानी", road: "रास्ता", drain: "नाली / गटर", repair: "टूटा है: मरम्मत", cleaning: "सफ़ाई", other: "कुछ और: कालीन, चटाई या और कुछ" },
  degrees: {
    doctor: "डॉक्टर (MBBS, BUMS, BAMS, BDS, BHMS)", engineer: "इंजीनियर", nurse: "नर्स या फ़ार्मासिस्ट", teacher: "शिक्षक (B.Ed, D.Ed)",
    other: "दूसरी डिग्री या डिप्लोमा", school: "SSC या HSC",
  },
  w: {
    what: "क्या है?", pickOne: "एक चुनिए", required: "ज़रूरी", optional: "वैकल्पिक", more: "और जानकारी", fewLines: "वैकल्पिक। कुछ पंक्तियाँ",
    village: "गाँव या शहर", show: "पोस्ट पर दिखाने वाला नंबर", theNumber: "नंबर", numNeeded: "ज़रूरी। सिर्फ़ भारतीय नंबर",
    numOptional: "वैकल्पिक। सिर्फ़ भारतीय नंबर। ख़ाली हो तो लोग दफ़्तर से पूछेंगे", fileOpt: "(वैकल्पिक)",
    fileHint: "फ़ोटो या PDF। पोस्ट लगने के बाद दिखेगी", morePhoto: "एक और फ़ोटो", morePhotoHint: "कुल 4 फ़ोटो तक: दुकान, काम, मेन्यू या रेट लिस्ट", addFile: "फ़ोटो या PDF लगाइए", another: "दूसरी चुनिए", remove: "हटाइए",
    cv: "आपका CV", cvHint: "वैकल्पिक। फ़ोटो या PDF। सिर्फ़ कमेटी देखेगी", addCv: "अपना CV लगाइए", name: "आपका नाम",
    nameHint: "पोस्ट पर 'भेजने वाले' में दिखेगा", mobile: "आपका मोबाइल", mobileHint: "ज़रूरी। दिखेगा नहीं: ज़रूरत हो तो कमेटी फ़ोन करेगी",
    addMore: "और जोड़िए (वैकल्पिक)", change: "बदलिए", send: "कमेटी को भेजिए", sending: "भेज रहे हैं…",
    taken: (d) => `${d} पहले से ली जा चुकी है। कृपया कोई दूसरा दिन चुनिए।`,
    takenList: (l) => `ये तारीख़ें ली जा चुकी हैं: ${l}। एक दिन में एक ही शादी लगाई जाती है।`,
    noneTaken: "अभी कोई तारीख़ नहीं ली गई। एक दिन में एक ही शादी लगाई जाती है।",
    email: "आपका ईमेल", emailHint: "अगर चाहें। कमेटी के जवाब के लिए", where: "ठीक कहाँ", whereHint: "ज़रूरी। वाडी, और किसके पास",
    note: "हर दरख़्वास्त मैनेजमेंट जाँच कर मंज़ूर करता है। जवाब व्हाट्सऐप और ईमेल पर दिया जाता है।",
  },
  e: {
    kind: "क्या है? एक चुनिए।", title: (b) => `${b}: एक पंक्ति में लिखिए।`, datePick: "कैलेंडर से तारीख़ चुनिए।",
    dateNeeded: (b) => `${b}: कैलेंडर से चुनिए।`, past: "यह तारीख़ बीत चुकी है। आज या आगे की तारीख़ चुनिए।",
    notFuture: "आज या पहले का दिन चुनिए।", schemeGone: "यह आख़िरी तारीख़ बीत चुकी है।", fieldPick: (b) => `${b}: एक चुनिए।`,
    fieldWrite: (b) => `${b}: कुछ शब्दों में लिखिए।`, contactDir: "भारतीय नंबर: 10 अंकों का मोबाइल, या STD कोड के साथ लैंडलाइन।",
    mobile: "भारतीय मोबाइल नंबर, 10 अंक।", contactNeeded: "डायरेक्टरी का नंबर।", name: "आपका नाम, ताकि कमेटी को पता हो किसने भेजा।",
    phoneNeeded: "आपका मोबाइल, ताकि पोस्ट लगने से पहले कमेटी फ़ोन कर सके।", big: "यह फ़ाइल बहुत बड़ी है (ज़्यादा से ज़्यादा 3 MB)। इसकी फ़ोटो लगाइए।",
    file: "फ़ोटो या PDF चुनिए।",
    marriageTaken: (d, t) => `${d} को बोर्ड पर पहले से एक शादी है (${t})। कोई दूसरी तारीख़ चुनिए, या दफ़्तर से बात कीजिए।`,
    tooMany: "यहाँ से आज दस पोस्ट आ चुकी हैं। बाक़ी कल भेजिए।",
    email: "ईमेल पूरा लिखिए, जैसे name@gmail.com।", where: "ठीक कहाँ: वाडी, और किसके पास।",
  },
  page: {
    eyebrow: "पेवे बोर्ड · पोस्ट भेजिए", title: "पोस्ट भेजिए", titleEm: "सूचना पट पर", received: "मिल गया।",
    receivedLine: "सूचना पट पर लगाने से पहले कमेटी का एक सदस्य इसे देखेगा। कुछ पूछना हो तो वे आपको फ़ोन करेंगे।",
    another: "एक और भेजिए", board: "सूचना पट", home: "पहला पेज",
    facts: [
      ["क्या भेज सकते हैं", "शादी, इंतक़ाल, समारोह और बैठक, पेवे की ख़बर, नौकरी, काम ढूँढने वाले, पास होने वाले, बेचने या चाहिए वाली चीज़ें, गाँव का काम (रोड लाइट, पानी, मरम्मत), और डायरेक्टरी के नंबर, राशन दुकान और ड्राइविंग लाइसेंस की सूचना, और हमारे लोगों का कारोबार।"],
      ["कौन देखता है", "हर पोस्ट लगने से पहले कमेटी का एक सदस्य देखता है।"],
      ["क्या दिखता है", "जो आप लिखते हैं, 'भेजने वाले' में आपका नाम, और नंबर सिर्फ़ तब जब आप दिखाने के लिए दें। आपका अपना मोबाइल कभी नहीं दिखता।"],
      ["शादी की तारीख़ें", "एक दिन में एक ही शादी लगाई जाती है, इसलिए ली हुई तारीख़ दोबारा नहीं ली जा सकती।"],
    ],
    office: "या दफ़्तर को बताइए:",
    guide: {
      title: "पोस्ट कैसे भेजें",
      steps: [
        "चुनिए क्या है: शादी, इंतक़ाल, नौकरी, बेचने की चीज़…",
        "ख़ाने भरिए। सिर्फ़ कुछ ज़रूरी हैं, बाक़ी वैकल्पिक।",
        "फ़ोटो या PDF हो तो लगाइए, जैसे शादी का कार्ड या पोस्टर।",
        "अपना नाम और मोबाइल लिखिए। आपका मोबाइल कभी नहीं दिखता।",
        "'कमेटी को भेजिए' दबाइए। कमेटी का एक सदस्य देखकर लगाएगा।",
      ],
    },
  },
};

const mr: BoardFormText = {
  kinds: {
    marriage: "लग्न / निकाह", death: "निधन", function: "कार्यक्रम किंवा बैठक", news: "पेवेची बातमी", vacancy: "नोकरीची जागा",
    seeking: "काम शोधत आहे", graduate: "पदवी / उत्तीर्ण", sale: "विकायचे आहे", wanted: "हवे आहे / मदत", directory: "डिरेक्टरीसाठी नंबर",
    lost: "हरवले / सापडले", scheme: "योजना किंवा शिष्यवृत्ती", blood: "रक्तदाता", tournament: "पेवे स्पर्धा किंवा सामना", work: "गावाचे काम हवे",
    ration: "रेशन दुकानाची सूचना", licence: "वाहन परवाना व RTO", business: "पेवेचा व्यवसाय",
  },
  boxes: {
    marriage: { title: "वधू आणि वराची नावे", titleHint: "लग्नपत्रिकेवर आहेत तशी", date: "लग्नाची तारीख", field: "हॉल किंवा ठिकाण", file: "लग्नपत्रिका" },
    death: { title: "कोणाचे निधन झाले", titleHint: "नाव, आणि कोणाचे वडील, आई, मुलगा…", date: "तारीख", field: "जनाजा: कुठे आणि कधी" },
    function: { title: "काय आहे", titleHint: "कार्यक्रम, जलसा, बैठक", date: "तारीख", field: "कुठे", file: "निमंत्रण किंवा पोस्टर" },
    news: { title: "बातमीचे शीर्षक", titleHint: "एक ओळ", file: "एक फोटो" },
    vacancy: { title: "कोणती नोकरी", titleHint: "पद, आणि कुठे", field: "कंपनी किंवा ठिकाण", file: "नोकरीची सूचना" },
    seeking: { title: "तुमचे नाव", titleHint: "जे काम शोधत आहेत", field: "कोणते काम" },
    graduate: { title: "नाव आणि काय उत्तीर्ण झाले", titleHint: "नाव, पदवी, आणि महाविद्यालय", field: "काय झाले", file: "एक फोटो" },
    sale: { title: "काय विकायचे आहे", titleHint: "आंबे, जमीन, वाहन…", file: "एक फोटो" },
    wanted: { title: "काय हवे आहे", titleHint: "भाडेकरू, चालक, सुतार…", file: "एक फोटो" },
    directory: { title: "नाव", titleHint: "व्यक्ती, कार्यालय किंवा दुकान", field: "काय आहे" },
    lost: { title: "काय हरवले किंवा सापडले", titleHint: "फोन, कागदपत्रे, बॅग, जनावर…", date: "कधी", field: "कुठे", file: "एक फोटो" },
    scheme: { title: "कोणती योजना किंवा शिष्यवृत्ती", titleHint: "तिचे नाव, आणि कोण अर्ज करू शकतो", date: "अर्जाची शेवटची तारीख", field: "कुठे अर्ज करावा", file: "सूचना किंवा अर्ज" },
    blood: { title: "रक्तदात्याचे नाव", titleHint: "जे रक्त देण्यास तयार आहेत", field: "रक्तगट" },
    tournament: { title: "कोणती स्पर्धा किंवा सामना", titleHint: "क्रिकेट, फुटबॉल, कबड्डी; कोण खेळत आहे", date: "तारीख", field: "मैदान", file: "पोस्टर" },
    work: { title: "कोणते काम करायचे आहे", titleHint: "शाळेजवळचा रस्त्यावरील दिवा बंद, पाण्याची पाइप गळते…", field: "कामाचा प्रकार", file: "त्याचा फोटो" },
    ration: { title: "काय सूचना आहे", titleHint: "रेशन आले, वाटपाचे दिवस, ई-केवायसी शिबिर…", date: "कोणत्या दिवसापासून", field: "कुठे आणि किती वाजता", file: "सूचना किंवा फोटो" },
    licence: { title: "काय आहे", titleHint: "लर्निंग लायसन्स शिबिर, परवाना नूतनीकरण, वाहनाची कागदपत्रे…", date: "तारीख", field: "कुठे", file: "पोस्टर किंवा सूचना" },
    business: { title: "व्यवसाय", titleHint: "दुकान किंवा सेवा, आणि कोणाची आहे", field: "काय करतात, आणि कुठे", file: "व्हिजिटिंग कार्ड किंवा फोटो" },
  },
  workKinds: { light: "रस्त्यावरील दिवा", water: "पाणी", road: "रस्ता", drain: "गटार", repair: "तुटलेले: दुरुस्ती", cleaning: "स्वच्छता", other: "इतर: गालिचे, चटई किंवा आणखी काही" },
  degrees: {
    doctor: "डॉक्टर (MBBS, BUMS, BAMS, BDS, BHMS)", engineer: "अभियंता", nurse: "परिचारिका किंवा फार्मासिस्ट", teacher: "शिक्षक (B.Ed, D.Ed)",
    other: "इतर पदवी किंवा पदविका", school: "SSC किंवा HSC",
  },
  w: {
    what: "काय आहे?", pickOne: "एक निवडा", required: "आवश्यक", optional: "ऐच्छिक", more: "अधिक माहिती", fewLines: "ऐच्छिक. काही ओळी",
    village: "गाव किंवा शहर", show: "पोस्टवर दाखवायचा नंबर", theNumber: "नंबर", numNeeded: "आवश्यक. फक्त भारतीय नंबर",
    numOptional: "ऐच्छिक. फक्त भारतीय नंबर. रिकामे असल्यास लोक कार्यालयाला विचारतील", fileOpt: "(ऐच्छिक)",
    fileHint: "फोटो किंवा PDF. पोस्ट लागल्यावर दिसेल", morePhoto: "आणखी एक फोटो", morePhotoHint: "एकूण 4 फोटोपर्यंत: दुकान, काम, मेन्यू किंवा दरपत्रक", addFile: "फोटो किंवा PDF जोडा", another: "दुसरी निवडा", remove: "काढा",
    cv: "तुमचा CV", cvHint: "ऐच्छिक. फोटो किंवा PDF. फक्त समिती पाहील", addCv: "तुमचा CV जोडा", name: "तुमचे नाव",
    nameHint: "पोस्टवर 'पाठवणारे' म्हणून दिसेल", mobile: "तुमचा मोबाइल", mobileHint: "आवश्यक. दाखवला जाणार नाही: गरज असल्यास समिती फोन करेल",
    addMore: "आणखी जोडा (ऐच्छिक)", change: "बदला", send: "समितीकडे पाठवा", sending: "पाठवत आहे…",
    taken: (d) => `${d} आधीच घेतली आहे. कृपया दुसरा दिवस निवडा.`,
    takenList: (l) => `या तारखा आधीच घेतल्या आहेत: ${l}. एका दिवशी एकच लग्न लावले जाते.`,
    noneTaken: "अजून कोणतीही तारीख घेतलेली नाही. एका दिवशी एकच लग्न लावले जाते.",
    email: "तुमचा ईमेल", emailHint: "हवे असल्यास. समितीच्या उत्तरासाठी", where: "नेमके कुठे", whereHint: "आवश्यक. वाडी, आणि कशाजवळ",
    note: "प्रत्येक विनंती व्यवस्थापन तपासून मंजूर करते. उत्तर व्हॉट्सॲप आणि ईमेलवर दिले जाते.",
  },
  e: {
    kind: "काय आहे? एक निवडा.", title: (b) => `${b}: एका ओळीत लिहा.`, datePick: "दिनदर्शिकेतून तारीख निवडा.",
    dateNeeded: (b) => `${b}: दिनदर्शिकेतून निवडा.`, past: "ही तारीख उलटून गेली आहे. आजची किंवा पुढची तारीख निवडा.",
    notFuture: "आजचा किंवा आधीचा दिवस निवडा.", schemeGone: "ही शेवटची तारीख उलटून गेली आहे.", fieldPick: (b) => `${b}: एक निवडा.`,
    fieldWrite: (b) => `${b}: काही शब्दांत लिहा.`, contactDir: "भारतीय नंबर: 10 अंकी मोबाइल, किंवा STD कोडसह लँडलाइन.",
    mobile: "भारतीय मोबाइल नंबर, 10 अंकी.", contactNeeded: "डिरेक्टरीसाठी नंबर.", name: "तुमचे नाव, म्हणजे समितीला कळेल कोणी पाठवले.",
    phoneNeeded: "तुमचा मोबाइल, म्हणजे पोस्ट लावण्यापूर्वी समिती फोन करू शकेल.", big: "ही फाइल खूप मोठी आहे (जास्तीत जास्त 3 MB). तिचा फोटो लावा.",
    file: "फोटो किंवा PDF निवडा.",
    marriageTaken: (d, t) => `${d} रोजी बोर्डवर आधीच एक लग्न आहे (${t}). दुसरी तारीख निवडा, किंवा कार्यालयाशी बोला.`,
    tooMany: "इथून आज दहा पोस्ट आल्या आहेत. बाकीच्या उद्या पाठवा.",
    email: "ईमेल पूर्ण लिहा, जसे name@gmail.com.", where: "नेमके कुठे: वाडी, आणि कशाजवळ.",
  },
  page: {
    eyebrow: "पेवे फलक · पोस्ट पाठवा", title: "पोस्ट पाठवा", titleEm: "सूचना फलकावर", received: "मिळाले.",
    receivedLine: "सूचना फलकावर लावण्यापूर्वी समितीचा एक सदस्य ते तपासेल. काही विचारायचे असल्यास ते तुम्हाला फोन करतील.",
    another: "आणखी एक पाठवा", board: "सूचना फलक", home: "मुख्य पान",
    facts: [
      ["काय पाठवता येते", "लग्न, निधन, कार्यक्रम आणि बैठका, पेवेच्या बातम्या, नोकऱ्या, काम शोधणारे, उत्तीर्ण झालेले, विकायच्या किंवा हव्या असलेल्या वस्तू, गावाचे काम (रस्त्यावरील दिवा, पाणी, दुरुस्ती), आणि डिरेक्टरीसाठी नंबर, रेशन दुकान व वाहन परवान्याच्या सूचना, आणि आपल्या लोकांचे व्यवसाय."],
      ["कोण तपासते", "प्रत्येक पोस्ट लावण्यापूर्वी समितीचा एक सदस्य तपासतो."],
      ["काय दिसते", "तुम्ही जे लिहिता, 'पाठवणारे' म्हणून तुमचे नाव, आणि नंबर फक्त तुम्ही दाखवण्यासाठी दिला तरच. तुमचा स्वतःचा मोबाइल कधीही दिसत नाही."],
      ["लग्नाच्या तारखा", "एका दिवशी एकच लग्न लावले जाते, त्यामुळे घेतलेली तारीख पुन्हा घेता येत नाही."],
    ],
    office: "किंवा कार्यालयाला कळवा:",
    guide: {
      title: "पोस्ट कशी पाठवायची",
      steps: [
        "काय आहे ते निवडा: लग्न, निधन, नोकरी, विकायची वस्तू…",
        "रकाने भरा. फक्त काही आवश्यक आहेत, बाकी ऐच्छिक.",
        "फोटो किंवा PDF असल्यास जोडा, जसे लग्नपत्रिका किंवा पोस्टर.",
        "तुमचे नाव आणि मोबाइल लिहा. तुमचा मोबाइल कधीही दिसत नाही.",
        "'समितीकडे पाठवा' दाबा. समितीचा एक सदस्य तपासून लावेल.",
      ],
    },
  },
};

const ur: BoardFormText = {
  kinds: {
    marriage: "شادی / نکاح", death: "انتقال", function: "تقریب یا میٹنگ", news: "پیوے کی خبر", vacancy: "نوکری خالی ہے",
    seeking: "کام کی تلاش", graduate: "ڈگری / پاس ہوئے", sale: "بیچنا ہے", wanted: "چاہیے / مدد", directory: "ڈائریکٹری کے لیے نمبر",
    lost: "کھویا / ملا", scheme: "اسکیم یا اسکالرشپ", blood: "خون دینے والا", tournament: "پیوے ٹورنامنٹ یا میچ", work: "گاؤں کا کام چاہیے",
    ration: "راشن کی دکان کی اطلاع", licence: "ڈرائیونگ لائسنس اور RTO", business: "پیوے کا کاروبار",
  },
  boxes: {
    marriage: { title: "دلہن اور دولہا کے نام", titleHint: "جیسے شادی کے کارڈ پر ہیں", date: "شادی کی تاریخ", field: "ہال یا جگہ", file: "شادی کا کارڈ" },
    death: { title: "کس کا انتقال ہوا", titleHint: "نام، اور کس کے والد، والدہ، بیٹے…", date: "تاریخ", field: "جنازہ: کہاں اور کب" },
    function: { title: "کیا ہے", titleHint: "تقریب، جلسہ، میٹنگ", date: "تاریخ", field: "کہاں", file: "دعوت نامہ یا پوسٹر" },
    news: { title: "خبر کی سرخی", titleHint: "ایک سطر", file: "ایک تصویر" },
    vacancy: { title: "کون سی نوکری", titleHint: "عہدہ، اور کہاں", field: "کمپنی یا جگہ", file: "نوکری کا نوٹس" },
    seeking: { title: "آپ کا نام", titleHint: "جو کام ڈھونڈ رہے ہیں", field: "کون سا کام" },
    graduate: { title: "نام اور کیا پاس کیا", titleHint: "نام، ڈگری، اور کالج", field: "کیا بنے", file: "ایک تصویر" },
    sale: { title: "کیا بیچنا ہے", titleHint: "آم، زمین، گاڑی…", file: "ایک تصویر" },
    wanted: { title: "کیا چاہیے", titleHint: "کرایہ دار، ڈرائیور، بڑھئی…", file: "ایک تصویر" },
    directory: { title: "نام", titleHint: "شخص، دفتر یا دکان", field: "کیا ہے" },
    lost: { title: "کیا کھویا یا ملا", titleHint: "فون، کاغذات، بیگ، جانور…", date: "کب", field: "کہاں", file: "ایک تصویر" },
    scheme: { title: "کون سی اسکیم یا اسکالرشپ", titleHint: "اس کا نام، اور کون درخواست دے سکتا ہے", date: "درخواست کی آخری تاریخ", field: "کہاں درخواست دیں", file: "نوٹس یا فارم" },
    blood: { title: "خون دینے والے کا نام", titleHint: "جو خون دینے کے لیے تیار ہیں", field: "بلڈ گروپ" },
    tournament: { title: "کون سا ٹورنامنٹ یا میچ", titleHint: "کرکٹ، فٹبال، کبڈی؛ کون کھیل رہا ہے", date: "تاریخ", field: "میدان", file: "پوسٹر" },
    work: { title: "کیا کام کرنا ہے", titleHint: "اسکول کے پاس روڈ لائٹ خراب، پانی کا پائپ لیک…", field: "کام کی قسم", file: "اس کی تصویر" },
    ration: { title: "کیا اطلاع ہے", titleHint: "راشن آیا، تقسیم کے دن، ای-کے وائی سی کیمپ…", date: "کس دن سے", field: "کہاں اور کتنے بجے", file: "اطلاع یا تصویر" },
    licence: { title: "کیا ہے", titleHint: "لرننگ لائسنس کیمپ، لائسنس کی تجدید، گاڑی کے کاغذات…", date: "تاریخ", field: "کہاں", file: "پوسٹر یا اطلاع" },
    business: { title: "کاروبار", titleHint: "دکان یا سروس، اور کس کی ہے", field: "کیا کرتے ہیں، اور کہاں", file: "وزیٹنگ کارڈ یا تصویر" },
  },
  workKinds: { light: "روڈ لائٹ", water: "پانی", road: "راستہ", drain: "نالی / گٹر", repair: "ٹوٹا ہے: مرمت", cleaning: "صفائی", other: "کچھ اور: قالین، چٹائی یا اور کچھ" },
  degrees: {
    doctor: "ڈاکٹر (MBBS, BUMS, BAMS, BDS, BHMS)", engineer: "انجینئر", nurse: "نرس یا فارماسسٹ", teacher: "استاد (B.Ed, D.Ed)",
    other: "دوسری ڈگری یا ڈپلوما", school: "SSC یا HSC",
  },
  w: {
    what: "کیا ہے؟", pickOne: "ایک چنیں", required: "ضروری", optional: "اختیاری", more: "مزید معلومات", fewLines: "اختیاری۔ چند سطریں",
    village: "گاؤں یا شہر", show: "پوسٹ پر دکھانے والا نمبر", theNumber: "نمبر", numNeeded: "ضروری۔ صرف ہندوستانی نمبر",
    numOptional: "اختیاری۔ صرف ہندوستانی نمبر۔ خالی ہو تو لوگ دفتر سے پوچھیں گے", fileOpt: "(اختیاری)",
    fileHint: "تصویر یا PDF۔ پوسٹ لگنے کے بعد دکھے گی", morePhoto: "ایک اور تصویر", morePhotoHint: "کل 4 تصویروں تک: دکان، کام، مینو یا ریٹ لسٹ", addFile: "تصویر یا PDF لگائیں", another: "دوسری چنیں", remove: "ہٹائیں",
    cv: "آپ کا CV", cvHint: "اختیاری۔ تصویر یا PDF۔ صرف کمیٹی دیکھے گی", addCv: "اپنا CV لگائیں", name: "آپ کا نام",
    nameHint: "پوسٹ پر 'بھیجنے والے' میں دکھے گا", mobile: "آپ کا موبائل", mobileHint: "ضروری۔ دکھے گا نہیں: ضرورت ہو تو کمیٹی فون کرے گی",
    addMore: "مزید جوڑیں (اختیاری)", change: "بدلیں", send: "کمیٹی کو بھیجیں", sending: "بھیج رہے ہیں…",
    taken: (d) => `${d} پہلے سے لی جا چکی ہے۔ براہ کرم کوئی دوسرا دن چنیں۔`,
    takenList: (l) => `یہ تاریخیں لی جا چکی ہیں: ${l}۔ ایک دن میں ایک ہی شادی لگائی جاتی ہے۔`,
    noneTaken: "ابھی کوئی تاریخ نہیں لی گئی۔ ایک دن میں ایک ہی شادی لگائی جاتی ہے۔",
    email: "آپ کا ای میل", emailHint: "اگر چاہیں۔ کمیٹی کے جواب کے لیے", where: "ٹھیک کہاں", whereHint: "ضروری۔ واڑی، اور کس کے پاس",
    note: "ہر درخواست انتظامیہ جانچ کر منظور کرتی ہے۔ جواب واٹس ایپ اور ای میل پر دیا جاتا ہے۔",
  },
  e: {
    kind: "کیا ہے؟ ایک چنیں۔", title: (b) => `${b}: ایک سطر میں لکھیں۔`, datePick: "کیلنڈر سے تاریخ چنیں۔",
    dateNeeded: (b) => `${b}: کیلنڈر سے چنیں۔`, past: "یہ تاریخ گزر چکی ہے۔ آج یا آگے کی تاریخ چنیں۔",
    notFuture: "آج یا پہلے کا دن چنیں۔", schemeGone: "یہ آخری تاریخ گزر چکی ہے۔", fieldPick: (b) => `${b}: ایک چنیں۔`,
    fieldWrite: (b) => `${b}: چند الفاظ میں لکھیں۔`, contactDir: "ہندوستانی نمبر: 10 ہندسوں کا موبائل، یا STD کوڈ کے ساتھ لینڈ لائن۔",
    mobile: "ہندوستانی موبائل نمبر، 10 ہندسے۔", contactNeeded: "ڈائریکٹری کا نمبر۔", name: "آپ کا نام، تاکہ کمیٹی کو پتا ہو کس نے بھیجا۔",
    phoneNeeded: "آپ کا موبائل، تاکہ پوسٹ لگنے سے پہلے کمیٹی فون کر سکے۔", big: "یہ فائل بہت بڑی ہے (زیادہ سے زیادہ 3 MB)۔ اس کی فوٹو لگائیے۔",
    file: "تصویر یا PDF چنیں۔",
    marriageTaken: (d, t) => `${d} کو بورڈ پر پہلے سے ایک شادی ہے (${t})۔ کوئی دوسری تاریخ چنیں، یا دفتر سے بات کریں۔`,
    tooMany: "یہاں سے آج دس پوسٹ آ چکی ہیں۔ باقی کل بھیجیں۔",
    email: "ای میل پورا لکھیں، جیسے name@gmail.com۔", where: "ٹھیک کہاں: واڑی، اور کس کے پاس۔",
  },
  page: {
    eyebrow: "پیوے بورڈ · پوسٹ بھیجیں", title: "پوسٹ بھیجیں", titleEm: "نوٹس بورڈ پر", received: "مل گیا۔",
    receivedLine: "نوٹس بورڈ پر لگانے سے پہلے کمیٹی کا ایک رکن اسے دیکھے گا۔ کچھ پوچھنا ہو تو وہ آپ کو فون کریں گے۔",
    another: "ایک اور بھیجیں", board: "نوٹس بورڈ", home: "پہلا صفحہ",
    facts: [
      ["کیا بھیج سکتے ہیں", "شادی، انتقال، تقریب اور میٹنگ، پیوے کی خبر، نوکری، کام ڈھونڈنے والے، پاس ہونے والے، بیچنے یا چاہیے والی چیزیں، گاؤں کا کام (روڈ لائٹ، پانی، مرمت)، اور ڈائریکٹری کے نمبر، راشن کی دکان اور ڈرائیونگ لائسنس کی اطلاعات، اور ہمارے لوگوں کا کاروبار۔"],
      ["کون دیکھتا ہے", "ہر پوسٹ لگنے سے پہلے کمیٹی کا ایک رکن دیکھتا ہے۔"],
      ["کیا دکھتا ہے", "جو آپ لکھتے ہیں، 'بھیجنے والے' میں آپ کا نام، اور نمبر صرف تب جب آپ دکھانے کے لیے دیں۔ آپ کا اپنا موبائل کبھی نہیں دکھتا۔"],
      ["شادی کی تاریخیں", "ایک دن میں ایک ہی شادی لگائی جاتی ہے، اس لیے لی ہوئی تاریخ دوبارہ نہیں لی جا سکتی۔"],
    ],
    office: "یا دفتر کو بتائیں:",
    guide: {
      title: "پوسٹ کیسے بھیجیں",
      steps: [
        "چنیں کیا ہے: شادی، انتقال، نوکری، بیچنے کی چیز…",
        "خانے بھریں۔ صرف چند ضروری ہیں، باقی اختیاری۔",
        "تصویر یا PDF ہو تو لگائیں، جیسے شادی کا کارڈ یا پوسٹر۔",
        "اپنا نام اور موبائل لکھیں۔ آپ کا موبائل کبھی نہیں دکھتا۔",
        "'کمیٹی کو بھیجیں' دبائیں۔ کمیٹی کا ایک رکن دیکھ کر لگائے گا۔",
      ],
    },
  },
};

const ar: BoardFormText = {
  kinds: {
    marriage: "زواج / نكاح", death: "وفاة", function: "مناسبة أو اجتماع", news: "خبر من بيوي", vacancy: "وظيفة شاغرة",
    seeking: "يبحث عن عمل", graduate: "شهادة / نجاح", sale: "للبيع", wanted: "مطلوب / مساعدة", directory: "رقم للدليل",
    lost: "مفقود / موجود", scheme: "برنامج حكومي أو منحة دراسية", blood: "متبرع بالدم", tournament: "بطولة أو مباراة في بيوي", work: "عمل مطلوب في القرية",
    ration: "إعلان محل التموين (الراشن)", licence: "رخصة القيادة و RTO", business: "عمل تجاري من بيوي",
  },
  boxes: {
    marriage: { title: "اسما العروس والعريس", titleHint: "كما في بطاقة الزفاف", date: "تاريخ الزواج", field: "القاعة أو المكان", file: "بطاقة الزفاف" },
    death: { title: "من الذي توفي", titleHint: "الاسم، ووالد من أو والدة من أو ابن من…", date: "التاريخ", field: "الجنازة: أين ومتى" },
    function: { title: "ما هي", titleHint: "مناسبة، جلسة، اجتماع", date: "التاريخ", field: "أين", file: "الدعوة أو ملصق" },
    news: { title: "عنوان الخبر", titleHint: "سطر واحد", file: "صورة" },
    vacancy: { title: "أي وظيفة", titleHint: "المنصب، وأين", field: "الشركة أو المكان", file: "إعلان الوظيفة" },
    seeking: { title: "اسمك", titleHint: "الشخص الذي يبحث عن عمل", field: "أي عمل" },
    graduate: { title: "الاسم وما الذي نجح فيه", titleHint: "الاسم، والشهادة، والكلية", field: "أصبح", file: "صورة" },
    sale: { title: "ما المعروض للبيع", titleHint: "مانجو، أرض، سيارة…", file: "صورة" },
    wanted: { title: "ما المطلوب", titleHint: "مستأجر، سائق، نجّار…", file: "صورة" },
    directory: { title: "الاسم", titleHint: "الشخص أو المكتب أو المحل", field: "ما هو" },
    lost: { title: "ما الذي فُقد أو وُجد", titleHint: "هاتف، أوراق، حقيبة، حيوان…", date: "متى", field: "أين", file: "صورة" },
    scheme: { title: "أي برنامج أو منحة", titleHint: "اسمه، ومن يحق له التقديم", date: "آخر موعد للتقديم", field: "أين يكون التقديم", file: "الإعلان أو الاستمارة" },
    blood: { title: "اسم المتبرع", titleHint: "الشخص المستعد للتبرع بالدم", field: "فصيلة الدم" },
    tournament: { title: "أي بطولة أو مباراة", titleHint: "كريكيت، كرة قدم، كبادي؛ من يلعب", date: "التاريخ", field: "الملعب", file: "الملصق" },
    work: { title: "ما العمل المطلوب", titleHint: "مصباح شارع معطّل قرب المدرسة، أنبوب ماء يسرّب…", field: "نوع العمل", file: "صورة له" },
    ration: { title: "ما الخبر", titleHint: "وصل التموين، أيام التوزيع، مخيم e-KYC…", date: "من أي يوم", field: "أين وفي أي ساعة", file: "الإعلان أو صورة" },
    licence: { title: "ما هو", titleHint: "مخيم رخصة التعلّم، تجديد الرخصة، أوراق المركبة…", date: "التاريخ", field: "أين", file: "الملصق أو الإعلان" },
    business: { title: "العمل التجاري", titleHint: "المحل أو الخدمة، ولمن هو", field: "ماذا يقدّم، وأين", file: "بطاقة العمل أو صورة" },
  },
  workKinds: { light: "إنارة الشارع", water: "الماء", road: "الطريق", drain: "مصرف أو مجرى", repair: "شيء معطّل: إصلاح", cleaning: "تنظيف", other: "غير ذلك: سجاد أو حُصر أو أي شيء آخر" },
  degrees: {
    doctor: "طبيب (MBBS, BUMS, BAMS, BDS, BHMS)", engineer: "مهندس", nurse: "ممرض أو صيدلي", teacher: "معلّم (B.Ed, D.Ed)",
    other: "شهادة أو دبلوم آخر", school: "SSC أو HSC",
  },
  w: {
    what: "ما هو؟", pickOne: "اختر واحدًا", required: "مطلوب", optional: "اختياري", more: "تفاصيل أكثر", fewLines: "اختياري. بضعة أسطر",
    village: "القرية أو المدينة", show: "الرقم الذي يظهر على المنشور", theNumber: "الرقم", numNeeded: "مطلوب. أرقام هندية فقط",
    numOptional: "اختياري. أرقام هندية فقط. إن تُرك فارغًا يسأل الناس المكتب", fileOpt: "(اختياري)",
    fileHint: "صورة أو ملف PDF. يظهر على المنشور بعد نشره", morePhoto: "صورة أخرى", morePhotoHint: "حتى 4 صور في المجموع: المحل، العمل، قائمة الطعام أو قائمة الأسعار", addFile: "أضف صورة أو ملف PDF", another: "اختر غيره", remove: "احذف",
    cv: "سيرتك الذاتية", cvHint: "اختياري. صورة أو ملف PDF. لا يراها إلا اللجنة", addCv: "أضف سيرتك الذاتية", name: "اسمك",
    nameHint: "يظهر على المنشور في خانة «أرسله»", mobile: "رقم جوالك", mobileHint: "مطلوب. لا يظهر: تتصل به اللجنة عند الحاجة",
    addMore: "أضف المزيد (اختياري)", change: "غيّر", send: "أرسل إلى اللجنة", sending: "جارٍ الإرسال…",
    taken: (d) => `${d} محجوز من قبل. اختر يومًا آخر من فضلك.`,
    takenList: (l) => `تواريخ محجوزة: ${l}. يُنشر زواج واحد فقط في كل يوم.`,
    noneTaken: "لم يُحجز أي تاريخ بعد. يُنشر زواج واحد فقط في كل يوم.",
    email: "بريدك الإلكتروني", emailHint: "اختياري. لرد اللجنة", where: "أين بالضبط", whereHint: "مطلوب. الوادي (الحي)، وبالقرب من ماذا",
    note: "كل الطلبات توافق عليها الإدارة بعد التحقق منها. نرد عبر واتساب والبريد الإلكتروني.",
  },
  e: {
    kind: "ما هو؟ اختر واحدًا.", title: (b) => `${b}: اكتبه في سطر.`, datePick: "اختر التاريخ من التقويم.",
    dateNeeded: (b) => `${b}: اختره من التقويم.`, past: "مضى هذا التاريخ. اختر اليوم أو تاريخًا لاحقًا.",
    notFuture: "اختر اليوم أو يومًا قبله.", schemeGone: "مضى آخر موعد هذا.", fieldPick: (b) => `${b}: اختر واحدًا.`,
    fieldWrite: (b) => `${b}: اكتبه في كلمات قليلة.`, contactDir: "رقم هندي: جوال من 10 أرقام، أو هاتف أرضي مع رمز STD.",
    mobile: "رقم جوال هندي من 10 أرقام.", contactNeeded: "الرقم الذي يُدرج في الدليل.", name: "اسمك، لتعرف اللجنة من أرسله.",
    phoneNeeded: "رقم جوالك، لتتصل بك اللجنة قبل نشره.", big: "هذا الملف كبير جدًا (3 MB كحد أقصى). أضف صورة له بدلًا منه.",
    file: "اختر صورة أو ملف PDF.",
    marriageTaken: (d, t) => `يوجد زواج في ${d} على اللوحة من قبل (${t}). اختر تاريخًا آخر من فضلك، أو تحدّث مع المكتب.`,
    tooMany: "وصلت من هنا عشرة منشورات اليوم. أرسل الباقي غدًا من فضلك.",
    email: "اكتب البريد الإلكتروني كاملًا، مثل name@gmail.com.", where: "أين بالضبط: الوادي (الحي)، وبالقرب من ماذا.",
  },
  page: {
    eyebrow: "لوحة بيوي · أرسل منشورًا", title: "أرسل منشورًا", titleEm: "إلى لوحة الإعلانات", received: "وصلنا.",
    receivedLine: "سيراجعه أحد أعضاء اللجنة قبل أن يظهر على لوحة الإعلانات. وإن احتاج شيء إلى تأكيد، سيتصل بك.",
    another: "أرسل منشورًا آخر", board: "لوحة الإعلانات", home: "الصفحة الرئيسية",
    facts: [
      ["ما الذي يمكن نشره", "الزواج، والوفيات، والمناسبات والاجتماعات، وأخبار بيوي، والوظائف، ومن يبحثون عن عمل، والخريجون، وأشياء للبيع أو مطلوبة، وأعمال مطلوبة في القرية (إنارة شارع، ماء، إصلاح)، وأرقام للدليل، وإعلانات محل التموين ورخصة القيادة، وأعمال أهلنا التجارية."],
      ["من يراجعه", "يراجع أحد أعضاء اللجنة كل منشور قبل أن يظهر."],
      ["ما الذي يظهر", "ما تكتبه، واسمك في خانة «أرسله»، ورقم فقط إن أعطيته ليظهر. رقم جوالك الخاص لا يظهر أبدًا."],
      ["مواعيد الزواج", "يُنشر زواج واحد فقط في كل يوم، لذلك لا يمكن استخدام تاريخ محجوز مرة أخرى."],
    ],
    office: "أو أخبر المكتب:",
    guide: {
      title: "كيف ترسل منشورًا",
      steps: [
        "اختر نوعه: زواج، وفاة، وظيفة، شيء للبيع…",
        "املأ الخانات. القليل منها فقط مطلوب، والباقي اختياري.",
        "أضف صورة أو ملف PDF إن كان عندك، مثل بطاقة زفاف أو ملصق.",
        "اكتب اسمك ورقم جوالك. رقم جوالك لا يظهر أبدًا.",
        "اضغط «أرسل إلى اللجنة». يراجعه أحد أعضاء اللجنة ثم ينشره.",
      ],
    },
  },
};

export const BOARD_FORM: Record<Lang, BoardFormText> = { en, hn, hi, mr, ur, ar };
