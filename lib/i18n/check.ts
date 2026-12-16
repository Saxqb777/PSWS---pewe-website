import type { Lang } from "@/lib/lang";

/**
 * "Please check" notes, in one place: the Shipping & Clearance guide's own
 * warning (a line at the top of each page, the full box at its foot and a line
 * under every calculator's answer), and the short notes on the pages where
 * people act on what they read: rates, Ask Pewe's answers, the letter maker,
 * the news and a card's Marathi.
 */
export interface CheckText {
  ship: {
    /** at the top of every page of the guide */
    line: string;
    /** the link from that line down to the full box */
    more: string;
    title: string;
    body: string;
    /** under every calculator's answer */
    calc: string;
  };
  rates: string;
  ask: string;
  letter: string;
  news: string;
  card: string;
}

const EN: CheckText = {
  ship: {
    line: "For learning only. Check with the authority or a licensed broker before you act.",
    more: "Read more",
    title: "Please check before you use this",
    body: "This guide is for general learning, not legal, tax or customs advice. Rules, duties, rates and timelines change often and differ by country, port and product. Before you ship, pay, sign or file anything, confirm the details with the customs office, your shipping line or forwarder, or a licensed customs broker. Examples are for practice only. We cannot take responsibility for any loss from using this information.",
    calc: "Estimate only. Confirm the final figure with your forwarder or broker before you quote or pay.",
  },
  rates: "Prices are a guide and can be a few hours old. The rate at your jeweller, bank, pump or market is final.",
  ask: "Quick help only, and it can be wrong. Check anything important yourself.",
  letter: "Read the whole letter and correct names, dates and details before you submit it.",
  news: "Headlines come from news sites. Read the full story before you forward it.",
  card: "When your card is ready, check the Marathi side and tell the office if anything needs fixing.",
};

const HN: CheckText = {
  ship: {
    line: "Sirf seekhne ke liye. Kuch bhi karne se pehle authority ya licensed broker se confirm karein.",
    more: "Poora padhein",
    title: "Use karne se pehle zaroor check karein",
    body: "Yeh guide sirf aam jaankari aur seekhne ke liye hai, legal, tax ya customs salah nahi. Rules, duty, rates aur time aksar badalte hain, aur har desh, port aur maal ke liye alag hote hain. Maal bhejne, paisa dene, sign karne ya kuch bhi file karne se pehle customs office, apni shipping line ya forwarder, ya licensed customs broker se details confirm karein. Examples sirf practice ke liye hain. Is jaankari ke use se hone wale kisi bhi nuksaan ki zimmedari hum nahi le sakte.",
    calc: "Sirf andaaza. Quote dene ya paisa dene se pehle final amount apne forwarder ya broker se confirm karein.",
  },
  rates: "Daam sirf andaaze ke liye hain aur kuch ghante purane ho sakte hain. Aapke jeweller, bank, petrol pump ya bazaar ka rate hi final hai.",
  ask: "Sirf jaldi madad ke liye, galat bhi ho sakta hai. Zaroori baat khud check karein.",
  letter: "Jama karne se pehle poora letter padhein aur naam, tareekh aur details sahi karein.",
  news: "Headlines news sites se aati hain. Forward karne se pehle poori khabar padhein.",
  card: "Card taiyaar hone par Marathi side check karein, kuch galat ho to office ko batayein.",
};

