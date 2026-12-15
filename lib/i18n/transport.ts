import type { Lang } from "@/lib/lang";

/**
 * Pewe transport (/transport): the vehicles Pewe people run, to call or
 * WhatsApp, apart from travel (trains, flights and booking, on /travel).
 */
export interface TransportText {
  title: string;
  titleEm: string;
  lead: string;
  local: string;
  localLine: string;
  school: string;
  schoolLine: string;
  hello: string;
  empty: string;
  travelTitle: string;
  travelLine: string;
  travel: string;
  bus: string;
  send: string;
  guide: { title: string; steps: string[] };
}

export const TRANSPORT: Record<Lang, TransportText> = {
  en: {
    title: "Pewe",
    titleEm: "transport",
    lead: "Vehicles run by Pewe people: for Talwal, Chikli-Pata, Shringartali, Guhagar, Chiplun, Khed and trips anywhere in India. Call or WhatsApp them straight from here.",
    local: "Vehicles",
    localLine: "Local trips and trips anywhere in India",
    school: "Driving school and RTO work",
    schoolLine: "Licence, training and RTO papers",
    hello: "I found your number on Pewe transport. I need a vehicle.",
    empty: "The numbers are being added. Please look again soon.",
    travelTitle: "Going further?",
    travelLine: "Trains, flights, the Mumbai buses and Ola or Uber are on Travel. The red ST bus times are on ST bus.",
    travel: "Travel and booking",
    bus: "ST bus times",
    send: "Add a vehicle number",
    guide: {
      title: "How to use Pewe transport",
      steps: [
        "Each row is one person with a vehicle, Khalid's first.",
        "Tap Call to ring them, or WhatsApp to send a message.",
        "For trains, flights and booking, open Travel and booking.",
        "Run a vehicle yourself? Tap Add a vehicle number; a committee member checks it first.",
      ],
    },
  },
  hn: {
    title: "Pewe ki",
    titleEm: "gaadiyan",
    lead: "Pewe ke logon ki gaadiyan: Talwal, Chikli-Pata, Shringartali, Guhagar, Chiplun, Khed aur poore India ke liye. Yahin se call ya WhatsApp kijiye.",
    local: "Gaadiyan",
    localLine: "Aas-paas aur poore India ki trip",
    school: "Driving school aur RTO ka kaam",
    schoolLine: "Licence, training aur RTO ke kaagaz",
    hello: "Maine aapka number Pewe transport par dekha. Mujhe gaadi chahiye.",
    empty: "Number daale ja rahe hain. Thodi der baad dekhiye.",
    travelTitle: "Door jaana hai?",
    travelLine: "Train, flight, Mumbai ki bus aur Ola ya Uber 'Safar aur booking' par hain. Laal ST bus ka waqt 'ST bus' par hai.",
    travel: "Safar aur booking",
    bus: "ST bus ka waqt",
    send: "Gaadi ka number daaliye",
    guide: {
      title: "Pewe transport kaise chalayein",
      steps: [
        "Har line ek gaadi waala hai, sabse pehle Khalid ki.",
        "Call dabaiye ya WhatsApp par message bhejiye.",
        "Train, flight aur booking ke liye 'Safar aur booking' kholiye.",
        "Aapki gaadi hai? 'Gaadi ka number daaliye' dabaiye; committee pehle dekhegi.",
      ],
    },
  },
  hi: {
    title: "पेवे की",
    titleEm: "गाड़ियाँ",
    lead: "पेवे के लोगों की गाड़ियाँ: तळवळ, चिखली-पाटा, शृंगारतळी, गुहागर, चिपलूण, खेड और पूरे भारत के लिए। यहीं से कॉल या व्हाट्सऐप कीजिए।",
    local: "गाड़ियाँ",
    localLine: "आस-पास और पूरे भारत की यात्रा",
    school: "ड्राइविंग स्कूल और आरटीओ का काम",
    schoolLine: "लाइसेंस, ट्रेनिंग और आरटीओ के काग़ज़",
    hello: "मैंने आपका नंबर पेवे ट्रांसपोर्ट पर देखा। मुझे गाड़ी चाहिए।",
    empty: "नंबर डाले जा रहे हैं। थोड़ी देर बाद देखिए।",
    travelTitle: "दूर जाना है?",
    travelLine: "ट्रेन, फ़्लाइट, मुंबई की बस और ओला या उबर 'सफ़र और बुकिंग' पर हैं। लाल एसटी बस का समय 'एसटी बस' पर है।",
    travel: "सफ़र और बुकिंग",
    bus: "एसटी बस का समय",
    send: "गाड़ी का नंबर डालिए",
    guide: {
      title: "पेवे ट्रांसपोर्ट कैसे चलाएँ",
      steps: [
        "हर पंक्ति एक गाड़ी वाला है, सबसे पहले ख़ालिद की।",
        "कॉल दबाइए या व्हाट्सऐप पर संदेश भेजिए।",
        "ट्रेन, फ़्लाइट और बुकिंग के लिए 'सफ़र और बुकिंग' खोलिए।",
        "आपकी गाड़ी है? 'गाड़ी का नंबर डालिए' दबाइए; कमेटी पहले देखेगी।",
      ],
    },
  },
  mr: {
    title: "पेवेची",
    titleEm: "वाहने",
    lead: "पेवेच्या लोकांची वाहने: तळवळ, चिखली-पाटा, शृंगारतळी, गुहागर, चिपळूण, खेड आणि संपूर्ण भारतासाठी. इथूनच कॉल किंवा व्हॉट्सॲप करा.",
    local: "वाहने",
    localLine: "जवळपास आणि संपूर्ण भारताच्या सहली",
    school: "ड्रायव्हिंग स्कूल आणि आरटीओचे काम",
    schoolLine: "परवाना, प्रशिक्षण आणि आरटीओची कागदपत्रे",
    hello: "मी तुमचा नंबर पेवे ट्रान्सपोर्टवर पाहिला. मला वाहन हवे आहे.",
    empty: "नंबर टाकले जात आहेत. थोड्या वेळाने पहा.",
    travelTitle: "लांब जायचे आहे?",
    travelLine: "ट्रेन, विमान, मुंबईच्या बस आणि ओला किंवा उबर 'प्रवास आणि बुकिंग' वर आहेत. लाल एसटी बसच्या वेळा 'एसटी बस' वर आहेत.",
    travel: "प्रवास आणि बुकिंग",
    bus: "एसटी बसच्या वेळा",
    send: "वाहनाचा नंबर टाका",
    guide: {
      title: "पेवे ट्रान्सपोर्ट कसे वापरावे",
      steps: [
        "प्रत्येक ओळ एक वाहनवाला आहे, सर्वात आधी खालिद यांचे.",
        "कॉल दाबा किंवा व्हॉट्सॲपवर संदेश पाठवा.",
        "ट्रेन, विमान आणि बुकिंगसाठी 'प्रवास आणि बुकिंग' उघडा.",
        "तुमचे वाहन आहे? 'वाहनाचा नंबर टाका' दाबा; समिती आधी पाहील.",
      ],
    },
  },
  ur: {
    title: "پیوے کی",
    titleEm: "گاڑیاں",
    lead: "پیوے کے لوگوں کی گاڑیاں: تلوال، چکھلی پاٹا، شرنگارتلی، گوہاگر، چپلون، کھیڈ اور پورے بھارت کے لیے۔ یہیں سے کال یا واٹس ایپ کیجیے۔",
    local: "گاڑیاں",
    localLine: "آس پاس اور پورے بھارت کا سفر",
    school: "ڈرائیونگ اسکول اور آر ٹی او کا کام",
    schoolLine: "لائسنس، ٹریننگ اور آر ٹی او کے کاغذات",
    hello: "میں نے آپ کا نمبر پیوے ٹرانسپورٹ پر دیکھا۔ مجھے گاڑی چاہیے۔",
    empty: "نمبر ڈالے جا رہے ہیں۔ تھوڑی دیر بعد دیکھیے۔",
    travelTitle: "دور جانا ہے؟",
    travelLine: "ٹرین، فلائٹ، ممبئی کی بس اور اولا یا اوبر 'سفر اور بکنگ' پر ہیں۔ لال ایس ٹی بس کا وقت 'ایس ٹی بس' پر ہے۔",
    travel: "سفر اور بکنگ",
    bus: "ایس ٹی بس کا وقت",
    send: "گاڑی کا نمبر ڈالیے",
    guide: {
      title: "پیوے ٹرانسپورٹ کیسے چلائیں",
      steps: [
        "ہر سطر ایک گاڑی والا ہے، سب سے پہلے خالد کی۔",
        "کال دبائیے یا واٹس ایپ پر پیغام بھیجیے۔",
        "ٹرین، فلائٹ اور بکنگ کے لیے 'سفر اور بکنگ' کھولیے۔",
        "آپ کی گاڑی ہے؟ 'گاڑی کا نمبر ڈالیے' دبائیے؛ کمیٹی پہلے دیکھے گی۔",
      ],
    },
  },
  ar: {
    title: "مركبات",
    titleEm: "بيوي",
    lead: "مركبات يديرها أهل بيوي: إلى تلوال، وتشيكلي باتا، وشرينغارتالي، وغوهاغار، وتشيبلون، وخيد، ورحلات إلى أي مكان في الهند. اتصل بهم أو راسلهم على واتساب من هنا مباشرة.",
    local: "المركبات",
    localLine: "رحلات قريبة ورحلات إلى أي مكان في الهند",
    school: "مدرسة تعليم القيادة وأعمال آر تي أو (RTO)",
    schoolLine: "الرخصة، والتدريب، وأوراق آر تي أو",
    hello: "وجدت رقمك في صفحة مواصلات بيوي. أحتاج إلى مركبة.",
    empty: "تجري إضافة الأرقام. يُرجى النظر مرة أخرى قريبًا.",
    travelTitle: "تسافر أبعد؟",
    travelLine: "القطارات، والرحلات الجوية، وحافلات مومباي، وأولا أو أوبر في صفحة «السفر والحجز». ومواعيد حافلة إس تي الحمراء في صفحة «حافلة إس تي».",
    travel: "السفر والحجز",
    bus: "مواعيد حافلة إس تي",
    send: "أضف رقم مركبة",
    guide: {
      title: "كيف تستعمل صفحة مركبات بيوي",
      steps: [
        "كل سطر شخص لديه مركبة، وأولهم خالد.",
        "اضغط «اتصال» للاتصال به، أو «واتساب» لإرسال رسالة.",
        "للقطارات والرحلات الجوية والحجز، افتح «السفر والحجز».",
        "تملك مركبة؟ اضغط «أضف رقم مركبة»؛ يراجعه عضو من اللجنة أولًا.",
      ],
    },
  },
};
