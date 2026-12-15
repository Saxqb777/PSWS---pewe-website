import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { LinkGroup } from "@/lib/logistics/links";

/**
 * Shipping & Clearance, the one place for shipping and customs clearance, in five
 * languages: the frame (names, buttons, labels). The 250 topics stay in English,
 * as the Master Knowledge Guide wrote them.
 */

export const SECTIONS = ["basics", "shipping", "trade", "documents", "customs", "cargo", "warehouse", "costs", "operations", "tech", "rules", "about"] as const;
export type SectionSlug = (typeof SECTIONS)[number];

export const REGIONS = {
  gulf: ["uae", "saudi", "oman", "qatar", "kuwait", "bahrain"],
  south: ["india", "bangladesh", "pakistan"],
  europe: ["eu", "turkiye"],
  americas: ["usa", "canada"],
  asia: ["china", "indonesia", "malaysia", "singapore", "australia"],
  africa: ["egypt", "africa"],
} as const;
export type Region = keyof typeof REGIONS;
export type CountrySlug = (typeof REGIONS)[Region][number];
export const COUNTRY_LIST = Object.values(REGIONS).flat() as CountrySlug[];

export const FLAG: Record<CountrySlug, string> = {
  uae: "🇦🇪", saudi: "🇸🇦", oman: "🇴🇲", qatar: "🇶🇦", kuwait: "🇰🇼", bahrain: "🇧🇭",
  india: "🇮🇳", bangladesh: "🇧🇩", pakistan: "🇵🇰", eu: "🇪🇺", turkiye: "🇹🇷", usa: "🇺🇸", canada: "🇨🇦",
  china: "🇨🇳", indonesia: "🇮🇩", malaysia: "🇲🇾", singapore: "🇸🇬", australia: "🇦🇺", egypt: "🇪🇬", africa: "🌍",
};

export interface LogText {
  title: string;
  titleEm: string;
  lead: string;
  motto: string;
  nav: { label: string; home: string; live: string; countries: string; tools: string; glossary: string; links: string; search: string };
  sections: Record<SectionSlug, { name: string; line: string }>;
  countries: Record<CountrySlug, string>;
  regions: Record<Region, string>;
  linkGroups: Record<LinkGroup, string>;
  w: {
    learn: string;
    learnLine: string;
    topics: (n: number) => string;
    onPage: string;
    example: string;
    check: string;
    source: string;
    official: string;
    seeAlso: string;
    simple: string;
    inEnglish: string;
    otherSections: string;
    searchLabel: string;
    searchPh: string;
    searchGo: string;
    results: (n: number, q: string) => string;
    none: (q: string) => string;
    popular: string;
    liveNow: string;
    liveLine: string;
    openLive: string;
    countriesLine: string;
    alsoSee: string;
    officialSites: string;
    liveFor: string;
    glossaryLine: string;
    filter: string;
    usedIn: string;
    linksLine: string;
    carriers: string;
    carriersLine: string;
    research: string;
    researchLine: string;
    toolsLine: string;
    allTopics: string;
    topicOf: (n: number) => string;
  };
  disclaimer: string;
  meta: { title: string; description: string };
  guide: Guide;
}

const EN: LogText = {
  title: "Shipping",
  titleEm: "& Clearance",
  lead: "PSWS Global Shipping & Logistics Knowledge Centre: shipping, customs, transport and trade in one place, for students, workers and businesses. Practical guides, official links, the live Gulf picture and the tools.",
  motto: "Learn Logistics. Understand Customs. Explore Global Trade.",
  nav: { label: "Shipping & Clearance", home: "Overview", live: "Live", countries: "Countries", tools: "Tools", glossary: "Glossary", links: "Official links", search: "Search" },
  sections: {
    basics: { name: "Start here", line: "What logistics is, who does what, and careers." },
    shipping: { name: "Shipping & transport", line: "Sea, air, road and rail: containers, booking, cut-offs, ports and routes." },
    trade: { name: "Incoterms & trade", line: "Who pays for what, trade finance, agreements and origin." },
    documents: { name: "Documents", line: "Invoices, bills of lading, VGM, e-documents and checks." },
    customs: { name: "Customs & duty", line: "Declarations, HS codes, valuation, VAT, free zones, filing and penalties." },
    cargo: { name: "Special cargo", line: "Dangerous goods, food, medicines, plants, wood packaging and restricted goods." },
    warehouse: { name: "Warehouse & 3PL", line: "Storage, stock, receiving and dispatch, safety, cold storage and recalls." },
    costs: { name: "Costs & buying", line: "Budgets, tenders, surcharges, invoices, insurance and savings." },
    operations: { name: "Running operations", line: "Tracking, service levels, risk, delays, escalation and improvement." },
    tech: { name: "Technology & green", line: "Systems, automation, data and carbon emissions." },
    rules: { name: "Rules & standards", line: "World bodies, conventions, sanctions, AEO and checklists." },
    about: { name: "About this guide", line: "What it covers, how it is written, and what comes next." },
  },
  countries: {
    uae: "UAE", saudi: "Saudi Arabia", oman: "Oman", qatar: "Qatar", kuwait: "Kuwait", bahrain: "Bahrain",
    india: "India", bangladesh: "Bangladesh", pakistan: "Pakistan", eu: "European Union", turkiye: "Türkiye",
    usa: "USA", canada: "Canada", china: "China", indonesia: "Indonesia", malaysia: "Malaysia", singapore: "Singapore",
    australia: "Australia", egypt: "Egypt", africa: "Africa",
  },
  regions: { gulf: "The Gulf", south: "South Asia", europe: "Europe", americas: "North America", asia: "East Asia and Australia", africa: "Africa" },
  linkGroups: { intl: "International", uae: "UAE", gcc: "Saudi Arabia and the GCC", eu: "EU and Türkiye", india: "India", indonesia: "Indonesia", na: "USA and Canada", australia: "Australia", asia: "Other Asia", africa: "Africa" },
  w: {
    learn: "Learn",
    learnLine: "157 topics in 12 sections. The other 93 are in the country guides, the glossary and the official links: 250 in all, each in one place.",
    topics: (n) => (n === 1 ? "1 topic" : `${n} topics`),
    onPage: "On this page",
    example: "Example",
    check: "Check before use",
    source: "Source",
    official: "Official site",
    seeAlso: "See",
    simple: "In simple words",
    inEnglish: "The topics are in English, as written.",
    otherSections: "All sections",
    searchLabel: "Search the guide",
    searchPh: "Incoterms, VGM, Dubai, HS code…",
    searchGo: "Search",
    results: (n, q) => `${n} found for “${q}”`,
    none: (q) => `Nothing found for “${q}”. Try a shorter word, or a topic number.`,
    popular: "Often looked up",
    liveNow: "Live now",
    liveLine: "The Strait of Hormuz, the Gulf's ports, this week's freight and fuel, and shipping prices.",
    openLive: "Open Live",
    countriesLine: "Customs, registration, filing and rules, country by country.",
    alsoSee: "Also useful",
    officialSites: "Official sites",
    liveFor: "Ports and the strait, live",
    glossaryLine: "Every short form the guide uses, with the topics that use it.",
    filter: "Find a short form",
    usedIn: "Used in",
    linksLine: "Governments and world bodies, as the guide lists them. Each opens the organisation's own site.",
    carriers: "Shipping lines",
    carriersLine: "Their own sites, for tracking and notices.",
    research: "Trade research",
    researchLine: "Trade numbers and tariffs by country and product.",
    toolsLine: "Will it fit, what it costs to land in Dubai, freight by route, the route map and the containers to scale.",
    allTopics: "All 250 topics",
    topicOf: (n) => `Topic ${n}`,
  },
  disclaimer:
    "General educational information, not legal, tax, customs brokerage or regulatory advice. Requirements, tariffs and schedules change. Verify with competent authorities and qualified professionals before commercial use. Examples are hypothetical; no affiliation or endorsement implied.",
  meta: {
    title: "Shipping & Clearance",
    description: "PSWS Global Shipping & Logistics Knowledge Centre: 250 topics on shipping, customs clearance, Incoterms, documents and trade, 20 country guides, the live Gulf picture, tools, a glossary and official links.",
  },
  guide: {
    title: "How to use Shipping & Clearance",
    steps: [
      "Live: the Strait of Hormuz, the Gulf's ports, and this week's freight and fuel.",
      "Learn: 12 sections. Each topic keeps its number, 1 to 250.",
      "Countries: what each country asks for, with its official sites.",
      "Search for a word or a number, or open the glossary for short forms.",
    ],
  },
};

