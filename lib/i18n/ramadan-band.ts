import type { Lang } from "@/lib/lang";

/** The words of the Ramadan countdown on the front page (components/live/ramadan-band.tsx). */
export interface RamadanBandWords {
  kicker: (year: number) => string;
  moon: string;
  coming: string;
  days: (n: number) => string;
  untilFirst: (date: string) => string;
  firstRoza: (date: string) => string;
  note: string;
  rozaN: (n: number) => string;
  iftarHead: string;
  iftarIn: string;
  iftarAt: (t: string) => string;
  sehriHead: string;
  sehriIn: string;
  sehriAt: (t: string) => string;
  mubarak: string;
  eveLine: (t: string) => string;
  eid: string;
  eidLine: string;
  eidDay: string;
  eidDayLine: string;
  nights: string;
  namaz: string;
  calendar: string;
}

export const RAMADAN_BAND: Record<Lang, RamadanBandWords> = {
  en: {
    kicker: (y) => `Ramadan ${y}`,
    moon: "By the moon",
    coming: "Ramadan is coming",
    days: (n) => (n === 1 ? "day" : "days"),
    untilFirst: (d) => `left until the first night, Maghrib on ${d}`,
    firstRoza: (d) => `First roza expected on ${d}`,
    note: "Ramadan begins when the moon is seen. Go by the masjid's announcement.",
    rozaN: (n) => `Roza ${n}`,
    iftarHead: "Iftar today",
    iftarIn: "left until Iftar",
    iftarAt: (t) => `Iftar at Maghrib, ${t}`,
    sehriHead: "Sehri",
    sehriIn: "left until Sehri ends",
    sehriAt: (t) => `Sehri ends at Fajr, ${t}`,
    mubarak: "Ramadan Mubarak",
    eveLine: (t) => `If the moon was seen, Taraweeh is tonight and Sehri ends at Fajr, ${t}`,
    eid: "Eid ul-Fitr",
    eidLine: "Expected tomorrow, if the moon is seen. Go by the masjid's announcement.",
    eidDay: "Eid Mubarak",
    eidDayLine: "Eid ul-Fitr is today.",
    nights: "The 30 nights of Ramadan",
    namaz: "Namaz times",
    calendar: "Islamic calendar",
  },
  hn: {
    kicker: (y) => `Ramzan ${y}`,
    moon: "Chaand ke hisaab se",
    coming: "Ramzan aa raha hai",
    days: () => "din",
    untilFirst: (d) => `pehli raat tak baaki, ${d} ko Maghrib`,
    firstRoza: (d) => `Pehla roza ${d} ko hone ki ummeed`,
    note: "Ramzan chaand dikhne par shuru hota hai. Masjid ka elaan maanein.",
    rozaN: (n) => `${n}wa roza`,
    iftarHead: "Aaj ka iftar",
    iftarIn: "iftar mein baaki",
    iftarAt: (t) => `Iftar Maghrib par, ${t}`,
    sehriHead: "Sehri",
    sehriIn: "sehri khatam hone mein baaki",
    sehriAt: (t) => `Sehri Fajr par khatam, ${t}`,
    mubarak: "Ramzan Mubarak",
    eveLine: (t) => `Chaand dikha to aaj raat Taraweeh, aur Sehri Fajr par khatam, ${t}`,
    eid: "Eid ul-Fitr",
    eidLine: "Chaand dikha to kal Eid. Masjid ka elaan maanein.",
    eidDay: "Eid Mubarak",
    eidDayLine: "Aaj Eid ul-Fitr hai.",
    nights: "Ramzan ki 30 raatein",
    namaz: "Namaz ke waqt",
    calendar: "Islami calendar",
  },
  hi: {
    kicker: (y) => `रमज़ान ${y}`,
    moon: "चाँद के हिसाब से",
    coming: "रमज़ान आ रहा है",
    days: () => "दिन",
    untilFirst: (d) => `पहली रात तक बाक़ी, ${d} को मग़रिब`,
    firstRoza: (d) => `पहला रोज़ा ${d} को होने की उम्मीद`,
    note: "रमज़ान चाँद दिखने पर शुरू होता है। मस्जिद का एलान मानें।",
    rozaN: (n) => `${n}वाँ रोज़ा`,
    iftarHead: "आज का इफ़्तार",
    iftarIn: "इफ़्तार में बाक़ी",
    iftarAt: (t) => `इफ़्तार मग़रिब पर, ${t}`,
    sehriHead: "सहरी",
    sehriIn: "सहरी ख़त्म होने में बाक़ी",
    sehriAt: (t) => `सहरी फ़ज्र पर ख़त्म, ${t}`,
    mubarak: "रमज़ान मुबारक",
    eveLine: (t) => `चाँद दिखा तो आज रात तरावीह, और सहरी फ़ज्र पर ख़त्म, ${t}`,
    eid: "ईद उल-फ़ित्र",
    eidLine: "चाँद दिखा तो कल ईद। मस्जिद का एलान मानें।",
    eidDay: "ईद मुबारक",
    eidDayLine: "आज ईद उल-फ़ित्र है।",
    nights: "रमज़ान की 30 रातें",
    namaz: "नमाज़ के वक़्त",
    calendar: "इस्लामी कैलेंडर",
  },
  mr: {
    kicker: (y) => `रमजान ${y}`,
    moon: "चंद्रदर्शनानुसार",
    coming: "रमजान जवळ आला आहे",
    days: () => "दिवस",
    untilFirst: (d) => `पहिल्या रात्रीपर्यंत बाकी, ${d} रोजी मगरिब`,
    firstRoza: (d) => `पहिला रोजा ${d} रोजी अपेक्षित`,
    note: "चंद्र दिसल्यावर रमजान सुरू होतो. मशिदीची घोषणा अंतिम मानावी.",
    rozaN: (n) => `${n}वा रोजा`,
    iftarHead: "आजचा इफ्तार",
    iftarIn: "इफ्तारला बाकी",
    iftarAt: (t) => `इफ्तार मगरिबला, ${t}`,
    sehriHead: "सहरी",
    sehriIn: "सहरी संपायला बाकी",
    sehriAt: (t) => `सहरी फजरला संपते, ${t}`,
    mubarak: "रमजान मुबारक",
    eveLine: (t) => `चंद्र दिसला तर आज रात्री तरावीह, आणि सहरी फजरला संपते, ${t}`,
    eid: "ईद उल-फित्र",
    eidLine: "चंद्र दिसला तर उद्या ईद. मशिदीची घोषणा अंतिम मानावी.",
    eidDay: "ईद मुबारक",
    eidDayLine: "आज ईद उल-फित्र आहे.",
    nights: "रमजानच्या 30 रात्री",
    namaz: "नमाजच्या वेळा",
    calendar: "इस्लामी कॅलेंडर",
  },
  ur: {
    kicker: (y) => `رمضان ${y}`,
    moon: "چاند کے حساب سے",
    coming: "رمضان آ رہا ہے",
    days: () => "دن",
    untilFirst: (d) => `پہلی رات تک باقی، ${d} کو مغرب`,
    firstRoza: (d) => `پہلا روزہ ${d} کو متوقع`,
    note: "رمضان چاند دکھنے پر شروع ہوتا ہے۔ مسجد کا اعلان مانیں۔",
    rozaN: (n) => `${n}واں روزہ`,
    iftarHead: "آج کا افطار",
    iftarIn: "افطار میں باقی",
    iftarAt: (t) => `افطار مغرب پر، ${t}`,
    sehriHead: "سحری",
    sehriIn: "سحری ختم ہونے میں باقی",
    sehriAt: (t) => `سحری فجر پر ختم، ${t}`,
    mubarak: "رمضان مبارک",
    eveLine: (t) => `چاند دکھا تو آج رات تراویح، اور سحری فجر پر ختم، ${t}`,
    eid: "عید الفطر",
    eidLine: "چاند دکھا تو کل عید۔ مسجد کا اعلان مانیں۔",
    eidDay: "عید مبارک",
    eidDayLine: "آج عید الفطر ہے۔",
    nights: "رمضان کی 30 راتیں",
    namaz: "نماز کے اوقات",
    calendar: "اسلامی کیلنڈر",
  },
  ar: {
    kicker: (y) => `رمضان ${y}`,
    moon: "حسب الهلال",
    coming: "رمضان قادم",
    days: (n) => (n === 2 ? "يومان" : n >= 3 && n <= 10 ? "أيام" : n >= 11 ? "يومًا" : "يوم"),
    untilFirst: (d) => `المتبقي حتى الليلة الأولى، المغرب يوم ${d}`,
    firstRoza: (d) => `أول يوم صيام متوقع في ${d}`,
    note: "يبدأ رمضان عند رؤية الهلال. اتبع إعلان المسجد.",
    rozaN: (n) => `اليوم ${n} من الصيام`,
    iftarHead: "إفطار اليوم",
    iftarIn: "المتبقي حتى الإفطار",
    iftarAt: (t) => `الإفطار عند المغرب، ${t}`,
    sehriHead: "السحور",
    sehriIn: "المتبقي حتى نهاية السحور",
    sehriAt: (t) => `ينتهي السحور عند الفجر، ${t}`,
    mubarak: "رمضان مبارك",
    eveLine: (t) => `إن رُئي الهلال، فالتراويح الليلة وينتهي السحور عند الفجر، ${t}`,
    eid: "عيد الفطر",
    eidLine: "متوقع غدًا إن رُئي الهلال. اتبع إعلان المسجد.",
    eidDay: "عيد مبارك",
    eidDayLine: "اليوم عيد الفطر.",
    nights: "ليالي رمضان الـ30",
    namaz: "مواقيت الصلاة",
    calendar: "التقويم الإسلامي",
  },
};
