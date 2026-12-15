import type { ReactNode } from "react";
import { dateIn, type Lang } from "@/lib/lang";
import type { DayNote } from "@/lib/islamic-day";

/*
 * The Islamic day's words (the months, the notes, the Quran lines), kept
 * apart from the Islamic-day band so a page can use the words without
 * loading that band's Quran font or styles.
 */

/** The Hijri months in each language, as lib/find-intents.ts says them, and in Arabic. */
const MONTHS: Record<Lang, string[]> = {
  en: ["Muharram", "Safar", "Rabi al-Awwal", "Rabi al-Akhir", "Jumada al-Ula", "Jumada al-Akhirah", "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhul Qa'dah", "Dhul Hijjah"],
  hn: ["Muharram", "Safar", "Rabi ul Awwal", "Rabi ul Aakhir", "Jamadil Awwal", "Jamadil Aakhir", "Rajab", "Shabaan", "Ramzan", "Shawwal", "Zil Qaada", "Zil Hijja"],
  hi: ["मुहर्रम", "सफ़र", "रबीउल अव्वल", "रबीउल आख़िर", "जमादिल अव्वल", "जमादिल आख़िर", "रजब", "शाबान", "रमज़ान", "शव्वाल", "ज़िलक़ादा", "ज़िलहिज्जा"],
  mr: ["मोहरम", "सफर", "रबीउल अव्वल", "रबीउल आखिर", "जमादिल अव्वल", "जमादिल आखिर", "रजब", "शाबान", "रमजान", "शव्वाल", "जिलकाद", "जिलहिज्जा"],
  ur: ["محرم", "صفر", "ربیع الاول", "ربیع الآخر", "جمادی الاول", "جمادی الآخر", "رجب", "شعبان", "رمضان", "شوال", "ذوالقعدہ", "ذوالحجہ"],
  ar: ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"],
};
/** A month's name in the page's language, "Jumada al-Akhirah" kept whole at its hyphen ("Jumada / al-Akhirah", never "al- / Akhirah"). */
export function monthName(lang: Lang, m: number): ReactNode {
  const words = MONTHS[lang][m - 1].split(" ");
  return words.map((x, i) => (
    <span key={i}>
      {i > 0 && " "}
      {x.includes("-") ? <span style={{ whiteSpace: "nowrap" }}>{x}</span> : x}
    </span>
  ));
}

/** The month's name as plain words, for a line of text (the sky board's note). */
export const monthText = (lang: Lang, m: number) => MONTHS[lang][m - 1];

export const ARABIC_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

type T = ReactNode;
export const ISLAMIC_W: Record<
  Lang,
  {
    heading: string;
    tonight: (dm: T) => T;
    firstNight: (m: T) => T;
    begins: (t: T) => T;
    began: (dm: T, t: T) => T;
    fastToday: (n: number) => T;
    iftar: (t: T) => T;
    fastTomorrow: (n: number) => T;
    sehri: (t: T) => T;
    ramadanIn: (n: number) => T;
    expected: (d: T) => T;
    reminder: string;
    tonightReminder: string;
    office: string;
    share: string;
    quran: string;
    read: string;
    listen: string;
    kahf: string;
    khatam: string;
    juz: (n: number) => T;
    take: string;
  }
