import type { Lang } from "@/lib/lang";

/** The words on /business that are not in the page head: the lead card, the cards, and putting up your own. */
export interface BusinessPageWords {
  /** over the place chips */
  where: string;
  /** Khalid's transport, first */
  firstTag: string;
  allTransport: (n: number) => string;
  /** before the visiting card's photo, for a screen reader */
  card: string;
  share: string;
  /** the band at the foot */
  putTitle: string;
  /** places with no business up yet */
  /** in "Your business on this page": people abroad can put theirs up too */
  abroad: string;
  /** what happens, in order, when you put up your business */
  steps: [string, string, string];
  put: string;
}

export const BUSINESS_PAGE: Record<Lang, BusinessPageWords> = {
  en: {
    where: "Where they are",
    firstTag: "On top now · everyone gets a turn, 2 hours each",
    allTransport: (n) => `All Pewe transport (${n})`,
    card: "Visiting card:",
    share: "Share",
    putTitle: "Your business on this page",
    abroad: "Living in the Gulf or abroad? Your business can go here too.",
    steps: [
      "Send it with the form: the shop, what it does and where, your number, and a photo of your visiting card.",
      "A committee member checks it.",
      "It goes up here, with Call and WhatsApp buttons.",
    ],
    put: "Put up your business",
  },
  hn: {
    where: "Kahan hain",
    firstTag: "Abhi sabse upar · sab ki baari aati hai, 2 ghante",
    allTransport: (n) => `Pewe ki saari gaadiyan (${n})`,
    card: "Visiting card:",
    share: "Bhejiye",
    putTitle: "Aapka kaarobaar is page par",
    abroad: "Gulf ya bahar rehte hain? Aapka kaarobaar bhi yahan aa sakta hai.",
    steps: [
      "Form bhariye: dukaan, kya kaam aur kahan, aapka number, aur visiting card ki photo.",
      "Committee ka ek member use dekhega.",
      "Phir woh yahan lagega, Call aur WhatsApp ke saath.",
    ],
    put: "Apna kaarobaar daaliye",
  },
  hi: {
    where: "कहाँ हैं",
    firstTag: "अभी सबसे ऊपर · सब की बारी आती है, 2 घंटे",
    allTransport: (n) => `पेवे की सारी गाड़ियाँ (${n})`,
    card: "विज़िटिंग कार्ड:",
    share: "भेजिए",
    putTitle: "आपका कारोबार इस पन्ने पर",
    abroad: "खाड़ी या विदेश में रहते हैं? आपका कारोबार भी यहाँ आ सकता है।",
    steps: [
      "फ़ॉर्म भरिए: दुकान, क्या काम और कहाँ, आपका नंबर, और विज़िटिंग कार्ड की फ़ोटो।",
      "कमेटी का एक सदस्य उसे देखेगा।",
      "फिर वह यहाँ लगेगा, कॉल और व्हाट्सऐप के साथ।",
    ],
    put: "अपना कारोबार डालिए",
  },
  mr: {
    where: "कुठे आहेत",
    firstTag: "आत्ता सर्वात वर · प्रत्येकाची पाळी येते, 2 तास",
    allTransport: (n) => `पेवेची सर्व वाहने (${n})`,
    card: "व्हिजिटिंग कार्ड:",
    share: "पाठवा",
    putTitle: "तुमचा व्यवसाय या पानावर",
    abroad: "आखाती देशात किंवा परदेशात राहता? तुमचा व्यवसायही इथे येऊ शकतो.",
    steps: [
      "फॉर्म भरा: दुकान, काय काम आणि कुठे, तुमचा नंबर, आणि व्हिजिटिंग कार्डचा फोटो.",
      "समितीचा एक सदस्य तो तपासेल.",
      "मग तो इथे लागेल, कॉल आणि व्हॉट्सॲपसह.",
    ],
    put: "तुमचा व्यवसाय टाका",
  },
  ur: {
    where: "کہاں ہیں",
    firstTag: "ابھی سب سے اوپر · سب کی باری آتی ہے، 2 گھنٹے",
    allTransport: (n) => `پیوے کی ساری گاڑیاں (${n})`,
    card: "وزیٹنگ کارڈ:",
    share: "بھیجیے",
    putTitle: "آپ کا کاروبار اس صفحے پر",
    abroad: "خلیج یا بیرونِ ملک رہتے ہیں؟ آپ کا کاروبار بھی یہاں آ سکتا ہے۔",
    steps: [
      "فارم بھریے: دکان، کیا کام اور کہاں، آپ کا نمبر، اور وزیٹنگ کارڈ کی فوٹو۔",
      "کمیٹی کا ایک ممبر اسے دیکھے گا۔",
      "پھر وہ یہاں لگے گا، کال اور واٹس ایپ کے ساتھ۔",
    ],
    put: "اپنا کاروبار ڈالیے",
  },
  ar: {
    where: "أين هي",
    firstTag: "في الأعلى الآن · لكل واحد دوره، ساعتان لكل دور",
    allTransport: (n) => `كل مركبات بيوي (${n})`,
    card: "بطاقة العمل:",
    share: "شارك",
    putTitle: "عملك على هذه الصفحة",
    abroad: "تعيش في الخليج أو خارج الهند؟ يمكن أن يظهر عملك هنا أيضًا.",
    steps: [
      "أرسله بالاستمارة: المحل، وما يعمل وأين، ورقمك، وصورة بطاقة عملك.",
      "يراجعه أحد أعضاء اللجنة.",
      "ثم يُنشر هنا، مع زرّي الاتصال وواتساب.",
    ],
    put: "أضف عملك",
  },
};