const HN: LogText = {
  ...EN,
  title: "Shipping",
  titleEm: "aur clearance",
  lead: "PSWS Global Shipping & Logistics Knowledge Centre: shipping, customs, transport aur vyapaar ek jagah, students, kaam karne walon aur business ke liye. Kaam ki guides, sarkari links, Gulf ka live haal aur tools.",
  motto: "Logistics seekhiye. Customs samjhiye. Duniya ka vyapaar dekhiye.",
  nav: { label: "Shipping aur clearance", home: "Sab kuchh", live: "Live", countries: "Desh", tools: "Tools", glossary: "Short forms", links: "Sarkari links", search: "Dhoondhiye" },
  sections: {
    basics: { name: "Shuruaat yahan se", line: "Logistics kya hai, kaun kya karta hai, aur career." },
    shipping: { name: "Shipping aur transport", line: "Samandar, hawa, sadak aur rail: container, booking, cut-off, port aur raaste." },
    trade: { name: "Incoterms aur vyapaar", line: "Kaun kis cheez ka kharch deta hai, trade finance, samjhaute aur origin." },
    documents: { name: "Kaagzaat", line: "Invoice, bill of lading, VGM, e-documents aur jaanch." },
    customs: { name: "Customs aur duty", line: "Declaration, HS code, valuation, VAT, free zone, filing aur penalty." },
    cargo: { name: "Khaas maal", line: "Khatarnaak maal, khaana, dawaiyaan, paudhe, lakdi ki packing aur pabandi wala maal." },
    warehouse: { name: "Godown aur 3PL", line: "Rakhna, stock, maal aana-jaana, suraksha, cold storage aur recall." },
    costs: { name: "Kharch aur khareed", line: "Budget, tender, surcharge, invoice, insurance aur bachat." },
    operations: { name: "Kaam ka intezaam", line: "Tracking, service level, risk, deri, escalation aur sudhaar." },
    tech: { name: "Technology aur green", line: "System, automation, data aur carbon." },
    rules: { name: "Niyam aur standard", line: "Duniya ki sansthaayein, conventions, sanctions, AEO aur checklist." },
    about: { name: "Is guide ke baare mein", line: "Ismein kya hai, kaise likhi gayi, aur aage kya." },
  },
  countries: { ...EN.countries, saudi: "Saudi Arab", eu: "Europe (EU)", usa: "America", egypt: "Misr (Egypt)", turkiye: "Turkey (Türkiye)" },
  regions: { gulf: "Gulf", south: "Dakshin Asia", europe: "Europe", americas: "Uttari America", asia: "Poorvi Asia aur Australia", africa: "Africa" },
  linkGroups: { intl: "Duniya bhar ki", uae: "UAE", gcc: "Saudi Arab aur GCC", eu: "EU aur Turkey", india: "India", indonesia: "Indonesia", na: "America aur Canada", australia: "Australia", asia: "Baaki Asia", africa: "Africa" },
  w: {
    ...EN.w,
    learn: "Seekhiye",
    learnLine: "12 hisson mein 157 topic. Baaki 93 desh ke guide, short forms aur sarkari links mein: kul 250, har ek ek hi jagah.",
    topics: (n) => `${n} topic`,
    onPage: "Is page par",
    example: "Misaal",
    check: "Istemaal se pehle jaanchiye",
    source: "Srot",
    official: "Sarkari site",
    seeAlso: "Dekhiye",
    simple: "Aasaan shabdon mein",
    inEnglish: "Topic angrezi mein hain, jaise likhe gaye.",
    otherSections: "Saare hisse",
    searchLabel: "Guide mein dhoondhiye",
    searchPh: "Incoterms, VGM, Dubai, HS code…",
    searchGo: "Dhoondhiye",
    results: (n, q) => `“${q}” ke ${n} nateeje`,
    none: (q) => `“${q}” ke liye kuchh nahin mila. Chhota shabd ya topic number likhiye.`,
    popular: "Aksar dekhe jaate hain",
    liveNow: "Abhi live",
    liveLine: "Hormuz ki khaadi, Gulf ke port, is hafte ka bhaada aur fuel, aur shipping ke daam.",
    openLive: "Live kholiye",
    countriesLine: "Har desh ka customs, registration, filing aur niyam.",
    alsoSee: "Yeh bhi kaam ka",
    officialSites: "Sarkari sites",
    liveFor: "Port aur khaadi, live",
    glossaryLine: "Guide ka har short form, aur kin topic mein aata hai.",
    filter: "Short form dhoondhiye",
    usedIn: "Kahan aata hai",
    linksLine: "Sarkaarein aur duniya ki sansthaayein, jaise guide mein likhi hain. Har link unki apni site kholta hai.",
    carriers: "Shipping lines",
    carriersLine: "Unki apni sites, tracking aur notice ke liye.",
    research: "Vyapaar ki jaankari",
    researchLine: "Desh aur maal ke hisaab se vyapaar ke aankde aur tariff.",
    toolsLine: "Maal container mein aayega ya nahin, Dubai tak kitna kharch, raaste ka bhaada, raaste ka naksha aur container naap mein.",
    allTopics: "Saare 250 topic",
    topicOf: (n) => `Topic ${n}`,
  },
  disclaimer:
    "Yeh aam jaankari hai, kanooni, tax, customs brokerage ya regulatory salaah nahin. Niyam, tariff aur schedule badalte rehte hain. Vyapaar mein istemaal se pehle sahi sarkari vibhaag aur jaankar professional se pakka kariye. Misaalein kaalpanik hain; kisi company se koi rishta ya samarthan nahin.",
  meta: { title: "Shipping aur clearance", description: EN.meta.description },
  guide: {
    title: "Shipping aur clearance kaise use karein",
    steps: [
      "Live: Hormuz ki khaadi, Gulf ke port, aur is hafte ka bhaada aur fuel.",
      "Seekhiye: 12 hisse. Har topic ka apna number hai, 1 se 250.",
      "Desh: har desh kya maangta hai, uski sarkari sites ke saath.",
      "Koi shabd ya number dhoondhiye, ya short forms ki list kholiye.",
    ],
  },
};

