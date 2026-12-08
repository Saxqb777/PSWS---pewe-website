import type { Lang } from "@/lib/lang";
import type { IconName } from "@/components/site/place-icon";

/**
 * What is new on the site, for the pop-up that greets a returning visitor
 * once after an update, and the short tour that takes them to each new
 * thing. For the next update: change RELEASE and replace STEPS; every phone
 * that has been here before then sees the new list once.
 *
 * Each step names the page it lives on and where on the page to point
 * (the first of `targets` that is on the screen; a data-tour mark in the
 * page, or an id).
 */
export const RELEASE = "2026-12-08";

type Words = { title: string; line: string; note: string };

export interface TourStep {
  id: string;
  href: string;
  targets: string[];
  icon: IconName;
  t: Record<Lang, Words>;
}

export const STEPS: TourStep[] = [
  {
    id: "find",
    href: "/",
    targets: ['[data-tour="find"]'],
    icon: "search",
    t: {
      en: { title: "Find anything", line: "Type in any language", note: "Type anything in your own words, like gold rate, bus to Chiplun or Zakat. It takes you to the right place." },
      hn: { title: "Kuch bhi dhoondhiye", line: "Kisi bhi bhasha mein likhiye", note: "Apne shabdon mein kuch bhi likhiye, jaise sona bhaav, Chiplun bus ya Zakat. Sahi jagah le jaayega." },
      hi: { title: "कुछ भी खोजिए", line: "किसी भी भाषा में लिखिए", note: "अपने शब्दों में कुछ भी लिखिए, जैसे सोने का भाव, चिपलून बस या ज़कात। सही जगह ले जाएगा।" },
      mr: { title: "काहीही शोधा", line: "कोणत्याही भाषेत लिहा", note: "आपल्या शब्दांत काहीही लिहा, जसे सोन्याचा भाव, चिपळूण बस किंवा जकात. योग्य ठिकाणी नेईल." },
      ur: { title: "کچھ بھی تلاش کیجیے", line: "کسی بھی زبان میں لکھیے", note: "اپنے الفاظ میں کچھ بھی لکھیے، جیسے سونے کا بھاؤ، چپلون بس یا زکوٰۃ۔ صحیح جگہ لے جائے گا۔" },
    },
  },
  {
    id: "bar",
    href: "/",
    targets: ['[data-tour="bar"]', '[data-tour="menu"]'],
    icon: "home",
    t: {
      en: { title: "Always one tap away", line: "Home, Namaz, Board, Menu", note: "Home, Namaz, Board, Ask for help and the Menu stay in the bar. The Menu has every page, in groups." },
      hn: { title: "Hamesha ek tap door", line: "Home, Namaz, Board, Menu", note: "Home, Namaz, Board, Madad aur Menu hamesha bar mein. Menu mein saare page, groups mein." },
      hi: { title: "हमेशा एक टैप दूर", line: "होम, नमाज़, बोर्ड, मेन्यू", note: "होम, नमाज़, बोर्ड, मदद और मेन्यू हमेशा बार में। मेन्यू में सारे पन्ने, समूहों में।" },
      mr: { title: "नेहमी एका टॅपवर", line: "मुख्यपान, नमाज, फलक, मेनू", note: "मुख्यपान, नमाज, फलक, मदत आणि मेनू नेहमी बारमध्ये. मेनूमध्ये सगळी पाने, गटांमध्ये." },
      ur: { title: "ہمیشہ ایک ٹیپ دور", line: "ہوم، نماز، بورڈ، مینو", note: "ہوم، نماز، بورڈ، مدد اور مینو ہمیشہ بار میں۔ مینو میں سارے صفحات، گروپوں میں۔" },
    },
  },
  {
    id: "chat",
    href: "/chat",
    targets: ['[data-tour="chat"]'],
    icon: "chat",
    t: {
      en: { title: "Pewe chat", line: "Talk with everyone", note: "Talk with everyone from Pewe, at home or far away. Kind words only; committee members look after it." },
      hn: { title: "Pewe chat", line: "Sab se baat kariye", note: "Pewe ke sab logon se baat kariye, gaon mein ho ya door. Sirf achhi baatein; committee sambhalti hai." },
      hi: { title: "पेवे चैट", line: "सब से बात कीजिए", note: "पेवे के सब लोगों से बात कीजिए, गाँव में हों या दूर। सिर्फ़ अच्छी बातें; कमेटी सँभालती है।" },
      mr: { title: "पेवे चॅट", line: "सगळ्यांशी बोला", note: "पेवेच्या सगळ्यांशी बोला, गावात असा किंवा दूर. फक्त चांगले बोलणे; कमिटी सांभाळते." },
      ur: { title: "پیوے چیٹ", line: "سب سے بات کیجیے", note: "پیوے کے سب لوگوں سے بات کیجیے، گاؤں میں ہوں یا دور۔ صرف اچھی باتیں؛ کمیٹی سنبھالتی ہے۔" },
    },
  },
  {
    id: "quran",
    href: "/quran",
    targets: ['[data-tour="quran"]'],
    icon: "quran",
    t: {
      en: { title: "The Quran as a book", line: "Pages, and listen ayah by ayah", note: "Pages like a printed Quran. Tap an ayah and press Listen: it is recited from there, lit up as it is read." },
      hn: { title: "Quran kitaab ki tarah", line: "Safhe, aur ayat-ayat suniye", note: "Chhape hue Quran jaise safhe. Kisi ayat ko dabaiye aur Suniye: wahan se tilawat, padhi ja rahi ayat chamakti hai." },
      hi: { title: "क़ुरआन किताब की तरह", line: "सफ़्हे, और आयत-आयत सुनिए", note: "छपे हुए क़ुरआन जैसे सफ़्हे। किसी आयत को दबाइए और सुनिए: वहाँ से तिलावत, पढ़ी जा रही आयत चमकती है।" },
      mr: { title: "कुरआन पुस्तकासारखे", line: "पाने, आणि आयत-आयत ऐका", note: "छापील कुरआनसारखी पाने. एखाद्या आयतवर दाबा आणि ऐका: तिथून तिलावत, वाचली जाणारी आयत उजळते." },
      ur: { title: "قرآن کتاب کی طرح", line: "صفحات، اور آیت آیت سنیے", note: "چھپے ہوئے قرآن جیسے صفحات۔ کسی آیت کو دبائیے اور سنیے: وہاں سے تلاوت، پڑھی جا رہی آیت چمکتی ہے۔" },
    },
  },
  {
    id: "committee",
    href: "/about",
    targets: ['[data-tour="committee"]'],
    icon: "about",
    t: {
      en: { title: "The committee, as a chart", line: "Who does what", note: "Who does what in the management committee, from the President down." },
      hn: { title: "Committee ka chart", line: "Kaun kya karta hai", note: "Management committee mein kaun kya karta hai, President se shuru." },
      hi: { title: "कमेटी का चार्ट", line: "कौन क्या करता है", note: "मैनेजमेंट कमेटी में कौन क्या करता है, प्रेसिडेंट से शुरू।" },
      mr: { title: "कमिटीचा तक्ता", line: "कोण काय करते", note: "व्यवस्थापन कमिटीत कोण काय करते, अध्यक्षांपासून." },
      ur: { title: "کمیٹی کا چارٹ", line: "کون کیا کرتا ہے", note: "مینیجمنٹ کمیٹی میں کون کیا کرتا ہے، صدر سے شروع۔" },
    },
  },
  {
    id: "guhagar",
    href: "/news",
    targets: ["#guhagar"],
    icon: "news",
    t: {
      en: { title: "Guhagar news", line: "From the leading papers", note: "The latest from Guhagar, gathered from the leading papers, a few lines each." },
      hn: { title: "Guhagar ki khabrein", line: "Bade akhbaaron se", note: "Guhagar ki taaza khabrein, bade akhbaaron se, har ek do-teen line mein." },
      hi: { title: "गुहागर की ख़बरें", line: "बड़े अख़बारों से", note: "गुहागर की ताज़ा ख़बरें, बड़े अख़बारों से, हर एक दो-तीन लाइन में।" },
      mr: { title: "गुहागरच्या बातम्या", line: "मोठ्या वृत्तपत्रांतून", note: "गुहागरच्या ताज्या बातम्या, मोठ्या वृत्तपत्रांतून, प्रत्येकी दोन-तीन ओळींत." },
      ur: { title: "گوہاگر کی خبریں", line: "بڑے اخباروں سے", note: "گوہاگر کی تازہ خبریں، بڑے اخباروں سے، ہر ایک دو تین سطروں میں۔" },
    },
  },
  {
    id: "market",
    href: "/rates",
    targets: ["#market"],
    icon: "rates",
    t: {
      en: { title: "Market rates", line: "Vegetables, fish and meat", note: "Vegetables, fish, chicken and mutton for the Guhagar side and Mumbai, with the shop and market rate." },
      hn: { title: "Bazaar bhaav", line: "Sabzi, machhli aur gosht", note: "Guhagar taraf aur Mumbai ke sabzi, machhli, chicken aur mutton ke bhaav, dukaan aur mandi dono." },
      hi: { title: "बाज़ार भाव", line: "सब्ज़ी, मछली और गोश्त", note: "गुहागर तरफ़ और मुंबई के सब्ज़ी, मछली, चिकन और मटन के भाव, दुकान और मंडी दोनों।" },
      mr: { title: "बाजारभाव", line: "भाजी, मासे आणि मटण", note: "गुहागर बाजू आणि मुंबईचे भाजी, मासे, चिकन आणि मटणाचे भाव, दुकान आणि बाजार दोन्ही." },
      ur: { title: "بازار بھاؤ", line: "سبزی، مچھلی اور گوشت", note: "گوہاگر کی طرف اور ممبئی کے سبزی، مچھلی، چکن اور مٹن کے بھاؤ، دکان اور منڈی دونوں۔" },
    },
  },
];

