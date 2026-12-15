import type { Lang } from "@/lib/lang";
import { PICK } from "@/lib/i18n/cricket-pick";
import { LEARN } from "@/lib/i18n/learn";
import { WORDS } from "@/lib/learn";
import { PLACES_NAV } from "@/lib/nav";
import { LIVE } from "@/lib/palette";

/**
 * The front page's "Join in": the things Pewe does together, so nobody has
 * to go looking for them. Each is a card in the band, and the best one of
 * the day also comes up once a day as a small note. Only counts and fixed
 * words, never a name. No server code here: the note on the phone uses it too.
 */

export type JoinId = "cricket" | "khatam" | "chat" | "learn" | "walk" | "card";

export interface JoinItem {
  id: JoinId;
  href: string;
  title: string;
  line: string;
  go: string;
  /** the colour of its top rule */
  colour: string;
}

export interface JoinFacts {
  guessOpen: boolean;
  khatamDone: number | null;
  chatToday: number | null;
}

type Words = {
  title: string;
  lead: string;
  today: string;
  notNow: string;
  seeAll: string;
  guessLine: string;
  guessGo: string;
  khatamTitle: string;
  khatamLine: (n: number | null) => string;
  khatamGo: string;
  chatLine: (n: number | null) => string;
  chatGo: string;
  learnGo: string;
  walkTitle: string;
  walkLine: string;
  walkGo: string;
  cardTitle: string;
  cardLine: string;
  cardGo: string;
};

export const JOIN: Record<Lang, Words> = {
  en: {
    title: "Join in",
    lead: "Things Pewe does together. Tap one to take part.",
    today: "Join in today",
    notNow: "Not now",
    seeAll: "See all",
    guessLine: "Guess the winner before the match starts",
    guessGo: "Guess now",
    khatamTitle: "Pewe's Khatam",
    khatamLine: (n) => (n === null ? "Read one juz; the village finishes the Quran together" : `${n} of 30 juz read in this round`),
    khatamGo: "Read a juz",
    chatLine: (n) => (n ? (n === 1 ? "1 message today" : `${n} messages today`) : "Talk with everyone from Pewe"),
    chatGo: "Open chat",
    learnGo: "Learn",
    walkTitle: "Walk together",
    walkLine: "Count your steps with your family group",
    walkGo: "Start",
    cardTitle: "Pewe card",
    cardLine: "Free, for people of Pewe",
    cardGo: "Ask for one",
  },
  hn: {
    title: "Shaamil hoiye",
    lead: "Pewe mil kar karta hai. Kisi ek ko dabakar hissa lijiye.",
    today: "Aaj shaamil hoiye",
    notNow: "Abhi nahi",
    seeAll: "Sab dekhiye",
    guessLine: "Match shuru hone se pehle jeetne wala bataiye",
    guessGo: "Abhi bataiye",
    khatamTitle: "Pewe ka Khatam",
    khatamLine: (n) => (n === null ? "Ek para padhiye; gaon mil kar Quran khatam karta hai" : n === 1 ? "Is round mein 30 mein se 1 para padha gaya" : `Is round mein 30 mein se ${n} para padhe gaye`),
    khatamGo: "Para padhiye",
    chatLine: (n) => (n ? `Aaj ${n} message` : "Pewe ke sab logon se baat kariye"),
    chatGo: "Chat kholiye",
    learnGo: "Seekhiye",
    walkTitle: "Saath chaliye",
    walkLine: "Apne parivaar ke group ke saath kadam giniye",
    walkGo: "Shuru kariye",
    cardTitle: "Pewe card",
    cardLine: "Muft, Pewe ke logon ke liye",
    cardGo: "Maangiye",
  },
  hi: {
    title: "शामिल होइए",
    lead: "पेवे मिलकर करता है। किसी एक को दबाकर हिस्सा लीजिए।",
    today: "आज शामिल होइए",
    notNow: "अभी नहीं",
    seeAll: "सब देखिए",
    guessLine: "मैच शुरू होने से पहले जीतने वाला बताइए",
    guessGo: "अभी बताइए",
    khatamTitle: "पेवे का ख़त्म",
    khatamLine: (n) => (n === null ? "एक पारा पढ़िए; गाँव मिलकर क़ुरआन ख़त्म करता है" : n === 1 ? "इस बार 30 में से 1 पारा पढ़ा गया" : `इस बार 30 में से ${n} पारे पढ़े गए`),
    khatamGo: "पारा पढ़िए",
    chatLine: (n) => (n ? `आज ${n} संदेश` : "पेवे के सब लोगों से बात कीजिए"),
    chatGo: "चैट खोलिए",
    learnGo: "सीखिए",
    walkTitle: "साथ चलिए",
    walkLine: "अपने परिवार के समूह के साथ क़दम गिनिए",
    walkGo: "शुरू कीजिए",
    cardTitle: "पेवे कार्ड",
    cardLine: "मुफ़्त, पेवे के लोगों के लिए",
    cardGo: "माँगिए",
  },
  mr: {
    title: "सहभागी व्हा",
    lead: "पेवे मिळून करते. एखाद्यावर दाबून सहभागी व्हा.",
    today: "आज सहभागी व्हा",
    notNow: "आत्ता नको",
    seeAll: "सगळे पाहा",
    guessLine: "सामना सुरू होण्यापूर्वी कोण जिंकणार ते सांगा",
    guessGo: "आत्ता सांगा",
    khatamTitle: "पेवेचा खतम",
    khatamLine: (n) => (n === null ? "एक पारा वाचा; गाव मिळून कुरआन पूर्ण करते" : n === 1 ? "या फेरीत 30 पैकी 1 पारा वाचला" : `या फेरीत 30 पैकी ${n} पारे वाचले`),
    khatamGo: "पारा वाचा",
    chatLine: (n) => (n ? `आज ${n} संदेश` : "पेवेच्या सगळ्यांशी बोला"),
    chatGo: "चॅट उघडा",
    learnGo: "शिका",
    walkTitle: "सोबत चाला",
    walkLine: "कुटुंबाच्या गटासोबत पावले मोजा",
    walkGo: "सुरू करा",
    cardTitle: "पेवे कार्ड",
    cardLine: "मोफत, पेवेच्या लोकांसाठी",
    cardGo: "मागा",
  },
  ur: {
    title: "شامل ہوئیے",
    lead: "پیوے مل کر کرتا ہے۔ کسی ایک کو دبا کر حصہ لیجیے۔",
    today: "آج شامل ہوئیے",
    notNow: "ابھی نہیں",
    seeAll: "سب دیکھیے",
    guessLine: "میچ شروع ہونے سے پہلے جیتنے والا بتائیے",
    guessGo: "ابھی بتائیے",
    khatamTitle: "پیوے کا ختم",
    khatamLine: (n) => (n === null ? "ایک پارہ پڑھیے؛ گاؤں مل کر قرآن ختم کرتا ہے" : n === 1 ? "اس بار 30 میں سے 1 پارہ پڑھا گیا" : `اس بار 30 میں سے ${n} پارے پڑھے گئے`),
    khatamGo: "پارہ پڑھیے",
    chatLine: (n) => (n ? `آج ${n} پیغام` : "پیوے کے سب لوگوں سے بات کیجیے"),
    chatGo: "چیٹ کھولیے",
    learnGo: "سیکھیے",
    walkTitle: "ساتھ چلیے",
    walkLine: "اپنے خاندان کے گروپ کے ساتھ قدم گنیے",
    walkGo: "شروع کیجیے",
    cardTitle: "پیوے کارڈ",
    cardLine: "مفت، پیوے کے لوگوں کے لیے",
    cardGo: "مانگیے",
  },
  ar: {
    title: "شارك معنا",
    lead: "أشياء تفعلها بيوي معًا. اضغط على واحدة لتشارك.",
    today: "شارك اليوم",
    notNow: "ليس الآن",
    seeAll: "عرض الكل",
    guessLine: "توقّع الفائز قبل بداية المباراة",
    guessGo: "توقّع الآن",
    khatamTitle: "ختمة بيوي",
    khatamLine: (n) => (n === null ? "اقرأ جزءًا واحدًا؛ القرية تختم القرآن معًا" : `قُرئ ${n} من 30 جزءًا في هذه الجولة`),
    khatamGo: "اقرأ جزءًا",
    chatLine: (n) => (n ? (n === 1 ? "رسالة واحدة اليوم" : n === 2 ? "رسالتان اليوم" : n % 100 >= 3 && n % 100 <= 10 ? `${n} رسائل اليوم` : `${n} رسالة اليوم`) : "تحدّث مع كل أهل بيوي"),
    chatGo: "افتح الدردشة",
    learnGo: "تعلّم",
    walkTitle: "امشوا معًا",
    walkLine: "عُدّ خطواتك مع مجموعة عائلتك",
    walkGo: "ابدأ",
    cardTitle: "بطاقة بيوي",
    cardLine: "مجانًا، لأهل بيوي",
    cardGo: "اطلبها",
  },
};