const HI: LogText = {
  ...EN,
  title: "शिपिंग",
  titleEm: "और क्लीयरेंस",
  lead: "PSWS ग्लोबल शिपिंग और लॉजिस्टिक्स नॉलेज सेंटर: शिपिंग, कस्टम, परिवहन और व्यापार एक जगह, छात्रों, काम करने वालों और व्यापारियों के लिए। काम की गाइड, सरकारी लिंक, खाड़ी का लाइव हाल और टूल।",
  motto: "लॉजिस्टिक्स सीखिए। कस्टम समझिए। दुनिया का व्यापार देखिए।",
  nav: { label: "शिपिंग और क्लीयरेंस", home: "सब कुछ", live: "लाइव", countries: "देश", tools: "टूल", glossary: "शॉर्ट फ़ॉर्म", links: "सरकारी लिंक", search: "खोजें" },
  sections: {
    basics: { name: "यहाँ से शुरू करें", line: "लॉजिस्टिक्स क्या है, कौन क्या करता है, और करियर।" },
    shipping: { name: "शिपिंग और परिवहन", line: "समुद्र, हवाई, सड़क और रेल: कंटेनर, बुकिंग, कट-ऑफ़, बंदरगाह और रास्ते।" },
    trade: { name: "इनकोटर्म्स और व्यापार", line: "कौन किसका ख़र्च देता है, ट्रेड फ़ाइनेंस, समझौते और मूल देश।" },
    documents: { name: "दस्तावेज़", line: "इनवॉइस, बिल ऑफ़ लैडिंग, VGM, ई-दस्तावेज़ और जाँच।" },
    customs: { name: "कस्टम और ड्यूटी", line: "घोषणा, HS कोड, मूल्यांकन, VAT, फ़्री ज़ोन, फ़ाइलिंग और जुर्माना।" },
    cargo: { name: "ख़ास माल", line: "ख़तरनाक माल, खाना, दवाइयाँ, पौधे, लकड़ी की पैकिंग और प्रतिबंधित माल।" },
    warehouse: { name: "गोदाम और 3PL", line: "भंडारण, स्टॉक, माल लेना-भेजना, सुरक्षा, कोल्ड स्टोरेज और रिकॉल।" },
    costs: { name: "ख़र्च और ख़रीद", line: "बजट, टेंडर, सरचार्ज, इनवॉइस, बीमा और बचत।" },
    operations: { name: "कामकाज का प्रबंध", line: "ट्रैकिंग, सेवा स्तर, जोखिम, देरी, एस्केलेशन और सुधार।" },
    tech: { name: "टेक्नोलॉजी और हरित", line: "सिस्टम, ऑटोमेशन, डेटा और कार्बन उत्सर्जन।" },
    rules: { name: "नियम और मानक", line: "विश्व संस्थाएँ, कन्वेंशन, प्रतिबंध, AEO और चेकलिस्ट।" },
    about: { name: "इस गाइड के बारे में", line: "इसमें क्या है, कैसे लिखी गई, और आगे क्या।" },
  },
  countries: {
    uae: "संयुक्त अरब अमीरात", saudi: "सऊदी अरब", oman: "ओमान", qatar: "क़तर", kuwait: "कुवैत", bahrain: "बहरीन",
    india: "भारत", bangladesh: "बांग्लादेश", pakistan: "पाकिस्तान", eu: "यूरोपीय संघ", turkiye: "तुर्किये",
    usa: "अमेरिका", canada: "कनाडा", china: "चीन", indonesia: "इंडोनेशिया", malaysia: "मलेशिया", singapore: "सिंगापुर",
    australia: "ऑस्ट्रेलिया", egypt: "मिस्र", africa: "अफ़्रीका",
  },
  regions: { gulf: "खाड़ी", south: "दक्षिण एशिया", europe: "यूरोप", americas: "उत्तरी अमेरिका", asia: "पूर्वी एशिया और ऑस्ट्रेलिया", africa: "अफ़्रीका" },
  linkGroups: { intl: "अंतरराष्ट्रीय", uae: "संयुक्त अरब अमीरात", gcc: "सऊदी अरब और GCC", eu: "यूरोपीय संघ और तुर्किये", india: "भारत", indonesia: "इंडोनेशिया", na: "अमेरिका और कनाडा", australia: "ऑस्ट्रेलिया", asia: "बाक़ी एशिया", africa: "अफ़्रीका" },
  w: {
    ...EN.w,
    learn: "सीखिए",
    learnLine: "12 हिस्सों में 157 विषय। बाकी 93 देशों की गाइड, शॉर्ट फ़ॉर्म और सरकारी लिंक में: कुल 250, हर एक एक ही जगह।",
    topics: (n) => `${n} विषय`,
    onPage: "इस पन्ने पर",
    example: "उदाहरण",
    check: "इस्तेमाल से पहले जाँचें",
    source: "स्रोत",
    official: "सरकारी साइट",
    seeAlso: "देखें",
    simple: "आसान शब्दों में",
    inEnglish: "विषय अंग्रेज़ी में हैं, जैसे लिखे गए।",
    otherSections: "सारे हिस्से",
    searchLabel: "गाइड में खोजें",
    searchPh: "Incoterms, VGM, दुबई, HS कोड…",
    searchGo: "खोजें",
    results: (n, q) => `“${q}” के ${n} नतीजे`,
    none: (q) => `“${q}” के लिए कुछ नहीं मिला। छोटा शब्द या विषय का नंबर लिखें।`,
    popular: "अक्सर देखे जाते हैं",
    liveNow: "अभी लाइव",
    liveLine: "होर्मुज़ जलडमरूमध्य, खाड़ी के बंदरगाह, इस हफ़्ते का भाड़ा और ईंधन, और शिपिंग के दाम।",
    openLive: "लाइव खोलें",
    countriesLine: "हर देश का कस्टम, पंजीकरण, फ़ाइलिंग और नियम।",
    alsoSee: "यह भी काम का",
    officialSites: "सरकारी साइटें",
    liveFor: "बंदरगाह और जलडमरूमध्य, लाइव",
    glossaryLine: "गाइड का हर शॉर्ट फ़ॉर्म, और किन विषयों में आता है।",
    filter: "शॉर्ट फ़ॉर्म खोजें",
    usedIn: "कहाँ आता है",
    linksLine: "सरकारें और विश्व संस्थाएँ, जैसे गाइड में लिखी हैं। हर लिंक उनकी अपनी साइट खोलता है।",
    carriers: "शिपिंग लाइनें",
    carriersLine: "उनकी अपनी साइटें, ट्रैकिंग और सूचनाओं के लिए।",
    research: "व्यापार की जानकारी",
    researchLine: "देश और माल के हिसाब से व्यापार के आँकड़े और टैरिफ़।",
    toolsLine: "माल कंटेनर में आएगा या नहीं, दुबई तक कितना ख़र्च, रास्ते का भाड़ा, रास्ते का नक़्शा और कंटेनर नाप में।",
    allTopics: "सारे 250 विषय",
    topicOf: (n) => `विषय ${n}`,
  },
  disclaimer:
    "यह आम शैक्षिक जानकारी है, क़ानूनी, कर, कस्टम ब्रोकरेज या नियामक सलाह नहीं। नियम, टैरिफ़ और समय-सारणी बदलती रहती हैं। व्यापार में इस्तेमाल से पहले सही सरकारी विभाग और जानकार पेशेवर से पक्का करें। उदाहरण काल्पनिक हैं; किसी कंपनी से कोई संबंध या समर्थन नहीं।",
  meta: { title: "शिपिंग और क्लीयरेंस", description: EN.meta.description },
  guide: {
    title: "शिपिंग और क्लीयरेंस कैसे इस्तेमाल करें",
    steps: [
      "लाइव: होर्मुज़ जलडमरूमध्य, खाड़ी के बंदरगाह, और इस हफ़्ते का भाड़ा और ईंधन।",
      "सीखिए: 12 हिस्से। हर विषय का अपना नंबर है, 1 से 250।",
      "देश: हर देश क्या माँगता है, उसकी सरकारी साइटों के साथ।",
      "कोई शब्द या नंबर खोजें, या शॉर्ट फ़ॉर्म की सूची खोलें।",
    ],
  },
};

