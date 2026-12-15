import type { Lang } from "@/lib/lang";

/**
 * The Quran on the website: the 114 surahs by name, the recitation of
 * Mishary Rashid Alafasy (quranicaudio.com) and the text with a translation
 * (alquran.cloud). Both are free and open to any browser; a surah saved on
 * the phone plays and reads with no internet.
 */

/** [name, Arabic name, meaning, ayahs], surah 1 first. */
export const SURAHS: [string, string, string, number][] = [
  ["Al-Faatiha", "ٱلْفَاتِحَةِ", "The Opening", 7],
  ["Al-Baqara", "البَقَرَةِ", "The Cow", 286],
  ["Aal-i-Imraan", "آلِ عِمْرَانَ", "The Family of Imraan", 200],
  ["An-Nisaa", "النِّسَاءِ", "The Women", 176],
  ["Al-Maaida", "المَائـِدَةِ", "The Table", 120],
  ["Al-An'aam", "الأَنْعَامِ", "The Cattle", 165],
  ["Al-A'raaf", "الأَعْرَافِ", "The Heights", 206],
  ["Al-Anfaal", "الأَنفَالِ", "The Spoils of War", 75],
  ["At-Tawba", "التَّوْبَةِ", "The Repentance", 129],
  ["Yunus", "يُونُسَ", "Jonas", 109],
  ["Hud", "هُودٍ", "Hud", 123],
  ["Yusuf", "يُوسُفَ", "Joseph", 111],
  ["Ar-Ra'd", "الرَّعْدِ", "The Thunder", 43],
  ["Ibrahim", "إِبْرَاهِيمَ", "Abraham", 52],
  ["Al-Hijr", "الحِجْرِ", "The Rock", 99],
  ["An-Nahl", "النَّحْلِ", "The Bee", 128],
  ["Al-Israa", "الإِسْرَاءِ", "The Night Journey", 111],
  ["Al-Kahf", "الكَهْفِ", "The Cave", 110],
  ["Maryam", "مَرْيَمَ", "Mary", 98],
  ["Taa-Haa", "طه", "Taa-Haa", 135],
  ["Al-Anbiyaa", "الأَنبِيَاءِ", "The Prophets", 112],
  ["Al-Hajj", "الحَجِّ", "The Pilgrimage", 78],
  ["Al-Muminoon", "المُؤْمِنُونَ", "The Believers", 118],
  ["An-Noor", "النُّورِ", "The Light", 64],
  ["Al-Furqaan", "الفُرْقَانِ", "The Criterion", 77],
  ["Ash-Shu'araa", "الشُّعَرَاءِ", "The Poets", 227],
  ["An-Naml", "النَّمْلِ", "The Ant", 93],
  ["Al-Qasas", "القَصَصِ", "The Stories", 88],
  ["Al-Ankaboot", "العَنكَبُوتِ", "The Spider", 69],
  ["Ar-Room", "الرُّومِ", "The Romans", 60],
  ["Luqman", "لُقْمَانَ", "Luqman", 34],
  ["As-Sajda", "السَّجْدَةِ", "The Prostration", 30],
  ["Al-Ahzaab", "الأَحْزَابِ", "The Clans", 73],
  ["Saba", "سَبَإٍ", "Sheba", 54],
  ["Faatir", "فَاطِرٍ", "The Originator", 45],
  ["Yaseen", "يسٓ", "Yaseen", 83],
  ["As-Saaffaat", "الصَّافَّاتِ", "Those drawn up in Ranks", 182],
  ["Saad", "صٓ", "The letter Saad", 88],
  ["Az-Zumar", "الزُّمَرِ", "The Groups", 75],
  ["Ghafir", "غَافِرٍ", "The Forgiver", 85],
  ["Fussilat", "فُصِّلَتْ", "Explained in detail", 54],
  ["Ash-Shura", "الشُّورَىٰ", "Consultation", 53],
  ["Az-Zukhruf", "الزُّخْرُفِ", "Ornaments of gold", 89],
  ["Ad-Dukhaan", "الدُّخَانِ", "The Smoke", 59],
  ["Al-Jaathiya", "الجَاثِيَةِ", "Crouching", 37],
  ["Al-Ahqaf", "الأَحْقَافِ", "The Dunes", 35],
  ["Muhammad", "مُحَمَّدٍ", "Muhammad", 38],
  ["Al-Fath", "الفَتْحِ", "The Victory", 29],
  ["Al-Hujuraat", "الحُجُرَاتِ", "The Inner Apartments", 18],
  ["Qaaf", "قٓ", "The letter Qaaf", 45],
  ["Adh-Dhaariyat", "الذَّارِيَاتِ", "The Winnowing Winds", 60],
  ["At-Tur", "الطُّورِ", "The Mount", 49],
  ["An-Najm", "النَّجْمِ", "The Star", 62],
  ["Al-Qamar", "القَمَرِ", "The Moon", 55],
  ["Ar-Rahmaan", "الرَّحْمَٰن", "The Beneficent", 78],
  ["Al-Waaqia", "الوَاقِعَةِ", "The Inevitable", 96],
  ["Al-Hadid", "الحَدِيدِ", "The Iron", 29],
  ["Al-Mujaadila", "المُجَادلَةِ", "The Pleading Woman", 22],
  ["Al-Hashr", "الحَشْرِ", "The Exile", 24],
  ["Al-Mumtahana", "المُمْتَحنَةِ", "She that is to be examined", 13],
  ["As-Saff", "الصَّفِّ", "The Ranks", 14],
  ["Al-Jumu'a", "الجُمُعَةِ", "Friday", 11],
  ["Al-Munaafiqoon", "المُنَافِقُونَ", "The Hypocrites", 11],
  ["At-Taghaabun", "التَّغَابُنِ", "Mutual Disillusion", 18],
  ["At-Talaaq", "الطَّلَاقِ", "Divorce", 12],
  ["At-Tahrim", "التَّحْرِيمِ", "The Prohibition", 12],
  ["Al-Mulk", "المُلْكِ", "The Sovereignty", 30],
  ["Al-Qalam", "القَلَمِ", "The Pen", 52],
  ["Al-Haaqqa", "الحَاقَّةِ", "The Reality", 52],
  ["Al-Ma'aarij", "المَعَارِجِ", "The Ascending Stairways", 44],
  ["Nooh", "نُوحٍ", "Noah", 28],
  ["Al-Jinn", "الجِنِّ", "The Jinn", 28],
  ["Al-Muzzammil", "المُزَّمِّلِ", "The Enshrouded One", 20],
  ["Al-Muddaththir", "المُدَّثِّرِ", "The Cloaked One", 56],
  ["Al-Qiyaama", "القِيَامَةِ", "The Resurrection", 40],
  ["Al-Insaan", "الإِنسَانِ", "Man", 31],
  ["Al-Mursalaat", "المُرْسَلَاتِ", "The Emissaries", 50],
  ["An-Naba", "النَّبَإِ", "The Announcement", 40],
  ["An-Naazi'aat", "النَّازِعَاتِ", "Those who drag forth", 46],
  ["Abasa", "عَبَسَ", "He frowned", 42],
  ["At-Takwir", "التَّكْوِيرِ", "The Overthrowing", 29],
  ["Al-Infitaar", "الانفِطَارِ", "The Cleaving", 19],
  ["Al-Mutaffifin", "المُطَفِّفِينَ", "Defrauding", 36],
  ["Al-Inshiqaaq", "الانشِقَاقِ", "The Splitting Open", 25],
  ["Al-Burooj", "البُرُوجِ", "The Constellations", 22],
  ["At-Taariq", "الطَّارِقِ", "The Morning Star", 17],
  ["Al-A'laa", "الأَعْلَىٰ", "The Most High", 19],
  ["Al-Ghaashiya", "الغَاشِيَةِ", "The Overwhelming", 26],
  ["Al-Fajr", "الفَجْرِ", "The Dawn", 30],
  ["Al-Balad", "البَلَدِ", "The City", 20],
  ["Ash-Shams", "الشَّمْسِ", "The Sun", 15],
  ["Al-Lail", "اللَّيْلِ", "The Night", 21],
  ["Ad-Dhuhaa", "الضُّحَىٰ", "The Morning Hours", 11],
  ["Ash-Sharh", "الشَّرْحِ", "The Consolation", 8],
  ["At-Tin", "التِّينِ", "The Fig", 8],
  ["Al-Alaq", "العَلَقِ", "The Clot", 19],
  ["Al-Qadr", "القَدْرِ", "The Power, Fate", 5],
  ["Al-Bayyina", "البَيِّنَةِ", "The Evidence", 8],
  ["Az-Zalzala", "الزَّلْزَلَةِ", "The Earthquake", 8],
  ["Al-Aadiyaat", "العَادِيَاتِ", "The Chargers", 11],
  ["Al-Qaari'a", "القَارِعَةِ", "The Calamity", 11],
  ["At-Takaathur", "التَّكَاثُرِ", "Competition", 8],
  ["Al-Asr", "العَصْرِ", "The Declining Day, Epoch", 3],
  ["Al-Humaza", "الهُمَزَةِ", "The Traducer", 9],
  ["Al-Fil", "الفِيلِ", "The Elephant", 5],
  ["Quraish", "قُرَيْشٍ", "Quraysh", 4],
  ["Al-Maa'un", "المَاعُونِ", "Almsgiving", 7],
  ["Al-Kawthar", "الكَوْثَرِ", "Abundance", 3],
  ["Al-Kaafiroon", "الكَافِرُونَ", "The Disbelievers", 6],
  ["An-Nasr", "النَّصْرِ", "Divine Support", 3],
  ["Al-Masad", "المَسَدِ", "The Palm Fibre", 5],
  ["Al-Ikhlaas", "الإِخْلَاصِ", "Sincerity", 4],
  ["Al-Falaq", "الفَلَقِ", "The Dawn", 5],
  ["An-Naas", "النَّاسِ", "Mankind", 6],
];

