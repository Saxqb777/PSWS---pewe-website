import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";

/**
 * The Society's pages in five languages: Donate (its three steps in full),
 * About us, Our work, Accounts and Members (their headings, buttons and
 * guides). Names, figures and the record of works stay as the office keeps them.
 */

type Head = { eyebrow: string; title: string; titleEm: string; lead?: string; guide: Guide; h2: Record<string, string>; buttons?: Record<string, string> };

export interface GiveText extends Head {
  steps: { what: string; pay: string; send: string };
  funds: Record<"zakat" | "donation" | "development", { name: string; line: string }>;
  account: { name: string; bank: string; ac: string; ifsc: string; ask: string };
  sendWa: string;
  /** the sum the Zakat calculator worked out, brought here */
  fromCalc: (amount: string) => string;
  after: string;
  form: string;
  formLine: string;
  rule: string;
  ruleBold: string;
  links: { funds: string; zakat: string; receipt: string; accounts: string; member: string };
}

export const GIVE: Record<Lang, GiveText> = {
  en: {
    eyebrow: "Zakat & Donation · Zakat aur madad",
    title: "Donate",
    titleEm: "in three steps",
    lead: "Payments go straight into PSWS's own bank account. Every donation gets a numbered receipt in your name.",
    h2: { funds: "Three funds", zakat: "How Zakat is used", decided: "How a request is decided", after: "After you donate" },
    steps: { what: "What is it for?", pay: "Pay PSWS", send: "Send the screenshot" },
    funds: {
      zakat: { name: "Zakat", line: "For families in Pewe who qualify: hospital bills, school and college fees, monthly help, a livelihood, an emergency." },
      donation: { name: "Donation", line: "Help that Zakat's rules do not cover, and the Society's running costs. Any time, any amount." },
      development: { name: "Village Work", line: "Water, roads, street lights, wells and walls: the works the village needs." },
    },
    account: { name: "Account name", bank: "Bank", ac: "Current A/C", ifsc: "IFSC", ask: "Ask the office for the account details on WhatsApp, in step 3." },
    sendWa: "Send the screenshot on WhatsApp",
    fromCalc: (a) => `Your Zakat from the calculator: ${a}. Pay this amount to the account below.`,
    after: "With your name. The PSWS Accountant finds it in the bank and sends you a numbered receipt on WhatsApp.",
    form: "Or fill in a short form instead",
    formLine: "Your name, mobile, what it is for, the amount, and the UPI reference from your payment screen.",
    ruleBold: "From an Indian bank account or UPI only.",
    rule: "PSWS cannot take money from a foreign bank account. Living abroad? Give it to family, a friend or a PSWS member in India: they pay it in, and the receipt is made out to you.",
    links: { funds: "Where it goes", zakat: "Zakat, and the hospital table", receipt: "The receipt", accounts: "The accounts", member: "A member? Sign in" },
    guide: {
      title: "How to donate",
      steps: [
        "Step 1: choose what it is for: Zakat, Donation or Village Work.",
        "Step 2: pay PSWS by UPI (GPay, PhonePe) or to the bank account. Tap Copy to copy the account number.",
        "Step 3: send the payment screenshot on WhatsApp, with your name.",
        "The PSWS Accountant sends you a numbered receipt on WhatsApp.",
        "Only from an Indian bank account or UPI. Living abroad? Family or a friend in India can pay it in for you.",
      ],
    },
  },
  hn: {
    eyebrow: "Zakat aur daan",
    title: "Daan kijiye",
    titleEm: "teen qadam mein",
    lead: "Paisa seedha PSWS ke apne bank khaate mein jaata hai. Har daan ki aapke naam par number wali raseed milti hai.",
    h2: { funds: "Teen khaate", zakat: "Zakat kahan jaati hai", decided: "Madad ka faisla kaise hota hai", after: "Daan ke baad" },
    steps: { what: "Kis liye hai?", pay: "PSWS ko bhejiye", send: "Screenshot bhejiye" },
    funds: {
      zakat: { name: "Zakat", line: "Pewe ke haqdaar gharon ke liye: hospital bill, school-college fees, mahine ki madad, rozi, emergency." },
      donation: { name: "Daan", line: "Jo madad Zakat ke usool mein nahin aati, aur Society ka kharcha. Kabhi bhi, kitna bhi." },
      development: { name: "Gaon ke kaam", line: "Paani, sadak, street light, kuen aur deewaren: gaon ki zaroorat ke kaam." },
    },
    account: { name: "Khaate ka naam", bank: "Bank", ac: "Current khaata", ifsc: "IFSC", ask: "Khaate ki jaankari office se WhatsApp par maangiye, qadam 3 mein." },
    sendWa: "WhatsApp par screenshot bhejiye",
    fromCalc: (a) => `Calculator se aapki Zakat: ${a}. Yeh rakam neeche ke account mein bhejiye.`,
    after: "Apne naam ke saath. PSWS ke Accountant bank mein dekh kar aapko WhatsApp par number wali raseed bhejenge.",
    form: "Ya chhota form bhariye",
    formLine: "Aapka naam, mobile, kis liye, rakam, aur payment screen ka UPI reference.",
    ruleBold: "Sirf Indian bank khaate ya UPI se.",
    rule: "PSWS videshi bank khaate se paisa nahin le sakti. Bahar rehte hain? Ghar wale, dost ya India mein kisi PSWS member ko dijiye: woh jama karenge, raseed aapke naam par banegi.",
    links: { funds: "Paisa kahan jaata hai", zakat: "Zakat aur hospital ki table", receipt: "Raseed", accounts: "Hisaab", member: "Member hain? Login kijiye" },
    guide: {
      title: "Daan kaise karein",
      steps: [
        "Qadam 1: chuniye kis liye: Zakat, Daan ya Gaon ke kaam.",
        "Qadam 2: UPI (GPay, PhonePe) se ya bank khaate mein PSWS ko bhejiye. Khaata number copy karne ke liye Copy dabaiye.",
        "Qadam 3: payment ka screenshot apne naam ke saath WhatsApp par bhejiye.",
        "PSWS ke Accountant aapko WhatsApp par number wali raseed bhejenge.",
        "Sirf Indian bank khaate ya UPI se. Bahar rehte hain? India mein ghar wale ya dost aapke liye jama kar sakte hain.",
      ],
    },
  },
  hi: {
    eyebrow: "ज़कात और दान",
    title: "दान कीजिए",
    titleEm: "तीन क़दम में",
    lead: "पैसा सीधे PSWS के अपने बैंक खाते में जाता है। हर दान की आपके नाम पर नंबर वाली रसीद मिलती है।",
    h2: { funds: "तीन खाते", zakat: "ज़कात कहाँ जाती है", decided: "मदद का फ़ैसला कैसे होता है", after: "दान के बाद" },
    steps: { what: "किस लिए है?", pay: "PSWS को भेजिए", send: "स्क्रीनशॉट भेजिए" },
    funds: {
      zakat: { name: "ज़कात", line: "पेवे के हक़दार परिवारों के लिए: अस्पताल का बिल, स्कूल-कॉलेज की फ़ीस, महीने की मदद, रोज़ी, आपातकाल।" },
      donation: { name: "दान", line: "जो मदद ज़कात के नियमों में नहीं आती, और सोसाइटी का ख़र्च। कभी भी, कितना भी।" },
      development: { name: "गाँव के काम", line: "पानी, सड़क, स्ट्रीट लाइट, कुएँ और दीवारें: गाँव की ज़रूरत के काम।" },
    },
    account: { name: "खाते का नाम", bank: "बैंक", ac: "करंट खाता", ifsc: "IFSC", ask: "खाते की जानकारी दफ़्तर से व्हाट्सऐप पर माँगिए, क़दम 3 में।" },
    sendWa: "व्हाट्सऐप पर स्क्रीनशॉट भेजिए",
    fromCalc: (a) => `कैलकुलेटर से आपकी ज़कात: ${a}। यह रक़म नीचे के खाते में भेजिए।`,
    after: "अपने नाम के साथ। PSWS के अकाउंटेंट बैंक में देखकर आपको व्हाट्सऐप पर नंबर वाली रसीद भेजेंगे।",
    form: "या छोटा फ़ॉर्म भरिए",
    formLine: "आपका नाम, मोबाइल, किस लिए, रक़म, और पेमेंट स्क्रीन का UPI रेफ़रेंस।",
    ruleBold: "सिर्फ़ भारतीय बैंक खाते या UPI से।",
    rule: "PSWS विदेशी बैंक खाते से पैसा नहीं ले सकती। बाहर रहते हैं? परिवार, दोस्त या भारत में किसी PSWS सदस्य को दीजिए: वे जमा करेंगे, रसीद आपके नाम पर बनेगी।",
    links: { funds: "पैसा कहाँ जाता है", zakat: "ज़कात और अस्पताल की तालिका", receipt: "रसीद", accounts: "हिसाब", member: "सदस्य हैं? लॉगिन कीजिए" },
    guide: {
      title: "दान कैसे करें",
      steps: [
        "क़दम 1: चुनिए किस लिए: ज़कात, दान या गाँव के काम।",
        "क़दम 2: UPI (GPay, PhonePe) से या बैंक खाते में PSWS को भेजिए। खाता नंबर कॉपी करने के लिए Copy दबाइए।",
        "क़दम 3: पेमेंट का स्क्रीनशॉट अपने नाम के साथ व्हाट्सऐप पर भेजिए।",
        "PSWS के अकाउंटेंट आपको व्हाट्सऐप पर नंबर वाली रसीद भेजेंगे।",
        "सिर्फ़ भारतीय बैंक खाते या UPI से। बाहर रहते हैं? भारत में परिवार या दोस्त आपके लिए जमा कर सकते हैं।",
      ],
    },
  },
  mr: {
    eyebrow: "जकात आणि दान",
    title: "दान करा",
    titleEm: "तीन पायऱ्यांत",
    lead: "पैसे थेट PSWS च्या स्वतःच्या बँक खात्यात जातात. प्रत्येक दानाची तुमच्या नावावर क्रमांकित पावती मिळते.",
    h2: { funds: "तीन निधी", zakat: "जकात कुठे जाते", decided: "मदतीचा निर्णय कसा होतो", after: "दान केल्यानंतर" },
    steps: { what: "कशासाठी आहे?", pay: "PSWS ला पाठवा", send: "स्क्रीनशॉट पाठवा" },
    funds: {
      zakat: { name: "जकात", line: "पेवेतील पात्र कुटुंबांसाठी: रुग्णालयाचे बिल, शाळा-महाविद्यालय फी, मासिक मदत, उदरनिर्वाह, आणीबाणी." },
      donation: { name: "दान", line: "जकातच्या नियमांत न बसणारी मदत, आणि संस्थेचा खर्च. केव्हाही, कितीही." },
      development: { name: "गावची कामे", line: "पाणी, रस्ते, पथदिवे, विहिरी आणि भिंती: गावाला हवी असलेली कामे." },
    },
    account: { name: "खात्याचे नाव", bank: "बँक", ac: "चालू खाते", ifsc: "IFSC", ask: "खात्याचा तपशील कार्यालयाकडून व्हॉट्सॲपवर मागा, पायरी 3 मध्ये." },
    sendWa: "व्हॉट्सॲपवर स्क्रीनशॉट पाठवा",
    fromCalc: (a) => `कॅल्क्युलेटरनुसार तुमची जकात: ${a}. ही रक्कम खालील खात्यात पाठवा.`,
    after: "तुमच्या नावासह. PSWS चे लेखापाल बँकेत पाहून तुम्हाला व्हॉट्सॲपवर क्रमांकित पावती पाठवतील.",
    form: "किंवा छोटा अर्ज भरा",
    formLine: "तुमचे नाव, मोबाइल, कशासाठी, रक्कम, आणि पेमेंट स्क्रीनवरील UPI संदर्भ.",
    ruleBold: "फक्त भारतीय बँक खाते किंवा UPI मधून.",
    rule: "PSWS परदेशी बँक खात्यातून पैसे घेऊ शकत नाही. परदेशात राहता? कुटुंब, मित्र किंवा भारतातील PSWS सदस्याला द्या: ते जमा करतील, पावती तुमच्या नावावर बनेल.",
    links: { funds: "पैसे कुठे जातात", zakat: "जकात आणि रुग्णालय तक्ता", receipt: "पावती", accounts: "हिशोब", member: "सदस्य आहात? लॉगिन करा" },
    guide: {
      title: "दान कसे करावे",
      steps: [
        "पायरी 1: कशासाठी ते निवडा: जकात, दान किंवा गावची कामे.",
        "पायरी 2: UPI (GPay, PhonePe) ने किंवा बँक खात्यात PSWS ला पाठवा. खाते क्रमांक कॉपी करण्यासाठी Copy दाबा.",
        "पायरी 3: पेमेंटचा स्क्रीनशॉट तुमच्या नावासह व्हॉट्सॲपवर पाठवा.",
        "PSWS चे लेखापाल तुम्हाला व्हॉट्सॲपवर क्रमांकित पावती पाठवतील.",
        "फक्त भारतीय बँक खाते किंवा UPI मधून. परदेशात राहता? भारतातील कुटुंब किंवा मित्र तुमच्यासाठी जमा करू शकतात.",
      ],
    },
  },
  ur: {
    eyebrow: "زکوٰۃ اور عطیہ",
    title: "عطیہ دیں",
    titleEm: "تین قدم میں",
    lead: "پیسہ سیدھا PSWS کے اپنے بینک کھاتے میں جاتا ہے۔ ہر عطیے کی آپ کے نام پر نمبر والی رسید ملتی ہے۔",
    h2: { funds: "تین کھاتے", zakat: "زکوٰۃ کہاں جاتی ہے", decided: "مدد کا فیصلہ کیسے ہوتا ہے", after: "عطیے کے بعد" },
    steps: { what: "کس لیے ہے؟", pay: "PSWS کو بھیجیں", send: "اسکرین شاٹ بھیجیں" },
    funds: {
      zakat: { name: "زکوٰۃ", line: "پیوے کے حقدار خاندانوں کے لیے: اسپتال کا بل، اسکول کالج کی فیس، مہینے کی مدد، روزی، ایمرجنسی۔" },
      donation: { name: "عطیہ", line: "جو مدد زکوٰۃ کے اصولوں میں نہیں آتی، اور سوسائٹی کا خرچ۔ کبھی بھی، کتنا بھی۔" },
      development: { name: "گاؤں کے کام", line: "پانی، سڑک، اسٹریٹ لائٹ، کنویں اور دیواریں: گاؤں کی ضرورت کے کام۔" },
    },
    account: { name: "کھاتے کا نام", bank: "بینک", ac: "کرنٹ کھاتہ", ifsc: "IFSC", ask: "کھاتے کی تفصیل دفتر سے واٹس ایپ پر مانگیں، قدم 3 میں۔" },
    sendWa: "واٹس ایپ پر اسکرین شاٹ بھیجیں",
    fromCalc: (a) => `کیلکولیٹر سے آپ کی زکوٰۃ: \u2066${a}\u2069۔ یہ رقم نیچے کے کھاتے میں بھیجیے۔`,
    after: "اپنے نام کے ساتھ۔ PSWS کے اکاؤنٹنٹ بینک میں دیکھ کر آپ کو واٹس ایپ پر نمبر والی رسید بھیجیں گے۔",
    form: "یا چھوٹا فارم بھریں",
    formLine: "آپ کا نام، موبائل، کس لیے، رقم، اور پیمنٹ اسکرین کا UPI ریفرنس۔",
    ruleBold: "صرف ہندوستانی بینک کھاتے یا UPI سے۔",
    rule: "PSWS غیر ملکی بینک کھاتے سے پیسہ نہیں لے سکتی۔ باہر رہتے ہیں؟ گھر والوں، دوست یا ہندوستان میں کسی PSWS رکن کو دیں: وہ جمع کریں گے، رسید آپ کے نام پر بنے گی۔",
    links: { funds: "پیسہ کہاں جاتا ہے", zakat: "زکوٰۃ اور اسپتال کی جدول", receipt: "رسید", accounts: "حساب", member: "رکن ہیں؟ لاگ ان کریں" },
    guide: {
      title: "عطیہ کیسے دیں",
      steps: [
        "قدم 1: چنیں کس لیے: زکوٰۃ، عطیہ یا گاؤں کے کام۔",
        "قدم 2: UPI (GPay، PhonePe) سے یا بینک کھاتے میں PSWS کو بھیجیں۔ کھاتہ نمبر کاپی کرنے کے لیے Copy دبائیں۔",
        "قدم 3: پیمنٹ کا اسکرین شاٹ اپنے نام کے ساتھ واٹس ایپ پر بھیجیں۔",
        "PSWS کے اکاؤنٹنٹ آپ کو واٹس ایپ پر نمبر والی رسید بھیجیں گے۔",
        "صرف ہندوستانی بینک کھاتے یا UPI سے۔ باہر رہتے ہیں؟ ہندوستان میں گھر والے یا دوست آپ کے لیے جمع کر سکتے ہیں۔",
      ],
    },
  },
  ar: {
    eyebrow: "الزكاة والتبرّع",
    title: "تبرّع",
    titleEm: "في ثلاث خطوات",
    lead: "تذهب الأموال مباشرة إلى حساب PSWS البنكي الخاص بها. وكل تبرّع يحصل على إيصال مرقّم باسمك.",
    h2: { funds: "ثلاثة صناديق", zakat: "كيف تُصرف الزكاة", decided: "كيف يُتّخذ القرار في الطلب", after: "بعد أن تتبرّع" },
    steps: { what: "لأي غرض؟", pay: "ادفع إلى PSWS", send: "أرسل لقطة الشاشة" },
    funds: {
      zakat: { name: "الزكاة", line: "للأسر المستحقة في بيوي: فواتير المستشفى، ورسوم المدرسة والكلية، ومساعدة شهرية، ومصدر رزق، وحالات الطوارئ." },
      donation: { name: "التبرّع", line: "مساعدة لا تشملها أحكام الزكاة، ومصاريف الجمعية الجارية. في أي وقت، وبأي مبلغ." },
      development: { name: "أعمال القرية", line: "الماء، والطرق، وأعمدة الإنارة، والآبار والجدران: الأعمال التي تحتاجها القرية." },
    },
    account: { name: "اسم الحساب", bank: "البنك", ac: "حساب جارٍ", ifsc: "IFSC", ask: "اطلب تفاصيل الحساب من المكتب على واتساب، في الخطوة 3." },
    sendWa: "أرسل لقطة الشاشة على واتساب",
    fromCalc: (a) => `زكاتك من الحاسبة: ⁦${a}⁩. ادفع هذا المبلغ إلى الحساب أدناه.`,
    after: "مع اسمك. يجد محاسب PSWS المبلغ في البنك ويرسل لك إيصالًا مرقّمًا على واتساب.",
    form: "أو املأ استمارة قصيرة بدلًا من ذلك",
    formLine: "اسمك، ورقم الجوال، والغرض، والمبلغ، ورقم مرجع UPI من شاشة الدفع.",
    ruleBold: "من حساب بنكي هندي أو عبر UPI فقط.",
    rule: "لا تستطيع PSWS أن تقبل المال من حساب بنكي أجنبي. تعيش في الخارج؟ أعطه لأهلك أو لصديق أو لعضو في PSWS داخل الهند: يدفعونه هم، ويُكتب الإيصال باسمك.",
    links: { funds: "أين يذهب المال", zakat: "الزكاة، وجدول المستشفيات", receipt: "الإيصال", accounts: "الحسابات", member: "عضو؟ سجّل الدخول" },
    guide: {
      title: "كيف تتبرّع",
      steps: [
        "الخطوة 1: اختر الغرض: الزكاة أو التبرّع أو أعمال القرية.",
        "الخطوة 2: ادفع إلى PSWS عبر UPI (GPay، PhonePe) أو إلى الحساب البنكي. اضغط Copy لنسخ رقم الحساب.",
        "الخطوة 3: أرسل لقطة شاشة الدفع على واتساب، مع اسمك.",
        "يرسل لك محاسب PSWS إيصالًا مرقّمًا على واتساب.",
        "من حساب بنكي هندي أو عبر UPI فقط. تعيش في الخارج؟ يستطيع أهلك أو صديقك في الهند أن يدفعه عنك.",
      ],
    },
  },
};

