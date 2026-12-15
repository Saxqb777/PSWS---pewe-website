import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/**
 * The History of Pewe page in five languages, from the historical report
 * shared with PSWS. Names of villages and quarters stay as written in the
 * grant and the report. Families and communities are not named by quarter.
 */

export interface Era {
  year: string;
  title: string;
  text: string;
  /** the grant: shown in full in its own card */
  firman?: boolean;
}

export interface HistoryText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  facts: { k: string; v: string }[];
  timeline: string;
  eras: Era[];
  seeGrant: string;
  firman: { kicker: string; title: string; lines: string[]; seal: string };
  map: { title: string; line: string; north: string; south: string; sea: string; creek: string; dabhol: string; asWritten: string };
  thenNow: { title: string; then: string; now: string; pairs: [string, string][] };
  quarters: { title: string; line: string };
  people: { title: string; list: { name: string; text: string }[] };
  sources: { title: string; text: string; share: string; notMandangad: string };
  /** the front page's "Did you know?" line, one a day */
  didYouKnow: { label: string; facts: string[] };
  guide: Guide;
}

const en: HistoryText = {
  eyebrow: "Pewe · History",
  title: "Pewe",
  titleEm: "through five centuries",
  lead: "Pewe sits on the south bank of the Vashishti creek, across the water from the old port of Dabhol. Its story is written down for more than five hundred years: a royal grant in 1497, the Portuguese, the Marathas, the British, and the village of today, with its families in Mumbai and the Gulf.",
  facts: [
    { k: "Names", v: "Pewe, Peve, पेवे; “Pewah” in the 1497 Persian deed" },
    { k: "Where", v: "Guhagar taluka, Ratnagiri: the south bank of the Vashishti creek, across from Dabhol" },
    { k: "First written record", v: "A royal grant (Firman) of 1497" },
  ],
  timeline: "Five hundred years, in short",
  eras: [
    { year: "1300s–1400s", title: "Dabhol, a great port", text: "Under the Bahmani and Deccan Sultans, Dabhol across the creek was one of western India's busiest ports, trading with the Red Sea, the Gulf and East Africa. Arab traders and seafarers settled along the creek and married into local families: the roots of the Konkani Muslim community and the Kokni speech." },
    { year: "1497", title: "The royal grant", text: "The Adilshahi court of Bijapur granted Pewe, with eleven other villages, to Daryakhan, the chief officer of the port.", firman: true },
    { year: "1508–1571", title: "The Portuguese", text: "Portuguese warships raided Dabhol again and again, and the sea trade faded. Creek villages like Pewe turned to the land: paddy, coconut, areca nut, mango and cashew." },
    { year: "c. 1660", title: "Shivaji Maharaj", text: "Chhatrapati Shivaji Maharaj brought Dabhol and the Vashishti valley under Maratha rule. The old grants and the Khot's rights were largely kept." },
    { year: "1818–1947", title: "The British years", text: "Ratnagiri came under the Bombay Presidency. Under the Khoti Act of 1880 the Khot families collected the land revenue, and the village's farming and fishing families worked the land. Bombay was reached by country sailing boats, and by steamers from Dabhol." },
    { year: "1947", title: "Land to those who farm it", text: "After Independence, the laws ending the Khoti system gave the land to the families who farmed it." },
    { year: "Before the 1970s", title: "By boat", text: "With no all-weather road, Pewe was reached by water: two to three hours by boat across the creek to Panhalje, or to the steamer at Dabhol." },
    { year: "1972 · 1975", title: "The bus and the light", text: "The ST bus began running straight between Mumbai and Pewe around 1972. Electricity reached the village around 1975." },
    { year: "1997", title: "The Enron protests", text: "People of Pewe joined the Konkan protests against the Dabhol Power Company (Enron) project on the Vashishti estuary." },
    { year: "2015", title: "PSWS", text: "With families working in Mumbai, Thane and the Gulf, the village organised itself: the Pewe Social Welfare Society was registered to help with education, medical care and the village's needs." },
  ],
  seeGrant: "Read the grant",
  firman: {
    kicker: "Firman · 1497 · Adilshahi Sultanate of Bijapur",
    title: "The royal grant of 1497",
    lines: [
      "Given to Daryakhan, son of Alamkhan, the Sarguroh (chief officer) of Maimun Bander, as Dabhol port was then called.",
      "Twelve villages and three hamlets, free of tax (Inaam), with the hereditary right to manage their land revenue (Khoti).",
      "To pass to his sons and his daughters alike.",
      "Pewe is written in it as “Village Pewah”, in the Hamzabad division: the grant's anchor on the Guhagar bank.",
      "Later generations took the title Sarguroh as their family name.",
    ],
    seal: "1497",
  },
  map: {
    title: "The villages of the grant",
    line: "On both banks of the Vashishti creek, as listed in the 1497 grant. A drawing, not to scale.",
    north: "North bank · Jafarabad (Khed side)",
    south: "South bank · Hamzabad (Guhagar and Chiplun side)",
    sea: "Arabian Sea",
    creek: "Vashishti creek",
    dabhol: "Dabhol",
    asWritten: "Names as written in the grant; hamlets in brackets.",
  },
  thenNow: {
    title: "Then and now",
    then: "Then",
    now: "Now",
    pairs: [
      ["Two to three hours by boat across the creek", "The ST bus straight to Mumbai, since about 1972"],
      ["Lamps after dark", "Electricity, since about 1975"],
      ["Bombay by sailing boat and steamer", "Family in Mumbai and the Gulf, a call away"],
    ],
  },
  quarters: { title: "The wadis of Pewe", line: "Pewe's wadis and mohallas:" },
  people: {
    title: "People of Pewe",
    list: [
      { name: "Muneer Khan ibn Dost Mohd. Khan", text: "Founded the Anglo Urdu School at Dapoli, the region's first Urdu-medium secondary school." },
      { name: "Ishaq Khan ibn Saheb Khan", text: "Corporator of the Greater Mumbai Municipal Corporation, and chairman of its Health Committee." },
    ],
  },
  sources: {
    title: "Where this comes from",
    text: "From a historical report shared with PSWS, drawing on the Persian and Modi-script deeds of 1497, the Khoti land records, the Ratnagiri District Gazetteers and family papers.",
    share: "Have an old photo, a paper or a story of Pewe? Send it",
    notMandangad: "Not to be mixed up with Pewe in Mandangad taluka, a different village.",
  },
  didYouKnow: {
    label: "Did you know?",
    facts: [
      "Pewe is named in a royal grant of 1497, as “Village Pewah”.",
      "Until the 1970s, Pewe was reached by a two-to-three-hour boat ride across the Vashishti creek.",
      "Dabhol, across the creek, was one of western India's great ports in the 1400s.",
      "The ST bus has run straight between Mumbai and Pewe since about 1972.",
      "The 1497 grant was to pass to sons and daughters alike.",
      "Electricity reached Pewe around 1975.",
      "The surname Sarguroh comes from a title: the chief officer of the port.",
    ],
  },
  guide: {
    title: "How to use History",
    steps: [
      "Scroll down: the story of Pewe, from the 1400s to today.",
      "Read the 1497 royal grant in its own card.",
      "See the villages of the grant on both banks of the creek.",
      "Have an old photo or paper? Send it with the button at the bottom.",
    ],
  },
};