/** The words around the list and the tour. */
export const NEW_WORDS: Record<Lang, { eyebrow: string; title: string; lead: string; show: string; later: string; next: string; done: string; end: string; go: string; step: (i: number, n: number) => string; bell: string }> = {
  en: { eyebrow: "Updated", title: "New on Pewe", lead: "A few new things on the site. The tour takes a minute.", show: "Show me around", later: "Later", next: "Next", done: "Done", end: "End tour", go: "Show me", step: (i, n) => `${i} of ${n}`, bell: "See what's new on the site" },
  hn: { eyebrow: "Naya", title: "Pewe par naya", lead: "Site par kuch nayi cheezein. Tour mein ek minute lagega.", show: "Dikhaiye", later: "Baad mein", next: "Aage", done: "Ho gaya", end: "Tour band", go: "Dikhaiye", step: (i, n) => `${n} mein se ${i}`, bell: "Site par naya kya hai, dekhiye" },
  hi: { eyebrow: "नया", title: "पेवे पर नया", lead: "साइट पर कुछ नई चीज़ें। टूर में एक मिनट लगेगा।", show: "दिखाइए", later: "बाद में", next: "आगे", done: "हो गया", end: "टूर बंद", go: "दिखाइए", step: (i, n) => `${n} में से ${i}`, bell: "साइट पर नया क्या है, देखिए" },
  mr: { eyebrow: "नवे", title: "पेवेवर नवे", lead: "साइटवर काही नव्या गोष्टी. टूरला एक मिनिट लागेल.", show: "दाखवा", later: "नंतर", next: "पुढे", done: "झाले", end: "टूर बंद", go: "दाखवा", step: (i, n) => `${n} पैकी ${i}`, bell: "साइटवर नवे काय, पहा" },
  ur: { eyebrow: "نیا", title: "پیوے پر نیا", lead: "سائٹ پر کچھ نئی چیزیں۔ ٹور میں ایک منٹ لگے گا۔", show: "دکھائیے", later: "بعد میں", next: "آگے", done: "ہو گیا", end: "ٹور بند", go: "دکھائیے", step: (i, n) => `${n} میں سے ${i}`, bell: "سائٹ پر نیا کیا ہے، دیکھیے" },
};