/** About us, Our work, Accounts and Members: the head of each page, its section titles and its guide. */
export const ABOUT: Record<Lang, Head> = {
  en: {
    eyebrow: "About us · Society ke baare mein",
    title: "About",
    titleEm: "the Society",
    h2: { what: "What the Society does", runs: "How the Society works", committee: "The committee", contact: "Contact" },
    buttons: { committee: "The committee", accounts: "The accounts" },
    guide: { title: "How to use About us", steps: ["Who the Society is, and since when, is at the top.", "Below: what it does, how it is run, and the committee.", "At the end: the office's numbers and the map to find Pewe."] },
  },
  hn: {
    eyebrow: "Hum kaun hain",
    title: "Society ke",
    titleEm: "baare mein",
    h2: { what: "Society kya karti hai", runs: "Society kaise chalti hai", committee: "Committee", contact: "Sampark" },
    buttons: { committee: "Committee", accounts: "Hisaab" },
    guide: { title: "Yeh page kaise dekhein", steps: ["Society kaun hai aur kab se, upar hai.", "Neeche: kya karti hai, kaise chalti hai, aur committee.", "Aakhir mein: office ke number aur Pewe ka naksha."] },
  },
  hi: {
    eyebrow: "हम कौन हैं",
    title: "सोसाइटी के",
    titleEm: "बारे में",
    h2: { what: "सोसाइटी क्या करती है", runs: "सोसाइटी कैसे चलती है", committee: "कमेटी", contact: "संपर्क" },
    buttons: { committee: "कमेटी", accounts: "हिसाब" },
    guide: { title: "यह पेज कैसे देखें", steps: ["सोसाइटी कौन है और कब से, ऊपर है।", "नीचे: क्या करती है, कैसे चलती है, और कमेटी।", "आख़िर में: दफ़्तर के नंबर और पेवे का नक़्शा।"] },
  },
  mr: {
    eyebrow: "आमच्याबद्दल",
    title: "संस्थेबद्दल",
    titleEm: "माहिती",
    h2: { what: "संस्था काय करते", runs: "संस्था कशी चालते", committee: "समिती", contact: "संपर्क" },
    buttons: { committee: "समिती", accounts: "हिशोब" },
    guide: { title: "हे पान कसे पाहावे", steps: ["संस्था कोण आहे आणि कधीपासून, वर आहे.", "खाली: काय करते, कशी चालते, आणि समिती.", "शेवटी: कार्यालयाचे नंबर आणि पेवेचा नकाशा."] },
  },
  ur: {
    eyebrow: "ہم کون ہیں",
    title: "سوسائٹی کے",
    titleEm: "بارے میں",
    h2: { what: "سوسائٹی کیا کرتی ہے", runs: "سوسائٹی کیسے چلتی ہے", committee: "کمیٹی", contact: "رابطہ" },
    buttons: { committee: "کمیٹی", accounts: "حساب" },
    guide: { title: "یہ صفحہ کیسے دیکھیں", steps: ["سوسائٹی کون ہے اور کب سے، اوپر ہے۔", "نیچے: کیا کرتی ہے، کیسے چلتی ہے، اور کمیٹی۔", "آخر میں: دفتر کے نمبر اور پیوے کا نقشہ۔"] },
  },
  ar: {
    eyebrow: "من نحن",
    title: "عن",
    titleEm: "الجمعية",
    h2: { what: "ماذا تفعل الجمعية", runs: "كيف تعمل الجمعية", committee: "اللجنة", contact: "التواصل" },
    buttons: { committee: "اللجنة", accounts: "الحسابات" },
    guide: { title: "كيف تستعمل صفحة «من نحن»", steps: ["من هي الجمعية، ومنذ متى، في الأعلى.", "في الأسفل: ماذا تفعل، وكيف تُدار، واللجنة.", "في النهاية: أرقام المكتب، والخريطة للوصول إلى بيوي."] },
  },
};