const MR: LogText = {
  ...EN,
  title: "शिपिंग",
  titleEm: "आणि क्लिअरन्स",
  lead: "PSWS ग्लोबल शिपिंग आणि लॉजिस्टिक्स नॉलेज सेंटर: शिपिंग, कस्टम, वाहतूक आणि व्यापार एकाच ठिकाणी, विद्यार्थी, काम करणारे आणि व्यावसायिकांसाठी. उपयोगी मार्गदर्शक, सरकारी लिंक, आखाताची लाइव्ह स्थिती आणि साधने.",
  motto: "लॉजिस्टिक्स शिका. कस्टम समजून घ्या. जगाचा व्यापार पाहा.",
  nav: { label: "शिपिंग आणि क्लिअरन्स", home: "सर्व काही", live: "लाइव्ह", countries: "देश", tools: "साधने", glossary: "शॉर्ट फॉर्म", links: "सरकारी लिंक", search: "शोधा" },
  sections: {
    basics: { name: "इथून सुरुवात", line: "लॉजिस्टिक्स म्हणजे काय, कोण काय करते, आणि करिअर." },
    shipping: { name: "शिपिंग आणि वाहतूक", line: "समुद्र, हवाई, रस्ता आणि रेल्वे: कंटेनर, बुकिंग, कट-ऑफ, बंदरे आणि मार्ग." },
    trade: { name: "इनकोटर्म्स आणि व्यापार", line: "कोण कशाचा खर्च देतो, ट्रेड फायनान्स, करार आणि मूळ देश." },
    documents: { name: "कागदपत्रे", line: "इनव्हॉइस, बिल ऑफ लॅडिंग, VGM, ई-कागदपत्रे आणि तपासणी." },
    customs: { name: "कस्टम आणि ड्युटी", line: "घोषणा, HS कोड, मूल्यांकन, VAT, फ्री झोन, फायलिंग आणि दंड." },
    cargo: { name: "विशेष माल", line: "धोकादायक माल, अन्न, औषधे, वनस्पती, लाकडी पॅकिंग आणि निर्बंधित माल." },
    warehouse: { name: "गोदाम आणि 3PL", line: "साठवण, स्टॉक, माल घेणे-पाठवणे, सुरक्षा, शीतगृह आणि रिकॉल." },
    costs: { name: "खर्च आणि खरेदी", line: "बजेट, टेंडर, सरचार्ज, इनव्हॉइस, विमा आणि बचत." },
    operations: { name: "कामकाजाचे व्यवस्थापन", line: "ट्रॅकिंग, सेवा पातळी, जोखीम, उशीर, एस्केलेशन आणि सुधारणा." },
    tech: { name: "तंत्रज्ञान आणि हरित", line: "प्रणाली, ऑटोमेशन, डेटा आणि कार्बन उत्सर्जन." },
    rules: { name: "नियम आणि मानके", line: "जागतिक संस्था, करार, निर्बंध, AEO आणि चेकलिस्ट." },
    about: { name: "या मार्गदर्शकाबद्दल", line: "यात काय आहे, कसे लिहिले, आणि पुढे काय." },
  },
  countries: {
    uae: "संयुक्त अरब अमिराती", saudi: "सौदी अरेबिया", oman: "ओमान", qatar: "कतार", kuwait: "कुवेत", bahrain: "बहरीन",
    india: "भारत", bangladesh: "बांगलादेश", pakistan: "पाकिस्तान", eu: "युरोपियन युनियन", turkiye: "तुर्किये",
    usa: "अमेरिका", canada: "कॅनडा", china: "चीन", indonesia: "इंडोनेशिया", malaysia: "मलेशिया", singapore: "सिंगापूर",
    australia: "ऑस्ट्रेलिया", egypt: "इजिप्त", africa: "आफ्रिका",
  },
  regions: { gulf: "आखात", south: "दक्षिण आशिया", europe: "युरोप", americas: "उत्तर अमेरिका", asia: "पूर्व आशिया आणि ऑस्ट्रेलिया", africa: "आफ्रिका" },
  linkGroups: { intl: "आंतरराष्ट्रीय", uae: "संयुक्त अरब अमिराती", gcc: "सौदी अरेबिया आणि GCC", eu: "युरोपियन युनियन आणि तुर्किये", india: "भारत", indonesia: "इंडोनेशिया", na: "अमेरिका आणि कॅनडा", australia: "ऑस्ट्रेलिया", asia: "उर्वरित आशिया", africa: "आफ्रिका" },
  w: {
    ...EN.w,
    learn: "शिका",
    learnLine: "12 भागांत 157 विषय. उरलेले 93 देशांच्या मार्गदर्शकात, शॉर्ट फॉर्ममध्ये आणि सरकारी लिंकमध्ये: एकूण 250, प्रत्येक एकाच ठिकाणी.",
    topics: (n) => `${n} विषय`,
    onPage: "या पानावर",
    example: "उदाहरण",
    check: "वापरण्यापूर्वी तपासा",
    source: "स्रोत",
    official: "सरकारी साइट",
    seeAlso: "पाहा",
    simple: "सोप्या शब्दांत",
    inEnglish: "विषय इंग्रजीत आहेत, जसे लिहिले तसे.",
    otherSections: "सर्व भाग",
    searchLabel: "मार्गदर्शकात शोधा",
    searchPh: "Incoterms, VGM, दुबई, HS कोड…",
    searchGo: "शोधा",
    results: (n, q) => `“${q}” साठी ${n} निकाल`,
    none: (q) => `“${q}” साठी काही सापडले नाही. छोटा शब्द किंवा विषय क्रमांक लिहा.`,
    popular: "नेहमी पाहिले जाणारे",
    liveNow: "आता लाइव्ह",
    liveLine: "होर्मुझची सामुद्रधुनी, आखातातील बंदरे, या आठवड्याचे भाडे आणि इंधन, आणि शिपिंगचे दर.",
    openLive: "लाइव्ह उघडा",
    countriesLine: "प्रत्येक देशाचे कस्टम, नोंदणी, फायलिंग आणि नियम.",
    alsoSee: "हेही उपयोगी",
    officialSites: "सरकारी साइट",
    liveFor: "बंदरे आणि सामुद्रधुनी, लाइव्ह",
    glossaryLine: "मार्गदर्शकातील प्रत्येक शॉर्ट फॉर्म, आणि तो कोणत्या विषयांत येतो.",
    filter: "शॉर्ट फॉर्म शोधा",
    usedIn: "कुठे येतो",
    linksLine: "सरकारे आणि जागतिक संस्था, मार्गदर्शकात दिल्याप्रमाणे. प्रत्येक लिंक त्यांची स्वतःची साइट उघडते.",
    carriers: "शिपिंग लाइन",
    carriersLine: "त्यांच्या स्वतःच्या साइट, ट्रॅकिंग आणि सूचनांसाठी.",
    research: "व्यापाराची माहिती",
    researchLine: "देश आणि मालानुसार व्यापाराचे आकडे आणि टॅरिफ.",
    toolsLine: "माल कंटेनरमध्ये बसेल का, दुबईपर्यंत किती खर्च, मार्गाचे भाडे, मार्गाचा नकाशा आणि मापात कंटेनर.",
    allTopics: "सर्व 250 विषय",
    topicOf: (n) => `विषय ${n}`,
  },
  disclaimer:
    "ही सर्वसाधारण शैक्षणिक माहिती आहे, कायदेशीर, कर, कस्टम ब्रोकरेज किंवा नियामक सल्ला नाही. नियम, टॅरिफ आणि वेळापत्रक बदलत असतात. व्यापारात वापरण्यापूर्वी योग्य सरकारी विभाग आणि जाणकार व्यावसायिकांकडून खात्री करा. उदाहरणे काल्पनिक आहेत; कोणत्याही कंपनीशी संबंध किंवा समर्थन नाही.",
  meta: { title: "शिपिंग आणि क्लिअरन्स", description: EN.meta.description },
  guide: {
    title: "शिपिंग आणि क्लिअरन्स कसे वापरावे",
    steps: [
      "लाइव्ह: होर्मुझची सामुद्रधुनी, आखातातील बंदरे, आणि या आठवड्याचे भाडे आणि इंधन.",
      "शिका: 12 भाग. प्रत्येक विषयाचा स्वतःचा क्रमांक आहे, 1 ते 250.",
      "देश: प्रत्येक देश काय मागतो, त्याच्या सरकारी साइटसह.",
      "एखादा शब्द किंवा क्रमांक शोधा, किंवा शॉर्ट फॉर्मची यादी उघडा.",
    ],
  },
};

