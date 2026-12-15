import type { Lang } from "@/lib/lang";

/**
 * The words of the shipping tools in the shipping desk on Gulf & Shipping (components/site/ship-tools.tsx):
 * how many boxes fit in a container, Dubai duty and VAT, sea freight for a load,
 * and the route map with the three containers drawn to scale. The port names
 * come from SHIPPING_MORE[lang].routeTable.port, and the days at sea follow the
 * "India to the Gulf" fold there. Numbers are never written into these words:
 * the page puts each number in its own left-to-right span, so Urdu reads right.
 */
export interface ShipToolsWords {
  title: string;
  line: string;
  /** before a rough number: "about 33 m³" */
  about: string;
  units: { cm: string; kg: string; m: string; m3: string };
  /** the three containers' names */
  box: { c20: string; c40: string; hc40: string };
  fit: {
    title: string;
    line: string;
    length: string;
    width: string;
    height: string;
    weight: string;
    /** after the weight's name: it may be left empty */
    optional: string;
    empty: string;
    /** after the number of boxes: "240 boxes" */
    boxes: string;
    none: string;
    /** how the boxes lie: three numbers follow, along the length, the width and the height */
    layout: string;
    used: string;
    weightTotal: string;
    over: string;
    payload: string;
    maxByWeight: string;
    note: string;
  };
  dubai: {
    title: string;
    line: string;
    value: string;
    freight: string;
    insurance: string;
    optional: string;
    cepa: string;
    cepaNote: string;
    empty: string;
    cif: string;
    duty: string;
    vat: string;
    pay: string;
    total: string;
    inr: string;
    noInr: string;
    extra: string;
  };
  freight: {
    title: string;
    line: string;
    route: string;
    size: string;
    count: string;
    /** the − and + buttons, for screen readers */
    less: string;
    more: string;
    empty: string;
    perBox: string;
    total: string;
    inr: string;
    noInr: string;
    noDesk: string;
    noRate: string;
    extra: string;
    asOf: (date: string) => string;
  };
  map: {
    title: string;
    line: string;
    /** the map's name for screen readers */
    aria: string;
    from: string;
    days: (from: number, to: number) => string;
    arabianSea: string;
    redSea: string;
    hormuz: string;
    mandeb: string;
    pick: string;
    note: string;
  };
  boxes: {
    title: string;
    line: string;
    /** under the three sizes: which is which */
    lwh: string;
    space: string;
    payload: string;
  };
}