const HI: CheckText = {
  ship: {
    line: "केवल सीखने के लिए। कुछ भी करने से पहले संबंधित विभाग या लाइसेंसधारी ब्रोकर से पुष्टि करें।",
    more: "पूरा पढ़ें",
    title: "इस्तेमाल से पहले ज़रूर जाँच लें",
    body: "यह गाइड केवल सामान्य जानकारी और सीखने के लिए है, कानूनी, टैक्स या कस्टम्स सलाह नहीं। नियम, ड्यूटी, दरें और समय-सीमा अक्सर बदलती हैं और हर देश, बंदरगाह और माल के लिए अलग होती हैं। माल भेजने, भुगतान करने, हस्ताक्षर करने या कुछ भी दाखिल करने से पहले कस्टम्स कार्यालय, अपनी शिपिंग लाइन या फ़ॉरवर्डर, या लाइसेंसधारी कस्टम्स ब्रोकर से जानकारी की पुष्टि करें। उदाहरण केवल अभ्यास के लिए हैं। इस जानकारी के उपयोग से हुए किसी भी नुकसान की ज़िम्मेदारी हम नहीं ले सकते।",
    calc: "केवल अनुमान। कोटेशन देने या भुगतान करने से पहले अंतिम राशि अपने फ़ॉरवर्डर या ब्रोकर से पक्की करें।",
  },
  rates: "भाव केवल अंदाज़े के लिए हैं और कुछ घंटे पुराने हो सकते हैं। आपके ज्वेलर, बैंक, पेट्रोल पंप या बाज़ार का भाव ही अंतिम है।",
  ask: "केवल जल्दी मदद के लिए, यह गलत भी हो सकता है। ज़रूरी बात खुद जाँच लें।",
  letter: "जमा करने से पहले पूरा पत्र पढ़ें और नाम, तारीख़ और विवरण सही करें।",
  news: "सुर्खियाँ समाचार साइटों से आती हैं। आगे भेजने से पहले पूरी ख़बर पढ़ें।",
  card: "कार्ड तैयार होने पर मराठी वाला हिस्सा जाँच लें, कुछ गलत हो तो दफ़्तर को बताएँ।",
};

const MR: CheckText = {
  ship: {
    line: "फक्त शिकण्यासाठी. काहीही करण्यापूर्वी संबंधित विभाग किंवा परवानाधारक ब्रोकरकडून खात्री करा.",
    more: "पूर्ण वाचा",
    title: "वापरण्यापूर्वी नक्की तपासा",
    body: "ही माहिती फक्त सर्वसाधारण माहिती आणि शिकण्यासाठी आहे, कायदेशीर, कर किंवा कस्टम्स सल्ला नाही. नियम, ड्युटी, दर आणि वेळापत्रक वारंवार बदलतात आणि प्रत्येक देश, बंदर आणि मालासाठी वेगळे असतात. माल पाठवण्यापूर्वी, पैसे भरण्यापूर्वी, सही करण्यापूर्वी किंवा काहीही दाखल करण्यापूर्वी कस्टम्स कार्यालय, तुमची शिपिंग लाइन किंवा फॉरवर्डर, किंवा परवानाधारक कस्टम्स ब्रोकरकडून तपशिलांची खात्री करा. उदाहरणे फक्त सरावासाठी आहेत. ही माहिती वापरल्यामुळे झालेल्या कोणत्याही नुकसानीची जबाबदारी आम्ही घेऊ शकत नाही.",
    calc: "फक्त अंदाज. कोटेशन देण्यापूर्वी किंवा पैसे भरण्यापूर्वी अंतिम रक्कम तुमच्या फॉरवर्डर किंवा ब्रोकरकडून निश्चित करा.",
  },
  rates: "भाव फक्त अंदाजासाठी आहेत आणि काही तास जुने असू शकतात. तुमच्या सराफ, बँक, पेट्रोल पंप किंवा बाजारातील भावच अंतिम आहे.",
  ask: "फक्त झटपट मदतीसाठी, हे चुकीचेही असू शकते. महत्त्वाची गोष्ट स्वतः तपासा.",
  letter: "जमा करण्यापूर्वी संपूर्ण पत्र वाचा आणि नावे, तारखा व तपशील दुरुस्त करा.",
  news: "बातम्यांचे मथळे बातमी साइट्सवरून येतात. पुढे पाठवण्यापूर्वी पूर्ण बातमी वाचा.",
  card: "कार्ड तयार झाल्यावर मराठी बाजू तपासा, काही चूक असल्यास कार्यालयाला कळवा.",
};

