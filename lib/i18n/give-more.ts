import type { Lang } from "@/lib/lang";

/**
 * The rest of the Donate page in the five languages: the three funds, how
 * Zakat is given out, how a request is decided, the five heads, and what
 * happens after a gift. The English is the page's own.
 */

type Fund = { title: string; sub: string; line: string; figure: (n: number) => string; label: (x: { year: string; students: string }) => string };

export interface GiveMore {
  funds: { zakat: Fund; donation: Fund; development: Fund };
  zakatP1: (n: number) => string;
  zakatP2: string;
  steps: [string, string][];
  askHelp: string;
  heads: { title: string; sub: string; line: string }[];
  after: { title: string; sub: string; line: string }[];
  whereWent: string;
  upi: { open: (app: string) => string; pay: (app: string) => string; hint: string };
}

/** An Arabic count: 1 and 2 as words, 3-10 with the plural, 11-99 with the singular, else the plain singular. */
const arCount = (n: number, [one, two, few, many, sing]: [string, string, string, string, string]) => {
  const r = n % 100;
  return n === 1 ? one : n === 2 ? two : r >= 3 && r <= 10 ? `${n} ${few}` : r >= 11 ? `${n} ${many}` : `${n} ${sing}`;
};
const arFamilies = (n: number) => arCount(n, ["أسرة واحدة", "أسرتان", "أسر", "أسرة", "أسرة"]);