const pad = (n: number) => String(n).padStart(3, "0");

/** The recitation of a surah, 1 to 114. */
export const surahAudio = (n: number) => `https://download.quranicaudio.com/quran/mishaari_raashid_al_3afaasee/${pad(n)}.mp3`;

/** One ayah recited on its own, by its number in the whole Quran (1 to 6236), for listening ayah by ayah. */
export const ayahAudio = (g: number) => `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`;

/** The Urdu translation spoken, ayah by ayah (Shamshad Ali Khan), by the ayah's number in the whole Quran. */
export const ayahUrduAudio = (g: number) => `https://cdn.islamic.network/quran/audio/64/ur.khan/${g}.mp3`;

/** The translations offered beside the Arabic; for an Arabic reader, the plain explanation (Tafsir al-Muyassar). */
export const TRANSLATIONS = { none: "", ur: "ur.jalandhry", hi: "hi.hindi", en: "en.sahih", ar: "ar.muyassar" } as const;
export type Translation = keyof typeof TRANSLATIONS;

/** The Arabic text of a surah, with a translation if one is chosen. */
export const surahText = (n: number, tr: Translation) =>
  `https://api.alquran.cloud/v1/surah/${n}/editions/quran-uthmani${TRANSLATIONS[tr] ? `,${TRANSLATIONS[tr]}` : ""}`;