const hn: HistoryText = {
  eyebrow: "Pewe · Tareekh",
  title: "Pewe",
  titleEm: "paanch sadiyon mein",
  lead: "Pewe Vashishti khaadi ke dakshin kinare par hai, saamne purana bandar Dabhol. Iski kahani paanch sau saal se likhi hui hai: 1497 ka shahi farmaan, Portuguese, Maratha, Angrez, aur aaj ka gaon, jiske log Mumbai aur Gulf mein hain.",
  facts: [
    { k: "Naam", v: "Pewe, Peve, पेवे; 1497 ke Farsi kaagaz mein “Pewah”" },
    { k: "Kahan", v: "Guhagar taluka, Ratnagiri: Vashishti khaadi ka dakshin kinara, Dabhol ke saamne" },
    { k: "Pehla likha hua zikr", v: "1497 ka shahi farmaan" },
  ],
  timeline: "Paanch sau saal, mukhtasar",
  eras: [
    { year: "1300–1400s", title: "Dabhol, bada bandar", text: "Bahmani aur Deccan ke Sultanon ke zamaane mein khaadi ke us paar Dabhol pashchim Bharat ke sabse bade bandargahon mein tha, Lal Samundar, Gulf aur East Africa se tijarat hoti thi. Arab saudagar aur mallah khaadi ke kinare base aur yahan ke khandanon mein shaadiyan huin: Konkani Musalman samaaj aur Kokni boli ki jad yahin hai." },
    { year: "1497", title: "Shahi farmaan", text: "Bijapur ke Adilshahi darbaar ne Pewe aur gyarah aur gaon bandar ke bade afsar Daryakhan ko diye.", firman: true },
    { year: "1508–1571", title: "Portuguese", text: "Portuguese jahazon ne baar baar Dabhol par hamla kiya aur samundari tijarat kam ho gayi. Pewe jaise khaadi ke gaon kheti ki taraf mude: dhaan, nariyal, supari, aam aur kaju." },
    { year: "Lag bhag 1660", title: "Shivaji Maharaj", text: "Chhatrapati Shivaji Maharaj ne Dabhol aur Vashishti ki waadi ko Maratha raaj mein liya. Purane inaam aur Khot ke haq zyaadatar bane rahe." },
    { year: "1818–1947", title: "Angrezon ka zamaana", text: "Ratnagiri Bombay Presidency mein aaya. 1880 ke Khoti qanoon ke tahat Khot khandaan lagaan vasool karte, aur gaon ke kisaan aur machhuare zameen jotte. Bombay jaana dabhaav ki naav ya Dabhol ke steamer se hota tha." },
    { year: "1947", title: "Zameen jotne waale ki", text: "Azaadi ke baad Khoti khatam karne ke qanoon se zameen un khandanon ko mili jo use jotte the." },
    { year: "1970 se pehle", title: "Naav se", text: "Pakki sadak nahin thi, Pewe paani ke raaste pahunchte: khaadi paar Panhalje ya Dabhol ke steamer tak naav se do teen ghante." },
    { year: "1972 · 1975", title: "Bus aur bijli", text: "Lag bhag 1972 mein Mumbai se Pewe seedhi ST bus shuru hui. Lag bhag 1975 mein gaon mein bijli aayi." },
    { year: "1997", title: "Enron ka virodh", text: "Pewe ke log Vashishti ke muhaane par Dabhol Power Company (Enron) ke khilaaf Konkan ke andolan mein shaamil hue." },
    { year: "2015", title: "PSWS", text: "Mumbai, Thane aur Gulf mein kaam karne waale khandanon ke saath gaon ne apna intezaam kiya: padhai, ilaaj aur gaon ki zaroorat ke liye Pewe Social Welfare Society register hui." },
  ],
  seeGrant: "Farmaan padhiye",
  firman: {
    kicker: "Farmaan · 1497 · Bijapur ki Adilshahi Saltanat",
    title: "1497 ka shahi farmaan",
    lines: [
      "Alamkhan ke bete Daryakhan ko diya gaya, jo Maimun Bander (us waqt Dabhol bandar ka naam) ke Sarguroh (bade afsar) the.",
      "Barah gaon aur teen waadiyan, bina tax (Inaam), lagaan ke khaandaani haq (Khoti) ke saath.",
      "Unke beton aur betiyon dono ko milne ke liye.",
      "Isme Pewe “Mouza Pewah” likha hai, Hamzabad division mein: Guhagar kinare par farmaan ka markaz.",
      "Baad ki naslon ne Sarguroh ka khitaab apna khaandaani naam bana liya.",
    ],
    seal: "1497",
  },
  map: {
    title: "Farmaan ke gaon",
    line: "Vashishti khaadi ke dono kinaron par, jaise 1497 ke farmaan mein likhe hain. Naqsha andaaze ka hai, naap ka nahin.",
    north: "Uttari kinara · Jafarabad (Khed taraf)",
    south: "Dakshini kinara · Hamzabad (Guhagar aur Chiplun taraf)",
    sea: "Arabi Samundar",
    creek: "Vashishti khaadi",
    dabhol: "Dabhol",
    asWritten: "Naam jaise farmaan mein likhe hain; waadiyan bracket mein.",
  },
  thenNow: {
    title: "Tab aur ab",
    then: "Tab",
    now: "Ab",
    pairs: [
      ["Khaadi paar naav se do teen ghante", "Lag bhag 1972 se Mumbai ki seedhi ST bus"],
      ["Andhera hote hi diye", "Lag bhag 1975 se bijli"],
      ["Bombay naav aur steamer se", "Mumbai aur Gulf mein ghar waale, ek call door"],
    ],
  },
  quarters: { title: "Pewe ki waadiyan", line: "Pewe ki waadiyan aur mohalle:" },
  people: {
    title: "Pewe ke log",
    list: [
      { name: "Muneer Khan ibn Dost Mohd. Khan", text: "Dapoli mein Anglo Urdu School banaya, ilaake ka pehla Urdu medium high school." },
      { name: "Ishaq Khan ibn Saheb Khan", text: "Brihanmumbai Municipal Corporation ke Corporator, aur uski Health Committee ke chairman." },
    ],
  },
  sources: {
    title: "Yeh kahan se hai",
    text: "PSWS ko di gayi ek tareekhi report se, jo 1497 ke Farsi aur Modi lipi ke kaagazon, Khoti zameen ke record, Ratnagiri Gazetteer aur khaandaani kaagazon par mabni hai.",
    share: "Pewe ki purani photo, kaagaz ya kahani hai? Bhejiye",
    notMandangad: "Mandangad taluka ka Pewe alag gaon hai.",
  },
  didYouKnow: {
    label: "Kya aap jaante hain?",
    facts: [
      "1497 ke shahi farmaan mein Pewe ka naam “Mouza Pewah” likha hai.",
      "1970 tak Pewe aane ke liye Vashishti khaadi paar naav se do teen ghante lagte the.",
      "Khaadi ke us paar Dabhol 1400s mein pashchim Bharat ka bada bandar tha.",
      "Lag bhag 1972 se Mumbai aur Pewe ke beech seedhi ST bus chalti hai.",
      "1497 ka farmaan beton aur betiyon dono ke liye tha.",
      "Pewe mein bijli lag bhag 1975 mein aayi.",
      "Sarguroh naam ek khitaab se aaya: bandar ka bada afsar.",
    ],
  },
  guide: {
    title: "Tareekh page kaise dekhein",
    steps: [
      "Neeche scroll kariye: 1400s se aaj tak Pewe ki kahani.",
      "1497 ka shahi farmaan alag card mein padhiye.",
      "Khaadi ke dono kinaron par farmaan ke gaon dekhiye.",
      "Purani photo ya kaagaz hai? Neeche ke button se bhejiye.",
    ],
  },
};

