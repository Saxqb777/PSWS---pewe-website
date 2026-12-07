import type { Lang } from "@/lib/lang";
import type { Guide } from "@/components/site/page-tools";
import type { Awake } from "@/lib/world";

/** The world clock in five languages. */
export interface WorldText {
  eyebrow: string;
  title: string;
  titleEm: string;
  lead: string;
  pewe: string;
  plan: string;
  planLine: string;
  now: string;
  at: (time: string) => string;
  diff: (h: number, m: number, ahead: boolean) => string;
  same: string;
  day: { yesterday: string; today: string; tomorrow: string };
  awake: Record<Awake, string>;
  guide: Guide;
}

const dur = (h: number, m: number, hr: string, min: string) => [h ? `${h} ${hr}` : "", m ? `${m} ${min}` : ""].filter(Boolean).join(" ");

export const WORLD: Record<Lang, WorldText> = {
  en: {
    eyebrow: "Pewe · World clock",
    title: "World clock",
    titleEm: "and call planner",
    lead: "The time where Pewe's people are, and whether it is a good time to call.",
    pewe: "Pewe",
    plan: "Plan a call",
    planLine: "Slide to a time in Pewe and see the time everywhere else.",
    now: "Back to now",
    at: (t) => `When it is ${t} in Pewe`,
    diff: (h, m, a) => `${dur(h, m, "hr", "min")} ${a ? "ahead of" : "behind"} Pewe`,
    same: "Same time as Pewe",
    day: { yesterday: "Yesterday", today: "Today", tomorrow: "Tomorrow" },
    awake: { good: "Good time to call", edge: "Early or late", asleep: "Probably asleep" },
    guide: {
      title: "How to use the world clock",
      steps: ["Each card shows the time there now, and how far it is from Pewe.", "Green means a good time to call; grey means they are probably asleep.", "Plan a call: slide the Pewe time, and every card shows that moment there."],
    },
  },
  hn: {
    eyebrow: "Pewe · Duniya ki ghadi",
    title: "Duniya ki ghadi",
    titleEm: "aur call planner",
    lead: "Jahan Pewe ke log hain wahan kya waqt hai, aur call karne ka achha waqt hai ya nahin.",
    pewe: "Pewe",
    plan: "Call ka waqt chuniye",
    planLine: "Pewe ka waqt khiskaiye aur har jagah ka waqt dekhiye.",
    now: "Abhi ka waqt",
    at: (t) => `Jab Pewe mein ${t} baje`,
    diff: (h, m, a) => `Pewe se ${dur(h, m, "ghanta", "minute")} ${a ? "aage" : "peechhe"}`,
    same: "Pewe jaisa hi waqt",
    day: { yesterday: "Kal (beeta)", today: "Aaj", tomorrow: "Kal (aane wala)" },
    awake: { good: "Call karne ka achha waqt", edge: "Subah jaldi ya raat der", asleep: "Shaayad so rahe hain" },
    guide: {
      title: "Duniya ki ghadi kaise chalayein",
      steps: ["Har card mein wahan ka abhi ka waqt, aur Pewe se kitna farq.", "Hara matlab call ka achha waqt; grey matlab shaayad so rahe hain.", "Call ka waqt: Pewe ka waqt khiskaiye, har card us waqt ka haal dikhayega."],
    },
  },
  hi: {
    eyebrow: "पेवे · दुनिया की घड़ी",
    title: "दुनिया की घड़ी",
    titleEm: "और कॉल प्लानर",
    lead: "जहाँ पेवे के लोग हैं वहाँ क्या समय है, और कॉल करने का अच्छा समय है या नहीं।",
    pewe: "पेवे",
    plan: "कॉल का समय चुनिए",
    planLine: "पेवे का समय खिसकाइए और हर जगह का समय देखिए।",
    now: "अभी का समय",
    at: (t) => `जब पेवे में ${t} बजे`,
    diff: (h, m, a) => `पेवे से ${dur(h, m, "घंटे", "मिनट")} ${a ? "आगे" : "पीछे"}`,
    same: "पेवे जैसा ही समय",
    day: { yesterday: "बीता कल", today: "आज", tomorrow: "आने वाला कल" },
    awake: { good: "कॉल का अच्छा समय", edge: "सुबह जल्दी या रात देर", asleep: "शायद सो रहे हैं" },
    guide: {
      title: "दुनिया की घड़ी कैसे चलाएँ",
      steps: ["हर कार्ड में वहाँ का अभी का समय, और पेवे से कितना फ़र्क़।", "हरा मतलब कॉल का अच्छा समय; धूसर मतलब शायद सो रहे हैं।", "कॉल का समय: पेवे का समय खिसकाइए, हर कार्ड उस समय का हाल दिखाएगा।"],
    },
  },
  mr: {
    eyebrow: "पेवे · जगाचे घड्याळ",
    title: "जगाचे घड्याळ",
    titleEm: "आणि कॉल प्लॅनर",
    lead: "पेवेचे लोक जिथे आहेत तिथे किती वाजले, आणि फोन करायला योग्य वेळ आहे की नाही.",
    pewe: "पेवे",
    plan: "फोनची वेळ ठरवा",
    planLine: "पेवेची वेळ सरकवा आणि सगळीकडची वेळ पाहा.",
    now: "आत्ताची वेळ",
    at: (t) => `पेवेत ${t} वाजता`,
    diff: (h, m, a) => `पेवेपेक्षा ${dur(h, m, "तास", "मिनिटे")} ${a ? "पुढे" : "मागे"}`,
    same: "पेवेइतकीच वेळ",
    day: { yesterday: "काल", today: "आज", tomorrow: "उद्या" },
    awake: { good: "फोनसाठी चांगली वेळ", edge: "पहाटे किंवा उशिरा", asleep: "बहुधा झोपलेले" },
    guide: {
      title: "जगाचे घड्याळ कसे वापरावे",
      steps: ["प्रत्येक कार्डवर तिथली आत्ताची वेळ, आणि पेवेपासून किती फरक.", "हिरवे म्हणजे फोनसाठी चांगली वेळ; राखाडी म्हणजे बहुधा झोपलेले.", "फोनची वेळ: पेवेची वेळ सरकवा, प्रत्येक कार्ड त्या वेळेचे दाखवेल."],
    },
  },
  ur: {
    eyebrow: "پیوے · دنیا کی گھڑی",
    title: "دنیا کی گھڑی",
    titleEm: "اور کال پلانر",
    lead: "جہاں پیوے کے لوگ ہیں وہاں کیا وقت ہے، اور کال کرنے کا اچھا وقت ہے یا نہیں۔",
    pewe: "پیوے",
    plan: "کال کا وقت چنیے",
    planLine: "پیوے کا وقت کھسکائیے اور ہر جگہ کا وقت دیکھیے۔",
    now: "ابھی کا وقت",
    at: (t) => `جب پیوے میں ${t} بجے`,
    diff: (h, m, a) => `پیوے سے ${dur(h, m, "گھنٹے", "منٹ")} ${a ? "آگے" : "پیچھے"}`,
    same: "پیوے جیسا ہی وقت",
    day: { yesterday: "گزرا کل", today: "آج", tomorrow: "آنے والا کل" },
    awake: { good: "کال کا اچھا وقت", edge: "صبح سویرے یا رات دیر", asleep: "شاید سو رہے ہیں" },
    guide: {
      title: "دنیا کی گھڑی کیسے چلائیں",
      steps: ["ہر کارڈ میں وہاں کا ابھی کا وقت، اور پیوے سے کتنا فرق۔", "ہرا مطلب کال کا اچھا وقت؛ سرمئی مطلب شاید سو رہے ہیں۔", "کال کا وقت: پیوے کا وقت کھسکائیے، ہر کارڈ اس وقت کا حال دکھائے گا۔"],
    },
  },
};