export const GIVE_MORE: Record<Lang, GiveMore> = {
  en: {
    funds: {
      zakat: {
        title: "Zakat",
        sub: "Zakat",
        line: "Collected every year in Ramadan from Pewe's people at home and abroad, and given to families in the village who qualify: medical bills, school and college fees, monthly help, a livelihood, an emergency.",
        figure: (n) => `${n} families`,
        label: ({ year, students }) => `on monthly aid in ${year}, paid to their own bank account, and ${students} students' school and college fees`,
      },
      donation: {
        title: "Donation",
        sub: "Atiya, daan",
        line: "Help that Zakat's rules do not cover, and the Society's own running costs. Given at any time of year, by anyone, for any amount.",
        figure: () => "Any time",
        label: () => "of the year, from anyone in India",
      },
      development: {
        title: "Village Work",
        sub: "Gaon ke kaam",
        line: "Water tanks and pipelines, roads, street lights, wells and boundary walls. The works the village needs and nobody else will do.",
        figure: (n) => `${n} works`,
        label: () => "since 2016, from the water scheme to the wells, paid for out of this fund",
      },
    },
    zakatP1: (n) => `Zakat is given out under five heads, and goes straight to the family or to whoever they owe. Right now ${n} households receive a monthly stipend, paid by bank transfer to their own account. Fees go to the school or college. Hospital bills go to the hospital.`,
    zakatP2: "Every rupee is receipted and audited. The names of the families helped, and their circumstances, are never made public.",
    steps: [
      ["The family speaks to any committee member or the office.", "For a hospital bill, the patient must be admitted and the bill in hand."],
      ["The Zakat Committee decides", "on the need and the bill, after genuine verification. All help is subject to its approval. The committee sees a code, not a name: only the Accountant and the Head of the Zakat Committee know who the family is."],
      ["The money is paid", "to the hospital, the school, or the household's own bank account, and the payment is shown in the accounts."],
    ],
    askHelp: "Ask for help",
    heads: [
      { title: "Medical", sub: "Ilaaj", line: "Treatment, surgery, medicines and travel to hospital." },
      { title: "Monthly stipend", sub: "Maheena", line: "Paid straight to the household's bank account, reviewed every year." },
      { title: "Education", sub: "Padhai", line: "School fees, books, hostel, and courses that lead to work." },
      { title: "Livelihood", sub: "Rozgaar", line: "The one-time cost of earning again: nets, a cart, tools." },
      { title: "Emergency", sub: "Aafat", line: "Fire, a house collapse, or the sudden loss of the earning member." },
    ],
    after: [
      { title: "Receipts", sub: "Raseed", line: "Every gift gets a numbered receipt on the Society's letterhead, sent on WhatsApp. Members also see every receipt and a running passbook in their portal, and can ask for a statement for any period." },
      { title: "Zakat in Ramadan", sub: "Ramzan ki Zakat", line: "The Zakat collection runs through Ramadan each year, and the members' portal shows it as it comes in: what is in the bank, what has been promised, and from where." },
      { title: "Your name", sub: "Aapka naam", line: "A member's gift shows to other members with their name or without it: they tick the box. Nothing a person gives is ever shown on this public website." },
    ],
    whereWent: "Where the money went →",
    upi: { open: (a) => `Open ${a}`, pay: (a) => `Pay with ${a}`, hint: "Opens the app on your phone. Pay to PSWS\u2019s account above, then send the screenshot on WhatsApp." },
  },
  hn: {
    funds: {
      zakat: {
        title: "Zakat",
        sub: "Zakat",
        line: "Har saal Ramzan mein Pewe ke logon se, gaon mein aur bahar, ikattha hoti hai, aur gaon ke haqdaar gharon ko di jaati hai: ilaaj ke bill, school aur college ki fees, mahine ki madad, rozgaar, aafat.",
        figure: (n) => `${n} ghar`,
        label: ({ year, students }) => `${year} mein mahine ki madad, unke apne bank khaate mein, aur ${students} bachchon ki school-college fees`,
      },
      donation: {
        title: "Atiya",
        sub: "Daan",
        line: "Woh madad jo Zakat ke usoolon mein nahin aati, aur Society ka apna kharcha. Saal mein kabhi bhi, koi bhi, kitna bhi de sakta hai.",
        figure: () => "Kabhi bhi",
        label: () => "saal mein, India mein kisi se bhi",
      },
      development: {
        title: "Gaon ke kaam",
        sub: "Village Work",
        line: "Paani ki tanki aur pipeline, sadak, street light, kuen aur deewar. Woh kaam jo gaon ko chahiye aur koi aur nahin karta.",
        figure: (n) => `${n} kaam`,
        label: () => "2016 se, paani ki yojana se kuon tak, isi fund se",
      },
    },
    zakatP1: (n) => `Zakat paanch kaamon mein di jaati hai, aur seedhe ghar ko ya jisko unhe dena hai usko jaati hai. Abhi ${n} gharon ko mahine ki madad milti hai, unke apne bank khaate mein. Fees school ya college ko jaati hai. Hospital ka bill hospital ko.`,
    zakatP2: "Har rupaye ki raseed banti hai aur audit hota hai. Madad paane waale gharon ke naam aur unke halaat kabhi public nahin kiye jaate.",
    steps: [
      ["Ghar waale kisi bhi committee member ya office se baat karein.", "Hospital ke bill ke liye mareez admit hona chahiye aur bill haath mein."],
      ["Zakat Committee faisla karti hai", "zaroorat aur bill dekh kar, sahi jaanch ke baad. Har madad uski manzoori se hoti hai. Committee ko naam nahin, ek code dikhta hai: sirf Accountant aur Zakat Committee ke Head jaante hain ki ghar kaun sa hai."],
      ["Paisa jaata hai", "hospital, school, ya ghar ke apne bank khaate mein, aur hisaab mein dikhta hai."],
    ],
    askHelp: "Madad maangiye",
    heads: [
      { title: "Ilaaj", sub: "Medical", line: "Ilaaj, operation, dawaiyan aur hospital tak aana-jaana." },
      { title: "Mahine ki madad", sub: "Monthly stipend", line: "Seedhe ghar ke bank khaate mein, har saal dobara dekha jaata hai." },
      { title: "Padhai", sub: "Education", line: "School fees, kitaabein, hostel, aur kaam dilaane waale course." },
      { title: "Rozgaar", sub: "Livelihood", line: "Dobara kamaane ka ek baar ka kharcha: jaal, thela, auzaar." },
      { title: "Aafat", sub: "Emergency", line: "Aag, ghar girna, ya kamaane waale ka achaanak chale jaana." },
    ],
    after: [
      { title: "Raseed", sub: "Receipt", line: "Har daan ki number waali raseed Society ke letterhead par, WhatsApp par aati hai. Members apne portal mein har raseed aur passbook dekh sakte hain, aur kisi bhi samay ka statement maang sakte hain." },
      { title: "Ramzan ki Zakat", sub: "Zakat in Ramadan", line: "Zakat ki wasooli har saal Ramzan bhar chalti hai, aur members ka portal use aate hue dikhata hai: bank mein kitna, kitne ka waada, aur kahan se." },
      { title: "Aapka naam", sub: "Your name", line: "Member ka daan doosre members ko naam ke saath ya bina naam dikhta hai: woh khud chunte hain. Kisi ka diya hua is public website par kabhi nahin dikhta." },
    ],
    whereWent: "Paisa kahan gaya →",
    upi: { open: (a) => `${a} kholiye`, pay: (a) => `${a} se bhejiye`, hint: "Phone mein app khulega. Upar diye PSWS ke khaate mein bhejiye, phir screenshot WhatsApp par bhejiye." },
  },
  hi: {
    funds: {
      zakat: {
        title: "ज़कात",
        sub: "Zakat",
        line: "हर साल रमज़ान में पेवे के लोगों से, गाँव में और बाहर, इकट्ठा होती है, और गाँव के हक़दार घरों को दी जाती है: इलाज के बिल, स्कूल और कॉलेज की फ़ीस, महीने की मदद, रोज़गार, आफ़त।",
        figure: (n) => `${n} घर`,
        label: ({ year, students }) => `${year} में महीने की मदद, उनके अपने बैंक खाते में, और ${students} विद्यार्थियों की स्कूल-कॉलेज फ़ीस`,
      },
      donation: {
        title: "अतिया",
        sub: "दान",
        line: "वह मदद जो ज़कात के नियमों में नहीं आती, और सोसाइटी का अपना ख़र्च। साल में कभी भी, कोई भी, कितना भी दे सकता है।",
        figure: () => "कभी भी",
        label: () => "साल में, भारत में किसी से भी",
      },
      development: {
        title: "गाँव के काम",
        sub: "Village Work",
        line: "पानी की टंकी और पाइपलाइन, सड़क, स्ट्रीट लाइट, कुएँ और दीवारें। वे काम जो गाँव को चाहिए और कोई और नहीं करता।",
        figure: (n) => `${n} काम`,
        label: () => "2016 से, पानी की योजना से कुओं तक, इसी फ़ंड से",
      },
    },
    zakatP1: (n) => `ज़कात पाँच मदों में दी जाती है, और सीधे परिवार को या जिसको उन्हें देना है उसको जाती है। अभी ${n} घरों को महीने की मदद मिलती है, उनके अपने बैंक खाते में। फ़ीस स्कूल या कॉलेज को जाती है। अस्पताल का बिल अस्पताल को।`,
    zakatP2: "हर रुपये की रसीद बनती है और ऑडिट होता है। मदद पाने वाले परिवारों के नाम और उनके हालात कभी सार्वजनिक नहीं किए जाते।",
    steps: [
      ["परिवार किसी भी कमेटी सदस्य या दफ़्तर से बात करे।", "अस्पताल के बिल के लिए मरीज़ भर्ती होना चाहिए और बिल हाथ में।"],
      ["ज़कात कमेटी फ़ैसला करती है", "ज़रूरत और बिल देखकर, सही जाँच के बाद। हर मदद उसकी मंज़ूरी से होती है। कमेटी को नाम नहीं, एक कोड दिखता है: सिर्फ़ अकाउंटेंट और ज़कात कमेटी के प्रमुख जानते हैं कि परिवार कौन है।"],
      ["पैसा जाता है", "अस्पताल, स्कूल, या घर के अपने बैंक खाते में, और हिसाब में दिखता है।"],
    ],
    askHelp: "मदद माँगिए",
    heads: [
      { title: "इलाज", sub: "Medical", line: "इलाज, ऑपरेशन, दवाइयाँ और अस्पताल तक आना-जाना।" },
      { title: "महीने की मदद", sub: "Monthly stipend", line: "सीधे घर के बैंक खाते में, हर साल दोबारा देखी जाती है।" },
      { title: "पढ़ाई", sub: "Education", line: "स्कूल फ़ीस, किताबें, हॉस्टल, और काम दिलाने वाले कोर्स।" },
      { title: "रोज़गार", sub: "Livelihood", line: "फिर से कमाने का एक बार का ख़र्च: जाल, ठेला, औज़ार।" },
      { title: "आफ़त", sub: "Emergency", line: "आग, घर गिरना, या कमाने वाले का अचानक चले जाना।" },
    ],
    after: [
      { title: "रसीद", sub: "Receipt", line: "हर दान की नंबर वाली रसीद सोसाइटी के लेटरहेड पर, व्हाट्सएप पर आती है। सदस्य अपने पोर्टल में हर रसीद और पासबुक देख सकते हैं, और किसी भी अवधि का स्टेटमेंट माँग सकते हैं।" },
      { title: "रमज़ान की ज़कात", sub: "Zakat in Ramadan", line: "ज़कात की वसूली हर साल पूरे रमज़ान चलती है, और सदस्यों का पोर्टल उसे आते हुए दिखाता है: बैंक में कितना, कितने का वादा, और कहाँ से।" },
      { title: "आपका नाम", sub: "Your name", line: "सदस्य का दान दूसरे सदस्यों को नाम के साथ या बिना नाम दिखता है: वे ख़ुद चुनते हैं। किसी का दिया हुआ इस सार्वजनिक वेबसाइट पर कभी नहीं दिखता।" },
    ],
    whereWent: "पैसा कहाँ गया →",
    upi: { open: (a) => `${a} खोलिए`, pay: (a) => `${a} से भेजिए`, hint: "फ़ोन में ऐप खुलेगा। ऊपर दिए PSWS के खाते में भेजिए, फिर स्क्रीनशॉट व्हाट्सएप पर भेजिए।" },
  },
  mr: {
    funds: {
      zakat: {
        title: "जकात",
        sub: "Zakat",
        line: "दरवर्षी रमजानमध्ये पेवेच्या लोकांकडून, गावात आणि बाहेर, जमा होते, आणि गावातील पात्र कुटुंबांना दिली जाते: उपचाराची बिले, शाळा व कॉलेजची फी, मासिक मदत, रोजगार, आपत्ती.",
        figure: (n) => `${n} कुटुंबे`,
        label: ({ year, students }) => `${year} मध्ये मासिक मदत, त्यांच्या स्वतःच्या बँक खात्यात, आणि ${students} विद्यार्थ्यांची शाळा-कॉलेज फी`,
      },
      donation: {
        title: "देणगी",
        sub: "दान",
        line: "जी मदत जकातच्या नियमांत बसत नाही, आणि संस्थेचा स्वतःचा खर्च. वर्षात कधीही, कोणीही, कितीही देऊ शकतो.",
        figure: () => "कधीही",
        label: () => "वर्षात, भारतातील कोणाकडूनही",
      },
      development: {
        title: "गावची कामे",
        sub: "Village Work",
        line: "पाण्याची टाकी आणि पाइपलाइन, रस्ते, पथदिवे, विहिरी आणि संरक्षक भिंती. गावाला हवी असलेली आणि दुसरे कोणी न करणारी कामे.",
        figure: (n) => `${n} कामे`,
        label: () => "2016 पासून, पाणी योजनेपासून विहिरींपर्यंत, याच निधीतून",
      },
    },
    zakatP1: (n) => `जकात पाच प्रकारांत दिली जाते, आणि थेट कुटुंबाला किंवा ज्याचे देणे आहे त्याला जाते. सध्या ${n} कुटुंबांना मासिक मदत मिळते, त्यांच्या स्वतःच्या बँक खात्यात. फी शाळा किंवा कॉलेजला जाते. रुग्णालयाचे बिल रुग्णालयाला.`,
    zakatP2: "प्रत्येक रुपयाची पावती होते आणि ऑडिट होते. मदत मिळालेल्या कुटुंबांची नावे आणि त्यांची परिस्थिती कधीही जाहीर केली जात नाही.",
    steps: [
      ["कुटुंबाने कोणत्याही समिती सदस्याशी किंवा कार्यालयाशी बोलावे.", "रुग्णालयाच्या बिलासाठी रुग्ण दाखल असावा आणि बिल हातात असावे."],
      ["जकात समिती निर्णय घेते", "गरज आणि बिल पाहून, योग्य पडताळणीनंतर. प्रत्येक मदत तिच्या मंजुरीनेच होते. समितीला नाव नाही, एक कोड दिसतो: फक्त अकाउंटंट आणि जकात समितीचे प्रमुख कुटुंब कोणते हे जाणतात."],
      ["पैसे जातात", "रुग्णालय, शाळा, किंवा घराच्या स्वतःच्या बँक खात्यात, आणि हिशोबात दिसतात."],
    ],
    askHelp: "मदत मागा",
    heads: [
      { title: "उपचार", sub: "Medical", line: "उपचार, शस्त्रक्रिया, औषधे आणि रुग्णालयापर्यंतचा प्रवास." },
      { title: "मासिक मदत", sub: "Monthly stipend", line: "थेट घराच्या बँक खात्यात, दरवर्षी पुन्हा तपासली जाते." },
      { title: "शिक्षण", sub: "Education", line: "शाळेची फी, पुस्तके, वसतिगृह, आणि रोजगार देणारे अभ्यासक्रम." },
      { title: "रोजगार", sub: "Livelihood", line: "पुन्हा कमावण्याचा एकदाचा खर्च: जाळी, गाडी, अवजारे." },
      { title: "आपत्ती", sub: "Emergency", line: "आग, घर कोसळणे, किंवा कमावत्या व्यक्तीचे अचानक जाणे." },
    ],
    after: [
      { title: "पावती", sub: "Receipt", line: "प्रत्येक देणगीची क्रमांक असलेली पावती संस्थेच्या लेटरहेडवर, व्हॉट्सॲपवर येते. सदस्यांना पोर्टलमध्ये प्रत्येक पावती आणि पासबुक दिसते, आणि कोणत्याही काळाचे स्टेटमेंट मागता येते." },
      { title: "रमजानची जकात", sub: "Zakat in Ramadan", line: "जकात संकलन दरवर्षी संपूर्ण रमजानमध्ये चालते, आणि सदस्यांचे पोर्टल ते येत असताना दाखवते: बँकेत किती, किती देण्याचे वचन, आणि कुठून." },
      { title: "तुमचे नाव", sub: "Your name", line: "सदस्याची देणगी इतर सदस्यांना नावासह किंवा नावाशिवाय दिसते: ते स्वतः निवडतात. कोणी दिलेले काहीही या सार्वजनिक वेबसाइटवर कधीच दिसत नाही." },
    ],
    whereWent: "पैसे कुठे गेले →",
    upi: { open: (a) => `${a} उघडा`, pay: (a) => `${a} ने पाठवा`, hint: "फोनमध्ये ॲप उघडेल. वर दिलेल्या PSWS च्या खात्यात पाठवा, मग स्क्रीनशॉट व्हॉट्सॲपवर पाठवा." },
  },
  ur: {
    funds: {
      zakat: {
        title: "زکوٰۃ",
        sub: "Zakat",
        line: "ہر سال رمضان میں پیوے کے لوگوں سے، گاؤں میں اور باہر، جمع ہوتی ہے، اور گاؤں کے مستحق گھروں کو دی جاتی ہے: علاج کے بل، اسکول اور کالج کی فیس، ماہانہ مدد، روزگار، آفت۔",
        figure: (n) => `${n} گھر`,
        label: ({ year, students }) => `${year} میں ماہانہ مدد، ان کے اپنے بینک کھاتے میں، اور ${students} طلبہ کی اسکول کالج فیس`,
      },
      donation: {
        title: "عطیہ",
        sub: "دان",
        line: "وہ مدد جو زکوٰۃ کے اصولوں میں نہیں آتی، اور سوسائٹی کا اپنا خرچ۔ سال میں کبھی بھی، کوئی بھی، کتنا بھی دے سکتا ہے۔",
        figure: () => "کبھی بھی",
        label: () => "سال میں، بھارت میں کسی سے بھی",
      },
      development: {
        title: "گاؤں کے کام",
        sub: "Village Work",
        line: "پانی کی ٹنکی اور پائپ لائن، سڑک، اسٹریٹ لائٹ، کنویں اور دیواریں۔ وہ کام جو گاؤں کو چاہیے اور کوئی اور نہیں کرتا۔",
        figure: (n) => `${n} کام`,
        label: () => "2016 سے، پانی کی اسکیم سے کنووں تک، اسی فنڈ سے",
      },
    },
    zakatP1: (n) => `زکوٰۃ پانچ مدوں میں دی جاتی ہے، اور سیدھے خاندان کو یا جس کا انہیں دینا ہے اس کو جاتی ہے۔ ابھی ${n} گھروں کو ماہانہ مدد ملتی ہے، ان کے اپنے بینک کھاتے میں۔ فیس اسکول یا کالج کو جاتی ہے۔ ہسپتال کا بل ہسپتال کو۔`,
    zakatP2: "ہر روپے کی رسید بنتی ہے اور آڈٹ ہوتا ہے۔ مدد پانے والے خاندانوں کے نام اور ان کے حالات کبھی عام نہیں کیے جاتے۔",
    steps: [
      ["خاندان کسی بھی کمیٹی ممبر یا دفتر سے بات کرے۔", "ہسپتال کے بل کے لیے مریض داخل ہونا چاہیے اور بل ہاتھ میں۔"],
      ["زکوٰۃ کمیٹی فیصلہ کرتی ہے", "ضرورت اور بل دیکھ کر، صحیح جانچ کے بعد۔ ہر مدد اس کی منظوری سے ہوتی ہے۔ کمیٹی کو نام نہیں، ایک کوڈ دکھتا ہے: صرف اکاؤنٹنٹ اور زکوٰۃ کمیٹی کے سربراہ جانتے ہیں کہ خاندان کون سا ہے۔"],
      ["رقم جاتی ہے", "ہسپتال، اسکول، یا گھر کے اپنے بینک کھاتے میں، اور حساب میں دکھتی ہے۔"],
    ],
    askHelp: "مدد مانگیں",
    heads: [
      { title: "علاج", sub: "Medical", line: "علاج، آپریشن، دوائیں اور ہسپتال تک آنا جانا۔" },
      { title: "ماہانہ مدد", sub: "Monthly stipend", line: "سیدھے گھر کے بینک کھاتے میں، ہر سال دوبارہ دیکھی جاتی ہے۔" },
      { title: "تعلیم", sub: "Education", line: "اسکول فیس، کتابیں، ہاسٹل، اور روزگار دلانے والے کورس۔" },
      { title: "روزگار", sub: "Livelihood", line: "دوبارہ کمانے کا ایک بار کا خرچ: جال، ٹھیلا، اوزار۔" },
      { title: "آفت", sub: "Emergency", line: "آگ، گھر گرنا، یا کمانے والے کا اچانک چلے جانا۔" },
    ],
    after: [
      { title: "رسید", sub: "Receipt", line: "ہر عطیے کی نمبر والی رسید سوسائٹی کے لیٹر ہیڈ پر، واٹس ایپ پر آتی ہے۔ ممبر اپنے پورٹل میں ہر رسید اور پاس بک دیکھ سکتے ہیں، اور کسی بھی مدت کا اسٹیٹمنٹ مانگ سکتے ہیں۔" },
      { title: "رمضان کی زکوٰۃ", sub: "Zakat in Ramadan", line: "زکوٰۃ کی وصولی ہر سال پورے رمضان چلتی ہے، اور ممبروں کا پورٹل اسے آتے ہوئے دکھاتا ہے: بینک میں کتنا، کتنے کا وعدہ، اور کہاں سے۔" },
      { title: "آپ کا نام", sub: "Your name", line: "ممبر کا عطیہ دوسرے ممبروں کو نام کے ساتھ یا بغیر نام دکھتا ہے: وہ خود چنتے ہیں۔ کسی کا دیا ہوا اس عوامی ویب سائٹ پر کبھی نہیں دکھتا۔" },
    ],
    whereWent: "رقم کہاں گئی ←",
    upi: { open: (a) => `${a} کھولیے`, pay: (a) => `${a} سے بھیجیے`, hint: "فون میں ایپ کھلے گی۔ اوپر دیے PSWS کے کھاتے میں بھیجیے، پھر اسکرین شاٹ واٹس ایپ پر بھیجیے۔" },
  },
  ar: {
    funds: {
      zakat: {
        title: "الزكاة",
        sub: "Zakat",
        line: "تُجمع كل عام في رمضان من أهل بيوي في القرية وخارجها، وتُعطى لأسر القرية المستحقة: فواتير العلاج، رسوم المدارس والكليات، مساعدة شهرية، مصدر رزق، حالة طارئة.",
        figure: (n) => arFamilies(n),
        label: ({ year, students }) => `تتلقى مساعدة شهرية في ${year}، تُدفع إلى حسابها المصرفي، ورسوم المدارس والكليات لعدد ${students} من الطلاب`,
      },
      donation: {
        title: "التبرع",
        sub: "عطية",
        line: "مساعدة لا تشملها أحكام الزكاة، ومصاريف تشغيل الجمعية نفسها. يُعطى في أي وقت من السنة، من أي شخص، بأي مبلغ.",
        figure: () => "في أي وقت",
        label: () => "من السنة، من أي شخص في الهند",
      },
      development: {
        title: "أعمال القرية",
        sub: "Village Work",
        line: "خزانات المياه وأنابيبها، الطرق، إنارة الشوارع، الآبار والأسوار. الأعمال التي تحتاجها القرية ولا يقوم بها أحد غيرنا.",
        figure: (n) => arCount(n, ["عمل واحد", "عملان", "أعمال", "عملًا", "عمل"]),
        label: () => "منذ 2016، من مشروع المياه إلى الآبار، مدفوعة من هذا الصندوق",
      },
    },
    zakatP1: (n) => `تُوزَّع الزكاة على خمسة أبواب، وتذهب مباشرة إلى الأسرة أو إلى من لهم دَين عليها. حاليًا تتلقى ${arFamilies(n)} مساعدة شهرية، تُحوَّل إلى حسابها المصرفي. الرسوم تذهب إلى المدرسة أو الكلية. وفواتير المستشفى تذهب إلى المستشفى.`,
    zakatP2: "كل روبية لها إيصال وتخضع للتدقيق. أسماء الأسر التي تُساعَد وظروفها لا تُعلن أبدًا.",
    steps: [
      ["تتحدث الأسرة إلى أي عضو في اللجنة أو إلى المكتب.", "لفاتورة المستشفى، يجب أن يكون المريض منوَّمًا والفاتورة في اليد."],
      ["لجنة الزكاة تقرر", "بحسب الحاجة والفاتورة، بعد تحقق صادق. كل مساعدة تخضع لموافقتها. ترى اللجنة رمزًا لا اسمًا: المحاسب ورئيس لجنة الزكاة وحدهما يعرفان من هي الأسرة."],
      ["يُدفع المبلغ", "إلى المستشفى، أو المدرسة، أو الحساب المصرفي للأسرة نفسها، ويظهر الدفع في الحسابات."],
    ],
    askHelp: "اطلب المساعدة",
    heads: [
      { title: "العلاج", sub: "Medical", line: "العلاج، العمليات، الأدوية والتنقل إلى المستشفى." },
      { title: "راتب شهري", sub: "Monthly stipend", line: "يُدفع مباشرة إلى الحساب المصرفي للأسرة، ويُراجع كل عام." },
      { title: "التعليم", sub: "Education", line: "رسوم المدرسة، الكتب، السكن الطلابي، ودورات تؤدي إلى عمل." },
      { title: "مصدر الرزق", sub: "Livelihood", line: "تكلفة لمرة واحدة للعودة إلى الكسب: شباك صيد، عربة، أدوات." },
      { title: "الطوارئ", sub: "Emergency", line: "حريق، انهيار بيت، أو فقدان المعيل فجأة." },
    ],
    after: [
      { title: "الإيصالات", sub: "Receipt", line: "كل تبرع يحصل على إيصال مرقّم على ورق الجمعية الرسمي، يُرسل على واتساب. ويرى الأعضاء أيضًا كل إيصال ودفتر حساب محدّثًا في بوابتهم، ويمكنهم طلب كشف لأي فترة." },
      { title: "الزكاة في رمضان", sub: "Zakat in Ramadan", line: "يستمر جمع الزكاة طوال رمضان كل عام، وتعرض بوابة الأعضاء ما يصل أولًا بأول: ما في البنك، وما تم التعهد به، ومن أين." },
      { title: "اسمك", sub: "Your name", line: "يظهر تبرع العضو لبقية الأعضاء باسمه أو بدونه: هو من يختار بوضع علامة. لا يُعرض أي شيء يقدّمه أي شخص على هذا الموقع العام أبدًا." },
    ],
    whereWent: "أين ذهب المال ←",
    upi: { open: (a) => `افتح ${a}`, pay: (a) => `ادفع عبر ${a}`, hint: "يفتح التطبيق على هاتفك. ادفع إلى حساب PSWS المذكور أعلاه، ثم أرسل لقطة الشاشة على واتساب." },
  },
};