const hi: HistoryText = {
  eyebrow: "पेवे · इतिहास",
  title: "पेवे",
  titleEm: "पाँच सदियों में",
  lead: "पेवे वशिष्ठी खाड़ी के दक्षिणी किनारे पर है, सामने पुराना बंदरगाह दाभोल। इसकी कहानी पाँच सौ साल से लिखी हुई है: 1497 का शाही फ़रमान, पुर्तगाली, मराठा, अंग्रेज़, और आज का गाँव, जिसके लोग मुंबई और खाड़ी देशों में हैं।",
  facts: [
    { k: "नाम", v: "पेवे, Pewe, Peve; 1497 के फ़ारसी दस्तावेज़ में “Pewah”" },
    { k: "कहाँ", v: "गुहागर तालुका, रत्नागिरी: वशिष्ठी खाड़ी का दक्षिणी किनारा, दाभोल के सामने" },
    { k: "पहला लिखित उल्लेख", v: "1497 का शाही फ़रमान" },
  ],
  timeline: "पाँच सौ साल, संक्षेप में",
  eras: [
    { year: "1300–1400 ई.", title: "दाभोल, बड़ा बंदरगाह", text: "बहमनी और दक्कन सुल्तानों के समय खाड़ी के पार दाभोल पश्चिम भारत के सबसे व्यस्त बंदरगाहों में था, जहाँ से लाल सागर, खाड़ी और पूर्वी अफ़्रीका से व्यापार होता था। अरब व्यापारी और नाविक खाड़ी के किनारे बसे और यहाँ के परिवारों में विवाह हुए: कोंकणी मुस्लिम समाज और कोकनी बोली की जड़ यहीं है।" },
    { year: "1497", title: "शाही फ़रमान", text: "बीजापुर के आदिलशाही दरबार ने पेवे और ग्यारह अन्य गाँव बंदरगाह के मुख्य अधिकारी दरियाखान को दिए।", firman: true },
    { year: "1508–1571", title: "पुर्तगाली", text: "पुर्तगाली जहाज़ों ने बार-बार दाभोल पर हमला किया और समुद्री व्यापार घट गया। पेवे जैसे खाड़ी के गाँव खेती की ओर मुड़े: धान, नारियल, सुपारी, आम और काजू।" },
    { year: "लगभग 1660", title: "शिवाजी महाराज", text: "छत्रपति शिवाजी महाराज ने दाभोल और वशिष्ठी घाटी को मराठा राज में लिया। पुराने इनाम और खोत के अधिकार ज़्यादातर बने रहे।" },
    { year: "1818–1947", title: "अंग्रेज़ों का समय", text: "रत्नागिरी बॉम्बे प्रेसीडेंसी में आया। 1880 के खोती क़ानून के तहत खोत परिवार लगान वसूलते, और गाँव के किसान और मछुआरे ज़मीन जोतते। बंबई देसी पाल वाली नावों या दाभोल के स्टीमर से जाते थे।" },
    { year: "1947", title: "ज़मीन जोतने वाले की", text: "आज़ादी के बाद खोती ख़त्म करने वाले क़ानूनों से ज़मीन उन परिवारों को मिली जो उसे जोतते थे।" },
    { year: "1970 से पहले", title: "नाव से", text: "पक्की सड़क नहीं थी, पेवे पानी के रास्ते पहुँचते थे: खाड़ी पार पन्हालजे या दाभोल के स्टीमर तक नाव से दो-तीन घंटे।" },
    { year: "1972 · 1975", title: "बस और बिजली", text: "लगभग 1972 में मुंबई से पेवे सीधी एसटी बस शुरू हुई। लगभग 1975 में गाँव में बिजली आई।" },
    { year: "1997", title: "एनरॉन का विरोध", text: "पेवे के लोग वशिष्ठी मुहाने पर दाभोल पावर कंपनी (एनरॉन) परियोजना के ख़िलाफ़ कोंकण के आंदोलन में शामिल हुए।" },
    { year: "2015", title: "PSWS", text: "मुंबई, ठाणे और खाड़ी देशों में काम करने वाले परिवारों के साथ गाँव ने अपना इंतज़ाम किया: पढ़ाई, इलाज और गाँव की ज़रूरतों के लिए पेवे सोशल वेलफ़ेयर सोसाइटी पंजीकृत हुई।" },
  ],
  seeGrant: "फ़रमान पढ़िए",
  firman: {
    kicker: "फ़रमान · 1497 · बीजापुर की आदिलशाही सल्तनत",
    title: "1497 का शाही फ़रमान",
    lines: [
      "आलमखान के बेटे दरियाखान को दिया गया, जो मैमून बंदर (तब दाभोल बंदरगाह का नाम) के सरगुरोह (मुख्य अधिकारी) थे।",
      "बारह गाँव और तीन वाड़ियाँ, कर-मुक्त (इनाम), लगान के पुश्तैनी अधिकार (खोती) के साथ।",
      "उनके बेटों और बेटियों, दोनों को मिलने के लिए।",
      "इसमें पेवे “मौज़ा पेवाह” लिखा है, हमज़ाबाद विभाग में: गुहागर किनारे पर फ़रमान का केंद्र।",
      "बाद की पीढ़ियों ने सरगुरोह की उपाधि को अपना पारिवारिक नाम बना लिया।",
    ],
    seal: "1497",
  },
  map: {
    title: "फ़रमान के गाँव",
    line: "वशिष्ठी खाड़ी के दोनों किनारों पर, जैसे 1497 के फ़रमान में लिखे हैं। चित्र अंदाज़े का है, नाप का नहीं।",
    north: "उत्तरी किनारा · जाफ़राबाद (खेड की ओर)",
    south: "दक्षिणी किनारा · हमज़ाबाद (गुहागर और चिपलूण की ओर)",
    sea: "अरब सागर",
    creek: "वशिष्ठी खाड़ी",
    dabhol: "दाभोल",
    asWritten: "नाम जैसे फ़रमान में लिखे हैं; वाड़ियाँ कोष्ठक में।",
  },
  thenNow: {
    title: "तब और अब",
    then: "तब",
    now: "अब",
    pairs: [
      ["खाड़ी पार नाव से दो-तीन घंटे", "लगभग 1972 से मुंबई की सीधी एसटी बस"],
      ["अँधेरा होते ही दीये", "लगभग 1975 से बिजली"],
      ["बंबई नाव और स्टीमर से", "मुंबई और खाड़ी में परिवार, एक कॉल दूर"],
    ],
  },
  quarters: { title: "पेवे की वाड़ियाँ", line: "पेवे की वाड़ियाँ और मोहल्ले:" },
  people: {
    title: "पेवे के लोग",
    list: [
      { name: "मुनीर ख़ान इब्न दोस्त मोहम्मद ख़ान", text: "दापोली में एंग्लो उर्दू स्कूल की स्थापना की, इलाक़े का पहला उर्दू माध्यम माध्यमिक विद्यालय।" },
      { name: "इसहाक़ ख़ान इब्न साहेब ख़ान", text: "बृहन्मुंबई महानगरपालिका के नगरसेवक, और उसकी स्वास्थ्य समिति के अध्यक्ष।" },
    ],
  },
  sources: {
    title: "यह कहाँ से है",
    text: "PSWS को दी गई एक ऐतिहासिक रिपोर्ट से, जो 1497 के फ़ारसी और मोडी लिपि के दस्तावेज़ों, खोती भूमि अभिलेखों, रत्नागिरी ज़िला गज़ेटियर और पारिवारिक काग़ज़ों पर आधारित है।",
    share: "पेवे की पुरानी फ़ोटो, काग़ज़ या कहानी है? भेजिए",
    notMandangad: "मंडणगड तालुका का पेवे अलग गाँव है।",
  },
  didYouKnow: {
    label: "क्या आप जानते हैं?",
    facts: [
      "1497 के शाही फ़रमान में पेवे का नाम “मौज़ा पेवाह” लिखा है।",
      "1970 के दशक तक पेवे आने में वशिष्ठी खाड़ी पार नाव से दो-तीन घंटे लगते थे।",
      "खाड़ी के पार दाभोल 1400 ई. में पश्चिम भारत का बड़ा बंदरगाह था।",
      "लगभग 1972 से मुंबई और पेवे के बीच सीधी एसटी बस चलती है।",
      "1497 का फ़रमान बेटों और बेटियों, दोनों के लिए था।",
      "पेवे में बिजली लगभग 1975 में आई।",
      "सरगुरोह नाम एक उपाधि से आया: बंदरगाह का मुख्य अधिकारी।",
    ],
  },
  guide: {
    title: "इतिहास पेज कैसे देखें",
    steps: [
      "नीचे स्क्रॉल कीजिए: 1400 ई. से आज तक पेवे की कहानी।",
      "1497 का शाही फ़रमान अलग कार्ड में पढ़िए।",
      "खाड़ी के दोनों किनारों पर फ़रमान के गाँव देखिए।",
      "पुरानी फ़ोटो या काग़ज़ है? नीचे के बटन से भेजिए।",
    ],
  },
};