export const WORKS_TEXT: Record<Lang, Head> = {
  en: {
    eyebrow: "Our work · Gaon ke kaam",
    title: "Village",
    titleEm: "works",
    h2: { since: "Works since 2015", all: "All works", now: "Works now running" },
    buttons: { give: "Give to Village Work", village: "See them in 3D" },
    guide: { title: "How to use Our work", steps: ["Every work the Society has done since 2015 is listed, year by year.", "Below: the full record, and the works running now.", "To help pay for the next work, tap Give to Village Work."] },
  },
  hn: {
    eyebrow: "Gaon ke kaam",
    title: "Gaon ke",
    titleEm: "kaam",
    h2: { since: "2015 se kaam", all: "Saare kaam", now: "Abhi chal rahe kaam" },
    buttons: { give: "Gaon ke kaam ke liye dijiye", village: "3D mein dekhiye" },
    guide: { title: "Yeh page kaise dekhein", steps: ["2015 se Society ke saare kaam, saal dar saal.", "Neeche: poori list, aur abhi chal rahe kaam.", "Agle kaam mein madad ke liye 'Gaon ke kaam ke liye dijiye' dabaiye."] },
  },
  hi: {
    eyebrow: "गाँव के काम",
    title: "गाँव के",
    titleEm: "काम",
    h2: { since: "2015 से काम", all: "सारे काम", now: "अभी चल रहे काम" },
    buttons: { give: "गाँव के काम के लिए दीजिए", village: "3D में देखिए" },
    guide: { title: "यह पेज कैसे देखें", steps: ["2015 से सोसाइटी के सारे काम, साल दर साल।", "नीचे: पूरी सूची, और अभी चल रहे काम।", "अगले काम में मदद के लिए 'गाँव के काम के लिए दीजिए' दबाइए।"] },
  },
  mr: {
    eyebrow: "गावची कामे",
    title: "गावची",
    titleEm: "कामे",
    h2: { since: "2015 पासूनची कामे", all: "सर्व कामे", now: "सध्या सुरू असलेली कामे" },
    buttons: { give: "गावच्या कामासाठी द्या", village: "3D मध्ये पाहा" },
    guide: { title: "हे पान कसे पाहावे", steps: ["2015 पासून संस्थेची सर्व कामे, वर्षानुसार.", "खाली: संपूर्ण यादी, आणि सध्या सुरू असलेली कामे.", "पुढच्या कामाला मदत करण्यासाठी 'गावच्या कामासाठी द्या' दाबा."] },
  },
  ur: {
    eyebrow: "گاؤں کے کام",
    title: "گاؤں کے",
    titleEm: "کام",
    h2: { since: "2015 سے کام", all: "سارے کام", now: "ابھی چل رہے کام" },
    buttons: { give: "گاؤں کے کام کے لیے دیں", village: "3D میں دیکھیں" },
    guide: { title: "یہ صفحہ کیسے دیکھیں", steps: ["2015 سے سوسائٹی کے سارے کام، سال بہ سال۔", "نیچے: پوری فہرست، اور ابھی چل رہے کام۔", "اگلے کام میں مدد کے لیے 'گاؤں کے کام کے لیے دیں' دبائیں۔"] },
  },
  ar: {
    eyebrow: "أعمال القرية",
    title: "أعمال",
    titleEm: "القرية",
    h2: { since: "الأعمال منذ 2015", all: "كل الأعمال", now: "الأعمال الجارية الآن" },
    buttons: { give: "تبرّع لأعمال القرية", village: "شاهدها بتقنية 3D" },
    guide: { title: "كيف تستعمل صفحة «أعمال القرية»", steps: ["كل عمل قامت به الجمعية منذ 2015 مذكور هنا، سنة بعد سنة.", "في الأسفل: السجل الكامل، والأعمال الجارية الآن.", "للمساعدة في تكلفة العمل القادم، اضغط «تبرّع لأعمال القرية»."] },
  },
};