/** Where saved surahs are kept on the phone (the Cache Storage), so they work with no internet. */
export const QURAN_CACHE = "pewe-quran-v1";

/** The 30 juz (para) as Pewe knows them: each one's first page in the book (the 604-page mushaf), its surah there, and its name. */
export const JUZ_PAGE = [1, 22, 42, 62, 82, 102, 121, 142, 162, 182, 201, 222, 242, 262, 282, 302, 322, 342, 362, 382, 402, 422, 442, 462, 482, 502, 522, 542, 562, 582];
export const JUZ_SURAH = [1, 2, 2, 3, 4, 4, 5, 6, 7, 8, 9, 11, 12, 15, 17, 18, 21, 23, 25, 27, 29, 33, 36, 39, 41, 46, 51, 58, 67, 78];
export const JUZ_NAME = [
  "الم", "سيقول", "تلك الرسل", "لن تنالوا", "والمحصنات", "لا يحب الله", "وإذا سمعوا", "ولو أننا", "قال الملأ", "واعلموا",
  "يعتذرون", "وما من دابة", "وما أبرئ", "ربما", "سبحان الذي", "قال ألم", "اقترب", "قد أفلح", "وقال الذين", "أمن خلق",
  "اتل ما أوحي", "ومن يقنت", "وما لي", "فمن أظلم", "إليه يرد", "حم", "قال فما خطبكم", "قد سمع الله", "تبارك الذي", "عم",
];

/** The surahs read most in Pewe, one tap each. */
export const QUICK_SURAHS = [36, 67, 18, 56, 55];
const QUICK_NAMES: Record<number, { deva: string; mr?: string }> = {
  36: { deva: "यासीन" },
  67: { deva: "अल-मुल्क" },
  18: { deva: "अल-कहफ़", mr: "अल-कहफ" },
  56: { deva: "अल-वाक़िआ", mr: "अल-वाकिआ" },
  55: { deva: "अर-रहमान" },
};
export const quickSurahName = (lang: Lang, n: number) =>
  lang === "ur" || lang === "ar" ? SURAHS[n - 1][1] : lang === "hi" ? (QUICK_NAMES[n]?.deva ?? SURAHS[n - 1][0]) : lang === "mr" ? (QUICK_NAMES[n]?.mr ?? QUICK_NAMES[n]?.deva ?? SURAHS[n - 1][0]) : SURAHS[n - 1][0];