> = {
  en: {
    heading: "Today in the Islamic calendar",
    tonight: (dm) => <>Tonight: {dm}</>,
    firstNight: (m) => <>Tonight is the first night of {m}</>,
    begins: (t) => <>An Islamic night begins at Maghrib, {t}</>,
    began: (dm, t) => <>{dm} began at Maghrib, {t}</>,
    fastToday: (n) => <>Ramadan: fast {n} today</>,
    iftar: (t) => <>Iftar at Maghrib, {t}</>,
    fastTomorrow: (n) => <>Ramadan: fast {n} tomorrow</>,
    sehri: (t) => <>Sehri ends at Fajr, {t}</>,
    ramadanIn: (n) => <>Ramadan in about {n} days</>,
    expected: (d) => <>Expected from {d}. The moon decides.</>,
    reminder: "Reminder",
    tonightReminder: "Tonight's reminder",
    office: "Reminder from PSWS",
    share: "Share on WhatsApp",
    quran: "The Quran",
    read: "Read the Quran",
    listen: "Listen",
    kahf: "Friday: read Surah Al-Kahf",
    khatam: "Village Khatam",
    juz: (n) => <><b>{n}</b> of 30 juz read</>,
    take: "Take a juz to read",
  },
  hn: {
    heading: "Aaj Islami calendar mein",
    tonight: (dm) => <>Aaj raat: {dm}</>,
    firstNight: (m) => <>Aaj raat {m} ki pehli raat hai</>,
    begins: (t) => <>Islami raat Maghrib se shuru hoti hai, {t}</>,
    began: (dm, t) => <>{dm} Maghrib se shuru, {t}</>,
    fastToday: (n) => <>Ramzan: aaj {n}va roza</>,
    iftar: (t) => <>Iftar Maghrib par, {t}</>,
    fastTomorrow: (n) => <>Ramzan: kal {n}va roza</>,
    sehri: (t) => <>Sehri Fajr tak, {t}</>,
    ramadanIn: (n) => <>Ramzan qareeb {n} din mein</>,
    expected: (d) => <>{d} se ummeed hai. Chaand se tay hoga.</>,
    reminder: "Yaad-dihaani",
    tonightReminder: "Aaj raat ki yaad-dihaani",
    office: "PSWS ki yaad-dihaani",
    share: "WhatsApp par bhejiye",
    quran: "Quran",
    read: "Quran padhiye",
    listen: "Suniye",
    kahf: "Jumma: Surah Al-Kahf padhiye",
    khatam: "Gaon ka Khatam",
    juz: (n) => <>30 mein se <b>{n}</b> para padhe gaye</>,
    take: "Ek para padhiye",
  },
  hi: {
    heading: "आज इस्लामी कैलेंडर में",
    tonight: (dm) => <>आज रात: {dm}</>,
    firstNight: (m) => <>आज रात {m} की पहली रात है</>,
    begins: (t) => <>इस्लामी रात मग़रिब से शुरू होती है, {t}</>,
    began: (dm, t) => <>{dm} मग़रिब से शुरू, {t}</>,
    fastToday: (n) => <>रमज़ान: आज {n}वाँ रोज़ा</>,
    iftar: (t) => <>इफ़्तार मग़रिब पर, {t}</>,
    fastTomorrow: (n) => <>रमज़ान: कल {n}वाँ रोज़ा</>,
    sehri: (t) => <>सहरी फ़ज्र तक, {t}</>,
    ramadanIn: (n) => <>रमज़ान लगभग {n} दिन में</>,
    expected: (d) => <>{d} से उम्मीद है। चाँद से तय होगा।</>,
    reminder: "याद-दिहानी",
    tonightReminder: "आज रात की याद-दिहानी",
    office: "PSWS की याद-दिहानी",
    share: "WhatsApp पर भेजिए",
    quran: "क़ुरआन",
    read: "क़ुरआन पढ़िए",
    listen: "सुनिए",
    kahf: "जुमा: सूरह अल-कहफ़ पढ़िए",
    khatam: "गाँव का ख़त्म",
    juz: (n) => <>30 में से <b>{n}</b> पारे पढ़े गए</>,
    take: "एक पारा पढ़िए",
  },
  mr: {
    heading: "आज इस्लामी दिनदर्शिकेत",
    tonight: (dm) => <>आज रात्री: {dm}</>,
    firstNight: (m) => <>आज {m}ची पहिली रात्र</>,
    begins: (t) => <>इस्लामी रात्र मगरिबपासून सुरू होते, {t}</>,
    began: (dm, t) => <>{dm} मगरिबपासून सुरू, {t}</>,
    fastToday: (n) => <>रमजान: आज {n}वा रोजा</>,
    iftar: (t) => <>इफ्तार मगरिबला, {t}</>,
    fastTomorrow: (n) => <>रमजान: उद्या {n}वा रोजा</>,
    sehri: (t) => <>सहरी फजरपर्यंत, {t}</>,
    ramadanIn: (n) => <>रमजान सुमारे {n} दिवसांनी</>,
    expected: (d) => <>{d} पासून अपेक्षित. चंद्रदर्शनावर ठरेल.</>,
    reminder: "आठवण",
    tonightReminder: "आज रात्रीची आठवण",
    office: "PSWS कडून आठवण",
    share: "WhatsApp वर पाठवा",
    quran: "कुरआन",
    read: "कुरआन वाचा",
    listen: "ऐका",
    kahf: "जुम्मा: सूरा अल-कहफ वाचा",
    khatam: "गावाचा खतम",
    juz: (n) => <>30 पैकी <b>{n}</b> पारे वाचले</>,
    take: "एक पारा वाचा",
  },
  ur: {
    heading: "آج اسلامی کیلنڈر میں",
    tonight: (dm) => <>آج رات: {dm}</>,
    firstNight: (m) => <>آج رات {m} کی پہلی رات ہے</>,
    begins: (t) => <>اسلامی رات مغرب سے شروع ہوتی ہے، {t}</>,
    began: (dm, t) => <>{dm} مغرب سے شروع، {t}</>,
    fastToday: (n) => <>رمضان: آج {n}واں روزہ</>,
    iftar: (t) => <>افطار مغرب پر، {t}</>,
    fastTomorrow: (n) => <>رمضان: کل {n}واں روزہ</>,
    sehri: (t) => <>سحری فجر تک، {t}</>,
    ramadanIn: (n) => <>رمضان تقریباً {n} دن میں</>,
    expected: (d) => <>{d} سے متوقع۔ چاند سے طے ہوگا۔</>,
    reminder: "یاد دہانی",
    tonightReminder: "آج رات کی یاد دہانی",
    office: "PSWS کی یاد دہانی",
    share: "واٹس ایپ پر بھیجیے",
    quran: "قرآن",
    read: "قرآن پڑھیے",
    listen: "سنیے",
    kahf: "جمعہ: سورۃ الکہف پڑھیے",
    khatam: "گاؤں کا ختم",
    juz: (n) => <>30 میں سے <b>{n}</b> پارے پڑھے گئے</>,
    take: "ایک پارہ پڑھیے",
  },
  ar: {
    heading: "اليوم في التقويم الهجري",
    tonight: (dm) => <>الليلة: {dm}</>,
    firstNight: (m) => <>الليلة أول ليلة من {m}</>,
    begins: (t) => <>الليلة الهجرية تبدأ عند المغرب، {t}</>,
    began: (dm, t) => <>بدأ {dm} عند المغرب، {t}</>,
    fastToday: (n) => <>رمضان: صيام اليوم رقم {n}</>,
    iftar: (t) => <>الإفطار عند المغرب، {t}</>,
    fastTomorrow: (n) => <>رمضان: صيام الغد رقم {n}</>,
    sehri: (t) => <>السحور ينتهي عند الفجر، {t}</>,
    ramadanIn: (n) => <>رمضان بعد نحو {n === 1 ? "يوم واحد" : n === 2 ? "يومين" : <>{n} {n % 100 >= 3 && n % 100 <= 10 ? "أيام" : n % 100 >= 11 ? "يومًا" : "يوم"}</>}</>,
    expected: (d) => <>متوقع من {d}. رؤية الهلال هي التي تحدد.</>,
    reminder: "تذكير",
    tonightReminder: "تذكير الليلة",
    office: "تذكير من PSWS",
    share: "شارك على واتساب",
    quran: "القرآن",
    read: "اقرأ القرآن",
    listen: "استمع",
    kahf: "الجمعة: اقرأ سورة الكهف",
    khatam: "ختمة القرية",
    juz: (n) => <>قُرئ <b>{n}</b> من 30 جزءًا</>,
    take: "خذ جزءًا لتقرأه",
  },
};

/** The note's words: what tonight or today is. */
export function noteWords(lang: Lang, n: DayNote): { b: T; s: T } {
  const w = ISLAMIC_W[lang];
  const name = (m: number) => monthName(lang, m);
  const at = (x: string) => <bdi>{x}</bdi>;
  switch (n.kind) {
    case "tonight":
      return { b: w.tonight(<>{n.day} {name(n.month)}</>), s: w.begins(at(n.maghrib)) };
    case "firstNight":
      return { b: w.firstNight(name(n.month)), s: w.began(<>{n.day} {name(n.month)}</>, at(n.maghrib)) };
    case "fastToday":
      return { b: w.fastToday(n.n), s: w.iftar(at(n.maghrib)) };
    case "fastTomorrow":
      return { b: w.fastTomorrow(n.n), s: w.sehri(at(n.fajr)) };
    case "ramadanIn":
      return { b: w.ramadanIn(n.n), s: w.expected(<bdi>{dateIn(lang, n.startsOn, { year: false })}</bdi>) };
  }
}
