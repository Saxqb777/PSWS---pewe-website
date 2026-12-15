import type { Lang } from "@/lib/lang";

/**
 * The Shipping desk on the Gulf & Shipping page (/gulf#shipping), and the short
 * card where it used to be on the Rates page: this week's numbers the office types
 * (ships' fuel, the container index, Nhava Sheva to Jebel Ali, rate rises),
 * and plain explainers on how goods travel and how customs clearance works in
 * India. General information only; the facts are the ones that do not change
 * week to week (no duty rates).
 */
type Item = { t: string; s: string };

export interface ShippingWords {
  title: string;
  jump: string;
  line: string;
  /** the card on the Rates page where the desk used to be: what is on Gulf & Shipping now */
  moved: { title: string; line: string; open: string };
  desk: {
    title: string;
    vlsfo: string;
    vlsfoSub: string;
    wci: string;
    wciSub: string;
    lane: string;
    lane20: string;
    lane40: string;
    gri: string;
    asOf: (d: string) => string;
  };
  ways: { title: string; items: { k: "air" | "sea" | "land"; name: string; when: string; time: string; paper: string }[] };
  waysWords: { when: string; time: string; paper: string };
  boxes: { title: string; items: Item[] };
  price: { title: string; items: Item[] };
  terms: { title: string; line: string; items: Item[] };
  exp: { title: string; steps: Item[] };
  imp: { title: string; steps: Item[] };
  watch: { title: string; items: Item[] };
  note: string;
}

