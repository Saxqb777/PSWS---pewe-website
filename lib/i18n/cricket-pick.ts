import type { Lang } from "@/lib/lang";

/** "Who will win?", watching the match, and the highlights, on the Cricket page, in five languages. */
export interface PickText {
  title: string;
  lead: string;
  pick: string;
  name: string;
  nameHint: string;
  mobile: string;
  mobileHint: string;
  send: string;
  sending: string;
  done: (team: string) => string;
  votes: (n: number) => string;
  closed: string;
  won: (team: string) => string;
  noResult: string;
  right: (n: number) => string;
  nobody: string;
  more: (n: number) => string;
  table: string;
  points: (n: number) => string;
  eTeam: string;
  eName: string;
  eMobile: string;
  eClosed: string;
  eMany: string;
  watch: string;
  watchLine: string;
  hotstar: string;
  tv: string;
  highlights: string;
  highlightsLine: string;
  prize: string;
  sponsoredBy: string;
  noPrize: string;
  sponsorAsk: string;
  sponsorText: string;
}

export const PICK: Record<Lang, PickText> = {
  en: {
    title: "Who will win?",
    lead: "Guess before the match starts. After the match, everyone who guessed right is named here.",
    pick: "Your guess",
    name: "Your name",
    nameHint: "Shown here if you guess right",
    mobile: "Your mobile",
    mobileHint: "One guess per number; you can change it until the start. Never shown",
    send: "Send my guess",
    sending: "Sending…",
    done: (t) => `Got it! Your guess: ${t}. Come back after the match.`,
    votes: (n) => `${n} ${n === 1 ? "guess" : "guesses"} so far`,
    closed: "Guessing has closed: the match has started.",
    won: (t) => `${t} won!`,
    noResult: "No winner in this match (tie or no result), so no points.",
    right: (n) => `${n} guessed right:`,
    nobody: "Nobody guessed right this time.",
    more: (n) => `and ${n} more`,
    table: "Pewe cricket champions",
    points: (n) => `${n} ${n === 1 ? "point" : "points"}`,
    eTeam: "Tap the team you think will win.",
    eName: "Write your name.",
    eMobile: "Your mobile number. From outside India, start with + and the country code.",
    eClosed: "Guessing has closed: the match has started.",
    eMany: "Too many guesses from here today. Please try tomorrow.",
    watch: "Watch the match",
    watchLine: "Live on JioHotstar. India's matches are also free on TV on DD Sports (DD Free Dish).",
    hotstar: "Watch on JioHotstar ↗",
    tv: "Free on TV: DD Sports",
    highlights: "Highlights from the ICC",
    highlightsLine: "The ICC's newest videos: match highlights and best moments.",
    prize: "Prize",
    sponsoredBy: "Sponsored by",
    noPrize: "Prizes come when a sponsor comes forward.",
    sponsorAsk: "Sponsor a prize",
    sponsorText: "I would like to sponsor a prize for the Pewe cricket guesses.",
  },
  hn: {
    title: "Kaun jeetega?",
    lead: "Match shuru hone se pehle bataiye. Match ke baad sahi batane walon ke naam yahan aayenge.",
    pick: "Aapka andaaza",
    name: "Aapka naam",
    nameHint: "Sahi nikla to yahan dikhega",
    mobile: "Aapka mobile",
    mobileHint: "Ek number se ek andaaza; shuru hone tak badal sakte hain. Kabhi nahin dikhega",
    send: "Mera andaaza bhejiye",
    sending: "Bhej rahe hain…",
    done: (t) => `Mil gaya! Aapka andaaza: ${t}. Match ke baad dekhiye.`,
    votes: (n) => `Ab tak ${n} andaaze`,
    closed: "Andaaza band: match shuru ho gaya.",
    won: (t) => `${t} jeet gaya!`,
    noResult: "Is match mein koi nahin jeeta (tie ya no result), isliye koi point nahin.",
    right: (n) => `${n} ka andaaza sahi nikla:`,
    nobody: "Is baar kisi ka andaaza sahi nahin nikla.",
    more: (n) => `aur ${n}`,
    table: "Pewe ke cricket champions",
    points: (n) => `${n} point`,
    eTeam: "Jo team jeetegi lagti hai, us par dabaiye.",
    eName: "Apna naam likhiye.",
    eMobile: "Apna mobile number. India ke bahar ka ho to + aur country code se shuru kijiye.",
    eClosed: "Andaaza band: match shuru ho gaya.",
    eMany: "Yahan se aaj bahut andaaze aa gaye. Kal koshish kariye.",
    watch: "Match dekhiye",
    watchLine: "JioHotstar par live. India ke match TV par DD Sports (DD Free Dish) par muft bhi.",
    hotstar: "JioHotstar par dekhiye ↗",
    tv: "TV par muft: DD Sports",
    highlights: "ICC ki highlights",
    highlightsLine: "ICC ke naye video: match ki highlights aur behtareen pal.",
    prize: "Inaam",
    sponsoredBy: "Sponsor:",
    noPrize: "Inaam tab milega jab koi sponsor aage aaye.",
    sponsorAsk: "Inaam sponsor kariye",
    sponsorText: "I would like to sponsor a prize for the Pewe cricket guesses.",
  },
  hi: {
    title: "कौन जीतेगा?",
    lead: "मैच शुरू होने से पहले बताइए। मैच के बाद सही बताने वालों के नाम यहाँ आएँगे।",
    pick: "आपका अंदाज़ा",
    name: "आपका नाम",
    nameHint: "सही निकला तो यहाँ दिखेगा",
    mobile: "आपका मोबाइल",
    mobileHint: "एक नंबर से एक अंदाज़ा; शुरू होने तक बदल सकते हैं। कभी नहीं दिखेगा",
    send: "मेरा अंदाज़ा भेजिए",
    sending: "भेज रहे हैं…",
    done: (t) => `मिल गया! आपका अंदाज़ा: ${t}. मैच के बाद देखिए।`,
    votes: (n) => `अब तक ${n} अंदाज़े`,
    closed: "अंदाज़ा बंद: मैच शुरू हो गया।",
    won: (t) => `${t} जीत गया!`,
    noResult: "इस मैच में कोई नहीं जीता (टाई या नो रिज़ल्ट), इसलिए कोई पॉइंट नहीं।",
    right: (n) => `${n} का अंदाज़ा सही निकला:`,
    nobody: "इस बार किसी का अंदाज़ा सही नहीं निकला।",
    more: (n) => `और ${n}`,
    table: "पेवे के क्रिकेट चैंपियन",
    points: (n) => `${n} पॉइंट`,
    eTeam: "जो टीम जीतेगी लगती है, उस पर दबाइए।",
    eName: "अपना नाम लिखिए।",
    eMobile: "अपना मोबाइल नंबर। भारत के बाहर का हो तो + और देश के कोड से शुरू कीजिए।",
    eClosed: "अंदाज़ा बंद: मैच शुरू हो गया।",
    eMany: "यहाँ से आज बहुत अंदाज़े आ गए। कल कोशिश कीजिए।",
    watch: "मैच देखिए",
    watchLine: "JioHotstar पर लाइव। भारत के मैच टीवी पर DD Sports (DD Free Dish) पर मुफ़्त भी।",
    hotstar: "JioHotstar पर देखिए ↗",
    tv: "टीवी पर मुफ़्त: DD Sports",
    highlights: "ICC की हाइलाइट्स",
    highlightsLine: "ICC के नए वीडियो: मैच की हाइलाइट्स और बेहतरीन पल।",
    prize: "इनाम",
    sponsoredBy: "प्रायोजक:",
    noPrize: "इनाम तब होगा जब कोई प्रायोजक आगे आए।",
    sponsorAsk: "इनाम प्रायोजित कीजिए",
    sponsorText: "I would like to sponsor a prize for the Pewe cricket guesses.",
  },
  mr: {
    title: "कोण जिंकणार?",
    lead: "सामना सुरू होण्यापूर्वी अंदाज सांगा. सामन्यानंतर बरोबर अंदाज सांगणाऱ्यांची नावे इथे येतील.",
    pick: "तुमचा अंदाज",
    name: "तुमचे नाव",
    nameHint: "अंदाज बरोबर ठरल्यास इथे दिसेल",
    mobile: "तुमचा मोबाइल",
    mobileHint: "एका नंबरवरून एक अंदाज; सुरू होईपर्यंत बदलता येतो. कधीही दिसणार नाही",
    send: "माझा अंदाज पाठवा",
    sending: "पाठवत आहे…",
    done: (t) => `मिळाला! तुमचा अंदाज: ${t}. सामन्यानंतर पाहा.`,
    votes: (n) => `आतापर्यंत ${n} अंदाज`,
    closed: "अंदाज बंद: सामना सुरू झाला.",
    won: (t) => `${t} जिंकला!`,
    noResult: "या सामन्यात कोणी जिंकले नाही (टाय किंवा निकाल नाही), म्हणून गुण नाहीत.",
    right: (n) => `${n} जणांचा अंदाज बरोबर:`,
    nobody: "या वेळी कोणाचाही अंदाज बरोबर ठरला नाही.",
    more: (n) => `आणि आणखी ${n}`,
    table: "पेवेचे क्रिकेट चॅम्पियन",
    points: (n) => `${n} गुण`,
    eTeam: "जी टीम जिंकेल असे वाटते, तिच्यावर दाबा.",
    eName: "तुमचे नाव लिहा.",
    eMobile: "तुमचा मोबाइल नंबर. भारताबाहेरचा असल्यास + आणि देशाच्या कोडने सुरू करा.",
    eClosed: "अंदाज बंद: सामना सुरू झाला.",
    eMany: "इथून आज खूप अंदाज आले. उद्या प्रयत्न करा.",
    watch: "सामना पाहा",
    watchLine: "JioHotstar वर थेट. भारताचे सामने टीव्हीवर DD Sports (DD Free Dish) वर मोफतही.",
    hotstar: "JioHotstar वर पाहा ↗",
    tv: "टीव्हीवर मोफत: DD Sports",
    highlights: "ICC च्या हायलाइट्स",
    highlightsLine: "ICC चे नवे व्हिडिओ: सामन्याच्या हायलाइट्स आणि खास क्षण.",
    prize: "बक्षीस",
    sponsoredBy: "प्रायोजक:",
    noPrize: "प्रायोजक पुढे आल्यावर बक्षीस मिळेल.",
    sponsorAsk: "बक्षीस प्रायोजित करा",
    sponsorText: "I would like to sponsor a prize for the Pewe cricket guesses.",
  },
  ur: {
    title: "کون جیتے گا؟",
    lead: "میچ شروع ہونے سے پہلے بتائیے۔ میچ کے بعد صحیح بتانے والوں کے نام یہاں آئیں گے۔",
    pick: "آپ کا اندازہ",
    name: "آپ کا نام",
    nameHint: "صحیح نکلا تو یہاں دکھے گا",
    mobile: "آپ کا موبائل",
    mobileHint: "ایک نمبر سے ایک اندازہ؛ شروع ہونے تک بدل سکتے ہیں۔ کبھی نہیں دکھے گا",
    send: "میرا اندازہ بھیجیے",
    sending: "بھیج رہے ہیں…",
    done: (t) => `مل گیا! آپ کا اندازہ: ${t}۔ میچ کے بعد دیکھیے۔`,
    votes: (n) => `اب تک ${n} اندازے`,
    closed: "اندازہ بند: میچ شروع ہو گیا۔",
    won: (t) => `${t} جیت گیا!`,
    noResult: "اس میچ میں کوئی نہیں جیتا (ٹائی یا نو رزلٹ)، اس لیے کوئی پوائنٹ نہیں۔",
    right: (n) => `${n} کا اندازہ صحیح نکلا:`,
    nobody: "اس بار کسی کا اندازہ صحیح نہیں نکلا۔",
    more: (n) => `اور ${n}`,
    table: "پیوے کے کرکٹ چیمپئن",
    points: (n) => `${n} پوائنٹ`,
    eTeam: "جو ٹیم جیتے گی لگتا ہے، اس پر دبائیے۔",
    eName: "اپنا نام لکھیے۔",
    eMobile: "اپنا موبائل نمبر۔ ہندوستان سے باہر کا ہو تو + اور ملک کے کوڈ سے شروع کیجیے۔",
    eClosed: "اندازہ بند: میچ شروع ہو گیا۔",
    eMany: "یہاں سے آج بہت اندازے آ گئے۔ کل کوشش کیجیے۔",
    watch: "میچ دیکھیے",
    watchLine: "JioHotstar پر لائیو۔ بھارت کے میچ ٹی وی پر DD Sports (DD Free Dish) پر مفت بھی۔",
    hotstar: "JioHotstar پر دیکھیے ↗",
    tv: "ٹی وی پر مفت: DD Sports",
    highlights: "ICC کی ہائی لائٹس",
    highlightsLine: "ICC کے نئے ویڈیو: میچ کی ہائی لائٹس اور بہترین لمحے۔",
    prize: "انعام",
    sponsoredBy: "اسپانسر:",
    noPrize: "انعام تب ہوگا جب کوئی اسپانسر آگے آئے۔",
    sponsorAsk: "انعام اسپانسر کیجیے",
    sponsorText: "I would like to sponsor a prize for the Pewe cricket guesses.",
  },
};