const mr: HistoryText = {
  eyebrow: "पेवे · इतिहास",
  title: "पेवे",
  titleEm: "पाच शतकांतून",
  lead: "पेवे वाशिष्ठी खाडीच्या दक्षिण किनाऱ्यावर आहे, समोर जुने बंदर दाभोळ. त्याची कहाणी पाचशे वर्षांपासून लिखित आहे: 1497 चे शाही फर्मान, पोर्तुगीज, मराठे, इंग्रज, आणि आजचे गाव, ज्याची माणसे मुंबई आणि आखाती देशांत आहेत.",
  facts: [
    { k: "नावे", v: "पेवे, Pewe, Peve; 1497 च्या फारसी कागदात “Pewah”" },
    { k: "कुठे", v: "गुहागर तालुका, रत्नागिरी: वाशिष्ठी खाडीचा दक्षिण किनारा, दाभोळसमोर" },
    { k: "पहिला लिखित उल्लेख", v: "1497 चे शाही फर्मान" },
  ],
  timeline: "पाचशे वर्षे, थोडक्यात",
  eras: [
    { year: "इ.स. 1300–1400", title: "दाभोळ, मोठे बंदर", text: "बहामनी व दख्खनी सुलतानांच्या काळात खाडीपलीकडचे दाभोळ हे पश्चिम भारतातील सर्वांत गजबजलेल्या बंदरांपैकी एक होते; तांबडा समुद्र, आखात आणि पूर्व आफ्रिकेशी व्यापार चालत असे. अरब व्यापारी व खलाशी खाडीकाठी स्थायिक झाले आणि इथल्या कुटुंबांत विवाह झाले: कोकणी मुस्लिम समाज आणि कोकणी बोलीचे मूळ हेच." },
    { year: "1497", title: "शाही फर्मान", text: "विजापूरच्या आदिलशाही दरबाराने पेवे आणि इतर अकरा गावे बंदराचे मुख्य अधिकारी दर्याखान यांना दिली.", firman: true },
    { year: "1508–1571", title: "पोर्तुगीज", text: "पोर्तुगीज जहाजांनी दाभोळवर वारंवार हल्ले केले आणि सागरी व्यापार घटला. पेवेसारखी खाडीकाठची गावे शेतीकडे वळली: भात, नारळ, सुपारी, आंबा आणि काजू." },
    { year: "सुमारे 1660", title: "शिवाजी महाराज", text: "छत्रपती शिवाजी महाराजांनी दाभोळ व वाशिष्ठी खोरे मराठा राज्यात आणले. जुनी इनामे व खोताचे हक्क बहुतेक कायम राहिले." },
    { year: "1818–1947", title: "इंग्रजांचा काळ", text: "रत्नागिरी मुंबई इलाख्यात आले. 1880 च्या खोती कायद्यानुसार खोत कुटुंबे सारा वसूल करत, आणि गावातील शेतकरी व मच्छीमार कुटुंबे जमीन कसत. मुंबईला गलबतांतून किंवा दाभोळच्या आगबोटीने जात." },
    { year: "1947", title: "कसेल त्याची जमीन", text: "स्वातंत्र्यानंतर खोती रद्द करणाऱ्या कायद्यांमुळे जमीन ती कसणाऱ्या कुटुंबांना मिळाली." },
    { year: "1970 पूर्वी", title: "होडीने", text: "बारमाही रस्ता नसल्याने पेवेला पाण्यामार्गे यावे लागे: खाडी पार करून पन्हाळजे किंवा दाभोळच्या आगबोटीपर्यंत होडीने दोन-तीन तास." },
    { year: "1972 · 1975", title: "बस आणि वीज", text: "सुमारे 1972 मध्ये मुंबई ते पेवे थेट एसटी बस सुरू झाली. सुमारे 1975 मध्ये गावात वीज आली." },
    { year: "1997", title: "एन्रॉन विरोध", text: "वाशिष्ठीच्या मुखावरील दाभोळ पॉवर कंपनी (एन्रॉन) प्रकल्पाविरुद्धच्या कोकणातील आंदोलनात पेवेचे लोक सहभागी झाले." },
    { year: "2015", title: "PSWS", text: "मुंबई, ठाणे आणि आखातात काम करणाऱ्या कुटुंबांसह गावाने स्वतःची व्यवस्था उभी केली: शिक्षण, उपचार आणि गावाच्या गरजांसाठी पेवे सोशल वेल्फेअर सोसायटीची नोंदणी झाली." },
  ],
  seeGrant: "फर्मान वाचा",
  firman: {
    kicker: "फर्मान · 1497 · विजापूरची आदिलशाही",
    title: "1497 चे शाही फर्मान",
    lines: [
      "आलमखान यांचे पुत्र दर्याखान यांना दिले, जे मैमून बंदर (तेव्हाचे दाभोळ बंदर) येथील सरगुरोह (मुख्य अधिकारी) होते.",
      "बारा गावे आणि तीन वाड्या, करमुक्त (इनाम), साऱ्याच्या वंशपरंपरागत हक्कासह (खोती).",
      "मुलगे आणि मुली, दोघांनाही वारसा म्हणून.",
      "त्यात पेवे “मौजे पेवाह” असे लिहिले आहे, हमजाबाद विभागात: गुहागर किनाऱ्यावरील फर्मानाचे केंद्र.",
      "पुढील पिढ्यांनी सरगुरोह ही पदवी आपले आडनाव केली.",
    ],
    seal: "1497",
  },
  map: {
    title: "फर्मानातील गावे",
    line: "वाशिष्ठी खाडीच्या दोन्ही किनाऱ्यांवर, 1497 च्या फर्मानात लिहिल्याप्रमाणे. चित्र अंदाजे आहे, मापाचे नाही.",
    north: "उत्तर किनारा · जाफराबाद (खेड बाजू)",
    south: "दक्षिण किनारा · हमजाबाद (गुहागर व चिपळूण बाजू)",
    sea: "अरबी समुद्र",
    creek: "वाशिष्ठी खाडी",
    dabhol: "दाभोळ",
    asWritten: "नावे फर्मानात लिहिल्याप्रमाणे; वाड्या कंसात.",
  },
  thenNow: {
    title: "तेव्हा आणि आता",
    then: "तेव्हा",
    now: "आता",
    pairs: [
      ["खाडी पार होडीने दोन-तीन तास", "सुमारे 1972 पासून थेट मुंबई एसटी बस"],
      ["अंधार पडताच दिवे", "सुमारे 1975 पासून वीज"],
      ["मुंबईला गलबत आणि आगबोट", "मुंबई आणि आखातात कुटुंब, एका कॉलवर"],
    ],
  },
  quarters: { title: "पेवेच्या वाड्या", line: "पेवेच्या वाड्या आणि मोहल्ले:" },
  people: {
    title: "पेवेची माणसे",
    list: [
      { name: "मुनीर खान इब्न दोस्त मोहम्मद खान", text: "दापोली येथे अँग्लो उर्दू स्कूल स्थापन केले, परिसरातील पहिली उर्दू माध्यमाची माध्यमिक शाळा." },
      { name: "इसहाक खान इब्न साहेब खान", text: "बृहन्मुंबई महानगरपालिकेचे नगरसेवक, आणि आरोग्य समितीचे अध्यक्ष." },
    ],
  },
  sources: {
    title: "हे कुठून आहे",
    text: "PSWS ला दिलेल्या एका ऐतिहासिक अहवालातून, जो 1497 च्या फारसी व मोडी लिपीतील सनदा, खोती जमिनीच्या नोंदी, रत्नागिरी जिल्हा गॅझेटियर आणि कौटुंबिक कागदपत्रांवर आधारित आहे.",
    share: "पेवेचा जुना फोटो, कागद किंवा गोष्ट आहे? पाठवा",
    notMandangad: "मंडणगड तालुक्यातील पेवे हे वेगळे गाव आहे.",
  },
  didYouKnow: {
    label: "तुम्हाला माहीत आहे का?",
    facts: [
      "1497 च्या शाही फर्मानात पेवेचे नाव “मौजे पेवाह” असे आहे.",
      "1970 पर्यंत पेवेला येण्यासाठी वाशिष्ठी खाडी पार होडीने दोन-तीन तास लागत.",
      "खाडीपलीकडचे दाभोळ इ.स. 1400 मध्ये पश्चिम भारतातील मोठे बंदर होते.",
      "सुमारे 1972 पासून मुंबई ते पेवे थेट एसटी बस धावते.",
      "1497 चे फर्मान मुलगे आणि मुली दोघांसाठी होते.",
      "पेवेत वीज सुमारे 1975 मध्ये आली.",
      "सरगुरोह हे आडनाव एका पदवीतून आले: बंदराचा मुख्य अधिकारी.",
    ],
  },
  guide: {
    title: "इतिहास पान कसे पाहावे",
    steps: [
      "खाली स्क्रोल करा: इ.स. 1400 पासून आजपर्यंत पेवेची कहाणी.",
      "1497 चे शाही फर्मान वेगळ्या कार्डमध्ये वाचा.",
      "खाडीच्या दोन्ही किनाऱ्यांवरील फर्मानातील गावे पाहा.",
      "जुना फोटो किंवा कागद आहे? खालच्या बटणाने पाठवा.",
    ],
  },
};