export const SHIPPING: Record<Lang, ShippingWords> = {
  en: {
    title: "Shipping",
    jump: "Shipping",
    moved: { title: "Now in Shipping & Clearance", line: "Bunker fuel by port, freight to the Gulf and live oil prices on Live, with the Hormuz watch; the calculators, 250 topics on shipping and customs, and 20 countries.", open: "Open Shipping & Clearance" },
    line: "For families and traders sending goods to and from the Gulf: this week's numbers, how goods travel, and how customs clearance works in India.",
    desk: {
      title: "This week",
      vlsfo: "Ships' fuel (VLSFO), Singapore",
      vlsfoSub: "US$ a tonne",
      wci: "World Container Index",
      wciSub: "Drewry, US$ a 40 ft box, world average",
      lane: "Nhava Sheva → Jebel Ali",
      lane20: "US$ a 20 ft box",
      lane40: "US$ a 40 ft box",
      gri: "Rate rises announced (GRI)",
      asOf: (d) => `Typed by the office for the week of ${d}. Lines and agents quote their own prices.`,
    },
    waysWords: { when: "Best for", time: "How long to the Gulf", paper: "The main paper" },
    ways: {
      title: "Air, sea or land",
      items: [
        { k: "air", name: "Air", when: "Urgent, light or costly things: papers, medicines, phones, samples. Charged by weight, or by size when the parcel is big and light.", time: "About 2 to 4 days, door to door", paper: "Air Waybill (AWB)" },
        { k: "sea", name: "Sea", when: "Heavy or bulky goods: furniture, food stock, machines, a household move. The cheapest way for large loads.", time: "About 4 to 7 days at sea from Nhava Sheva or Mundra to Jebel Ali; 2 to 4 weeks door to door with the paperwork", paper: "Bill of Lading (B/L)" },
        { k: "land", name: "Land", when: "Inside India, and to Nepal, Bhutan and Bangladesh, by truck or train. Also how sea and air goods reach the port.", time: "1 to 5 days inside India", paper: "Lorry receipt (LR), and an e-way bill for goods worth more than ₹50,000" },
      ],
    },
    boxes: {
      title: "Containers",
      items: [
        { t: "20 ft", s: "About 33 cubic metres. For heavy goods. Counted as one TEU, the unit freight is often quoted in." },
        { t: "40 ft and 40 ft high cube", s: "About 67 and 76 cubic metres. For light, bulky goods like furniture. Often only a little dearer than a 20 ft." },
        { t: "Reefer", s: "A cold container with its own cooling, for fish, fruit and medicines." },
        { t: "FCL or LCL", s: "FCL: you take a whole container. LCL: you share one and pay by the cubic metre (CBM); cheaper for small loads, a few days slower." },
      ],
    },
    price: {
      title: "What moves the price",
      items: [
        { t: "Ships' fuel (VLSFO)", s: "Very low sulphur fuel oil, the fuel most ships burn since the 2020 sulphur rules. When it rises, lines add a bunker surcharge (BAF)." },
        { t: "GRI, a general rate increase", s: "A line announces a rise per container from a date, usually a few weeks ahead. Not every announced rise holds." },
        { t: "Busy seasons", s: "Before festivals and the year end, space runs short and lines add a peak season surcharge (PSS)." },
        { t: "Routes and risk", s: "When ships must go a longer way round, or through danger, freight and war-risk charges go up." },
        { t: "The dollar", s: "Freight is priced in dollars, so a weaker rupee makes it dearer." },
      ],
    },
    terms: {
      title: "Who pays for what (Incoterms)",
      line: "The words on a price or invoice that say where the seller's cost and risk end.",
      items: [
        { t: "EXW, ex works", s: "The buyer collects from the seller's door and pays for everything after." },
        { t: "FOB, free on board", s: "The seller pays to get the goods loaded on the ship in India; the buyer pays the sea freight." },
        { t: "CIF, cost, insurance and freight", s: "The seller pays the freight and insurance to the buyer's port." },
        { t: "DAP, delivered at place", s: "The seller brings the goods to the buyer's place; the buyer pays the import duty." },
        { t: "DDP, delivered duty paid", s: "The seller pays everything, the import duty too." },
      ],
    },
    exp: {
      title: "Customs clearance: sending goods out of India",
      steps: [
        { t: "IEC", s: "A business needs an Importer-Exporter Code from the DGFT. It is made online with the PAN." },
        { t: "Papers", s: "Invoice and packing list; for some goods, a certificate of origin or a licence." },
        { t: "Shipping Bill", s: "Filed on ICEGATE, customs' online system, usually by a licensed customs broker (CHA)." },
        { t: "At the port", s: "The goods go to the port or a container freight station (CFS). Customs' risk system decides which are opened and checked." },
        { t: "Let Export Order", s: "Customs passes the goods (LEO), they are loaded, and the line gives the Bill of Lading." },
        { t: "Refunds", s: "GST paid on exports comes back through the shipping bill, once the details match." },
      ],
    },
    imp: {
      title: "Customs clearance: bringing goods into India",
      steps: [
        { t: "Bill of Entry", s: "Filed on ICEGATE, best before the ship arrives, usually by a customs broker." },
        { t: "Duty worked out", s: "Basic customs duty, social welfare surcharge and IGST, on the value with freight and insurance. The rate depends on the goods' HS code." },
        { t: "Pay", s: "The duty is paid online." },
        { t: "Check and Out of Charge", s: "If chosen, customs opens and checks the goods; then it gives Out of Charge: cleared." },
        { t: "Delivery Order", s: "Pay the line's charges, take the Delivery Order (DO), collect the goods, and return the empty container on time." },
      ],
    },
    watch: {
      title: "Watch out for",
      items: [
        { t: "Demurrage", s: "Charges for every extra day the goods sit at the port or CFS." },
        { t: "Detention", s: "The line's charges when you keep its container too long." },
        { t: "The right HS code and value", s: "A wrong code or value means more duty, a fine or a held shipment." },
      ],
    },
    note: "General information, not legal or tax advice. Duty and rules change: check with a licensed customs broker or the customs office before you send.",
  },
  hn: {
    title: "Shipping",
    jump: "Shipping",
    moved: { title: "Ab Shipping aur clearance mein", line: "Live par port ke hisaab se bunker fuel, Gulf tak ka bhaada aur tel ke live daam, Hormuz ki khabar ke saath; calculator, shipping aur customs ke 250 topic, aur 20 desh.", open: "Shipping aur clearance kholiye" },
    line: "Gulf se maal bhejne aur mangaane waale gharon aur vyapariyon ke liye: is hafte ke aankde, maal kaise jaata hai, aur India mein customs clearance kaise hota hai.",
    desk: {
      title: "Is hafte",
      vlsfo: "Jahaz ka eendhan (VLSFO), Singapore",
      vlsfoSub: "US$ ek tonne",
      wci: "World Container Index",
      wciSub: "Drewry, US$ ek 40 ft dabba, duniya ka ausat",
      lane: "Nhava Sheva → Jebel Ali",
      lane20: "US$ ek 20 ft dabba",
      lane40: "US$ ek 40 ft dabba",
      gri: "Bhaav badhne ki ghoshna (GRI)",
      asOf: (d) => `${d} waale hafte ke liye office ne likha. Line aur agent apna bhaav khud batate hain.`,
    },
    waysWords: { when: "Kiske liye", time: "Gulf tak kitna waqt", paper: "Khaas kaagaz" },
    ways: {
      title: "Hawai, samundar ya zameen",
      items: [
        { k: "air", name: "Hawai jahaz", when: "Jaldi waali, halki ya keemti cheezein: kaagaz, dawai, phone, sample. Vazan se paisa, ya bada aur halka parcel ho to size se.", time: "Lagbhag 2 se 4 din, ghar se ghar", paper: "Air Waybill (AWB)" },
        { k: "sea", name: "Samundar", when: "Bhaari ya bade maal: furniture, khaane ka stock, machine, ghar ka saamaan. Bade maal ke liye sabse sasta.", time: "Nhava Sheva ya Mundra se Jebel Ali samundar mein lagbhag 4 se 7 din; kaagazon ke saath ghar se ghar 2 se 4 hafte", paper: "Bill of Lading (B/L)" },
        { k: "land", name: "Zameen", when: "India ke andar, aur Nepal, Bhutan, Bangladesh tak, truck ya train se. Port tak maal bhi aise hi pahunchta hai.", time: "India ke andar 1 se 5 din", paper: "Lorry receipt (LR), aur ₹50,000 se zyada ke maal par e-way bill" },
      ],
    },
    boxes: {
      title: "Container",
      items: [
        { t: "20 ft", s: "Lagbhag 33 cubic metre. Bhaari maal ke liye. Ise ek TEU gina jaata hai, bhaada aksar isi mein bataya jaata hai." },
        { t: "40 ft aur 40 ft high cube", s: "Lagbhag 67 aur 76 cubic metre. Furniture jaise halke, bade maal ke liye. Aksar 20 ft se thoda hi mehenga." },
        { t: "Reefer", s: "Thanda container, apni cooling ke saath: machhli, phal aur dawai ke liye." },
        { t: "FCL ya LCL", s: "FCL: poora container aapka. LCL: container baant kar, cubic metre (CBM) ke hisaab se paisa; chhote maal ke liye sasta, kuch din dheema." },
      ],
    },
    price: {
      title: "Bhaav kis se badalta hai",
      items: [
        { t: "Jahaz ka eendhan (VLSFO)", s: "Bahut kam sulphur waala tel, 2020 ke sulphur niyam ke baad zyadatar jahaz yahi jalaate hain. Yeh mehenga ho to line bunker surcharge (BAF) jodti hai." },
        { t: "GRI, general rate increase", s: "Line ek taareekh se har container par bhaav badhane ki ghoshna karti hai, aksar kuch hafte pehle. Har ghoshna tikti nahin." },
        { t: "Bheed ka mausam", s: "Tyohaaron aur saal ke aakhir se pehle jagah kam padti hai, line peak season surcharge (PSS) lagaati hai." },
        { t: "Raasta aur khatra", s: "Jab jahaz ko lamba raasta lena pade, ya khatre se guzarna pade, to bhaada aur war-risk charge badhte hain." },
        { t: "Dollar", s: "Bhaada dollar mein hota hai, rupaya kamzor ho to mehenga padta hai." },
      ],
    },
    terms: {
      title: "Kaun kis ka paisa deta hai (Incoterms)",
      line: "Bhaav ya invoice par likhe shabd jo batate hain ki bechne waale ka kharcha aur zimmedaari kahaan khatam hoti hai.",
      items: [
        { t: "EXW, ex works", s: "Khareedne waala bechne waale ke darwaze se maal uthata hai aur aage ka sab kharcha deta hai." },
        { t: "FOB, free on board", s: "Bechne waala India mein jahaz par maal chadhane tak ka kharcha deta hai; samundari bhaada khareedne waala." },
        { t: "CIF, cost, insurance and freight", s: "Bechne waala khareedne waale ke port tak bhaada aur insurance deta hai." },
        { t: "DAP, delivered at place", s: "Bechne waala maal khareedne waale ki jagah tak laata hai; import duty khareedne waala deta hai." },
        { t: "DDP, delivered duty paid", s: "Bechne waala sab deta hai, import duty bhi." },
      ],
    },
    exp: {
      title: "Customs clearance: India se maal bhejna",
      steps: [
        { t: "IEC", s: "Business ko DGFT se Importer-Exporter Code chahiye. PAN se online banta hai." },
        { t: "Kaagaz", s: "Invoice aur packing list; kuch maal ke liye certificate of origin ya licence." },
        { t: "Shipping Bill", s: "Customs ke online system ICEGATE par, aksar licence waale customs broker (CHA) ke zariye." },
        { t: "Port par", s: "Maal port ya container freight station (CFS) jaata hai. Customs ka risk system tay karta hai kaunsa khol kar dekha jaayega." },
        { t: "Let Export Order", s: "Customs maal paas karta hai (LEO), maal chadhta hai, aur line Bill of Lading deti hai." },
        { t: "Refund", s: "Export par diya GST shipping bill ke zariye wapas aata hai, jab details mil jaayein." },
      ],
    },
    imp: {
      title: "Customs clearance: India mein maal laana",
      steps: [
        { t: "Bill of Entry", s: "ICEGATE par, behtar hai jahaz pahunchne se pehle, aksar customs broker ke zariye." },
        { t: "Duty ka hisaab", s: "Basic customs duty, social welfare surcharge aur IGST, bhaade aur insurance samet keemat par. Rate maal ke HS code par hai." },
        { t: "Bharna", s: "Duty online bhari jaati hai." },
        { t: "Jaanch aur Out of Charge", s: "Agar chuna gaya to customs maal khol kar dekhta hai; phir Out of Charge deta hai: clear." },
        { t: "Delivery Order", s: "Line ka charge bhariye, Delivery Order (DO) lijiye, maal uthaiye, aur khaali container waqt par lautaiye." },
      ],
    },
    watch: {
      title: "Dhyaan rakhiye",
      items: [
        { t: "Demurrage", s: "Port ya CFS par maal jitne extra din pada rahe, utne din ka charge." },
        { t: "Detention", s: "Line ka container zyada din rakhne par line ka charge." },
        { t: "Sahi HS code aur keemat", s: "Galat code ya keemat se zyada duty, jurmaana ya maal ruk sakta hai." },
      ],
    },
    note: "Aam jaankaari, kanooni ya tax salaah nahin. Duty aur niyam badalte rehte hain: bhejne se pehle licence waale customs broker ya customs office se poochhiye.",
  },
  hi: {
    title: "शिपिंग",
    jump: "शिपिंग",
    moved: { title: "अब शिपिंग और क्लीयरेंस में", line: "लाइव पर बंदरगाह के हिसाब से बंकर ईंधन, खाड़ी तक का भाड़ा और तेल के लाइव दाम, होर्मुज़ की ख़बर के साथ; कैलकुलेटर, शिपिंग और कस्टम के 250 विषय, और 20 देश।", open: "शिपिंग और क्लीयरेंस खोलिए" },
    line: "खाड़ी से माल भेजने और मँगाने वाले घरों और व्यापारियों के लिए: इस हफ़्ते के आँकड़े, माल कैसे जाता है, और भारत में कस्टम क्लीयरेंस कैसे होता है।",
    desk: {
      title: "इस हफ़्ते",
      vlsfo: "जहाज़ का ईंधन (VLSFO), सिंगापुर",
      vlsfoSub: "US$ एक टन",
      wci: "वर्ल्ड कंटेनर इंडेक्स",
      wciSub: "Drewry, US$ एक 40 फ़ुट डिब्बा, दुनिया का औसत",
      lane: "न्हावा शेवा → जेबेल अली",
      lane20: "US$ एक 20 फ़ुट डिब्बा",
      lane40: "US$ एक 40 फ़ुट डिब्बा",
      gri: "भाव बढ़ने की घोषणा (GRI)",
      asOf: (d) => `${d} वाले हफ़्ते के लिए ऑफ़िस ने लिखा। लाइन और एजेंट अपना भाव ख़ुद बताते हैं।`,
    },
    waysWords: { when: "किसके लिए", time: "खाड़ी तक कितना वक़्त", paper: "ख़ास काग़ज़" },
    ways: {
      title: "हवाई, समुंदर या ज़मीन",
      items: [
        { k: "air", name: "हवाई जहाज़", when: "जल्दी वाली, हल्की या क़ीमती चीज़ें: काग़ज़, दवा, फ़ोन, सैंपल। वज़न से पैसा, या बड़ा और हल्का पार्सल हो तो साइज़ से।", time: "लगभग 2 से 4 दिन, घर से घर", paper: "एयर वेबिल (AWB)" },
        { k: "sea", name: "समुंदर", when: "भारी या बड़ा माल: फ़र्नीचर, खाने का स्टॉक, मशीन, घर का सामान। बड़े माल के लिए सबसे सस्ता।", time: "न्हावा शेवा या मुंद्रा से जेबेल अली समुंदर में लगभग 4 से 7 दिन; काग़ज़ों के साथ घर से घर 2 से 4 हफ़्ते", paper: "बिल ऑफ़ लेडिंग (B/L)" },
        { k: "land", name: "ज़मीन", when: "भारत के अंदर, और नेपाल, भूटान, बांग्लादेश तक, ट्रक या ट्रेन से। पोर्ट तक माल भी ऐसे ही पहुँचता है।", time: "भारत के अंदर 1 से 5 दिन", paper: "लॉरी रसीद (LR), और ₹50,000 से ज़्यादा के माल पर ई-वे बिल" },
      ],
    },
    boxes: {
      title: "कंटेनर",
      items: [
        { t: "20 फ़ुट", s: "लगभग 33 घन मीटर। भारी माल के लिए। इसे एक TEU गिना जाता है, भाड़ा अक्सर इसी में बताया जाता है।" },
        { t: "40 फ़ुट और 40 फ़ुट हाई क्यूब", s: "लगभग 67 और 76 घन मीटर। फ़र्नीचर जैसे हल्के, बड़े माल के लिए। अक्सर 20 फ़ुट से थोड़ा ही महँगा।" },
        { t: "रीफ़र", s: "ठंडा कंटेनर, अपनी कूलिंग के साथ: मछली, फल और दवा के लिए।" },
        { t: "FCL या LCL", s: "FCL: पूरा कंटेनर आपका। LCL: कंटेनर बाँटकर, घन मीटर (CBM) के हिसाब से पैसा; छोटे माल के लिए सस्ता, कुछ दिन धीमा।" },
      ],
    },
    price: {
      title: "भाव किससे बदलता है",
      items: [
        { t: "जहाज़ का ईंधन (VLSFO)", s: "बहुत कम सल्फ़र वाला तेल, 2020 के सल्फ़र नियम के बाद ज़्यादातर जहाज़ यही जलाते हैं। यह महँगा हो तो लाइन बंकर सरचार्ज (BAF) जोड़ती है।" },
        { t: "GRI, जनरल रेट इंक्रीज़", s: "लाइन एक तारीख़ से हर कंटेनर पर भाव बढ़ाने की घोषणा करती है, अक्सर कुछ हफ़्ते पहले। हर घोषणा टिकती नहीं।" },
        { t: "भीड़ का मौसम", s: "त्योहारों और साल के आख़िर से पहले जगह कम पड़ती है, लाइन पीक सीज़न सरचार्ज (PSS) लगाती है।" },
        { t: "रास्ता और ख़तरा", s: "जब जहाज़ को लंबा रास्ता लेना पड़े, या ख़तरे से गुज़रना पड़े, तो भाड़ा और वॉर-रिस्क चार्ज बढ़ते हैं।" },
        { t: "डॉलर", s: "भाड़ा डॉलर में होता है, रुपया कमज़ोर हो तो महँगा पड़ता है।" },
      ],
    },
    terms: {
      title: "कौन किसका पैसा देता है (Incoterms)",
      line: "भाव या इनवॉइस पर लिखे शब्द जो बताते हैं कि बेचने वाले का ख़र्च और ज़िम्मेदारी कहाँ ख़त्म होती है।",
      items: [
        { t: "EXW, एक्स वर्क्स", s: "ख़रीदने वाला बेचने वाले के दरवाज़े से माल उठाता है और आगे का सब ख़र्च देता है।" },
        { t: "FOB, फ़्री ऑन बोर्ड", s: "बेचने वाला भारत में जहाज़ पर माल चढ़ाने तक का ख़र्च देता है; समुंदरी भाड़ा ख़रीदने वाला।" },
        { t: "CIF, कॉस्ट, इंश्योरेंस और फ़्रेट", s: "बेचने वाला ख़रीदने वाले के पोर्ट तक भाड़ा और बीमा देता है।" },
        { t: "DAP, डिलीवर्ड एट प्लेस", s: "बेचने वाला माल ख़रीदने वाले की जगह तक लाता है; इंपोर्ट ड्यूटी ख़रीदने वाला देता है।" },
        { t: "DDP, डिलीवर्ड ड्यूटी पेड", s: "बेचने वाला सब देता है, इंपोर्ट ड्यूटी भी।" },
      ],
    },
    exp: {
      title: "कस्टम क्लीयरेंस: भारत से माल भेजना",
      steps: [
        { t: "IEC", s: "कारोबार को DGFT से इंपोर्टर-एक्सपोर्टर कोड चाहिए। PAN से ऑनलाइन बनता है।" },
        { t: "काग़ज़", s: "इनवॉइस और पैकिंग लिस्ट; कुछ माल के लिए सर्टिफ़िकेट ऑफ़ ओरिजिन या लाइसेंस।" },
        { t: "शिपिंग बिल", s: "कस्टम के ऑनलाइन सिस्टम ICEGATE पर, अक्सर लाइसेंस वाले कस्टम ब्रोकर (CHA) के ज़रिए।" },
        { t: "पोर्ट पर", s: "माल पोर्ट या कंटेनर फ़्रेट स्टेशन (CFS) जाता है। कस्टम का रिस्क सिस्टम तय करता है कौन सा खोलकर देखा जाएगा।" },
        { t: "लेट एक्सपोर्ट ऑर्डर", s: "कस्टम माल पास करता है (LEO), माल चढ़ता है, और लाइन बिल ऑफ़ लेडिंग देती है।" },
        { t: "रिफ़ंड", s: "एक्सपोर्ट पर दिया GST शिपिंग बिल के ज़रिए वापस आता है, जब ब्योरा मिल जाए।" },
      ],
    },
    imp: {
      title: "कस्टम क्लीयरेंस: भारत में माल लाना",
      steps: [
        { t: "बिल ऑफ़ एंट्री", s: "ICEGATE पर, बेहतर है जहाज़ पहुँचने से पहले, अक्सर कस्टम ब्रोकर के ज़रिए।" },
        { t: "ड्यूटी का हिसाब", s: "बेसिक कस्टम ड्यूटी, सोशल वेलफ़ेयर सरचार्ज और IGST, भाड़े और बीमे समेत क़ीमत पर। रेट माल के HS कोड पर है।" },
        { t: "भरना", s: "ड्यूटी ऑनलाइन भरी जाती है।" },
        { t: "जाँच और आउट ऑफ़ चार्ज", s: "अगर चुना गया तो कस्टम माल खोलकर देखता है; फिर आउट ऑफ़ चार्ज देता है: क्लियर।" },
        { t: "डिलीवरी ऑर्डर", s: "लाइन का चार्ज भरिए, डिलीवरी ऑर्डर (DO) लीजिए, माल उठाइए, और ख़ाली कंटेनर वक़्त पर लौटाइए।" },
      ],
    },
    watch: {
      title: "ध्यान रखिए",
      items: [
        { t: "डेमरेज", s: "पोर्ट या CFS पर माल जितने ज़्यादा दिन पड़ा रहे, उतने दिन का चार्ज।" },
        { t: "डिटेंशन", s: "लाइन का कंटेनर ज़्यादा दिन रखने पर लाइन का चार्ज।" },
        { t: "सही HS कोड और क़ीमत", s: "ग़लत कोड या क़ीमत से ज़्यादा ड्यूटी, जुर्माना या माल रुक सकता है।" },
      ],
    },
    note: "आम जानकारी, क़ानूनी या टैक्स सलाह नहीं। ड्यूटी और नियम बदलते रहते हैं: भेजने से पहले लाइसेंस वाले कस्टम ब्रोकर या कस्टम ऑफ़िस से पूछिए।",
  },
  mr: {
    title: "शिपिंग",
    jump: "शिपिंग",
    moved: { title: "आता शिपिंग आणि क्लिअरन्समध्ये", line: "लाइव्हवर बंदरानुसार बंकर इंधन, आखातापर्यंतचे भाडे आणि तेलाचे थेट भाव, होर्मुझच्या बातमीसोबत; कॅल्क्युलेटर, शिपिंग आणि कस्टमचे 250 विषय, आणि 20 देश.", open: "शिपिंग आणि क्लिअरन्स उघडा" },
    line: "आखाती देशांतून माल पाठवणाऱ्या आणि मागवणाऱ्या कुटुंबांसाठी आणि व्यापाऱ्यांसाठी: या आठवड्याचे आकडे, माल कसा जातो, आणि भारतात कस्टम क्लिअरन्स कसा होतो.",
    desk: {
      title: "या आठवड्यात",
      vlsfo: "जहाजाचे इंधन (VLSFO), सिंगापूर",
      vlsfoSub: "US$ एक टन",
      wci: "वर्ल्ड कंटेनर इंडेक्स",
      wciSub: "Drewry, US$ एक 40 फूट कंटेनर, जगाची सरासरी",
      lane: "न्हावा शेवा → जेबेल अली",
      lane20: "US$ एक 20 फूट कंटेनर",
      lane40: "US$ एक 40 फूट कंटेनर",
      gri: "दरवाढीची घोषणा (GRI)",
      asOf: (d) => `${d} च्या आठवड्यासाठी कार्यालयाने नोंदवले. लाइन आणि एजंट आपले दर स्वतः सांगतात.`,
    },
    waysWords: { when: "कशासाठी", time: "आखातापर्यंत किती वेळ", paper: "मुख्य कागद" },
    ways: {
      title: "हवाई, समुद्र की जमीन",
      items: [
        { k: "air", name: "हवाई", when: "तातडीच्या, हलक्या किंवा महाग वस्तू: कागदपत्रे, औषधे, फोन, नमुने. वजनाने पैसे, किंवा पार्सल मोठे आणि हलके असेल तर आकाराने.", time: "सुमारे 2 ते 4 दिवस, दारापासून दारापर्यंत", paper: "एअर वेबिल (AWB)" },
        { k: "sea", name: "समुद्र", when: "जड किंवा मोठा माल: फर्निचर, अन्नधान्य साठा, यंत्रे, घराचे सामान. मोठ्या मालासाठी सर्वात स्वस्त.", time: "न्हावा शेवा किंवा मुंद्रा ते जेबेल अली समुद्रात सुमारे 4 ते 7 दिवस; कागदपत्रांसह दारापासून दारापर्यंत 2 ते 4 आठवडे", paper: "बिल ऑफ लेडिंग (B/L)" },
        { k: "land", name: "जमीन", when: "भारतात, आणि नेपाळ, भूतान, बांगलादेशपर्यंत, ट्रक किंवा रेल्वेने. बंदरापर्यंत माल असाच पोहोचतो.", time: "भारतात 1 ते 5 दिवस", paper: "लॉरी पावती (LR), आणि ₹50,000 पेक्षा जास्त मालावर ई-वे बिल" },
      ],
    },
    boxes: {
      title: "कंटेनर",
      items: [
        { t: "20 फूट", s: "सुमारे 33 घनमीटर. जड मालासाठी. याला एक TEU म्हणतात, भाडे अनेकदा यातच सांगितले जाते." },
        { t: "40 फूट आणि 40 फूट हाय क्यूब", s: "सुमारे 67 आणि 76 घनमीटर. फर्निचरसारख्या हलक्या, मोठ्या मालासाठी. अनेकदा 20 फूटपेक्षा थोडाच महाग." },
        { t: "रीफर", s: "स्वतःचे कूलिंग असलेला थंड कंटेनर: मासे, फळे आणि औषधांसाठी." },
        { t: "FCL की LCL", s: "FCL: पूर्ण कंटेनर तुमचा. LCL: कंटेनर वाटून, घनमीटर (CBM) प्रमाणे पैसे; लहान मालासाठी स्वस्त, काही दिवस उशिरा." },
      ],
    },
    price: {
      title: "दर कशामुळे बदलतो",
      items: [
        { t: "जहाजाचे इंधन (VLSFO)", s: "अतिशय कमी सल्फरचे तेल, 2020 च्या सल्फर नियमांनंतर बहुतेक जहाजे हेच वापरतात. हे महागले की लाइन बंकर सरचार्ज (BAF) लावते." },
        { t: "GRI, सर्वसाधारण दरवाढ", s: "लाइन एका तारखेपासून प्रत्येक कंटेनरवर दरवाढ जाहीर करते, बहुधा काही आठवडे आधी. प्रत्येक घोषणा टिकतेच असे नाही." },
        { t: "गर्दीचा हंगाम", s: "सण आणि वर्षअखेरीपूर्वी जागा कमी पडते, लाइन पीक सीझन सरचार्ज (PSS) लावते." },
        { t: "मार्ग आणि धोका", s: "जहाजांना लांबचा मार्ग घ्यावा लागला, किंवा धोक्यातून जावे लागले, तर भाडे आणि वॉर-रिस्क शुल्क वाढते." },
        { t: "डॉलर", s: "भाडे डॉलरमध्ये असते, रुपया कमकुवत झाला की महाग पडते." },
      ],
    },
    terms: {
      title: "कोण कशाचा खर्च देतो (Incoterms)",
      line: "दरपत्रक किंवा बीजकावरील शब्द, जे सांगतात की विक्रेत्याचा खर्च आणि जबाबदारी कुठे संपते.",
      items: [
        { t: "EXW, एक्स वर्क्स", s: "खरेदीदार विक्रेत्याच्या दारातून माल उचलतो आणि पुढचा सर्व खर्च देतो." },
        { t: "FOB, फ्री ऑन बोर्ड", s: "विक्रेता भारतात जहाजावर माल चढवेपर्यंतचा खर्च देतो; समुद्री भाडे खरेदीदार देतो." },
        { t: "CIF, कॉस्ट, इन्शुरन्स आणि फ्रेट", s: "विक्रेता खरेदीदाराच्या बंदरापर्यंत भाडे आणि विमा देतो." },
        { t: "DAP, डिलिव्हर्ड ॲट प्लेस", s: "विक्रेता माल खरेदीदाराच्या ठिकाणी पोहोचवतो; आयात शुल्क खरेदीदार देतो." },
        { t: "DDP, डिलिव्हर्ड ड्युटी पेड", s: "विक्रेता सर्व देतो, आयात शुल्कही." },
      ],
    },
    exp: {
      title: "कस्टम क्लिअरन्स: भारतातून माल पाठवणे",
      steps: [
        { t: "IEC", s: "व्यवसायाला DGFT कडून इंपोर्टर-एक्सपोर्टर कोड लागतो. तो PAN वापरून ऑनलाइन मिळतो." },
        { t: "कागदपत्रे", s: "बीजक आणि पॅकिंग लिस्ट; काही मालासाठी सर्टिफिकेट ऑफ ओरिजिन किंवा परवाना." },
        { t: "शिपिंग बिल", s: "कस्टमच्या ऑनलाइन प्रणाली ICEGATE वर, बहुधा परवानाधारक कस्टम ब्रोकर (CHA) मार्फत." },
        { t: "बंदरावर", s: "माल बंदरावर किंवा कंटेनर फ्रेट स्टेशनवर (CFS) जातो. कस्टमची जोखीम प्रणाली ठरवते कोणता माल उघडून तपासायचा." },
        { t: "लेट एक्सपोर्ट ऑर्डर", s: "कस्टम माल मंजूर करते (LEO), माल चढतो, आणि लाइन बिल ऑफ लेडिंग देते." },
        { t: "परतावा", s: "निर्यातीवर भरलेला GST शिपिंग बिलमार्फत परत मिळतो, तपशील जुळल्यावर." },
      ],
    },
    imp: {
      title: "कस्टम क्लिअरन्स: भारतात माल आणणे",
      steps: [
        { t: "बिल ऑफ एंट्री", s: "ICEGATE वर, शक्यतो जहाज पोहोचण्याआधी, बहुधा कस्टम ब्रोकरमार्फत." },
        { t: "शुल्काचा हिशोब", s: "मूळ सीमाशुल्क, सोशल वेल्फेअर सरचार्ज आणि IGST, भाडे आणि विम्यासह किमतीवर. दर मालाच्या HS कोडवर अवलंबून." },
        { t: "भरणा", s: "शुल्क ऑनलाइन भरले जाते." },
        { t: "तपासणी आणि आउट ऑफ चार्ज", s: "निवडला गेल्यास कस्टम माल उघडून तपासते; मग आउट ऑफ चार्ज देते: क्लिअर." },
        { t: "डिलिव्हरी ऑर्डर", s: "लाइनचे शुल्क भरा, डिलिव्हरी ऑर्डर (DO) घ्या, माल उचला, आणि रिकामा कंटेनर वेळेत परत करा." },
      ],
    },
    watch: {
      title: "लक्षात ठेवा",
      items: [
        { t: "डेमरेज", s: "बंदरावर किंवा CFS वर माल जास्त दिवस राहिल्यास प्रत्येक दिवसाचे शुल्क." },
        { t: "डिटेन्शन", s: "लाइनचा कंटेनर जास्त दिवस ठेवल्यास लाइनचे शुल्क." },
        { t: "योग्य HS कोड आणि किंमत", s: "चुकीचा कोड किंवा किंमत असल्यास जास्त शुल्क, दंड किंवा माल अडकू शकतो." },
      ],
    },
    note: "सर्वसाधारण माहिती, कायदेशीर किंवा कर सल्ला नाही. शुल्क आणि नियम बदलतात: पाठवण्याआधी परवानाधारक कस्टम ब्रोकर किंवा कस्टम कार्यालयाकडे विचारा.",
  },
  ur: {
    title: "شپنگ",
    jump: "شپنگ",
    moved: { title: "اب شپنگ اور کلیئرنس میں", line: "لائیو پر بندرگاہ کے حساب سے بنکر ایندھن، خلیج تک کا کرایہ اور تیل کے لائیو دام، ہرمز کی خبر کے ساتھ؛ کیلکولیٹر، شپنگ اور کسٹم کے 250 موضوعات، اور 20 ممالک۔", open: "شپنگ اور کلیئرنس کھولیے" },
    line: "خلیج سے سامان بھیجنے اور منگوانے والے گھرانوں اور تاجروں کے لیے: اس ہفتے کے اعداد، سامان کیسے جاتا ہے، اور بھارت میں کسٹم کلیئرنس کیسے ہوتی ہے۔",
    desk: {
      title: "اس ہفتے",
      vlsfo: "جہاز کا ایندھن (VLSFO)، سنگاپور",
      vlsfoSub: "US$ ایک ٹن",
      wci: "ورلڈ کنٹینر انڈیکس",
      wciSub: "Drewry، US$ ایک 40 فٹ ڈبہ، دنیا کا اوسط",
      lane: "نھاوا شیوا ← جبل علی",
      lane20: "US$ ایک 20 فٹ ڈبہ",
      lane40: "US$ ایک 40 فٹ ڈبہ",
      gri: "بھاؤ بڑھنے کا اعلان (GRI)",
      asOf: (d) => `${d} والے ہفتے کے لیے دفتر نے لکھا۔ لائن اور ایجنٹ اپنا بھاؤ خود بتاتے ہیں۔`,
    },
    waysWords: { when: "کس کے لیے", time: "خلیج تک کتنا وقت", paper: "خاص کاغذ" },
    ways: {
      title: "ہوائی، سمندر یا زمین",
      items: [
        { k: "air", name: "ہوائی جہاز", when: "جلدی والی، ہلکی یا قیمتی چیزیں: کاغذ، دوا، فون، نمونے۔ وزن سے پیسہ، یا بڑا اور ہلکا پارسل ہو تو سائز سے۔", time: "تقریباً 2 سے 4 دن، گھر سے گھر", paper: "ایئر وے بل (AWB)" },
        { k: "sea", name: "سمندر", when: "بھاری یا بڑا سامان: فرنیچر، کھانے کا اسٹاک، مشینیں، گھر کا سامان۔ بڑے سامان کے لیے سب سے سستا۔", time: "نھاوا شیوا یا مندرا سے جبل علی سمندر میں تقریباً 4 سے 7 دن؛ کاغذات کے ساتھ گھر سے گھر 2 سے 4 ہفتے", paper: "بل آف لیڈنگ (B/L)" },
        { k: "land", name: "زمین", when: "بھارت کے اندر، اور نیپال، بھوٹان، بنگلہ دیش تک، ٹرک یا ٹرین سے۔ بندرگاہ تک سامان بھی ایسے ہی پہنچتا ہے۔", time: "بھارت کے اندر 1 سے 5 دن", paper: "لاری رسید (LR)، اور ₹50,000 سے زیادہ کے سامان پر ای-وے بل" },
      ],
    },
    boxes: {
      title: "کنٹینر",
      items: [
        { t: "20 فٹ", s: "تقریباً 33 مکعب میٹر۔ بھاری سامان کے لیے۔ اسے ایک TEU گنا جاتا ہے، کرایہ اکثر اسی میں بتایا جاتا ہے۔" },
        { t: "40 فٹ اور 40 فٹ ہائی کیوب", s: "تقریباً 67 اور 76 مکعب میٹر۔ فرنیچر جیسے ہلکے، بڑے سامان کے لیے۔ اکثر 20 فٹ سے تھوڑا ہی مہنگا۔" },
        { t: "ریفر", s: "ٹھنڈا کنٹینر، اپنی کولنگ کے ساتھ: مچھلی، پھل اور دوا کے لیے۔" },
        { t: "FCL یا LCL", s: "FCL: پورا کنٹینر آپ کا۔ LCL: کنٹینر بانٹ کر، مکعب میٹر (CBM) کے حساب سے پیسہ؛ چھوٹے سامان کے لیے سستا، کچھ دن دیر۔" },
      ],
    },
    price: {
      title: "بھاؤ کس سے بدلتا ہے",
      items: [
        { t: "جہاز کا ایندھن (VLSFO)", s: "بہت کم سلفر والا تیل، 2020 کے سلفر قانون کے بعد زیادہ تر جہاز یہی جلاتے ہیں۔ یہ مہنگا ہو تو لائن بنکر سرچارج (BAF) جوڑتی ہے۔" },
        { t: "GRI، جنرل ریٹ انکریز", s: "لائن ایک تاریخ سے ہر کنٹینر پر بھاؤ بڑھانے کا اعلان کرتی ہے، اکثر کچھ ہفتے پہلے۔ ہر اعلان ٹکتا نہیں۔" },
        { t: "بھیڑ کا موسم", s: "تہواروں اور سال کے آخر سے پہلے جگہ کم پڑتی ہے، لائن پیک سیزن سرچارج (PSS) لگاتی ہے۔" },
        { t: "راستہ اور خطرہ", s: "جب جہاز کو لمبا راستہ لینا پڑے، یا خطرے سے گزرنا پڑے، تو کرایہ اور وار رسک چارج بڑھتے ہیں۔" },
        { t: "ڈالر", s: "کرایہ ڈالر میں ہوتا ہے، روپیہ کمزور ہو تو مہنگا پڑتا ہے۔" },
      ],
    },
    terms: {
      title: "کون کس کا خرچ دیتا ہے (Incoterms)",
      line: "بھاؤ یا انوائس پر لکھے لفظ جو بتاتے ہیں کہ بیچنے والے کا خرچ اور ذمہ داری کہاں ختم ہوتی ہے۔",
      items: [
        { t: "EXW، ایکس ورکس", s: "خریدنے والا بیچنے والے کے دروازے سے سامان اٹھاتا ہے اور آگے کا سب خرچ دیتا ہے۔" },
        { t: "FOB، فری آن بورڈ", s: "بیچنے والا بھارت میں جہاز پر سامان چڑھانے تک کا خرچ دیتا ہے؛ سمندری کرایہ خریدنے والا۔" },
        { t: "CIF، کاسٹ، انشورنس اور فریٹ", s: "بیچنے والا خریدنے والے کی بندرگاہ تک کرایہ اور بیمہ دیتا ہے۔" },
        { t: "DAP، ڈیلیورڈ ایٹ پلیس", s: "بیچنے والا سامان خریدنے والے کی جگہ تک لاتا ہے؛ امپورٹ ڈیوٹی خریدنے والا دیتا ہے۔" },
        { t: "DDP، ڈیلیورڈ ڈیوٹی پیڈ", s: "بیچنے والا سب دیتا ہے، امپورٹ ڈیوٹی بھی۔" },
      ],
    },
    exp: {
      title: "کسٹم کلیئرنس: بھارت سے سامان بھیجنا",
      steps: [
        { t: "IEC", s: "کاروبار کو DGFT سے امپورٹر ایکسپورٹر کوڈ چاہیے۔ PAN سے آن لائن بنتا ہے۔" },
        { t: "کاغذات", s: "انوائس اور پیکنگ لسٹ؛ کچھ سامان کے لیے سرٹیفکیٹ آف اوریجن یا لائسنس۔" },
        { t: "شپنگ بل", s: "کسٹم کے آن لائن نظام ICEGATE پر، اکثر لائسنس والے کسٹم بروکر (CHA) کے ذریعے۔" },
        { t: "بندرگاہ پر", s: "سامان بندرگاہ یا کنٹینر فریٹ اسٹیشن (CFS) جاتا ہے۔ کسٹم کا رسک سسٹم طے کرتا ہے کون سا کھول کر دیکھا جائے گا۔" },
        { t: "لیٹ ایکسپورٹ آرڈر", s: "کسٹم سامان پاس کرتا ہے (LEO)، سامان چڑھتا ہے، اور لائن بل آف لیڈنگ دیتی ہے۔" },
        { t: "ریفنڈ", s: "ایکسپورٹ پر دیا GST شپنگ بل کے ذریعے واپس آتا ہے، جب تفصیل مل جائے۔" },
      ],
    },
    imp: {
      title: "کسٹم کلیئرنس: بھارت میں سامان لانا",
      steps: [
        { t: "بل آف انٹری", s: "ICEGATE پر، بہتر ہے جہاز پہنچنے سے پہلے، اکثر کسٹم بروکر کے ذریعے۔" },
        { t: "ڈیوٹی کا حساب", s: "بیسک کسٹم ڈیوٹی، سوشل ویلفیئر سرچارج اور IGST، کرائے اور بیمے سمیت قیمت پر۔ ریٹ سامان کے HS کوڈ پر ہے۔" },
        { t: "ادائیگی", s: "ڈیوٹی آن لائن بھری جاتی ہے۔" },
        { t: "جانچ اور آؤٹ آف چارج", s: "اگر چنا گیا تو کسٹم سامان کھول کر دیکھتا ہے؛ پھر آؤٹ آف چارج دیتا ہے: کلیئر۔" },
        { t: "ڈیلیوری آرڈر", s: "لائن کا چارج بھریے، ڈیلیوری آرڈر (DO) لیجیے، سامان اٹھائیے، اور خالی کنٹینر وقت پر لوٹائیے۔" },
      ],
    },
    watch: {
      title: "دھیان رکھیے",
      items: [
        { t: "ڈیمرج", s: "بندرگاہ یا CFS پر سامان جتنے زیادہ دن پڑا رہے، اتنے دن کا چارج۔" },
        { t: "ڈیٹینشن", s: "لائن کا کنٹینر زیادہ دن رکھنے پر لائن کا چارج۔" },
        { t: "صحیح HS کوڈ اور قیمت", s: "غلط کوڈ یا قیمت سے زیادہ ڈیوٹی، جرمانہ یا سامان رک سکتا ہے۔" },
      ],
    },
    note: "عام معلومات، قانونی یا ٹیکس مشورہ نہیں۔ ڈیوٹی اور قانون بدلتے رہتے ہیں: بھیجنے سے پہلے لائسنس والے کسٹم بروکر یا کسٹم دفتر سے پوچھیے۔",
  },
  ar: {
    title: "الشحن",
    jump: "الشحن",
    moved: { title: "الآن في الشحن والتخليص", line: "وقود السفن حسب الميناء، وأجرة الشحن إلى الخليج، وأسعار النفط المباشرة في صفحة «مباشر»، مع متابعة هرمز؛ والحاسبات، و250 موضوعًا عن الشحن والجمارك، و20 دولة.", open: "افتح الشحن والتخليص" },
    line: "للأسر والتجار الذين يرسلون البضائع إلى الخليج ويستقبلونها منه: أرقام هذا الأسبوع، وكيف تنتقل البضائع، وكيف يتم التخليص الجمركي في الهند.",
    desk: {
      title: "هذا الأسبوع",
      vlsfo: "وقود السفن (VLSFO)، سنغافورة",
      vlsfoSub: "US$ للطن",
      wci: "مؤشر الحاويات العالمي",
      wciSub: "Drewry، US$ لحاوية 40 قدمًا، متوسط العالم",
      lane: "نهافا شيفا ← جبل علي",
      lane20: "US$ لحاوية 20 قدمًا",
      lane40: "US$ لحاوية 40 قدمًا",
      gri: "زيادات الأسعار المعلنة (GRI)",
      asOf: (d) => `كتبها المكتب لأسبوع ${d}. شركات الشحن والوكلاء يذكرون أسعارهم بأنفسهم.`,
    },
    waysWords: { when: "الأنسب لـ", time: "المدة إلى الخليج", paper: "الوثيقة الرئيسية" },
    ways: {
      title: "جوًا أو بحرًا أو برًا",
      items: [
        { k: "air", name: "الشحن الجوي", when: "الأشياء المستعجلة أو الخفيفة أو الغالية: أوراق، أدوية، هواتف، عينات. يُحسب السعر بالوزن، أو بالحجم إذا كان الطرد كبيرًا وخفيفًا.", time: "حوالي 2 إلى 4 أيام، من الباب إلى الباب", paper: "بوليصة الشحن الجوي (AWB)" },
        { k: "sea", name: "الشحن البحري", when: "البضائع الثقيلة أو الكبيرة: أثاث، مخزون طعام، آلات، أغراض البيت عند الانتقال. أرخص طريقة للحمولات الكبيرة.", time: "حوالي 4 إلى 7 أيام في البحر من نهافا شيفا أو موندرا إلى جبل علي؛ ومن 2 إلى 4 أسابيع من الباب إلى الباب مع الأوراق", paper: "بوليصة الشحن (B/L)" },
        { k: "land", name: "الشحن البري", when: "داخل الهند، وإلى نيبال وبوتان وبنغلاديش، بالشاحنة أو القطار. وهكذا أيضًا تصل بضائع البحر والجو إلى الميناء.", time: "من 1 إلى 5 أيام داخل الهند", paper: "إيصال الشاحنة (LR)، وفاتورة نقل إلكترونية (e-way bill) للبضائع التي تزيد قيمتها على ₹50,000" },
      ],
    },
    boxes: {
      title: "الحاويات",
      items: [
        { t: "20 قدمًا", s: "حوالي 33 مترًا مكعبًا. للبضائع الثقيلة. تُحسب وحدة TEU واحدة، وهي الوحدة التي تُذكر بها أجرة الشحن غالبًا." },
        { t: "40 قدمًا و40 قدمًا مرتفعة (هاي كيوب)", s: "حوالي 67 و76 مترًا مكعبًا. للبضائع الخفيفة الكبيرة مثل الأثاث. وغالبًا أغلى قليلًا فقط من حاوية 20 قدمًا." },
        { t: "حاوية مبرّدة (ريفر)", s: "حاوية باردة لها تبريد خاص بها، للسمك والفاكهة والأدوية." },
        { t: "FCL أو LCL", s: "FCL: تأخذ حاوية كاملة. LCL: تتشارك حاوية وتدفع حسب المتر المكعب (CBM)؛ أرخص للحمولات الصغيرة، وأبطأ ببضعة أيام." },
      ],
    },
    price: {
      title: "ما الذي يغيّر السعر",
      items: [
        { t: "وقود السفن (VLSFO)", s: "زيت وقود منخفض الكبريت جدًا، وهو الوقود الذي تستعمله معظم السفن منذ قواعد الكبريت في 2020. عندما يرتفع، تضيف شركات الشحن رسوم وقود (BAF)." },
        { t: "GRI، زيادة عامة في الأسعار", s: "تعلن شركة الشحن زيادة على كل حاوية ابتداءً من تاريخ معيّن، عادةً قبل بضعة أسابيع. وليست كل زيادة معلنة تثبت." },
        { t: "مواسم الازدحام", s: "قبل الأعياد ونهاية السنة تقلّ المساحة، وتضيف شركات الشحن رسوم موسم الذروة (PSS)." },
        { t: "الطرق والمخاطر", s: "عندما تضطر السفن إلى طريق أطول، أو إلى المرور في منطقة خطر، ترتفع أجرة الشحن ورسوم مخاطر الحرب." },
        { t: "الدولار", s: "أجرة الشحن تُحسب بالدولار، فإذا ضعفت الروبية صارت أغلى." },
      ],
    },
    terms: {
      title: "من يدفع ماذا (Incoterms)",
      line: "الكلمات المكتوبة على السعر أو الفاتورة التي تبيّن أين تنتهي تكلفة البائع ومسؤوليته.",
      items: [
        { t: "EXW، من المصنع", s: "يستلم المشتري البضاعة من باب البائع ويدفع كل ما بعد ذلك." },
        { t: "FOB، التسليم على ظهر السفينة", s: "يدفع البائع حتى تُحمَّل البضاعة على السفينة في الهند؛ ويدفع المشتري أجرة الشحن البحري." },
        { t: "CIF، التكلفة والتأمين وأجرة الشحن", s: "يدفع البائع أجرة الشحن والتأمين حتى ميناء المشتري." },
        { t: "DAP، التسليم في المكان", s: "يوصل البائع البضاعة إلى مكان المشتري؛ ويدفع المشتري رسوم الاستيراد." },
        { t: "DDP، التسليم مع دفع الرسوم", s: "يدفع البائع كل شيء، ورسوم الاستيراد أيضًا." },
      ],
    },
    exp: {
      title: "التخليص الجمركي: إرسال البضائع من الهند",
      steps: [
        { t: "IEC", s: "تحتاج الشركة إلى رمز المستورد والمصدّر من DGFT. ويُستخرج عبر الإنترنت برقم PAN." },
        { t: "الأوراق", s: "الفاتورة وقائمة التعبئة؛ ولبعض البضائع، شهادة منشأ أو رخصة." },
        { t: "بيان التصدير (Shipping Bill)", s: "يُقدَّم على ICEGATE، النظام الإلكتروني للجمارك، عادةً عن طريق مخلّص جمركي مرخّص (CHA)." },
        { t: "في الميناء", s: "تذهب البضائع إلى الميناء أو إلى محطة شحن الحاويات (CFS). ونظام المخاطر في الجمارك يقرر أيّها يُفتح ويُفحص." },
        { t: "أمر السماح بالتصدير", s: "تجيز الجمارك البضائع (LEO)، فتُحمَّل، وتعطي شركة الشحن بوليصة الشحن." },
        { t: "الاسترداد", s: "ضريبة GST المدفوعة على الصادرات تعود عبر بيان التصدير، عندما تتطابق التفاصيل." },
      ],
    },
    imp: {
      title: "التخليص الجمركي: إدخال البضائع إلى الهند",
      steps: [
        { t: "بيان الإدخال (Bill of Entry)", s: "يُقدَّم على ICEGATE، والأفضل قبل وصول السفينة، عادةً عن طريق مخلّص جمركي." },
        { t: "حساب الرسوم", s: "الرسوم الجمركية الأساسية، ورسوم الرعاية الاجتماعية الإضافية، وضريبة IGST، على القيمة مع أجرة الشحن والتأمين. والنسبة تعتمد على رمز HS للبضاعة." },
        { t: "الدفع", s: "تُدفع الرسوم عبر الإنترنت." },
        { t: "الفحص والإفراج (Out of Charge)", s: "إذا اختيرت البضاعة، تفتحها الجمارك وتفحصها؛ ثم تعطي الإفراج (Out of Charge): تم التخليص." },
        { t: "أمر التسليم", s: "ادفع رسوم شركة الشحن، وخذ أمر التسليم (DO)، واستلم البضاعة، وأعد الحاوية الفارغة في وقتها." },
      ],
    },
    watch: {
      title: "انتبه إلى",
      items: [
        { t: "رسوم الأرضية (Demurrage)", s: "رسوم عن كل يوم إضافي تبقى فيه البضاعة في الميناء أو في CFS." },
        { t: "رسوم التأخير (Detention)", s: "رسوم شركة الشحن عندما تحتفظ بحاويتها مدة طويلة." },
        { t: "رمز HS والقيمة الصحيحان", s: "الرمز أو القيمة الخطأ يعني رسومًا أكثر، أو غرامة، أو احتجاز الشحنة." },
      ],
    },
    note: "معلومات عامة، وليست نصيحة قانونية أو ضريبية. الرسوم والقواعد تتغير: اسأل مخلّصًا جمركيًا مرخّصًا أو مكتب الجمارك قبل أن ترسل.",
  },
};