const UR: LogText = {
  ...EN,
  title: "شپنگ",
  titleEm: "اور کلیئرنس",
  lead: "PSWS گلوبل شپنگ اینڈ لاجسٹکس نالج سینٹر: شپنگ، کسٹم، ٹرانسپورٹ اور تجارت ایک جگہ، طلبہ، کام کرنے والوں اور کاروبار کے لیے۔ کام کی گائیڈز، سرکاری لنک، خلیج کا لائیو حال اور ٹولز۔",
  motto: "لاجسٹکس سیکھیں۔ کسٹم سمجھیں۔ دنیا کی تجارت دیکھیں۔",
  nav: { label: "شپنگ اور کلیئرنس", home: "سب کچھ", live: "لائیو", countries: "ممالک", tools: "ٹولز", glossary: "مختصر نام", links: "سرکاری لنک", search: "تلاش" },
  sections: {
    basics: { name: "یہاں سے شروع کریں", line: "لاجسٹکس کیا ہے، کون کیا کرتا ہے، اور کیریئر۔" },
    shipping: { name: "شپنگ اور ٹرانسپورٹ", line: "سمندر، ہوائی، سڑک اور ریل: کنٹینر، بکنگ، کٹ آف، بندرگاہیں اور راستے۔" },
    trade: { name: "انکوٹرمز اور تجارت", line: "کون کس چیز کا خرچ دیتا ہے، ٹریڈ فنانس، معاہدے اور اصل ملک۔" },
    documents: { name: "دستاویزات", line: "انوائس، بل آف لیڈنگ، VGM، ای دستاویزات اور جانچ۔" },
    customs: { name: "کسٹم اور ڈیوٹی", line: "ڈیکلریشن، HS کوڈ، ویلیوایشن، VAT، فری زون، فائلنگ اور جرمانے۔" },
    cargo: { name: "خاص سامان", line: "خطرناک سامان، کھانا، دوائیں، پودے، لکڑی کی پیکنگ اور پابندی والا سامان۔" },
    warehouse: { name: "گودام اور 3PL", line: "ذخیرہ، اسٹاک، سامان لینا بھیجنا، حفاظت، کولڈ اسٹوریج اور ریکال۔" },
    costs: { name: "خرچ اور خریداری", line: "بجٹ، ٹینڈر، سرچارج، انوائس، بیمہ اور بچت۔" },
    operations: { name: "کام کا انتظام", line: "ٹریکنگ، سروس لیول، خطرہ، تاخیر، ایسکلیشن اور بہتری۔" },
    tech: { name: "ٹیکنالوجی اور ماحول", line: "سسٹم، آٹومیشن، ڈیٹا اور کاربن۔" },
    rules: { name: "قواعد اور معیار", line: "عالمی ادارے، کنونشن، پابندیاں، AEO اور چیک لسٹ۔" },
    about: { name: "اس گائیڈ کے بارے میں", line: "اس میں کیا ہے، کیسے لکھی گئی، اور آگے کیا۔" },
  },
  countries: {
    uae: "متحدہ عرب امارات", saudi: "سعودی عرب", oman: "عمان", qatar: "قطر", kuwait: "کویت", bahrain: "بحرین",
    india: "بھارت", bangladesh: "بنگلہ دیش", pakistan: "پاکستان", eu: "یورپی یونین", turkiye: "ترکیہ",
    usa: "امریکہ", canada: "کینیڈا", china: "چین", indonesia: "انڈونیشیا", malaysia: "ملائیشیا", singapore: "سنگاپور",
    australia: "آسٹریلیا", egypt: "مصر", africa: "افریقہ",
  },
  regions: { gulf: "خلیج", south: "جنوبی ایشیا", europe: "یورپ", americas: "شمالی امریکہ", asia: "مشرقی ایشیا اور آسٹریلیا", africa: "افریقہ" },
  linkGroups: { intl: "بین الاقوامی", uae: "متحدہ عرب امارات", gcc: "سعودی عرب اور GCC", eu: "یورپی یونین اور ترکیہ", india: "بھارت", indonesia: "انڈونیشیا", na: "امریکہ اور کینیڈا", australia: "آسٹریلیا", asia: "باقی ایشیا", africa: "افریقہ" },
  w: {
    ...EN.w,
    learn: "سیکھیں",
    learnLine: "12 حصوں میں 157 موضوعات۔ باقی 93 ملکوں کی گائیڈ، مختصر ناموں اور سرکاری لنکس میں: کل 250، ہر ایک ایک ہی جگہ۔",
    topics: (n) => `${n} موضوعات`,
    onPage: "اس صفحے پر",
    example: "مثال",
    check: "استعمال سے پہلے جانچیں",
    source: "ماخذ",
    official: "سرکاری سائٹ",
    seeAlso: "دیکھیں",
    simple: "آسان الفاظ میں",
    inEnglish: "موضوعات انگریزی میں ہیں، جیسے لکھے گئے۔",
    otherSections: "سارے حصے",
    searchLabel: "گائیڈ میں تلاش کریں",
    searchPh: "Incoterms, VGM, Dubai, HS code…",
    searchGo: "تلاش",
    results: (n, q) => `“${q}” کے ${n} نتائج`,
    none: (q) => `“${q}” کے لیے کچھ نہیں ملا۔ چھوٹا لفظ یا موضوع کا نمبر لکھیں۔`,
    popular: "اکثر دیکھے جاتے ہیں",
    liveNow: "ابھی لائیو",
    liveLine: "آبنائے ہرمز، خلیج کی بندرگاہیں، اس ہفتے کا کرایہ اور ایندھن، اور شپنگ کے دام۔",
    openLive: "لائیو کھولیں",
    countriesLine: "ہر ملک کا کسٹم، رجسٹریشن، فائلنگ اور قواعد۔",
    alsoSee: "یہ بھی کام کا",
    officialSites: "سرکاری سائٹس",
    liveFor: "بندرگاہیں اور آبنائے، لائیو",
    glossaryLine: "گائیڈ کا ہر مختصر نام، اور وہ کن موضوعات میں آتا ہے۔",
    filter: "مختصر نام تلاش کریں",
    usedIn: "کہاں آتا ہے",
    linksLine: "حکومتیں اور عالمی ادارے، جیسے گائیڈ میں لکھے ہیں۔ ہر لنک ان کی اپنی سائٹ کھولتا ہے۔",
    carriers: "شپنگ لائنیں",
    carriersLine: "ان کی اپنی سائٹس، ٹریکنگ اور اعلانات کے لیے۔",
    research: "تجارت کی معلومات",
    researchLine: "ملک اور سامان کے حساب سے تجارت کے اعداد اور ٹیرف۔",
    toolsLine: "سامان کنٹینر میں آئے گا یا نہیں، دبئی تک کتنا خرچ، راستے کا کرایہ، راستے کا نقشہ اور کنٹینر ناپ میں۔",
    allTopics: "سارے 250 موضوعات",
    topicOf: (n) => `موضوع ${n}`,
  },
  disclaimer:
    "یہ عام تعلیمی معلومات ہے، قانونی، ٹیکس، کسٹم بروکریج یا ریگولیٹری مشورہ نہیں۔ قواعد، ٹیرف اور شیڈول بدلتے رہتے ہیں۔ کاروبار میں استعمال سے پہلے متعلقہ سرکاری ادارے اور ماہر پیشہ ور سے تصدیق کریں۔ مثالیں فرضی ہیں؛ کسی کمپنی سے کوئی تعلق یا تائید نہیں۔",
  meta: { title: "شپنگ اور کلیئرنس", description: EN.meta.description },
  guide: {
    title: "شپنگ اور کلیئرنس کیسے استعمال کریں",
    steps: [
      "لائیو: آبنائے ہرمز، خلیج کی بندرگاہیں، اور اس ہفتے کا کرایہ اور ایندھن۔",
      "سیکھیں: 12 حصے۔ ہر موضوع کا اپنا نمبر ہے، 1 سے 250۔",
      "ممالک: ہر ملک کیا مانگتا ہے، اس کی سرکاری سائٹس کے ساتھ۔",
      "کوئی لفظ یا نمبر تلاش کریں، یا مختصر ناموں کی فہرست کھولیں۔",
    ],
  },
};