export const SHIP_TOOLS: Record<Lang, ShipToolsWords> = {
  en: {
    title: "Shipping tools",
    line: "Work out how many boxes fit in a container, what Dubai customs will charge, and this week's sea freight for your load. Nothing you type is sent anywhere.",
    about: "about",
    units: { cm: "cm", kg: "kg", m: "m", m3: "m³" },
    box: { c20: "20 ft", c40: "40 ft", hc40: "40 ft high cube" },
    fit: {
      title: "How many boxes fit in a container?",
      line: "Type the outside size of one box. The best way to turn the boxes is worked out for you.",
      length: "Length",
      width: "Width",
      height: "Height",
      weight: "Weight of one box",
      optional: "if you know it",
      empty: "Type the length, width and height of one box to see how many fit.",
      boxes: "boxes",
      none: "The box is too big for this container.",
      layout: "Along the length × width × height",
      used: "Space used",
      weightTotal: "Weight of the boxes",
      over: "Too heavy: the boxes weigh more than this container may carry.",
      payload: "Most it may carry (payload)",
      maxByWeight: "Boxes, going by weight",
      note: "These are typical inside sizes and payloads; each shipping line's numbers differ a little. Real loading fits a little less, for the gaps, pallets and the door. Ask the line or your forwarder before you book.",
    },
    dubai: {
      title: "Dubai: duty, VAT and landed cost",
      line: "For goods from India cleared into Dubai. Type the amounts in UAE dirhams (AED).",
      value: "Value of the goods",
      freight: "Sea freight",
      insurance: "Insurance",
      optional: "if any",
      cepa: "CEPA certificate of origin (made in India)",
      cepaNote: "With it, most Indian goods pay 0% customs duty, but not all goods qualify. Your agent can check yours.",
      empty: "Type the value of the goods to see the duty and VAT.",
      cif: "CIF value (goods, freight and insurance)",
      duty: "Customs duty",
      vat: "VAT",
      pay: "Duty and VAT to pay",
      total: "Landed cost",
      inr: "In rupees",
      noInr: "Today's dirham rate isn't in, so the amount in rupees isn't shown.",
      extra: "Not counted here: the clearing agent's fee, port and Delivery Order charges, and Dubai Customs' own fees. A VAT-registered business usually gets the VAT back.",
    },
    freight: {
      title: "Sea freight for your load",
      line: "This week's freight from Nhava Sheva in US dollars, port to port, as typed by the office.",
      route: "To",
      size: "Container",
      count: "How many containers",
      less: "One less",
      more: "One more",
      empty: "Type how many containers.",
      perBox: "Rate for one container",
      total: "Sea freight",
      inr: "In rupees",
      noInr: "Today's dollar rate isn't in, so the amount in rupees isn't shown.",
      noDesk: "This week's freight rates aren't in yet. Look again in a few days.",
      noRate: "This week's rate for this port and container isn't in yet.",
      extra: "Port to port only. THC, papers (B/L, D/O) and local charges at both ends are extra, and so are duty and taxes.",
      asOf: (d) => `Rates for the week of ${d}.`,
    },
    map: {
      title: "Routes from Nhava Sheva",
      line: "Days at sea, port to port. Ships for the Gulf pass the Strait of Hormuz; ships for Jeddah go round Oman, through the Gulf of Aden and Bab-el-Mandeb, and up the Red Sea.",
      aria: "Map of the sea routes from Nhava Sheva to the Gulf ports and Jeddah, with the days at sea",
      from: "Nhava Sheva",
      days: (a, b) => `${a}–${b} days`,
      arabianSea: "Arabian Sea",
      redSea: "Red Sea",
      hormuz: "Hormuz",
      mandeb: "Bab-el-Mandeb",
      pick: "Tap a port to show its route.",
      note: "A simple drawing, not a sea chart. Many ships call at Jebel Ali or Dammam on the way, and trouble in the Red Sea can change the Jeddah route.",
    },
    boxes: {
      title: "The three containers, to scale",
      line: "Inside sizes, all drawn to the same scale.",
      lwh: "length × width × height",
      space: "Space",
      payload: "Payload",
    },
  },

  hn: {
    title: "Shipping ke hisaab",
    line: "Ek container mein kitne dabbe aayenge, Dubai customs kitna lega, aur is hafte aapke maal ka samundari bhaada. Jo aap likhte hain, woh kahin bheja nahin jaata.",
    about: "lagbhag",
    units: { cm: "cm", kg: "kg", m: "m", m3: "m³" },
    box: { c20: "20 ft", c40: "40 ft", hc40: "40 ft high cube" },
    fit: {
      title: "Container mein kitne dabbe aayenge?",
      line: "Ek dabbe ka bahar ka naap likhiye. Dabbe kis taraf rakhne se sabse zyada aayenge, woh hisaab yahin ho jaata hai.",
      length: "Lambai",
      width: "Chaudai",
      height: "Unchai",
      weight: "Ek dabbe ka wazan",
      optional: "pata ho to",
      empty: "Kitne aayenge yeh dekhne ke liye ek dabbe ki lambai, chaudai aur unchai likhiye.",
      boxes: "dabbe",
      none: "Dabba is container ke liye bahut bada hai.",
      layout: "Lambai × chaudai × unchai mein",
      used: "Kitni jagah bhari",
      weightTotal: "Dabbon ka wazan",
      over: "Bahut bhaari: dabbon ka wazan is container ki had se zyada hai.",
      payload: "Zyada se zyada wazan (payload)",
      maxByWeight: "Wazan ke hisaab se dabbe",
      note: "Yeh aam andar ke naap aur wazan hain; har shipping line ke thode alag hote hain. Asal loading mein thoda kam aata hai: beech ki jagah, pallet aur darwaze ki wajah se. Booking se pehle line ya forwarder se poochh lijiye.",
    },
    dubai: {
      title: "Dubai: duty, VAT aur kul laagat",
      line: "India se aaye maal ke liye, jo Dubai mein clear hota hai. Rakam UAE dirham (AED) mein likhiye.",
      value: "Maal ki keemat",
      freight: "Samundari bhaada",
      insurance: "Insurance",
      optional: "ho to",
      cepa: "CEPA certificate of origin (India mein bana)",
      cepaNote: "Isse zyadatar Indian maal par customs duty 0% lagti hai, lekin har maal par nahin. Agent aapke maal ke liye check kar sakta hai.",
      empty: "Duty aur VAT dekhne ke liye maal ki keemat likhiye.",
      cif: "CIF keemat (maal, bhaada aur insurance)",
      duty: "Customs duty",
      vat: "VAT",
      pay: "Duty aur VAT bharna hai",
      total: "Kul laagat (landed cost)",
      inr: "Rupaye mein",
      noInr: "Aaj ka dirham rate nahin aaya, isliye rupaye mein rakam nahin dikhayi.",
      extra: "Ismein nahin gina: clearing agent ki fees, port aur Delivery Order ke charge, aur Dubai Customs ki apni fees. VAT mein registered business ko VAT aksar wapas mil jaata hai.",
    },
    freight: {
      title: "Aapke maal ka samundari bhaada",
      line: "Nhava Sheva se is hafte ka bhaada US dollar mein, port se port, jaisa office ne likha hai.",
      route: "Kahaan tak",
      size: "Container",
      count: "Kitne container",
      less: "Ek kam",
      more: "Ek zyada",
      empty: "Kitne container, yeh likhiye.",
      perBox: "Ek container ka bhaada",
      total: "Samundari bhaada",
      inr: "Rupaye mein",
      noInr: "Aaj ka dollar rate nahin aaya, isliye rupaye mein rakam nahin dikhayi.",
      noDesk: "Is hafte ke bhaade abhi nahin aaye. Kuch din mein phir dekhiye.",
      noRate: "Is port aur container ka is hafte ka bhaada abhi nahin aaya.",
      extra: "Sirf port se port. THC, kaagaz (B/L, D/O) aur dono taraf ke local charge alag se, aur duty aur tax bhi.",
      asOf: (d) => `${d} waale hafte ke bhaade.`,
    },
    map: {
      title: "Nhava Sheva se raaste",
      line: "Samundar mein din, port se port. Gulf ke jahaz Strait of Hormuz se guzarte hain; Jeddah ke jahaz Oman ke neeche se ghoom kar, Aden ki khaadi aur Bab-el-Mandeb se hote hue Laal samandar mein upar jaate hain.",
      aria: "Nhava Sheva se Gulf ke port aur Jeddah tak samundari raaston ka naksha, samundar mein din ke saath",
      from: "Nhava Sheva",
      days: (a, b) => `${a}–${b} din`,
      arabianSea: "Arab Saagar",
      redSea: "Laal Samandar",
      hormuz: "Hormuz",
      mandeb: "Bab-el-Mandeb",
      pick: "Raasta dekhne ke liye port par tap kijiye.",
      note: "Yeh seedha-saada chitra hai, samundari naksha nahin. Kai jahaz raaste mein Jebel Ali ya Dammam rukte hain, aur Laal samandar mein gadbad se Jeddah ka raasta badal sakta hai.",
    },
    boxes: {
      title: "Teenon container, ek hi paimaane par",
      line: "Andar ke naap, sab ek hi paimaane par bane.",
      lwh: "lambai × chaudai × unchai",
      space: "Jagah",
      payload: "Zyada se zyada wazan",
    },
  },

  hi: {
    title: "शिपिंग के हिसाब",
    line: "एक कंटेनर में कितने डिब्बे आएँगे, दुबई कस्टम कितना लेगा, और इस हफ़्ते आपके माल का समुंदरी भाड़ा। जो आप लिखते हैं, वह कहीं भेजा नहीं जाता।",
    about: "लगभग",
    units: { cm: "सेमी", kg: "किलो", m: "मीटर", m3: "घन मीटर" },
    box: { c20: "20 फ़ुट", c40: "40 फ़ुट", hc40: "40 फ़ुट हाई क्यूब" },
    fit: {
      title: "कंटेनर में कितने डिब्बे आएँगे?",
      line: "एक डिब्बे का बाहर का नाप लिखिए। डिब्बे किस तरफ़ रखने से सबसे ज़्यादा आएँगे, वह हिसाब यहीं हो जाता है।",
      length: "लंबाई",
      width: "चौड़ाई",
      height: "ऊँचाई",
      weight: "एक डिब्बे का वज़न",
      optional: "पता हो तो",
      empty: "कितने आएँगे यह देखने के लिए एक डिब्बे की लंबाई, चौड़ाई और ऊँचाई लिखिए।",
      boxes: "डिब्बे",
      none: "डिब्बा इस कंटेनर के लिए बहुत बड़ा है।",
      layout: "लंबाई × चौड़ाई × ऊँचाई में",
      used: "कितनी जगह भरी",
      weightTotal: "डिब्बों का वज़न",
      over: "बहुत भारी: डिब्बों का वज़न इस कंटेनर की सीमा से ज़्यादा है।",
      payload: "ज़्यादा से ज़्यादा वज़न (पेलोड)",
      maxByWeight: "वज़न के हिसाब से डिब्बे",
      note: "ये आम अंदर के नाप और वज़न हैं; हर शिपिंग लाइन के थोड़े अलग होते हैं। असल लोडिंग में थोड़ा कम आता है: बीच की जगह, पैलेट और दरवाज़े की वजह से। बुकिंग से पहले लाइन या फ़ॉरवर्डर से पूछ लीजिए।",
    },
    dubai: {
      title: "दुबई: ड्यूटी, VAT और कुल लागत",
      line: "भारत से आए माल के लिए, जो दुबई में क्लियर होता है। रक़म यूएई दिरहम (AED) में लिखिए।",
      value: "माल की क़ीमत",
      freight: "समुंदरी भाड़ा",
      insurance: "बीमा",
      optional: "हो तो",
      cepa: "CEPA सर्टिफ़िकेट ऑफ़ ओरिजिन (भारत में बना)",
      cepaNote: "इससे ज़्यादातर भारतीय माल पर कस्टम ड्यूटी 0% लगती है, पर हर माल पर नहीं। एजेंट आपके माल के लिए जाँच सकता है।",
      empty: "ड्यूटी और VAT देखने के लिए माल की क़ीमत लिखिए।",
      cif: "CIF क़ीमत (माल, भाड़ा और बीमा)",
      duty: "कस्टम ड्यूटी",
      vat: "VAT",
      pay: "ड्यूटी और VAT भरना है",
      total: "कुल लागत (लैंडेड कॉस्ट)",
      inr: "रुपये में",
      noInr: "आज का दिरहम रेट नहीं आया, इसलिए रुपये में रक़म नहीं दिखाई।",
      extra: "इसमें नहीं गिना: क्लीयरिंग एजेंट की फ़ीस, पोर्ट और डिलीवरी ऑर्डर के चार्ज, और दुबई कस्टम्स की अपनी फ़ीस। VAT में रजिस्टर्ड कारोबार को VAT अक्सर वापस मिल जाता है।",
    },
    freight: {
      title: "आपके माल का समुंदरी भाड़ा",
      line: "न्हावा शेवा से इस हफ़्ते का भाड़ा अमेरिकी डॉलर में, पोर्ट से पोर्ट, जैसा ऑफ़िस ने लिखा है।",
      route: "कहाँ तक",
      size: "कंटेनर",
      count: "कितने कंटेनर",
      less: "एक कम",
      more: "एक ज़्यादा",
      empty: "कितने कंटेनर, यह लिखिए।",
      perBox: "एक कंटेनर का भाड़ा",
      total: "समुंदरी भाड़ा",
      inr: "रुपये में",
      noInr: "आज का डॉलर रेट नहीं आया, इसलिए रुपये में रक़म नहीं दिखाई।",
      noDesk: "इस हफ़्ते के भाड़े अभी नहीं आए। कुछ दिन में फिर देखिए।",
      noRate: "इस पोर्ट और कंटेनर का इस हफ़्ते का भाड़ा अभी नहीं आया।",
      extra: "सिर्फ़ पोर्ट से पोर्ट। THC, काग़ज़ (B/L, D/O) और दोनों तरफ़ के लोकल चार्ज अलग से, और ड्यूटी और टैक्स भी।",
      asOf: (d) => `${d} वाले हफ़्ते के भाड़े।`,
    },
    map: {
      title: "न्हावा शेवा से रास्ते",
      line: "समुंदर में दिन, पोर्ट से पोर्ट। खाड़ी के जहाज़ होर्मुज़ जलडमरूमध्य से गुज़रते हैं; जेद्दा के जहाज़ ओमान के नीचे से घूमकर, अदन की खाड़ी और बाब-अल-मंदब से होते हुए लाल सागर में ऊपर जाते हैं।",
      aria: "न्हावा शेवा से खाड़ी के पोर्ट और जेद्दा तक समुंदरी रास्तों का नक़्शा, समुंदर में दिनों के साथ",
      from: "न्हावा शेवा",
      days: (a, b) => `${a}–${b} दिन`,
      arabianSea: "अरब सागर",
      redSea: "लाल सागर",
      hormuz: "होर्मुज़",
      mandeb: "बाब-अल-मंदब",
      pick: "रास्ता देखने के लिए पोर्ट पर टैप कीजिए।",
      note: "यह सीधा-सादा चित्र है, समुंदरी नक़्शा नहीं। कई जहाज़ रास्ते में जेबेल अली या दम्माम रुकते हैं, और लाल सागर में गड़बड़ी से जेद्दा का रास्ता बदल सकता है।",
    },
    boxes: {
      title: "तीनों कंटेनर, एक ही पैमाने पर",
      line: "अंदर के नाप, सब एक ही पैमाने पर बने।",
      lwh: "लंबाई × चौड़ाई × ऊँचाई",
      space: "जगह",
      payload: "ज़्यादा से ज़्यादा वज़न",
    },
  },

  mr: {
    title: "शिपिंगचे हिशोब",
    line: "एका कंटेनरमध्ये किती खोकी बसतील, दुबई कस्टम किती घेईल, आणि या आठवड्यात तुमच्या मालाचे समुद्री भाडे. तुम्ही जे लिहिता ते कुठेही पाठवले जात नाही.",
    about: "सुमारे",
    units: { cm: "सेमी", kg: "किलो", m: "मीटर", m3: "घनमीटर" },
    box: { c20: "20 फूट", c40: "40 फूट", hc40: "40 फूट हाय क्यूब" },
    fit: {
      title: "कंटेनरमध्ये किती खोकी बसतील?",
      line: "एका खोक्याचे बाहेरचे माप लिहा. खोकी कोणत्या बाजूने ठेवल्यास सर्वात जास्त बसतील, ते इथेच मोजले जाते.",
      length: "लांबी",
      width: "रुंदी",
      height: "उंची",
      weight: "एका खोक्याचे वजन",
      optional: "माहीत असल्यास",
      empty: "किती बसतील हे पाहण्यासाठी एका खोक्याची लांबी, रुंदी आणि उंची लिहा.",
      boxes: "खोकी",
      none: "हे खोके या कंटेनरसाठी खूप मोठे आहे.",
      layout: "लांबी × रुंदी × उंचीमध्ये",
      used: "किती जागा भरली",
      weightTotal: "खोक्यांचे वजन",
      over: "खूप जड: खोक्यांचे वजन या कंटेनरच्या मर्यादेपेक्षा जास्त आहे.",
      payload: "जास्तीत जास्त वजन (पेलोड)",
      maxByWeight: "वजनानुसार खोकी",
      note: "ही नेहमीची आतली मापे आणि वजने आहेत; प्रत्येक शिपिंग लाइनची थोडी वेगळी असतात. प्रत्यक्ष भरताना थोडे कमी बसते: मधली मोकळी जागा, पॅलेट आणि दारामुळे. बुकिंगआधी लाइन किंवा फॉरवर्डरला विचारा.",
    },
    dubai: {
      title: "दुबई: सीमाशुल्क, VAT आणि एकूण खर्च",
      line: "भारतातून आलेल्या आणि दुबईत क्लिअर होणाऱ्या मालासाठी. रक्कम यूएई दिरहॅम (AED) मध्ये लिहा.",
      value: "मालाची किंमत",
      freight: "समुद्री भाडे",
      insurance: "विमा",
      optional: "असल्यास",
      cepa: "CEPA सर्टिफिकेट ऑफ ओरिजिन (भारतात बनलेला)",
      cepaNote: "त्यामुळे बहुतेक भारतीय मालावर 0% सीमाशुल्क लागते, पण सर्व मालावर नाही. एजंट तुमच्या मालासाठी तपासू शकतो.",
      empty: "सीमाशुल्क आणि VAT पाहण्यासाठी मालाची किंमत लिहा.",
      cif: "CIF किंमत (माल, भाडे आणि विमा)",
      duty: "सीमाशुल्क",
      vat: "VAT",
      pay: "भरायचे सीमाशुल्क आणि VAT",
      total: "एकूण खर्च (लँडेड कॉस्ट)",
      inr: "रुपयांत",
      noInr: "आजचा दिरहॅमचा दर आलेला नाही, म्हणून रुपयांतील रक्कम दाखवलेली नाही.",
      extra: "यात धरलेले नाही: क्लिअरिंग एजंटची फी, बंदर आणि डिलिव्हरी ऑर्डरचे शुल्क, आणि दुबई कस्टम्सची स्वतःची फी. VAT नोंदणी असलेल्या व्यवसायाला VAT सहसा परत मिळतो.",
    },
    freight: {
      title: "तुमच्या मालाचे समुद्री भाडे",
      line: "न्हावा शेवाहून या आठवड्याचे भाडे अमेरिकी डॉलरमध्ये, बंदर ते बंदर, कार्यालयाने लिहिल्याप्रमाणे.",
      route: "कुठपर्यंत",
      size: "कंटेनर",
      count: "किती कंटेनर",
      less: "एक कमी",
      more: "एक जास्त",
      empty: "किती कंटेनर ते लिहा.",
      perBox: "एका कंटेनरचे भाडे",
      total: "समुद्री भाडे",
      inr: "रुपयांत",
      noInr: "आजचा डॉलरचा दर आलेला नाही, म्हणून रुपयांतील रक्कम दाखवलेली नाही.",
      noDesk: "या आठवड्याचे भाडे अजून आलेले नाहीत. काही दिवसांनी पुन्हा पाहा.",
      noRate: "या बंदराचे आणि कंटेनरचे या आठवड्याचे भाडे अजून आलेले नाही.",
      extra: "फक्त बंदर ते बंदर. THC, कागदपत्रे (B/L, D/O) आणि दोन्ही बाजूंचे स्थानिक शुल्क वेगळे, आणि सीमाशुल्क व करसुद्धा.",
      asOf: (d) => `${d} च्या आठवड्याचे भाडे.`,
    },
    map: {
      title: "न्हावा शेवाहून मार्ग",
      line: "समुद्रातले दिवस, बंदर ते बंदर. आखाताकडची जहाजे होर्मुझच्या सामुद्रधुनीतून जातात; जेद्दाची जहाजे ओमानला वळसा घालून, एडनच्या आखातातून आणि बाब-अल-मंदेबमधून तांबड्या समुद्रात वर जातात.",
      aria: "न्हावा शेवाहून आखाती बंदरे आणि जेद्दापर्यंतच्या समुद्री मार्गांचा नकाशा, समुद्रातल्या दिवसांसह",
      from: "न्हावा शेवा",
      days: (a, b) => `${a}–${b} दिवस`,
      arabianSea: "अरबी समुद्र",
      redSea: "तांबडा समुद्र",
      hormuz: "होर्मुझ",
      mandeb: "बाब-अल-मंदेब",
      pick: "मार्ग पाहण्यासाठी बंदरावर टॅप करा.",
      note: "हे साधे चित्र आहे, समुद्री नकाशा नाही. अनेक जहाजे वाटेत जेबेल अली किंवा दम्माम येथे थांबतात, आणि तांबड्या समुद्रातील अडचणींमुळे जेद्दाचा मार्ग बदलू शकतो.",
    },
    boxes: {
      title: "तिन्ही कंटेनर, एकाच प्रमाणात",
      line: "आतली मापे, सर्व एकाच प्रमाणात काढलेली.",
      lwh: "लांबी × रुंदी × उंची",
      space: "जागा",
      payload: "जास्तीत जास्त वजन",
    },
  },

  ur: {
    title: "شپنگ کے حساب",
    line: "ایک کنٹینر میں کتنے ڈبے آئیں گے، دبئی کسٹم کتنا لے گا، اور اس ہفتے آپ کے سامان کا سمندری کرایہ۔ آپ جو لکھتے ہیں وہ کہیں بھیجا نہیں جاتا۔",
    about: "تقریباً",
    units: { cm: "سینٹی میٹر", kg: "کلو", m: "میٹر", m3: "مکعب میٹر" },
    box: { c20: "20 فٹ", c40: "40 فٹ", hc40: "40 فٹ ہائی کیوب" },
    fit: {
      title: "کنٹینر میں کتنے ڈبے آئیں گے؟",
      line: "ایک ڈبے کا باہر کا ناپ لکھیے۔ ڈبے کس رخ رکھنے سے سب سے زیادہ آئیں گے، یہ حساب یہیں ہو جاتا ہے۔",
      length: "لمبائی",
      width: "چوڑائی",
      height: "اونچائی",
      weight: "ایک ڈبے کا وزن",
      optional: "معلوم ہو تو",
      empty: "کتنے آئیں گے یہ دیکھنے کے لیے ایک ڈبے کی لمبائی، چوڑائی اور اونچائی لکھیے۔",
      boxes: "ڈبے",
      none: "ڈبا اس کنٹینر کے لیے بہت بڑا ہے۔",
      layout: "لمبائی × چوڑائی × اونچائی میں",
      used: "کتنی جگہ بھری",
      weightTotal: "ڈبوں کا وزن",
      over: "بہت بھاری: ڈبوں کا وزن اس کنٹینر کی حد سے زیادہ ہے۔",
      payload: "زیادہ سے زیادہ وزن (پے لوڈ)",
      maxByWeight: "وزن کے حساب سے ڈبے",
      note: "یہ عام اندرونی ناپ اور وزن ہیں؛ ہر شپنگ لائن کے تھوڑے الگ ہوتے ہیں۔ اصل لوڈنگ میں تھوڑا کم آتا ہے: بیچ کی جگہ، پیلیٹ اور دروازے کی وجہ سے۔ بکنگ سے پہلے لائن یا فارورڈر سے پوچھ لیجیے۔",
    },
    dubai: {
      title: "دبئی: ڈیوٹی، VAT اور کل لاگت",
      line: "بھارت سے آئے سامان کے لیے، جو دبئی میں کلیئر ہوتا ہے۔ رقم یو اے ای درہم (AED) میں لکھیے۔",
      value: "سامان کی قیمت",
      freight: "سمندری کرایہ",
      insurance: "بیمہ",
      optional: "ہو تو",
      cepa: "CEPA سرٹیفکیٹ آف اوریجن (بھارت میں بنا)",
      cepaNote: "اس سے زیادہ تر بھارتی سامان پر کسٹم ڈیوٹی 0% لگتی ہے، مگر ہر سامان پر نہیں۔ ایجنٹ آپ کے سامان کے لیے جانچ سکتا ہے۔",
      empty: "ڈیوٹی اور VAT دیکھنے کے لیے سامان کی قیمت لکھیے۔",
      cif: "CIF قیمت (سامان، کرایہ اور بیمہ)",
      duty: "کسٹم ڈیوٹی",
      vat: "VAT",
      pay: "ڈیوٹی اور VAT ادا کرنا ہے",
      total: "کل لاگت (لینڈڈ کاسٹ)",
      inr: "روپے میں",
      noInr: "آج کا درہم کا ریٹ نہیں آیا، اس لیے روپے میں رقم نہیں دکھائی۔",
      extra: "اس میں شامل نہیں: کلیئرنگ ایجنٹ کی فیس، بندرگاہ اور ڈیلیوری آرڈر کے چارج، اور دبئی کسٹمز کی اپنی فیس۔ VAT میں رجسٹرڈ کاروبار کو VAT عام طور پر واپس مل جاتا ہے۔",
    },
    freight: {
      title: "آپ کے سامان کا سمندری کرایہ",
      line: "نھاوا شیوا سے اس ہفتے کا کرایہ امریکی ڈالر میں، بندرگاہ سے بندرگاہ، جیسا دفتر نے لکھا ہے۔",
      route: "کہاں تک",
      size: "کنٹینر",
      count: "کتنے کنٹینر",
      less: "ایک کم",
      more: "ایک زیادہ",
      empty: "کتنے کنٹینر، یہ لکھیے۔",
      perBox: "ایک کنٹینر کا کرایہ",
      total: "سمندری کرایہ",
      inr: "روپے میں",
      noInr: "آج کا امریکی ڈالر کا ریٹ نہیں آیا، اس لیے روپے میں رقم نہیں دکھائی۔",
      noDesk: "اس ہفتے کے کرائے ابھی نہیں آئے۔ کچھ دن میں پھر دیکھیے۔",
      noRate: "اس بندرگاہ اور کنٹینر کا اس ہفتے کا کرایہ ابھی نہیں آیا۔",
      extra: "صرف بندرگاہ سے بندرگاہ۔ THC، کاغذات (B/L، D/O) اور دونوں طرف کے لوکل چارج الگ، اور ڈیوٹی اور ٹیکس بھی۔",
      asOf: (d) => `${d} والے ہفتے کے کرائے۔`,
    },
    map: {
      title: "نھاوا شیوا سے راستے",
      line: "سمندر میں دن، بندرگاہ سے بندرگاہ۔ خلیج کے جہاز آبنائے ہرمز سے گزرتے ہیں؛ جدہ کے جہاز عمان کے نیچے سے گھوم کر، خلیج عدن اور باب المندب سے ہوتے ہوئے بحیرہ احمر میں اوپر جاتے ہیں۔",
      aria: "نھاوا شیوا سے خلیجی بندرگاہوں اور جدہ تک سمندری راستوں کا نقشہ، سمندر میں دنوں کے ساتھ",
      from: "نھاوا شیوا",
      days: (a, b) => `${a} سے ${b} دن`,
      arabianSea: "بحیرہ عرب",
      redSea: "بحیرہ احمر",
      hormuz: "ہرمز",
      mandeb: "باب المندب",
      pick: "راستہ دیکھنے کے لیے بندرگاہ پر ٹیپ کیجیے۔",
      note: "یہ سیدھی سادی تصویر ہے، سمندری نقشہ نہیں۔ کئی جہاز راستے میں جبل علی یا دمام رکتے ہیں، اور بحیرہ احمر میں گڑبڑ سے جدہ کا راستہ بدل سکتا ہے۔",
    },
    boxes: {
      title: "تینوں کنٹینر، ایک ہی پیمانے پر",
      line: "اندرونی ناپ، سب ایک ہی پیمانے پر بنے۔",
      lwh: "لمبائی × چوڑائی × اونچائی",
      space: "جگہ",
      payload: "زیادہ سے زیادہ وزن",
    },
  },
  ar: {
    title: "أدوات الشحن",
    line: "احسب كم صندوقًا تتسع له الحاوية، وكم ستأخذ جمارك دبي، وأجرة الشحن البحري لحمولتك هذا الأسبوع. لا يُرسَل أي شيء تكتبه إلى أي مكان.",
    about: "حوالي",
    units: { cm: "سم", kg: "كغ", m: "م", m3: "م³" },
    box: { c20: "20 قدمًا", c40: "40 قدمًا", hc40: "40 قدمًا هاي كيوب" },
    fit: {
      title: "كم صندوقًا تتسع له الحاوية؟",
      line: "اكتب المقاس الخارجي لصندوق واحد. أفضل طريقة لتدوير الصناديق تُحسب لك.",
      length: "الطول",
      width: "العرض",
      height: "الارتفاع",
      weight: "وزن صندوق واحد",
      optional: "إن كنت تعرفه",
      empty: "اكتب طول صندوق واحد وعرضه وارتفاعه لترى كم صندوقًا يدخل.",
      boxes: "صندوق",
      none: "الصندوق كبير جدًا على هذه الحاوية.",
      layout: "على الطول × العرض × الارتفاع",
      used: "المساحة المستخدمة",
      weightTotal: "وزن الصناديق",
      over: "ثقيل جدًا: وزن الصناديق أكثر مما تحمله هذه الحاوية.",
      payload: "أقصى حمولة (payload)",
      maxByWeight: "الصناديق حسب الوزن",
      note: "هذه مقاسات داخلية وحمولات معتادة؛ وتختلف أرقام كل خط شحن قليلًا. والتحميل الفعلي يتسع لأقل بقليل، بسبب الفراغات والمنصات (البالِتات) والباب. اسأل خط الشحن أو وكيل الشحن قبل الحجز.",
    },
    dubai: {
      title: "دبي: الرسوم الجمركية وVAT والتكلفة الكاملة",
      line: "للبضائع القادمة من الهند والمُخلَّصة في دبي. اكتب المبالغ بالدرهم الإماراتي (AED).",
      value: "قيمة البضائع",
      freight: "أجرة الشحن البحري",
      insurance: "التأمين",
      optional: "إن وُجد",
      cepa: "شهادة منشأ CEPA (صُنع في الهند)",
      cepaNote: "بها تدفع معظم البضائع الهندية رسومًا جمركية 0%، لكن ليست كل البضائع مؤهلة. يمكن لوكيلك أن يتحقق من بضائعك.",
      empty: "اكتب قيمة البضائع لترى الرسوم الجمركية وVAT.",
      cif: "قيمة CIF (البضائع والشحن والتأمين)",
      duty: "الرسوم الجمركية",
      vat: "ضريبة القيمة المضافة (VAT)",
      pay: "الرسوم وVAT المستحقة",
      total: "التكلفة الكاملة عند الوصول",
      inr: "بالروبية",
      noInr: "سعر الدرهم اليوم لم يصل بعد، لذلك لا يظهر المبلغ بالروبية.",
      extra: "غير محسوب هنا: أجرة وكيل التخليص، ورسوم الميناء وأمر التسليم (Delivery Order)، ورسوم جمارك دبي نفسها. والشركة المسجلة في VAT تسترد VAT عادةً.",
    },
    freight: {
      title: "أجرة الشحن البحري لحمولتك",
      line: "أجرة هذا الأسبوع من نهافا شيفا بالدولار الأمريكي، من ميناء إلى ميناء، كما كتبها المكتب.",
      route: "إلى",
      size: "الحاوية",
      count: "كم حاوية",
      less: "واحدة أقل",
      more: "واحدة أكثر",
      empty: "اكتب عدد الحاويات.",
      perBox: "أجرة حاوية واحدة",
      total: "أجرة الشحن البحري",
      inr: "بالروبية",
      noInr: "سعر الدولار اليوم لم يصل بعد، لذلك لا يظهر المبلغ بالروبية.",
      noDesk: "أسعار الشحن لهذا الأسبوع لم تصل بعد. انظر مرة أخرى بعد أيام.",
      noRate: "سعر هذا الأسبوع لهذا الميناء وهذه الحاوية لم يصل بعد.",
      extra: "من ميناء إلى ميناء فقط. رسوم THC والأوراق (B/L، D/O) والرسوم المحلية في الطرفين إضافية، وكذلك الرسوم الجمركية والضرائب.",
      asOf: (d) => `أسعار أسبوع ${d}.`,
    },
    map: {
      title: "الطرق من نهافا شيفا",
      line: "أيام في البحر، من ميناء إلى ميناء. سفن الخليج تمر عبر مضيق هرمز؛ وسفن جدة تدور حول عُمان، وتمر بخليج عدن وباب المندب، ثم تصعد في البحر الأحمر.",
      aria: "خريطة الطرق البحرية من نهافا شيفا إلى موانئ الخليج وجدة، مع أيام الإبحار",
      from: "نهافا شيفا",
      days: (a, b) => `من ${a} إلى ${b} ${b <= 10 ? "أيام" : "يومًا"}`,
      arabianSea: "بحر العرب",
      redSea: "البحر الأحمر",
      hormuz: "هرمز",
      mandeb: "باب المندب",
      pick: "اضغط على ميناء لترى طريقه.",
      note: "رسم بسيط، وليس خريطة بحرية. كثير من السفن تتوقف في جبل علي أو الدمام في الطريق، والاضطرابات في البحر الأحمر قد تغيّر طريق جدة.",
    },
    boxes: {
      title: "الحاويات الثلاث، بمقياس واحد",
      line: "المقاسات الداخلية، وكلها مرسومة بالمقياس نفسه.",
      lwh: "الطول × العرض × الارتفاع",
      space: "المساحة",
      payload: "أقصى حمولة",
    },
  },
};
