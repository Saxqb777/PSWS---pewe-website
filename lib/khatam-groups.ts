import type { Lang } from "@/lib/lang";

/**
 * Khatam groups, shared by the server and the page: how many juz one phone
 * may hold at a time, and the words, in five languages. The rest of the
 * Khatam's words (the juz, read, give back) are the village Khatam's own.
 */

/** a phone holds at most ten juz of a group at a time (one person may read a third of it) */
export const GROUP_OPEN = 10;

/** a group's link: /quran/g/ and eight letters */
export const GROUP_CODE = /^[a-z0-9]{8}$/;

export interface GroupWords {
  title: string;
  /** the way in from the front page */
  homeLink: string;
  line: string;
  nameLabel: string;
  namePh: string;
  make: string;
  making: string;
  yours: string;
  open: string;
  share: string;
  copy: string;
  copied: string;
  invite: (name: string, url: string) => string;
  finishedN: (n: number) => string;
  counts: string;
  busy: string;
  bad: string;
  slow: string;
  net: string;
  notFound: string;
  groupOf: string;
  back: string;
}

export const GROUP_WORDS: Record<Lang, GroupWords> = {
  en: {
    title: "Khatam groups",
    homeLink: "Make a khatam for your family or friends",
    line: "Make a khatam for your family, friends or mohalla. Share the link on WhatsApp; each person takes a juz and reads it.",
    nameLabel: "Name of the group",
    namePh: "e.g. Family khatam, Ramadan 2027",
    make: "Make the group",
    making: "Making…",
    yours: "Your groups",
    open: "Open",
    share: "Share on WhatsApp",
    copy: "Copy link",
    copied: "Link copied",
    invite: (n, u) => `Assalamu Alaikum. Join our Quran khatam "${n}" on Pewe: take one juz and read it. ${u}`,
    finishedN: (n) => (n === 1 ? "1 khatam completed in this group" : `${n} khatams completed in this group`),
    counts: "Only those with this link see this group. Counts only, never names. A juz not read in 7 days is free again.",
    busy: "You have ten juz already. Mark one read first.",
    bad: "Give the group a name: 2 to 60 letters, no links.",
    slow: "Too many groups made from here today. Try tomorrow.",
    net: "No internet. Try again.",
    notFound: "This group link is not right. Ask for the link again.",
    groupOf: "A Pewe khatam group",
    back: "Pewe's own Khatam",
  },
  hn: {
    title: "Khatam groups",
    homeLink: "Apne ghar ya doston ke liye khatam banaiye",
    line: "Apne ghar, doston ya mohalle ke liye khatam banaiye. Link WhatsApp par bhejiye; har koi ek para lekar padhe.",
    nameLabel: "Group ka naam",
    namePh: "jaise Ghar ka khatam, Ramzan 2027",
    make: "Group banaiye",
    making: "Ban raha hai…",
    yours: "Aapke groups",
    open: "Kholiye",
    share: "WhatsApp par bhejiye",
    copy: "Link copy kijiye",
    copied: "Link copy ho gaya",
    invite: (n, u) => `Assalamu Alaikum. Pewe par hamare Quran khatam "${n}" mein shaamil hoiye: ek para lekar padhiye. ${u}`,
    finishedN: (n) => `Is group mein ${n} khatam poore hue`,
    counts: "Sirf link waale hi yeh group dekh sakte hain. Sirf ginti, naam kabhi nahin. 7 din mein na padha gaya para phir khaali ho jaata hai.",
    busy: "Aapke paas pehle se das para hain. Pehle ek padh lijiye.",
    bad: "Group ko naam dijiye: 2 se 60 akshar, link nahin.",
    slow: "Yahan se aaj bahut group bane. Kal koshish kijiye.",
    net: "Internet nahin hai. Phir koshish kijiye.",
    notFound: "Yeh group link sahi nahin hai. Link dobara maangiye.",
    groupOf: "Pewe khatam group",
    back: "Pewe ka apna Khatam",
  },
  hi: {
    title: "ख़त्म ग्रुप",
    homeLink: "अपने घर या दोस्तों के लिए ख़त्म बनाइए",
    line: "अपने घर, दोस्तों या मोहल्ले के लिए ख़त्म बनाइए। लिंक व्हाट्सऐप पर भेजिए; हर कोई एक पारा लेकर पढ़े।",
    nameLabel: "ग्रुप का नाम",
    namePh: "जैसे घर का ख़त्म, रमज़ान 2027",
    make: "ग्रुप बनाइए",
    making: "बन रहा है…",
    yours: "आपके ग्रुप",
    open: "खोलिए",
    share: "व्हाट्सऐप पर भेजिए",
    copy: "लिंक कॉपी कीजिए",
    copied: "लिंक कॉपी हो गया",
    invite: (n, u) => `अस्सलामु अलैकुम। पेवे पर हमारे क़ुरआन ख़त्म "${n}" में शामिल होइए: एक पारा लेकर पढ़िए। ${u}`,
    finishedN: (n) => `इस ग्रुप में ${n} ख़त्म पूरे हुए`,
    counts: "सिर्फ़ लिंक वाले ही यह ग्रुप देख सकते हैं। सिर्फ़ गिनती, नाम कभी नहीं। 7 दिन में न पढ़ा गया पारा फिर ख़ाली हो जाता है।",
    busy: "आपके पास पहले से दस पारे हैं। पहले एक पढ़ लीजिए।",
    bad: "ग्रुप को नाम दीजिए: 2 से 60 अक्षर, लिंक नहीं।",
    slow: "यहाँ से आज बहुत ग्रुप बने। कल कोशिश कीजिए।",
    net: "इंटरनेट नहीं है। फिर कोशिश कीजिए।",
    notFound: "यह ग्रुप लिंक सही नहीं है। लिंक दोबारा माँगिए।",
    groupOf: "पेवे ख़त्म ग्रुप",
    back: "पेवे का अपना ख़त्म",
  },
  mr: {
    title: "खतम गट",
    homeLink: "आपल्या घरासाठी किंवा मित्रांसाठी खतम बनवा",
    line: "आपल्या घरासाठी, मित्रांसाठी किंवा मोहल्ल्यासाठी खतम बनवा. लिंक व्हॉट्सॲपवर पाठवा; प्रत्येकाने एक पारा घेऊन वाचावा.",
    nameLabel: "गटाचे नाव",
    namePh: "उदा. घरचा खतम, रमजान 2027",
    make: "गट बनवा",
    making: "बनत आहे…",
    yours: "तुमचे गट",
    open: "उघडा",
    share: "व्हॉट्सॲपवर पाठवा",
    copy: "लिंक कॉपी करा",
    copied: "लिंक कॉपी झाली",
    invite: (n, u) => `अस्सलामु अलैकुम. पेवेवरील आमच्या कुरआन खतम "${n}" मध्ये सामील व्हा: एक पारा घेऊन वाचा. ${u}`,
    finishedN: (n) => `या गटात ${n} खतम पूर्ण झाले`,
    counts: "फक्त लिंक असलेलेच हा गट पाहू शकतात. फक्त मोजणी, नाव कधीच नाही. 7 दिवसांत न वाचलेला पारा पुन्हा मोकळा होतो.",
    busy: "तुमच्याकडे आधीच दहा पारे आहेत. आधी एक वाचून पूर्ण करा.",
    bad: "गटाला नाव द्या: 2 ते 60 अक्षरे, लिंक नको.",
    slow: "इथून आज खूप गट बनले. उद्या प्रयत्न करा.",
    net: "इंटरनेट नाही. पुन्हा प्रयत्न करा.",
    notFound: "ही गट लिंक बरोबर नाही. लिंक पुन्हा मागा.",
    groupOf: "पेवे खतम गट",
    back: "पेवेचा स्वतःचा खतम",
  },
  ur: {
    title: "ختم گروپ",
    homeLink: "اپنے گھر یا دوستوں کے لیے ختم بنائیے",
    line: "اپنے گھر، دوستوں یا محلے کے لیے ختم بنائیے۔ لنک واٹس ایپ پر بھیجیے؛ ہر کوئی ایک پارہ لے کر پڑھے۔",
    nameLabel: "گروپ کا نام",
    namePh: "جیسے گھر کا ختم، رمضان 2027",
    make: "گروپ بنائیے",
    making: "بن رہا ہے…",
    yours: "آپ کے گروپ",
    open: "کھولیے",
    share: "واٹس ایپ پر بھیجیے",
    copy: "لنک کاپی کیجیے",
    copied: "لنک کاپی ہو گیا",
    invite: (n, u) => `السلام علیکم۔ پیوے پر ہمارے قرآن ختم "${n}" میں شامل ہوئیے: ایک پارہ لے کر پڑھیے۔ ${u}`,
    finishedN: (n) => `اس گروپ میں ${n} ختم پورے ہوئے`,
    counts: "صرف لنک والے ہی یہ گروپ دیکھ سکتے ہیں۔ صرف گنتی، نام کبھی نہیں۔ 7 دن میں نہ پڑھا گیا پارہ پھر خالی ہو جاتا ہے۔",
    busy: "آپ کے پاس پہلے سے دس پارے ہیں۔ پہلے ایک پڑھ لیجیے۔",
    bad: "گروپ کو نام دیجیے: 2 سے 60 حروف، لنک نہیں۔",
    slow: "یہاں سے آج بہت گروپ بنے۔ کل کوشش کیجیے۔",
    net: "انٹرنیٹ نہیں ہے۔ پھر کوشش کیجیے۔",
    notFound: "یہ گروپ لنک درست نہیں۔ لنک دوبارہ مانگیے۔",
    groupOf: "پیوے ختم گروپ",
    back: "پیوے کا اپنا ختم",
  },
  ar: {
    title: "مجموعات الختمة",
    homeLink: "اصنع ختمة لعائلتك أو أصدقائك",
    line: "اصنع ختمة لعائلتك أو أصدقائك أو حيّك. أرسل الرابط على واتساب؛ يأخذ كل شخص جزءًا ويقرؤه.",
    nameLabel: "اسم المجموعة",
    namePh: "مثلًا: ختمة العائلة، رمضان 2027",
    make: "أنشئ المجموعة",
    making: "جارٍ الإنشاء…",
    yours: "مجموعاتك",
    open: "افتح",
    share: "أرسل على واتساب",
    copy: "انسخ الرابط",
    copied: "تم نسخ الرابط",
    invite: (n, u) => `السلام عليكم. انضمّ إلى ختمة القرآن الخاصة بنا "${n}" على بيوي: خذ جزءًا واحدًا واقرأه. ${u}`,
    finishedN: (n) => (n === 1 ? "اكتملت ختمة واحدة في هذه المجموعة" : n === 2 ? "اكتملت ختمتان في هذه المجموعة" : n % 100 >= 3 && n % 100 <= 10 ? `اكتملت ${n} ختمات في هذه المجموعة` : `اكتملت ${n} ختمة في هذه المجموعة`),
    counts: "لا يرى هذه المجموعة إلا من معه الرابط. أعداد فقط، ولا أسماء أبدًا. الجزء الذي لا يُقرأ خلال 7 أيام يصبح متاحًا من جديد.",
    busy: "لديك عشرة أجزاء بالفعل. علّم جزءًا واحدًا كمقروء أولًا.",
    bad: "أعطِ المجموعة اسمًا: من 2 إلى 60 حرفًا، بدون روابط.",
    slow: "أُنشئت مجموعات كثيرة من هنا اليوم. حاول غدًا.",
    net: "لا يوجد إنترنت. حاول مرة أخرى.",
    notFound: "رابط هذه المجموعة غير صحيح. اطلب الرابط مرة أخرى.",
    groupOf: "مجموعة ختمة من بيوي",
    back: "ختمة بيوي الخاصة",
  },
};