/** today's word on the Learn page: it changes at midnight in India */
export function wordOfDay(now = Date.now()) {
  return WORDS[Math.floor((now + 330 * 60000) / 86400000) % WORDS.length];
}

/** The cards, in order: the match guess only while it is open, then the rest. */
export function joinItems(lang: Lang, f: JoinFacts, now = Date.now()): JoinItem[] {
  const w = JOIN[lang];
  const word = wordOfDay(now);
  const meaning = lang === "en" ? word.m.hn : word.m[lang];
  const items: JoinItem[] = [];
  if (f.guessOpen) items.push({ id: "cricket", href: "/cricket#guess", title: PICK[lang].title, line: w.guessLine, go: w.guessGo, colour: LIVE.brown });
  items.push(
    { id: "khatam", href: "/quran#khatam", title: w.khatamTitle, line: w.khatamLine(f.khatamDone), go: w.khatamGo, colour: LIVE.brown },
    { id: "chat", href: "/chat", title: PLACES_NAV.chat.name[lang], line: w.chatLine(f.chatToday), go: w.chatGo, colour: LIVE.brown },
    { id: "learn", href: "/learn", title: LEARN[lang].today, line: `${word.en} · ${word.ar} · ${meaning}`, go: w.learnGo, colour: LIVE.brown },
    { id: "walk", href: "/walk#together", title: w.walkTitle, line: w.walkLine, go: w.walkGo, colour: LIVE.brown },
    { id: "card", href: "/card", title: w.cardTitle, line: w.cardLine, go: w.cardGo, colour: LIVE.brown },
  );
  return items;
}

/** The one for the day's note: the match while it is open, else one a day in turn. */
export function joinOfDay(items: JoinItem[], now = Date.now()): JoinItem {
  const open = items.find((x) => x.id === "cricket");
  if (open) return open;
  const turn = items.filter((x) => x.id === "khatam" || x.id === "chat" || x.id === "learn" || x.id === "walk");
  return turn[Math.floor((now + 330 * 60000) / 86400000) % turn.length] ?? items[0];
}