const AR: LogText = {
  ...EN,
  title: "الشحن",
  titleEm: "والتخليص",
  lead: "مركز PSWS العالمي لمعرفة الشحن واللوجستيات: الشحن والجمارك والنقل والتجارة في مكان واحد، للطلاب والعمال وأصحاب الأعمال. أدلة عملية، وروابط رسمية، والوضع المباشر في الخليج، والأدوات.",
  motto: "تعلّم اللوجستيات. افهم الجمارك. اكتشف التجارة العالمية.",
  nav: { label: "الشحن والتخليص", home: "نظرة عامة", live: "مباشر", countries: "الدول", tools: "الأدوات", glossary: "الاختصارات", links: "الروابط الرسمية", search: "بحث" },
  sections: {
    basics: { name: "ابدأ من هنا", line: "ما هي اللوجستيات، ومن يفعل ماذا، والوظائف." },
    shipping: { name: "الشحن والنقل", line: "البحر والجو والطريق والقطار: الحاويات، والحجز، ومواعيد الإغلاق، والموانئ والطرق." },
    trade: { name: "الإنكوترمز والتجارة", line: "من يدفع ماذا، وتمويل التجارة، والاتفاقيات، وبلد المنشأ." },
    documents: { name: "المستندات", line: "الفواتير، وبوالص الشحن، وVGM، والمستندات الإلكترونية، والتدقيق." },
    customs: { name: "الجمارك والرسوم", line: "البيانات الجمركية، ورموز HS، والتقييم، وVAT، والمناطق الحرة، والتقديم، والغرامات." },
    cargo: { name: "بضائع خاصة", line: "البضائع الخطرة، والطعام، والأدوية، والنباتات، والتغليف الخشبي، والبضائع المقيدة." },
    warehouse: { name: "المستودعات و3PL", line: "التخزين، والمخزون، والاستلام والإرسال، والسلامة، والتخزين المبرد، والاسترجاع." },
    costs: { name: "التكاليف والشراء", line: "الميزانيات، والمناقصات، والرسوم الإضافية، والفواتير، والتأمين، والتوفير." },
    operations: { name: "إدارة العمليات", line: "التتبع، ومستويات الخدمة، والمخاطر، والتأخير، والتصعيد، والتحسين." },
    tech: { name: "التقنية والبيئة", line: "الأنظمة، والأتمتة، والبيانات، وانبعاثات الكربون." },
    rules: { name: "القواعد والمعايير", line: "الهيئات الدولية، والاتفاقيات، والعقوبات، وAEO، وقوائم التحقق." },
    about: { name: "عن هذا الدليل", line: "ما يغطيه، وكيف كُتب، وما القادم." },
  },
  countries: {
    uae: "الإمارات", saudi: "السعودية", oman: "عُمان", qatar: "قطر", kuwait: "الكويت", bahrain: "البحرين",
    india: "الهند", bangladesh: "بنغلاديش", pakistan: "باكستان", eu: "الاتحاد الأوروبي", turkiye: "تركيا",
    usa: "الولايات المتحدة", canada: "كندا", china: "الصين", indonesia: "إندونيسيا", malaysia: "ماليزيا", singapore: "سنغافورة",
    australia: "أستراليا", egypt: "مصر", africa: "أفريقيا",
  },
  regions: { gulf: "الخليج", south: "جنوب آسيا", europe: "أوروبا", americas: "أمريكا الشمالية", asia: "شرق آسيا وأستراليا", africa: "أفريقيا" },
  linkGroups: { intl: "دولية", uae: "الإمارات", gcc: "السعودية ودول الخليج GCC", eu: "الاتحاد الأوروبي وتركيا", india: "الهند", indonesia: "إندونيسيا", na: "الولايات المتحدة وكندا", australia: "أستراليا", asia: "باقي آسيا", africa: "أفريقيا" },
  w: {
    ...EN.w,
    learn: "تعلّم",
    learnLine: "157 موضوعًا في 12 قسمًا. الـ 93 الباقية في أدلة الدول، والاختصارات، والروابط الرسمية: 250 في المجموع، كل واحد في مكان واحد.",
    topics: (n) => (n === 1 ? "موضوع واحد" : n === 2 ? "موضوعان" : n % 100 >= 3 && n % 100 <= 10 ? `${n} مواضيع` : n % 100 >= 11 ? `${n} موضوعًا` : `${n} موضوع`),
    onPage: "في هذه الصفحة",
    example: "مثال",
    check: "تحقّق قبل الاستخدام",
    source: "المصدر",
    official: "الموقع الرسمي",
    seeAlso: "انظر",
    simple: "بكلمات بسيطة",
    inEnglish: "المواضيع بالإنجليزية، كما كُتبت.",
    otherSections: "كل الأقسام",
    searchLabel: "ابحث في الدليل",
    searchPh: "Incoterms, VGM, Dubai, HS code…",
    searchGo: "ابحث",
    results: (n, q) => `عدد النتائج لـ “${q}”: ${n}`,
    none: (q) => `لم نجد شيئًا لـ “${q}”. جرّب كلمة أقصر، أو رقم موضوع.`,
    popular: "يُبحث عنه كثيرًا",
    liveNow: "مباشر الآن",
    liveLine: "مضيق هرمز، وموانئ الخليج، والشحن والوقود هذا الأسبوع، وأسعار الشحن.",
    openLive: "افتح المباشر",
    countriesLine: "الجمارك والتسجيل والتقديم والقواعد، دولة بدولة.",
    alsoSee: "مفيد أيضًا",
    officialSites: "المواقع الرسمية",
    liveFor: "الموانئ والمضيق، مباشر",
    glossaryLine: "كل اختصار يستخدمه الدليل، مع المواضيع التي تستخدمه.",
    filter: "ابحث عن اختصار",
    usedIn: "يُستخدم في",
    linksLine: "الحكومات والهيئات الدولية، كما يذكرها الدليل. كل رابط يفتح موقع الجهة نفسها.",
    carriers: "خطوط الشحن",
    carriersLine: "مواقعها الخاصة، للتتبع والإشعارات.",
    research: "أبحاث التجارة",
    researchLine: "أرقام التجارة والتعريفات حسب الدولة والمنتج.",
    toolsLine: "هل تتسع البضاعة، وكم تكلف حتى تصل إلى دبي، والشحن حسب الطريق، وخريطة الطرق، والحاويات بمقاسها الحقيقي.",
    allTopics: "كل المواضيع الـ 250",
    topicOf: (n) => `الموضوع ${n}`,
  },
  disclaimer:
    "معلومات تعليمية عامة، وليست نصيحة قانونية أو ضريبية أو في التخليص الجمركي أو الأنظمة. المتطلبات والتعريفات والجداول تتغير. تحقّق من الجهات المختصة والمهنيين المؤهلين قبل الاستخدام التجاري. الأمثلة افتراضية؛ ولا تعني أي ارتباط أو تأييد.",
  meta: { title: "الشحن والتخليص", description: EN.meta.description },
  guide: {
    title: "كيف تستخدم الشحن والتخليص",
    steps: [
      "مباشر: مضيق هرمز، وموانئ الخليج، والشحن والوقود هذا الأسبوع.",
      "تعلّم: 12 قسمًا. كل موضوع يحتفظ برقمه، من 1 إلى 250.",
      "الدول: ما تطلبه كل دولة، مع مواقعها الرسمية.",
      "ابحث عن كلمة أو رقم، أو افتح قائمة الاختصارات.",
    ],
  },
};

export const LOGISTICS: Record<Lang, LogText> = { en: EN, hn: HN, hi: HI, mr: MR, ur: UR, ar: AR };
