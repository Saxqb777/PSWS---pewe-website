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
export const RELEASE = "2026-12-10";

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
      en: { title: "Ask Pewe", line: "Today's answers, or speak", note: "Ask in your own words, like gold rate, next bus to Chiplun or Isha jamaat. The answer comes with today's numbers. Tap the mic to speak." },
      hn: { title: "Pewe se poochhiye", line: "Aaj ke jawab, ya boliye", note: "Apne shabdon mein poochhiye, jaise sona bhaav, Chiplun ki agli bus ya Isha jamaat. Jawab aaj ke number ke saath aata hai. Bolne ke liye mic dabaiye." },
      hi: { title: "पेवे से पूछिए", line: "आज के जवाब, या बोलिए", note: "अपने शब्दों में पूछिए, जैसे सोने का भाव, चिपलून की अगली बस या ईशा जमात। जवाब आज के आँकड़ों के साथ आता है। बोलने के लिए माइक दबाइए।" },
      mr: { title: "पेवेला विचारा", line: "आजची उत्तरे, किंवा बोला", note: "आपल्या शब्दांत विचारा, जसे सोन्याचा भाव, चिपळूणची पुढची बस किंवा ईशा जमात. उत्तर आजच्या आकड्यांसह येते. बोलण्यासाठी माइक दाबा." },
      ur: { title: "پیوے سے پوچھیے", line: "آج کے جواب، یا بولیے", note: "اپنے الفاظ میں پوچھیے، جیسے سونے کا بھاؤ، چپلون کی اگلی بس یا عشاء کی جماعت۔ جواب آج کے اعداد کے ساتھ آتا ہے۔ بولنے کے لیے مائیک دبائیے۔" },
      ar: { title: "اسأل بيوي", line: "أجوبة اليوم، أو تكلّم", note: "اسأل بكلماتك، مثل سعر الذهب، أو الحافلة القادمة إلى تشيبلون، أو جماعة العشاء. يأتي الجواب بأرقام اليوم. اضغط على الميكروفون لتتكلّم." },
    },
  },
  {
    id: "join",
    href: "/",
    targets: ["#join"],
    icon: "members",
    t: {
      en: { title: "Join in", line: "Khatam, chat, cricket guess", note: "Things Pewe does together, on the front page: read a juz for the Khatam, talk in the chat, guess the match, walk with your family." },
      hn: { title: "Shaamil hoiye", line: "Khatam, chat, cricket", note: "Pewe mil kar jo karta hai, front page par: Khatam ke liye ek para padhiye, chat mein baat kariye, match ka andaaza lagaiye, parivaar ke saath chaliye." },
      hi: { title: "शामिल होइए", line: "ख़त्म, चैट, क्रिकेट", note: "पेवे मिलकर जो करता है, पहले पन्ने पर: ख़त्म के लिए एक पारा पढ़िए, चैट में बात कीजिए, मैच का अंदाज़ा लगाइए, परिवार के साथ चलिए।" },
      mr: { title: "सहभागी व्हा", line: "खतम, चॅट, क्रिकेट", note: "पेवे मिळून जे करते, पहिल्या पानावर: खतमसाठी एक पारा वाचा, चॅटमध्ये बोला, सामन्याचा अंदाज सांगा, कुटुंबासोबत चाला." },
      ur: { title: "شامل ہوئیے", line: "ختم، چیٹ، کرکٹ", note: "پیوے مل کر جو کرتا ہے، پہلے صفحے پر: ختم کے لیے ایک پارہ پڑھیے، چیٹ میں بات کیجیے، میچ کا اندازہ لگائیے، خاندان کے ساتھ چلیے۔" },
      ar: { title: "شارك معنا", line: "الختمة، الدردشة، الكريكيت", note: "ما تفعله بيوي معًا، في الصفحة الرئيسية: اقرأ جزءًا للختمة، تحدّث في الدردشة، خمّن نتيجة المباراة، امشِ مع عائلتك." },
    },
  },
  {
    id: "weather",
    href: "/weather",
    targets: ['[data-tour="weather"]'],
    icon: "weather",
    t: {
      en: { title: "Weather, here and abroad", line: "Pewe and 14 cities", note: "The week ahead in Pewe, and the weather in Dubai, Riyadh, London and 11 more cities where Pewe's people live." },
      hn: { title: "Mausam, yahan aur bahar", line: "Pewe aur 14 shehar", note: "Pewe ka poora hafta, aur Dubai, Riyadh, London samet 14 shehron ka mausam jahan Pewe ke log rehte hain." },
      hi: { title: "मौसम, यहाँ और बाहर", line: "पेवे और 14 शहर", note: "पेवे का पूरा हफ़्ता, और दुबई, रियाद, लंदन समेत 14 शहरों का मौसम जहाँ पेवे के लोग रहते हैं।" },
      mr: { title: "हवामान, इथे आणि बाहेर", line: "पेवे आणि 14 शहरे", note: "पेवेचा पूर्ण आठवडा, आणि दुबई, रियाध, लंडनसह 14 शहरांचे हवामान जिथे पेवेचे लोक राहतात." },
      ur: { title: "موسم، یہاں اور باہر", line: "پیوے اور 14 شہر", note: "پیوے کا پورا ہفتہ، اور دبئی، ریاض، لندن سمیت 14 شہروں کا موسم جہاں پیوے کے لوگ رہتے ہیں۔" },
      ar: { title: "الطقس، هنا وفي الخارج", line: "بيوي و14 مدينة", note: "الأسبوع القادم في بيوي، والطقس في دبي والرياض ولندن و11 مدينة أخرى يعيش فيها أهل بيوي." },
    },
  },
  {
    id: "air",
    href: "/air",
    targets: ['[data-tour="air"]'],
    icon: "air",
    t: {
      en: { title: "Air quality", line: "Today's AQI for Pewe", note: "How clean Pewe's air is today, on India's AQI scale, with the last 24 hours and tomorrow." },
      hn: { title: "Hawa ki quality", line: "Pewe ka aaj ka AQI", note: "Aaj Pewe ki hawa kitni saaf hai, India ke AQI paimane par, pichhle 24 ghante aur kal ke saath." },
      hi: { title: "हवा की गुणवत्ता", line: "पेवे का आज का AQI", note: "आज पेवे की हवा कितनी साफ़ है, भारत के AQI पैमाने पर, पिछले 24 घंटे और कल के साथ।" },
      mr: { title: "हवेची गुणवत्ता", line: "पेवेचा आजचा AQI", note: "आज पेवेची हवा किती स्वच्छ आहे, भारताच्या AQI मापावर, मागचे 24 तास आणि उद्यासह." },
      ur: { title: "ہوا کا معیار", line: "پیوے کا آج کا AQI", note: "آج پیوے کی ہوا کتنی صاف ہے، بھارت کے AQI پیمانے پر، پچھلے 24 گھنٹے اور کل کے ساتھ۔" },
      ar: { title: "جودة الهواء", line: "مؤشر AQI لبيوي اليوم", note: "مدى نظافة هواء بيوي اليوم، على مقياس AQI في الهند، مع آخر 24 ساعة والغد." },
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
  ar: { eyebrow: "تحديث", title: "الجديد في بيوي", lead: "أشياء جديدة قليلة في الموقع. الجولة تأخذ دقيقة.", show: "خذني في جولة", later: "لاحقًا", next: "التالي", done: "تم", end: "إنهاء الجولة", go: "أرني", step: (i, n) => `${i} من ${n}`, bell: "شاهد الجديد في الموقع" },
};