export const ACCOUNTS_TEXT: Record<Lang, Head> = {
  en: {
    eyebrow: "Accounts · Poora hisaab",
    title: "The Society's",
    titleEm: "accounts",
    h2: { year: "This year so far", checking: "This year's accounts are being checked", audit: "Audited statements" },
    buttons: { statement: "From the bank statement", give: "Donate" },
    guide: { title: "How to use Accounts", steps: ["This year so far is at the top: what came in and what went out.", "Below: the figures from the bank statement, fund by fund.", "At the end: the audited statements for past years."] },
  },
  hn: {
    eyebrow: "Poora hisaab",
    title: "Society ka",
    titleEm: "hisaab",
    h2: { year: "Is saal ab tak", checking: "Is saal ka hisaab jaanch mein hai", audit: "Audit ki report" },
    buttons: { statement: "Bank statement se", give: "Daan kijiye" },
    guide: { title: "Hisaab kaise dekhein", steps: ["Is saal ab tak upar hai: kitna aaya aur kitna gaya.", "Neeche: bank statement ke aankde, khaate ke hisaab se.", "Aakhir mein: pichhle saalon ki audit report."] },
  },
  hi: {
    eyebrow: "पूरा हिसाब",
    title: "सोसाइटी का",
    titleEm: "हिसाब",
    h2: { year: "इस साल अब तक", checking: "इस साल का हिसाब जाँच में है", audit: "ऑडिट रिपोर्ट" },
    buttons: { statement: "बैंक स्टेटमेंट से", give: "दान कीजिए" },
    guide: { title: "हिसाब कैसे देखें", steps: ["इस साल अब तक ऊपर है: कितना आया और कितना गया।", "नीचे: बैंक स्टेटमेंट के आँकड़े, खाते के हिसाब से।", "आख़िर में: पिछले सालों की ऑडिट रिपोर्ट।"] },
  },
  mr: {
    eyebrow: "संपूर्ण हिशोब",
    title: "संस्थेचा",
    titleEm: "हिशोब",
    h2: { year: "या वर्षी आतापर्यंत", checking: "या वर्षीचा हिशोब तपासणीत आहे", audit: "लेखापरीक्षण अहवाल" },
    buttons: { statement: "बँक स्टेटमेंटमधून", give: "दान करा" },
    guide: { title: "हिशोब कसा पाहावा", steps: ["या वर्षी आतापर्यंत वर आहे: किती आले आणि किती गेले.", "खाली: बँक स्टेटमेंटमधील आकडे, निधीनुसार.", "शेवटी: मागील वर्षांचे लेखापरीक्षण अहवाल."] },
  },
  ur: {
    eyebrow: "پورا حساب",
    title: "سوسائٹی کا",
    titleEm: "حساب",
    h2: { year: "اس سال اب تک", checking: "اس سال کا حساب جانچ میں ہے", audit: "آڈٹ رپورٹ" },
    buttons: { statement: "بینک اسٹیٹمنٹ سے", give: "عطیہ دیں" },
    guide: { title: "حساب کیسے دیکھیں", steps: ["اس سال اب تک اوپر ہے: کتنا آیا اور کتنا گیا۔", "نیچے: بینک اسٹیٹمنٹ کے اعداد، کھاتے کے حساب سے۔", "آخر میں: پچھلے سالوں کی آڈٹ رپورٹ۔"] },
  },
  ar: {
    eyebrow: "الحساب الكامل",
    title: "حسابات",
    titleEm: "الجمعية",
    h2: { year: "هذه السنة حتى الآن", checking: "حسابات هذه السنة قيد المراجعة", audit: "التقارير المدقّقة" },
    buttons: { statement: "من كشف الحساب البنكي", give: "تبرّع" },
    guide: { title: "كيف تستعمل صفحة الحسابات", steps: ["هذه السنة حتى الآن في الأعلى: ما دخل وما خرج.", "في الأسفل: الأرقام من كشف الحساب البنكي، صندوقًا صندوقًا.", "في النهاية: التقارير المدقّقة للسنوات الماضية."] },
  },
};