const ur: HistoryText = {
  eyebrow: "پیوے · تاریخ",
  title: "پیوے",
  titleEm: "پانچ صدیوں میں",
  lead: "پیوے وششٹھی کھاڑی کے جنوبی کنارے پر ہے، سامنے پرانی بندرگاہ دابھول۔ اس کی کہانی پانچ سو سال سے لکھی ہوئی ہے: ۱۴۹۷ کا شاہی فرمان، پرتگالی، مراٹھا، انگریز، اور آج کا گاؤں، جس کے لوگ ممبئی اور خلیجی ملکوں میں ہیں۔",
  facts: [
    { k: "نام", v: "پیوے، Pewe، Peve، पेवे؛ ۱۴۹۷ کے فارسی کاغذ میں “Pewah”" },
    { k: "کہاں", v: "گوہاگر تعلقہ، رتناگری: وششٹھی کھاڑی کا جنوبی کنارہ، دابھول کے سامنے" },
    { k: "پہلا تحریری ذکر", v: "۱۴۹۷ کا شاہی فرمان" },
  ],
  timeline: "پانچ سو سال، مختصر",
  eras: [
    { year: "۱۳۰۰–۱۴۰۰ء", title: "دابھول، بڑی بندرگاہ", text: "بہمنی اور دکن کے سلاطین کے زمانے میں کھاڑی کے پار دابھول مغربی ہند کی مصروف ترین بندرگاہوں میں تھی، بحیرۂ احمر، خلیج اور مشرقی افریقہ سے تجارت ہوتی تھی۔ عرب تاجر اور ملاح کھاڑی کے کنارے آباد ہوئے اور یہاں کے خاندانوں میں شادیاں ہوئیں: کوکنی مسلم سماج اور کوکنی بولی کی جڑ یہیں ہے۔" },
    { year: "۱۴۹۷", title: "شاہی فرمان", text: "بیجاپور کے عادل شاہی دربار نے پیوے اور گیارہ دوسرے گاؤں بندرگاہ کے بڑے افسر دریا خان کو عطا کیے۔", firman: true },
    { year: "۱۵۰۸–۱۵۷۱", title: "پرتگالی", text: "پرتگالی جہازوں نے بار بار دابھول پر حملے کیے اور سمندری تجارت گھٹ گئی۔ پیوے جیسے کھاڑی کے گاؤں کھیتی کی طرف مڑے: دھان، ناریل، سپاری، آم اور کاجو۔" },
    { year: "تقریباً ۱۶۶۰", title: "شیواجی مہاراج", text: "چھترپتی شیواجی مہاراج نے دابھول اور وششٹھی وادی کو مراٹھا راج میں لیا۔ پرانی جاگیریں اور کھوت کے حقوق زیادہ تر برقرار رہے۔" },
    { year: "۱۸۱۸–۱۹۴۷", title: "انگریزوں کا زمانہ", text: "رتناگری بمبئی پریزیڈنسی میں آیا۔ ۱۸۸۰ کے کھوتی قانون کے تحت کھوت خاندان لگان وصول کرتے، اور گاؤں کے کسان اور مچھیرے زمین جوتتے۔ بمبئی دیسی بادبانی کشتیوں یا دابھول کے اسٹیمر سے جاتے تھے۔" },
    { year: "۱۹۴۷", title: "زمین جوتنے والے کی", text: "آزادی کے بعد کھوتی ختم کرنے والے قوانین سے زمین ان خاندانوں کو ملی جو اسے جوتتے تھے۔" },
    { year: "۱۹۷۰ سے پہلے", title: "کشتی سے", text: "پکی سڑک نہیں تھی، پیوے پانی کے راستے پہنچتے: کھاڑی پار پنہالجے یا دابھول کے اسٹیمر تک کشتی سے دو تین گھنٹے۔" },
    { year: "۱۹۷۲ · ۱۹۷۵", title: "بس اور بجلی", text: "تقریباً ۱۹۷۲ میں ممبئی سے پیوے سیدھی ایس ٹی بس شروع ہوئی۔ تقریباً ۱۹۷۵ میں گاؤں میں بجلی آئی۔" },
    { year: "۱۹۹۷", title: "اینرون کے خلاف تحریک", text: "پیوے کے لوگ وششٹھی کے دہانے پر دابھول پاور کمپنی (اینرون) منصوبے کے خلاف کوکن کی تحریک میں شامل ہوئے۔" },
    { year: "۲۰۱۵", title: "PSWS", text: "ممبئی، تھانے اور خلیج میں کام کرنے والے خاندانوں کے ساتھ گاؤں نے اپنا انتظام کیا: تعلیم، علاج اور گاؤں کی ضرورتوں کے لیے پیوے سوشل ویلفیئر سوسائٹی رجسٹر ہوئی۔" },
  ],
  seeGrant: "فرمان پڑھیے",
  firman: {
    kicker: "فرمان · ۱۴۹۷ · بیجاپور کی عادل شاہی سلطنت",
    title: "۱۴۹۷ کا شاہی فرمان",
    lines: [
      "عالم خان کے بیٹے دریا خان کو عطا ہوا، جو میمون بندر (اُس وقت دابھول بندرگاہ کا نام) کے سرگروہ (بڑے افسر) تھے۔",
      "بارہ گاؤں اور تین بستیاں، ٹیکس سے آزاد (انعام)، لگان کے موروثی حق (کھوتی) کے ساتھ۔",
      "ان کے بیٹوں اور بیٹیوں دونوں کے لیے۔",
      "اس میں پیوے “موضع پیوہ” لکھا ہے، حمزہ آباد کے علاقے میں: گوہاگر کنارے پر فرمان کا مرکز۔",
      "بعد کی نسلوں نے سرگروہ کا خطاب اپنا خاندانی نام بنا لیا۔",
    ],
    seal: "۱۴۹۷",
  },
  map: {
    title: "فرمان کے گاؤں",
    line: "وششٹھی کھاڑی کے دونوں کناروں پر، جیسے ۱۴۹۷ کے فرمان میں لکھے ہیں۔ نقشہ اندازے کا ہے، ناپ کا نہیں۔",
    north: "شمالی کنارہ · جعفرآباد (کھیڈ کی طرف)",
    south: "جنوبی کنارہ · حمزہ آباد (گوہاگر اور چپلون کی طرف)",
    sea: "بحیرۂ عرب",
    creek: "وششٹھی کھاڑی",
    dabhol: "دابھول",
    asWritten: "نام جیسے فرمان میں لکھے ہیں؛ بستیاں قوسین میں۔",
  },
  thenNow: {
    title: "تب اور اب",
    then: "تب",
    now: "اب",
    pairs: [
      ["کھاڑی پار کشتی سے دو تین گھنٹے", "تقریباً ۱۹۷۲ سے ممبئی کی سیدھی ایس ٹی بس"],
      ["اندھیرا ہوتے ہی دیے", "تقریباً ۱۹۷۵ سے بجلی"],
      ["بمبئی کشتی اور اسٹیمر سے", "ممبئی اور خلیج میں گھر والے، ایک کال کی دوری پر"],
    ],
  },
  quarters: { title: "پیوے کی واڑیاں", line: "پیوے کی واڑیاں اور محلے:" },
  people: {
    title: "پیوے کے لوگ",
    list: [
      { name: "منیر خان ابن دوست محمد خان", text: "داپولی میں اینگلو اردو اسکول قائم کیا، علاقے کا پہلا اردو میڈیم ثانوی اسکول۔" },
      { name: "اسحاق خان ابن صاحب خان", text: "برہن ممبئی میونسپل کارپوریشن کے کارپوریٹر، اور اس کی ہیلتھ کمیٹی کے چیئرمین۔" },
    ],
  },
  sources: {
    title: "یہ کہاں سے ہے",
    text: "PSWS کو دی گئی ایک تاریخی رپورٹ سے، جو ۱۴۹۷ کے فارسی اور موڈی رسم الخط کی سندوں، کھوتی زمین کے ریکارڈ، رتناگری ضلع گزیٹیئر اور خاندانی کاغذات پر مبنی ہے۔",
    share: "پیوے کی پرانی تصویر، کاغذ یا کہانی ہے؟ بھیجیے",
    notMandangad: "منڈن گڑھ تعلقہ کا پیوے الگ گاؤں ہے۔",
  },
  didYouKnow: {
    label: "کیا آپ جانتے ہیں؟",
    facts: [
      "۱۴۹۷ کے شاہی فرمان میں پیوے کا نام “موضع پیوہ” لکھا ہے۔",
      "۱۹۷۰ کی دہائی تک پیوے آنے کے لیے وششٹھی کھاڑی پار کشتی سے دو تین گھنٹے لگتے تھے۔",
      "کھاڑی کے پار دابھول ۱۴۰۰ء میں مغربی ہند کی بڑی بندرگاہ تھی۔",
      "تقریباً ۱۹۷۲ سے ممبئی اور پیوے کے درمیان سیدھی ایس ٹی بس چلتی ہے۔",
      "۱۴۹۷ کا فرمان بیٹوں اور بیٹیوں دونوں کے لیے تھا۔",
      "پیوے میں بجلی تقریباً ۱۹۷۵ میں آئی۔",
      "سرگروہ نام ایک خطاب سے آیا: بندرگاہ کا بڑا افسر۔",
    ],
  },
  guide: {
    title: "تاریخ کا صفحہ کیسے دیکھیں",
    steps: [
      "نیچے اسکرول کیجیے: ۱۴۰۰ء سے آج تک پیوے کی کہانی۔",
      "۱۴۹۷ کا شاہی فرمان الگ کارڈ میں پڑھیے۔",
      "کھاڑی کے دونوں کناروں پر فرمان کے گاؤں دیکھیے۔",
      "پرانی تصویر یا کاغذ ہے؟ نیچے کے بٹن سے بھیجیے۔",
    ],
  },
};