const UR: CheckText = {
  ship: {
    line: "صرف سیکھنے کے لیے۔ کچھ بھی کرنے سے پہلے متعلقہ محکمے یا لائسنس یافتہ بروکر سے تصدیق کریں۔",
    more: "پورا پڑھیں",
    title: "استعمال سے پہلے ضرور جانچ لیں",
    body: "یہ گائیڈ صرف عام معلومات اور سیکھنے کے لیے ہے، قانونی، ٹیکس یا کسٹمز مشورہ نہیں۔ قواعد، ڈیوٹی، نرخ اور اوقات اکثر بدلتے ہیں اور ہر ملک، بندرگاہ اور مال کے لیے مختلف ہوتے ہیں۔ مال بھیجنے، ادائیگی کرنے، دستخط کرنے یا کچھ بھی جمع کرانے سے پہلے کسٹمز دفتر، اپنی شپنگ لائن یا فارورڈر، یا لائسنس یافتہ کسٹمز بروکر سے تفصیلات کی تصدیق کریں۔ مثالیں صرف مشق کے لیے ہیں۔ اس معلومات کے استعمال سے ہونے والے کسی بھی نقصان کی ذمہ داری ہم نہیں لے سکتے۔",
    calc: "صرف اندازہ۔ کوٹیشن دینے یا ادائیگی سے پہلے حتمی رقم اپنے فارورڈر یا بروکر سے پکی کریں۔",
  },
  rates: "بھاؤ صرف اندازے کے لیے ہیں اور چند گھنٹے پرانے ہو سکتے ہیں۔ آپ کے جیولر، بینک، پیٹرول پمپ یا بازار کا بھاؤ ہی حتمی ہے۔",
  ask: "صرف فوری مدد کے لیے، یہ غلط بھی ہو سکتا ہے۔ ضروری بات خود جانچ لیں۔",
  letter: "جمع کرانے سے پہلے پورا خط پڑھیں اور نام، تاریخیں اور تفصیلات درست کریں۔",
  news: "سرخیاں خبروں کی سائٹس سے آتی ہیں۔ آگے بھیجنے سے پہلے پوری خبر پڑھیں۔",
  card: "کارڈ تیار ہونے پر مراٹھی والا حصہ جانچ لیں، کچھ غلط ہو تو دفتر کو بتائیں۔",
};

const AR: CheckText = {
  ship: {
    line: "للتعلّم فقط. تحقّق من الجهة المختصة أو من مخلّص جمركي مرخّص قبل أي إجراء.",
    more: "اقرأ المزيد",
    title: "يُرجى التحقّق قبل الاستخدام",
    body: "هذا الدليل للمعرفة العامة والتعلّم فقط، وليس استشارة قانونية أو ضريبية أو جمركية. تتغيّر الأنظمة والرسوم والأسعار والمواعيد كثيرًا، وتختلف حسب البلد والميناء ونوع البضاعة. قبل الشحن أو الدفع أو التوقيع أو تقديم أي مستند، تأكّد من التفاصيل لدى الجمارك أو خط الشحن أو وكيل الشحن، أو لدى مخلّص جمركي مرخّص. الأمثلة للتدريب فقط. لا نتحمّل مسؤولية أي خسارة تنتج عن استخدام هذه المعلومات.",
    calc: "تقدير فقط. أكّد المبلغ النهائي مع وكيل الشحن أو المخلّص قبل تقديم عرض السعر أو الدفع.",
  },
  rates: "الأسعار للاسترشاد وقد تكون متأخرة بضع ساعات. السعر لدى الصائغ أو البنك أو محطة الوقود أو السوق هو المعتمد.",
  ask: "مساعدة سريعة فقط، وقد تكون خاطئة. تحقّق بنفسك من أي أمر مهم.",
  letter: "اقرأ الرسالة كاملة وصحّح الأسماء والتواريخ والتفاصيل قبل تقديمها.",
  news: "العناوين من مواقع إخبارية. اقرأ الخبر كاملًا قبل إعادة إرساله.",
  card: "عندما تصبح بطاقتك جاهزة، راجع الجانب المراثي وأخبر المكتب إن كان فيه خطأ.",
};

export const CHECK: Record<Lang, CheckText> = { en: EN, hn: HN, hi: HI, mr: MR, ur: UR, ar: AR };