export const MEMBERS_TEXT: Record<Lang, Head> = {
  en: {
    eyebrow: "Members · Har member ka apna portal",
    title: "Members'",
    titleEm: "portal",
    h2: { can: "What members can do", join: "How to sign in" },
    buttons: { signIn: "Sign in", how: "How to sign in" },
    guide: { title: "How to use Members", steps: ["Members of the Society sign in with their mobile number.", "First time? Tap Sign in, then First time here, and set a password.", "In the portal: your card, your passbook, receipts, notices and meetings."] },
  },
  hn: {
    eyebrow: "Har member ka apna portal",
    title: "Member",
    titleEm: "portal",
    h2: { can: "Member kya kar sakte hain", join: "Login kaise karein" },
    buttons: { signIn: "Login kijiye", how: "Login kaise karein" },
    guide: { title: "Member portal kaise use karein", steps: ["Society ke member apne mobile number se login karte hain.", "Pehli baar? Login dabaiye, phir 'First time here', aur password banaiye.", "Portal mein: aapka card, passbook, raseedein, notice aur meetings."] },
  },
  hi: {
    eyebrow: "हर सदस्य का अपना पोर्टल",
    title: "सदस्य",
    titleEm: "पोर्टल",
    h2: { can: "सदस्य क्या कर सकते हैं", join: "लॉगिन कैसे करें" },
    buttons: { signIn: "लॉगिन कीजिए", how: "लॉगिन कैसे करें" },
    guide: { title: "सदस्य पोर्टल कैसे इस्तेमाल करें", steps: ["सोसाइटी के सदस्य अपने मोबाइल नंबर से लॉगिन करते हैं।", "पहली बार? लॉगिन दबाइए, फिर 'First time here', और पासवर्ड बनाइए।", "पोर्टल में: आपका कार्ड, पासबुक, रसीदें, नोटिस और बैठकें।"] },
  },
  mr: {
    eyebrow: "प्रत्येक सदस्याचे स्वतःचे पोर्टल",
    title: "सदस्य",
    titleEm: "पोर्टल",
    h2: { can: "सदस्य काय करू शकतात", join: "लॉगिन कसे करावे" },
    buttons: { signIn: "लॉगिन करा", how: "लॉगिन कसे करावे" },
    guide: { title: "सदस्य पोर्टल कसे वापरावे", steps: ["संस्थेचे सदस्य त्यांच्या मोबाइल नंबरने लॉगिन करतात.", "पहिल्यांदा? लॉगिन दाबा, मग 'First time here', आणि पासवर्ड तयार करा.", "पोर्टलमध्ये: तुमचे कार्ड, पासबुक, पावत्या, सूचना आणि बैठका."] },
  },
  ur: {
    eyebrow: "ہر رکن کا اپنا پورٹل",
    title: "ممبر",
    titleEm: "پورٹل",
    h2: { can: "ممبر کیا کر سکتے ہیں", join: "لاگ ان کیسے کریں" },
    buttons: { signIn: "لاگ ان کریں", how: "لاگ ان کیسے کریں" },
    guide: { title: "ممبر پورٹل کیسے استعمال کریں", steps: ["سوسائٹی کے ممبر اپنے موبائل نمبر سے لاگ ان کرتے ہیں۔", "پہلی بار؟ لاگ ان دبائیں، پھر 'First time here'، اور پاس ورڈ بنائیں۔", "پورٹل میں: آپ کا کارڈ، پاس بک، رسیدیں، نوٹس اور میٹنگیں۔"] },
  },
  ar: {
    eyebrow: "لكل عضو بوابته الخاصة",
    title: "بوابة",
    titleEm: "الأعضاء",
    h2: { can: "ماذا يستطيع الأعضاء أن يفعلوا", join: "كيف تسجّل الدخول" },
    buttons: { signIn: "تسجيل الدخول", how: "كيف تسجّل الدخول" },
    guide: { title: "كيف تستعمل بوابة الأعضاء", steps: ["أعضاء الجمعية يسجّلون الدخول برقم جوالهم.", "أول مرة؟ اضغط «تسجيل الدخول»، ثم 'First time here'، وضع كلمة مرور.", "في البوابة: بطاقتك، ودفتر حسابك، والإيصالات، والإشعارات، والاجتماعات."] },
  },
};