const ar: HistoryText = {
  eyebrow: "بيوي · التاريخ",
  title: "بيوي",
  titleEm: "عبر خمسة قرون",
  lead: "تقع بيوي على الضفة الجنوبية لخور فاشيشتي، قبالة ميناء دابهول القديم. قصتها مكتوبة منذ أكثر من خمسمئة سنة: منحة ملكية سنة 1497، ثم البرتغاليون، والمراثا، والإنجليز، وقرية اليوم، وعائلاتها في مومباي والخليج.",
  facts: [
    { k: "الأسماء", v: "بيوي، Pewe، Peve، पेवे؛ و«Pewah» في الوثيقة الفارسية لسنة 1497" },
    { k: "أين", v: "تالوكا غوهاغار، راتناغيري: الضفة الجنوبية لخور فاشيشتي، قبالة دابهول" },
    { k: "أول ذكر مكتوب", v: "منحة ملكية (فرمان) سنة 1497" },
  ],
  timeline: "خمسمئة سنة، باختصار",
  eras: [
    { year: "1300–1400م", title: "دابهول، ميناء عظيم", text: "في عهد سلاطين البهمنيين والدكن، كانت دابهول على الضفة المقابلة من الخور من أنشط موانئ غرب الهند، تتاجر مع البحر الأحمر والخليج وشرق أفريقيا. استقر التجار والبحارة العرب على ضفاف الخور وتزوجوا من العائلات المحلية: ومن هنا جذور مجتمع مسلمي كونكان واللهجة الكوكنية." },
    { year: "1497", title: "المنحة الملكية", text: "منح البلاط العادلشاهي في بيجابور قرية بيوي، مع إحدى عشرة قرية أخرى، إلى دريا خان، كبير موظفي الميناء.", firman: true },
    { year: "1508–1571", title: "البرتغاليون", text: "أغارت السفن الحربية البرتغالية على دابهول مرة بعد مرة، فضعفت التجارة البحرية. واتجهت قرى الخور مثل بيوي إلى الأرض: الأرز، وجوز الهند، والفوفل، والمانجو، والكاجو." },
    { year: "نحو 1660", title: "شيفاجي مهراج", text: "ضمّ تشاترباتي شيفاجي مهراج دابهول ووادي فاشيشتي إلى حكم المراثا. وبقيت المنح القديمة وحقوق الخوت في أغلبها." },
    { year: "1818–1947", title: "سنوات الإنجليز", text: "صارت راتناغيري تابعة لرئاسة بومباي. وبموجب قانون الخوتي لسنة 1880 كانت عائلات الخوت تجمع خراج الأرض، وكانت عائلات الفلاحين والصيادين في القرية تعمل في الأرض. وكان الوصول إلى بومباي بالقوارب الشراعية المحلية، وبالبواخر من دابهول." },
    { year: "1947", title: "الأرض لمن يزرعها", text: "بعد الاستقلال، أعطت القوانين التي أنهت نظام الخوتي الأرضَ للعائلات التي كانت تزرعها." },
    { year: "قبل السبعينيات", title: "بالقارب", text: "لم يكن هناك طريق صالح في كل المواسم، فكان الوصول إلى بيوي بالماء: ساعتان إلى ثلاث بالقارب عبر الخور إلى بنهالجي، أو إلى الباخرة في دابهول." },
    { year: "1972 · 1975", title: "الحافلة والكهرباء", text: "بدأت حافلة إس تي تسير مباشرة بين مومباي وبيوي نحو سنة 1972. ووصلت الكهرباء إلى القرية نحو سنة 1975." },
    { year: "1997", title: "احتجاجات إنرون", text: "شارك أهل بيوي في احتجاجات كونكان ضد مشروع شركة دابهول للطاقة (إنرون) على مصب فاشيشتي." },
    { year: "2015", title: "PSWS", text: "مع عائلات تعمل في مومباي وتهانه والخليج، نظّمت القرية نفسها: سُجّلت جمعية بيوي للرعاية الاجتماعية للمساعدة في التعليم والعلاج واحتياجات القرية." },
  ],
  seeGrant: "اقرأ المنحة",
  firman: {
    kicker: "فرمان · 1497 · السلطنة العادلشاهية في بيجابور",
    title: "المنحة الملكية لسنة 1497",
    lines: [
      "أُعطيت لدريا خان بن عالم خان، سرغروه (كبير موظفي) ميمون بندر، وهو اسم ميناء دابهول آنذاك.",
      "اثنتا عشرة قرية وثلاث قرى صغيرة، معفاة من الضريبة (إنعام)، مع الحق الوراثي في إدارة خراج أرضها (خوتي).",
      "تنتقل إلى أبنائه وبناته على السواء.",
      "وفيها كُتبت بيوي «موضع بيوه»، في قسم حمزة آباد: مركز المنحة على ضفة غوهاغار.",
      "واتخذت الأجيال اللاحقة لقب سرغروه اسمًا للعائلة.",
    ],
    seal: "1497",
  },
  map: {
    title: "قرى المنحة",
    line: "على ضفتي خور فاشيشتي، كما وردت في منحة 1497. رسم توضيحي، وليس بمقياس.",
    north: "الضفة الشمالية · جعفر آباد (جهة خيد)",
    south: "الضفة الجنوبية · حمزة آباد (جهة غوهاغار وتشيبلون)",
    sea: "بحر العرب",
    creek: "خور فاشيشتي",
    dabhol: "دابهول",
    asWritten: "الأسماء كما كُتبت في المنحة؛ والقرى الصغيرة بين قوسين.",
  },
  thenNow: {
    title: "بين الأمس واليوم",
    then: "الأمس",
    now: "اليوم",
    pairs: [
      ["ساعتان إلى ثلاث بالقارب عبر الخور", "حافلة إس تي مباشرة إلى مومباي، منذ نحو 1972"],
      ["سُرُج بعد حلول الظلام", "الكهرباء، منذ نحو 1975"],
      ["بومباي بالقارب الشراعي والباخرة", "الأهل في مومباي والخليج، على بُعد مكالمة"],
    ],
  },
  quarters: { title: "أحياء بيوي (الوديان)", line: "وديان بيوي ومحلّاتها:" },
  people: {
    title: "من أهل بيوي",
    list: [
      { name: "منير خان بن دوست محمد خان", text: "أسس مدرسة الأنجلو أردو في دابولي، أول مدرسة ثانوية بلغة الأردو في المنطقة." },
      { name: "إسحاق خان بن صاحب خان", text: "عضو مجلس بلدية مومباي الكبرى، ورئيس لجنة الصحة فيها." },
    ],
  },
  sources: {
    title: "من أين هذا",
    text: "من تقرير تاريخي قُدّم إلى PSWS، يستند إلى وثائق سنة 1497 بالفارسية وبخط مودي، وسجلات أراضي الخوتي، والأدلة الرسمية (غازيتير) لمقاطعة راتناغيري، وأوراق العائلات.",
    share: "عندك صورة قديمة أو ورقة أو قصة عن بيوي؟ أرسلها",
    notMandangad: "لا تخلط بينها وبين بيوي في تالوكا مندنغاد، فهي قرية أخرى.",
  },
  didYouKnow: {
    label: "هل تعلم؟",
    facts: [
      "ذُكرت بيوي في منحة ملكية سنة 1497 باسم «موضع بيوه».",
      "حتى السبعينيات، كان الوصول إلى بيوي برحلة قارب من ساعتين إلى ثلاث عبر خور فاشيشتي.",
      "كانت دابهول، على الضفة المقابلة من الخور، من أعظم موانئ غرب الهند في القرن الخامس عشر.",
      "تسير حافلة إس تي مباشرة بين مومباي وبيوي منذ نحو سنة 1972.",
      "كانت منحة 1497 تنتقل إلى الأبناء والبنات على السواء.",
      "وصلت الكهرباء إلى بيوي نحو سنة 1975.",
      "اسم العائلة سرغروه جاء من لقب: كبير موظفي الميناء.",
    ],
  },
  guide: {
    title: "كيف تستخدم صفحة التاريخ",
    steps: [
      "مرّر إلى الأسفل: قصة بيوي من القرن الخامس عشر إلى اليوم.",
      "اقرأ المنحة الملكية لسنة 1497 في بطاقتها الخاصة.",
      "شاهد قرى المنحة على ضفتي الخور.",
      "عندك صورة قديمة أو ورقة؟ أرسلها بالزر في الأسفل.",
    ],
  },
};

export const HISTORY: Record<Lang, HistoryText> = { en, hn, hi, mr, ur, ar };

/** The grant's villages, as written in the deed; hamlets in brackets. North bank: Jafarabad. South bank: Hamzabad. */
export const GRANT_VILLAGES = {
  north: ["Panhaljen (Panhalje)", "Hodkhad", "Talghar", "Visapur (Khatloli)", "Dhamni"],
  south: ["Pewah (Pewe)", "Kamthen", "Nirbaden (Karoli)", "Kutren (Ambil)", "Kalondah", "Kalusten (Gimvi)"],
} as const;

