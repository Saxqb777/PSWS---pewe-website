import type { Lang } from "@/lib/lang";
import { hijriOf } from "@/lib/namaz";

/**
 * Islamic reminders on the front page, picked by themselves from the Hijri
 * date (the one the site shows, by the moon as kept in India): the sacred
 * nights and days of the year, Friday, the Monday and Thursday fasts and the
 * White Days, and on other days a short dua or verse. A fixed list, written
 * once with care, so no weak or made-up saying from a forwarded message ever
 * reaches the page. Where scholars differ the words say "many" or "it is
 * said". An Islamic night begins at Maghrib, so a night's reminder shows
 * from the afternoon before. The office can put its own reminder over these
 * (lib/erp/reminder.ts).
 */

type L = Record<Lang, string>;

export interface Reminder {
  id: string;
  title: L;
  text: L;
  /** where it comes from, when it is a verse or a hadith */
  ref?: string;
  /** set by reminderNow() when it is for tonight's night (from the afternoon before) */
  tonight?: boolean;
}

const l = (en: string, hn: string, hi: string, mr: string, ur: string, ar: string): L => ({ en, hn, hi, mr, ur, ar });

/* ------------------------------------------------------------------ the year, by Hijri month and day */

interface Occasion extends Reminder {
  month: number;
  day: number;
  /** a night: shown from the afternoon before */
  night?: boolean;
}

const OCCASIONS: Occasion[] = [
  {
    id: "rajab-1", month: 7, day: 1, night: true,
    title: l("The first night of Rajab", "Rajab ki pehli raat", "रजब की पहली रात", "रजबची पहिली रात्र", "رجب کی پہلی رات", "الليلة الأولى من رجب"),
    text: l(
      "Rajab, one of the four sacred months, begins. Imam ash-Shafi'i wrote that dua is said to be answered on five nights, the first night of Rajab among them. Make plenty of dua. Many recite: Allahumma barik lana fi Rajab wa Sha'ban, wa ballighna Ramadan.",
      "Rajab, chaar mohtaram mahinon mein se ek, shuru ho raha hai. Imam Shafi'i ne likha ki paanch raaton mein dua qubool hoti hai, unmein Rajab ki pehli raat bhi hai. Khoob dua kijiye. Bahut log padhte hain: Allahumma barik lana fi Rajab wa Sha'ban, wa ballighna Ramadan.",
      "रजब, चार हुरमत वाले महीनों में से एक, शुरू हो रहा है। इमाम शाफ़ई ने लिखा कि पाँच रातों में दुआ क़बूल होती है, उनमें रजब की पहली रात भी है। ख़ूब दुआ कीजिए। बहुत लोग पढ़ते हैं: अल्लाहुम्मा बारिक लना फ़ी रजब व शाबान, व बल्लिग़ना रमज़ान।",
      "रजब, चार पवित्र महिन्यांपैकी एक, सुरू होत आहे. इमाम शाफ़ई यांनी लिहिले की पाच रात्रींना दुआ क़बूल होते, त्यांत रजबची पहिली रात्र आहे. भरपूर दुआ करा. अनेक जण म्हणतात: अल्लाहुम्मा बारिक लना फ़ी रजब व शाबान, व बल्लिग़ना रमज़ान.",
      "رجب، چار حرمت والے مہینوں میں سے ایک، شروع ہو رہا ہے۔ امام شافعیؒ نے لکھا کہ پانچ راتوں میں دعا قبول ہوتی ہے، ان میں رجب کی پہلی رات بھی ہے۔ خوب دعا کیجیے۔ بہت لوگ پڑھتے ہیں: اللّٰهم بارك لنا في رجب وشعبان وبلّغنا رمضان۔",
      "يبدأ رجب، أحد الأشهر الحُرُم الأربعة. كتب الإمام الشافعي أنه يُقال إن الدعاء يُستجاب في خمس ليالٍ، منها الليلة الأولى من رجب. أكثروا من الدعاء. ويقرأ كثيرون: اللّٰهم بارك لنا في رجب وشعبان وبلّغنا رمضان.",
    ),
  },
  {
    id: "rajab-27", month: 7, day: 27, night: true,
    title: l("The 27th night of Rajab", "Rajab ki 27vi raat", "रजब की 27वीं रात", "रजबची 27वी रात्र", "رجب کی ستائیسویں رات", "ليلة 27 رجب"),
    text: l(
      "Many remember the Isra and Mi'raj on this night, the journey in which the five daily prayers were given. Guard your namaz and make dua.",
      "Bahut log is raat Isra aur Mi'raj ko yaad karte hain, wahi safar jismein paanch waqt ki namaz mili. Namaz ki pabandi kijiye aur dua kijiye.",
      "बहुत लोग इस रात इसरा और मेराज को याद करते हैं, वही सफ़र जिसमें पाँच वक़्त की नमाज़ मिली। नमाज़ की पाबंदी कीजिए और दुआ कीजिए।",
      "अनेक जण या रात्री इसरा व मेराज आठवतात, तोच प्रवास ज्यात पाच वेळची नमाज़ मिळाली. नमाज़ नियमित ठेवा आणि दुआ करा.",
      "بہت لوگ اس رات اسراء و معراج کو یاد کرتے ہیں، وہی سفر جس میں پانچ وقت کی نماز ملی۔ نماز کی پابندی کیجیے اور دعا کیجیے۔",
      "يتذكر كثيرون الإسراء والمعراج في هذه الليلة، الرحلة التي فُرضت فيها الصلوات الخمس. حافظوا على الصلاة وأكثروا من الدعاء.",
    ),
  },
  {
    id: "shaban-1", month: 8, day: 1,
    title: l("Sha'ban begins", "Sha'ban shuru", "शाबान शुरू", "शाबान सुरू", "شعبان کا آغاز", "بداية شعبان"),
    text: l(
      "The Prophet ﷺ fasted more in Sha'ban than in any other month besides Ramadan. Get ready for Ramadan.",
      "Nabi ﷺ Ramadan ke baad sabse zyada roze Sha'ban mein rakhte the. Ramadan ki tayyari kijiye.",
      "नबी ﷺ रमज़ान के बाद सबसे ज़्यादा रोज़े शाबान में रखते थे। रमज़ान की तैयारी कीजिए।",
      "नबी ﷺ रमज़ाननंतर सर्वाधिक रोज़े शाबानमध्ये ठेवत. रमज़ानची तयारी करा.",
      "نبی ﷺ رمضان کے بعد سب سے زیادہ روزے شعبان میں رکھتے تھے۔ رمضان کی تیاری کیجیے۔",
      "كان النبي ﷺ يصوم في شعبان أكثر من أي شهر آخر غير رمضان. استعدوا لرمضان.",
    ),
    ref: "Bukhari 1969, Muslim 1156",
  },
  {
    id: "shaban-15", month: 8, day: 15, night: true,
    title: l("The night of the 15th of Sha'ban", "Shab-e-Barat", "शब-ए-बरात", "शब-ए-बरात", "شبِ براءت", "ليلة النصف من شعبان"),
    text: l(
      "The night of the middle of Sha'ban (Shab-e-Barat). Many spend it in namaz, dua and asking forgiveness. Forgive others and mend ties.",
      "Sha'ban ki 15vi raat (Shab-e-Barat). Bahut log ise namaz, dua aur istighfar mein guzarte hain. Doosron ko maaf kijiye aur rishte jodiye.",
      "शाबान की 15वीं रात (शब-ए-बरात)। बहुत लोग इसे नमाज़, दुआ और इस्तिग़फ़ार में गुज़ारते हैं। दूसरों को माफ़ कीजिए और रिश्ते जोड़िए।",
      "शाबानची 15वी रात्र (शब-ए-बरात). अनेक जण ती नमाज़, दुआ आणि इस्तिग़फ़ारमध्ये घालवतात. इतरांना माफ करा आणि नाती जोडा.",
      "شعبان کی پندرہویں رات (شبِ براءت)۔ بہت لوگ اسے نماز، دعا اور استغفار میں گزارتے ہیں۔ دوسروں کو معاف کیجیے اور رشتے جوڑیے۔",
      "ليلة النصف من شعبان (ليلة البراءة). يقضيها كثيرون في الصلاة والدعاء والاستغفار. سامحوا الآخرين وصِلوا الأرحام.",
    ),
  },
  {
    id: "shaban-29", month: 8, day: 29,
    title: l("Look for the Ramadan moon", "Ramadan ka chaand dekhiye", "रमज़ान का चाँद देखिए", "रमज़ानचा चंद्र पाहा", "رمضان کا چاند دیکھیے", "تحرّوا هلال رمضان"),
    text: l(
      "Ramadan may begin tomorrow, by the moon. Look for the moon this evening and listen for the announcement.",
      "Chaand dikha to kal se Ramadan. Aaj shaam chaand dekhiye aur elaan suniye.",
      "चाँद दिखा तो कल से रमज़ान। आज शाम चाँद देखिए और एलान सुनिए।",
      "चंद्र दिसला तर उद्यापासून रमज़ान. आज संध्याकाळी चंद्र पाहा आणि घोषणा ऐका.",
      "چاند نظر آیا تو کل سے رمضان۔ آج شام چاند دیکھیے اور اعلان سنیے۔",
      "قد يبدأ رمضان غدًا، بحسب رؤية الهلال. تحرّوا الهلال هذا المساء واستمعوا إلى الإعلان.",
    ),
  },
  {
    id: "ramadan-1", month: 9, day: 1,
    title: l("Ramadan Mubarak", "Ramadan Mubarak", "रमज़ान मुबारक", "रमज़ान मुबारक", "رمضان مبارک", "رمضان مبارك"),
    text: l(
      "The month in which the Quran was sent down, a guidance for mankind. May Allah accept our fasts and our namaz.",
      "Wahi mahina jismein Quran utara gaya, insaanon ke liye hidayat. Allah hamare roze aur namaz qubool kare.",
      "वही महीना जिसमें क़ुरआन उतारा गया, इंसानों के लिए हिदायत। अल्लाह हमारे रोज़े और नमाज़ क़बूल करे।",
      "तोच महिना ज्यात क़ुरआन उतरले, माणसांसाठी मार्गदर्शन. अल्लाह आपले रोज़े आणि नमाज़ क़बूल करो.",
      "وہی مہینہ جس میں قرآن اتارا گیا، انسانوں کے لیے ہدایت۔ اللہ ہمارے روزے اور نماز قبول کرے۔",
      "شَهْرُ رَمَضَانَ الَّذِي أُنزِلَ فِيهِ الْقُرْآنُ هُدًى لِّلنَّاسِ. تقبّل الله صيامنا وصلاتنا.",
    ),
    ref: "Quran 2:185",
  },
  {
    id: "ramadan-21", month: 9, day: 21, night: true,
    title: l("The last ten nights", "Aakhri das raatein", "आख़िरी दस रातें", "शेवटच्या दहा रात्री", "آخری دس راتیں", "العشر الأواخر"),
    text: l(
      "Seek Laylat al-Qadr in the odd nights of the last ten, a night better than a thousand months. Dua: Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni.",
      "Aakhri das ki taaq raaton mein Shab-e-Qadr talaash kijiye, jo hazaar mahinon se behtar hai. Dua: Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni.",
      "आख़िरी दस की ताक़ रातों में शब-ए-क़द्र तलाश कीजिए, जो हज़ार महीनों से बेहतर है। दुआ: अल्लाहुम्मा इन्नका अफ़ुव्वुन तुहिब्बुल अफ़्वा फ़अफ़ु अन्नी।",
      "शेवटच्या दहांतील विषम रात्रींत शब-ए-क़द्र शोधा, जी हजार महिन्यांपेक्षा श्रेष्ठ आहे. दुआ: अल्लाहुम्मा इन्नका अफ़ुव्वुन तुहिब्बुल अफ़्वा फ़अफ़ु अन्नी.",
      "آخری عشرے کی طاق راتوں میں شبِ قدر تلاش کیجیے، جو ہزار مہینوں سے بہتر ہے۔ دعا: اللّٰهم إنك عفوٌّ تحب العفو فاعفُ عني۔",
      "التمسوا ليلة القدر في الليالي الوترية من العشر الأواخر، وهي ليلة خير من ألف شهر. الدعاء: اللّٰهم إنك عفوٌّ تحب العفو فاعفُ عني.",
    ),
    ref: "Quran 97:3, Tirmidhi 3513",
  },
  {
    id: "ramadan-28", month: 9, day: 28,
    title: l("Sadaqat al-Fitr", "Sadaqa-e-Fitr", "सदक़ा-ए-फ़ित्र", "सदक़ा-ए-फ़ित्र", "صدقۂ فطر", "صدقة الفطر"),
    text: l(
      "Give Sadaqat al-Fitr before the Eid namaz, for every member of the house, so that no one is in need on the day of Eid.",
      "Eid ki namaz se pehle ghar ke har fard ki taraf se Sadaqa-e-Fitr ada kijiye, taaki Eid ke din koi mohtaj na rahe.",
      "ईद की नमाज़ से पहले घर के हर फ़र्द की तरफ़ से सदक़ा-ए-फ़ित्र अदा कीजिए, ताकि ईद के दिन कोई मोहताज न रहे।",
      "ईदच्या नमाज़पूर्वी घरातील प्रत्येकाच्या वतीने सदक़ा-ए-फ़ित्र द्या, म्हणजे ईदच्या दिवशी कोणी गरजू राहणार नाही.",
      "عید کی نماز سے پہلے گھر کے ہر فرد کی طرف سے صدقۂ فطر ادا کیجیے، تاکہ عید کے دن کوئی محتاج نہ رہے۔",
      "أخرجوا صدقة الفطر قبل صلاة العيد، عن كل فرد في البيت، حتى لا يبقى أحد محتاجًا يوم العيد.",
    ),
  },
  {
    id: "shawwal-1", month: 10, day: 1,
    title: l("Eid al-Fitr Mubarak", "Eid-ul-Fitr Mubarak", "ईद-उल-फ़ित्र मुबारक", "ईद-उल-फ़ित्र मुबारक", "عید الفطر مبارک", "عيد الفطر مبارك"),
    text: l(
      "Taqabbalallahu minna wa minkum: may Allah accept from us and from you.",
      "Taqabbalallahu minna wa minkum: Allah hamse aur aapse qubool kare.",
      "तक़ब्बलल्लाहु मिन्ना व मिनकुम: अल्लाह हमसे और आपसे क़बूल करे।",
      "तक़ब्बलल्लाहु मिन्ना व मिनकुम: अल्लाह आमच्याकडून आणि तुमच्याकडून क़बूल करो.",
      "تقبّل اللہ منا ومنکم: اللہ ہم سے اور آپ سے قبول کرے۔",
      "تقبّل الله منا ومنكم.",
    ),
  },
  {
    id: "shawwal-2", month: 10, day: 2,
    title: l("Six fasts of Shawwal", "Shawwal ke chhe roze", "शव्वाल के छह रोज़े", "शव्वालचे सहा रोज़े", "شوال کے چھ روزے", "صيام ست من شوال"),
    text: l(
      "Whoever fasts Ramadan and then six days of Shawwal, it is as if he fasted the whole year.",
      "Jo Ramadan ke roze rakhe aur phir Shawwal ke chhe roze, goya usne poore saal ke roze rakhe.",
      "जो रमज़ान के रोज़े रखे और फिर शव्वाल के छह रोज़े, गोया उसने पूरे साल के रोज़े रखे।",
      "जो रमज़ानचे रोज़े ठेवतो आणि मग शव्वालचे सहा रोज़े, जणू त्याने वर्षभराचे रोज़े ठेवले.",
      "جو رمضان کے روزے رکھے اور پھر شوال کے چھ روزے، گویا اس نے پورے سال کے روزے رکھے۔",
      "من صام رمضان ثم أتبعه ستًّا من شوال، كان كصيام الدهر.",
    ),
    ref: "Muslim 1164",
  },
  {
    id: "dhulhijjah-1", month: 12, day: 1,
    title: l("The ten days of Dhul Hijjah", "Zil Hijjah ke das din", "ज़िल हिज्जा के दस दिन", "ज़िल हिज्जाचे दहा दिवस", "ذی الحجہ کے دس دن", "العشر من ذي الحجة"),
    text: l(
      "There are no days in which good deeds are more beloved to Allah than these ten days. Fast, give, and say plenty of takbir and tahlil.",
      "In das dinon se zyada Allah ko nek amal kisi din pasand nahin. Roze rakhiye, sadqa dijiye, aur khoob takbeer aur tahleel padhiye.",
      "इन दस दिनों से ज़्यादा अल्लाह को नेक अमल किसी दिन पसंद नहीं। रोज़े रखिए, सदक़ा दीजिए, और ख़ूब तकबीर और तहलील पढ़िए।",
      "या दहा दिवसांपेक्षा अल्लाहला सत्कर्म इतर कोणत्याही दिवशी अधिक प्रिय नाही. रोज़े ठेवा, दान द्या आणि भरपूर तकबीर व तहलील म्हणा.",
      "ان دس دنوں سے زیادہ اللہ کو نیک عمل کسی دن پسند نہیں۔ روزے رکھیے، صدقہ دیجیے، اور خوب تکبیر و تہلیل پڑھیے۔",
      "ما من أيام العمل الصالح فيهن أحب إلى الله من هذه الأيام العشر. صوموا، وتصدّقوا، وأكثروا من التكبير والتهليل.",
    ),
    ref: "Bukhari 969",
  },
  {
    id: "dhulhijjah-9", month: 12, day: 9,
    title: l("The Day of Arafah", "Yaum-e-Arafah", "यौम-ए-अरफ़ा", "यौम-ए-अरफ़ा", "یومِ عرفہ", "يوم عرفة"),
    text: l(
      "Fasting on the Day of Arafah wipes out the sins of the year before and the year after. The takbir after each namaz begins from Fajr today.",
      "Arafah ke din ka roza pichhle aur agle saal ke gunah mita deta hai. Aaj Fajr se har namaz ke baad takbeer shuru.",
      "अरफ़ा के दिन का रोज़ा पिछले और अगले साल के गुनाह मिटा देता है। आज फ़ज्र से हर नमाज़ के बाद तकबीर शुरू।",
      "अरफ़ाच्या दिवसाचा रोज़ा मागील आणि पुढील वर्षाचे गुन्हे पुसून टाकतो. आज फ़ज्रपासून प्रत्येक नमाज़नंतर तकबीर सुरू.",
      "عرفہ کے دن کا روزہ پچھلے اور اگلے سال کے گناہ مٹا دیتا ہے۔ آج فجر سے ہر نماز کے بعد تکبیر شروع۔",
      "صيام يوم عرفة يكفّر ذنوب السنة التي قبله والسنة التي بعده. ويبدأ التكبير بعد كل صلاة من الفجر اليوم.",
    ),
    ref: "Muslim 1162",
  },
  {
    id: "dhulhijjah-10", month: 12, day: 10,
    title: l("Eid al-Adha Mubarak", "Eid-ul-Adha Mubarak", "ईद-उल-अज़हा मुबारक", "ईद-उल-अज़हा मुबारक", "عید الاضحیٰ مبارک", "عيد الأضحى مبارك"),
    text: l(
      "Taqabbalallahu minna wa minkum. Remember the poor and your neighbours in the qurbani.",
      "Taqabbalallahu minna wa minkum. Qurbani mein ghareebon aur padosiyon ko yaad rakhiye.",
      "तक़ब्बलल्लाहु मिन्ना व मिनकुम। क़ुर्बानी में ग़रीबों और पड़ोसियों को याद रखिए।",
      "तक़ब्बलल्लाहु मिन्ना व मिनकुम. क़ुर्बानीत गरीबांना आणि शेजाऱ्यांना लक्षात ठेवा.",
      "تقبّل اللہ منا ومنکم۔ قربانی میں غریبوں اور پڑوسیوں کو یاد رکھیے۔",
      "تقبّل الله منا ومنكم. تذكّروا الفقراء وجيرانكم في الأضحية.",
    ),
  },
  {
    id: "muharram-1", month: 1, day: 1,
    title: l("A new Hijri year", "Naya Hijri saal", "नया हिजरी साल", "नवे हिजरी वर्ष", "نیا ہجری سال", "عام هجري جديد"),
    text: l(
      "Muharram, a sacred month, begins a new Hijri year. May Allah make it a year of goodness for Pewe.",
      "Muharram, ek mohtaram mahina, naya Hijri saal shuru karta hai. Allah ise Pewe ke liye khair ka saal banaye.",
      "मुहर्रम, एक हुरमत वाला महीना, नया हिजरी साल शुरू करता है। अल्लाह इसे पेवे के लिए ख़ैर का साल बनाए।",
      "मुहर्रम, एक पवित्र महिना, नवे हिजरी वर्ष सुरू करतो. अल्लाह हे वर्ष पेवेसाठी कल्याणाचे करो.",
      "محرم، ایک حرمت والا مہینہ، نیا ہجری سال شروع کرتا ہے۔ اللہ اسے پیوے کے لیے خیر کا سال بنائے۔",
      "محرّم، أحد الأشهر الحُرُم، يبدأ به عام هجري جديد. جعله الله عام خير لبيوي.",
    ),
  },
  {
    id: "muharram-9", month: 1, day: 9,
    title: l("Ashura: the 9th and 10th of Muharram", "Ashura: 9 aur 10 Muharram", "आशूरा: 9 और 10 मुहर्रम", "आशूरा: 9 व 10 मुहर्रम", "عاشورہ: 9 اور 10 محرم", "عاشوراء: 9 و10 محرّم"),
    text: l(
      "Fasting the day of Ashura, the Prophet ﷺ said, wipes out the sins of the year before. Many also fast the 9th with it.",
      "Nabi ﷺ ne farmaya ki Ashura ka roza pichhle saal ke gunah mita deta hai. Bahut log iske saath 9 ka roza bhi rakhte hain.",
      "नबी ﷺ ने फ़रमाया कि आशूरा का रोज़ा पिछले साल के गुनाह मिटा देता है। बहुत लोग इसके साथ 9 का रोज़ा भी रखते हैं।",
      "नबी ﷺ म्हणाले की आशूराचा रोज़ा मागील वर्षाचे गुन्हे पुसतो. अनेक जण त्यासोबत 9 चा रोज़ाही ठेवतात.",
      "نبی ﷺ نے فرمایا کہ عاشورہ کا روزہ پچھلے سال کے گناہ مٹا دیتا ہے۔ بہت لوگ اس کے ساتھ 9 کا روزہ بھی رکھتے ہیں۔",
      "قال النبي ﷺ إن صيام يوم عاشوراء يكفّر ذنوب السنة التي قبله. ويصوم كثيرون اليوم التاسع معه أيضًا.",
    ),
    ref: "Muslim 1162",
  },
  {
    id: "rabi-12", month: 3, day: 12,
    title: l("12 Rabi al-Awwal", "12 Rabi-ul-Awwal", "12 रबी-उल-अव्वल", "12 रबी-उल-अव्वल", "12 ربیع الاول", "12 ربيع الأول"),
    text: l(
      "Many remember the birth of the Prophet ﷺ today. Send plenty of durood upon him and follow his way.",
      "Bahut log aaj Nabi ﷺ ki wiladat ko yaad karte hain. Un par khoob durood bhejiye aur unke tareeqe par chaliye.",
      "बहुत लोग आज नबी ﷺ की विलादत को याद करते हैं। उन पर ख़ूब दुरूद भेजिए और उनके तरीक़े पर चलिए।",
      "अनेक जण आज नबी ﷺ यांचा जन्म आठवतात. त्यांच्यावर भरपूर दुरूद पाठवा आणि त्यांच्या मार्गावर चला.",
      "بہت لوگ آج نبی ﷺ کی ولادت کو یاد کرتے ہیں۔ ان پر خوب درود بھیجیے اور ان کے طریقے پر چلیے۔",
      "يتذكر كثيرون مولد النبي ﷺ اليوم. أكثروا من الصلاة عليه واتّبعوا طريقه.",
    ),
  },
];

/* ------------------------------------------------------------------ every week and every month */

const FRIDAY: Reminder = {
  id: "friday",
  title: l("Jumu'ah", "Jumma", "जुमा", "जुमा", "جمعہ", "الجمعة"),
  text: l(
    "Read Surah Al-Kahf, send plenty of durood on the Prophet ﷺ, and make dua in the last hour before Maghrib.",
    "Surah Kahf padhiye, Nabi ﷺ par khoob durood bhejiye, aur Maghrib se pehle aakhri ghadi mein dua kijiye.",
    "सूरह कहफ़ पढ़िए, नबी ﷺ पर ख़ूब दुरूद भेजिए, और मग़रिब से पहले आख़िरी घड़ी में दुआ कीजिए।",
    "सूरह कहफ़ वाचा, नबी ﷺ यांच्यावर भरपूर दुरूद पाठवा आणि मग़रिबपूर्वीच्या शेवटच्या घडीत दुआ करा.",
    "سورۂ کہف پڑھیے، نبی ﷺ پر خوب درود بھیجیے، اور مغرب سے پہلے آخری گھڑی میں دعا کیجیے۔",
    "اقرؤوا سورة الكهف، وأكثروا من الصلاة على النبي ﷺ، وادعوا في الساعة الأخيرة قبل المغرب.",
  ),
};

const MON_THU = (day: "mon" | "thu"): Reminder => ({
  id: `fast-${day}`,
  title: day === "mon"
    ? l("Tomorrow is Monday", "Kal Peer hai", "कल पीर है", "उद्या सोमवार", "کل پیر ہے", "غدًا الاثنين")
    : l("Tomorrow is Thursday", "Kal Jumerat hai", "कल जुमेरात है", "उद्या गुरुवार", "کل جمعرات ہے", "غدًا الخميس"),
  text: l(
    "The Prophet ﷺ used to fast on Mondays and Thursdays. Make the intention tonight if you can.",
    "Nabi ﷺ Peer aur Jumerat ka roza rakhte the. Ho sake to aaj raat niyyat kar lijiye.",
    "नबी ﷺ पीर और जुमेरात का रोज़ा रखते थे। हो सके तो आज रात नीयत कर लीजिए।",
    "नबी ﷺ सोमवार आणि गुरुवारचा रोज़ा ठेवत. शक्य असल्यास आज रात्री नियत करा.",
    "نبی ﷺ پیر اور جمعرات کا روزہ رکھتے تھے۔ ہو سکے تو آج رات نیت کر لیجیے۔",
    "كان النبي ﷺ يصوم يومي الاثنين والخميس. انووا الصيام الليلة إن استطعتم.",
  ),
  ref: "Tirmidhi 745",
});

const WHITE_DAYS: Reminder = {
  id: "white-days",
  title: l("The White Days", "Ayyam-e-Beez", "अय्याम-ए-बीज़", "अय्याम-ए-बीज़", "ایامِ بیض", "الأيام البيض"),
  text: l(
    "The Prophet ﷺ advised fasting three days each month, the 13th, 14th and 15th of the Islamic month.",
    "Nabi ﷺ ne har mahine teen roze rakhne ki naseehat ki: Islami mahine ki 13, 14 aur 15.",
    "नबी ﷺ ने हर महीने तीन रोज़े रखने की नसीहत की: इस्लामी महीने की 13, 14 और 15।",
    "नबी ﷺ यांनी दर महिन्याला तीन रोज़े ठेवण्याचा सल्ला दिला: इस्लामी महिन्याची 13, 14 आणि 15.",
    "نبی ﷺ نے ہر مہینے تین روزے رکھنے کی نصیحت کی: اسلامی مہینے کی 13، 14 اور 15۔",
    "أوصى النبي ﷺ بصيام ثلاثة أيام من كل شهر: 13 و14 و15 من الشهر الهجري.",
  ),
  ref: "Nasa'i 2422",
};

/* ------------------------------------------------------------------ on other days: a dua or a verse */

const DAILY: Reminder[] = [
  { id: "d-akhirah", ref: "Quran 2:201", title: l("A dua", "Ek dua", "एक दुआ", "एक दुआ", "ایک دعا", "دعاء"), text: l("Rabbana atina fid-dunya hasanah, wa fil-akhirati hasanah, wa qina 'adhaban-nar: Our Lord, give us good in this world and good in the hereafter, and save us from the Fire.", "Rabbana atina fid-dunya hasanah, wa fil-akhirati hasanah, wa qina 'adhaban-nar: Ae hamare Rab, hamein duniya mein bhalai de, aakhirat mein bhalai de, aur aag ke azaab se bacha.", "रब्बना आतिना फ़िद्दुनिया हसनह, व फ़िल आख़िरति हसनह, व क़िना अज़ाबन्नार: ऐ हमारे रब, हमें दुनिया में भलाई दे, आख़िरत में भलाई दे, और आग के अज़ाब से बचा।", "रब्बना आतिना फ़िद्दुनिया हसनह, व फ़िल आख़िरति हसनह, व क़िना अज़ाबन्नार: हे आमच्या रब, आम्हाला या जगात भलाई दे, आख़िरतमध्ये भलाई दे आणि आगीच्या शिक्षेपासून वाचव.", "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار: اے ہمارے رب، ہمیں دنیا میں بھلائی دے، آخرت میں بھلائی دے، اور آگ کے عذاب سے بچا۔", "ربنا آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار.") },
  { id: "d-ease", ref: "Quran 94:6", title: l("From the Quran", "Quran se", "क़ुरआन से", "क़ुरआनमधून", "قرآن سے", "من القرآن"), text: l("Indeed, with hardship comes ease.", "Beshak mushkil ke saath aasaani hai.", "बेशक मुश्किल के साथ आसानी है।", "निःसंशय अडचणीसोबत सुलभता आहे.", "بے شک مشکل کے ساتھ آسانی ہے۔", "إِنَّ مَعَ الْعُسْرِ يُسْرًا.") },
  { id: "d-remember", ref: "Quran 2:152", title: l("From the Quran", "Quran se", "क़ुरआन से", "क़ुरआनमधून", "قرآن سے", "من القرآن"), text: l("So remember Me; I will remember you.", "Tum mujhe yaad karo, main tumhein yaad karunga.", "तुम मुझे याद करो, मैं तुम्हें याद करूँगा।", "तुम्ही माझे स्मरण करा, मी तुमचे स्मरण करीन.", "تم مجھے یاد کرو، میں تمہیں یاد کروں گا۔", "فَاذْكُرُونِي أَذْكُرْكُمْ.") },
  { id: "d-subhan", ref: "Bukhari 6406", title: l("Two light words", "Do halke kalime", "दो हल्के कलिमे", "दोन हलके शब्द", "دو ہلکے کلمے", "كلمتان خفيفتان"), text: l("SubhanAllahi wa bihamdihi, SubhanAllahil 'Azim: two words light on the tongue, heavy on the scale, beloved to the Most Merciful.", "SubhanAllahi wa bihamdihi, SubhanAllahil 'Azim: zubaan par halke, mizaan mein bhaari, Rahman ko pyaare.", "सुब्हानल्लाहि व बिहम्दिही, सुब्हानल्लाहिल अज़ीम: ज़ुबान पर हल्के, मीज़ान में भारी, रहमान को प्यारे।", "सुब्हानल्लाहि व बिहम्दिही, सुब्हानल्लाहिल अज़ीम: जिभेवर हलके, तराजूत जड, रहमानला प्रिय.", "سبحان اللہ وبحمدہ، سبحان اللہ العظیم: زبان پر ہلکے، میزان میں بھاری، رحمٰن کو پیارے۔", "سبحان الله وبحمده، سبحان الله العظيم: كلمتان خفيفتان على اللسان، ثقيلتان في الميزان، حبيبتان إلى الرحمن.") },
  { id: "d-charity", ref: "Muslim 2588", title: l("Charity", "Sadqa", "सदक़ा", "दान", "صدقہ", "الصدقة"), text: l("Charity does not decrease wealth.", "Sadqa maal ko kam nahin karta.", "सदक़ा माल को कम नहीं करता।", "दानाने संपत्ती कमी होत नाही.", "صدقہ مال کو کم نہیں کرتا۔", "ما نقصت صدقة من مال.") },
  { id: "d-knowledge", ref: "Quran 20:114", title: l("A dua", "Ek dua", "एक दुआ", "एक दुआ", "ایک دعا", "دعاء"), text: l("Rabbi zidni 'ilma: My Lord, increase me in knowledge.", "Rabbi zidni 'ilma: Ae mere Rab, mere ilm mein izafa farma.", "रब्बि ज़िदनी इल्मा: ऐ मेरे रब, मेरे इल्म में इज़ाफ़ा फ़रमा।", "रब्बि ज़िदनी इल्मा: हे माझ्या रब, माझे ज्ञान वाढव.", "رب زدني علما: اے میرے رب، میرے علم میں اضافہ فرما۔", "رب زدني علما.") },
  { id: "d-quran", ref: "Bukhari 5027", title: l("The Quran", "Quran", "क़ुरआन", "क़ुरआन", "قرآن", "القرآن"), text: l("The best of you are those who learn the Quran and teach it.", "Tum mein sabse behtar woh hai jo Quran seekhe aur sikhaye.", "तुम में सबसे बेहतर वह है जो क़ुरआन सीखे और सिखाए।", "तुमच्यातील सर्वोत्तम तो जो क़ुरआन शिकतो आणि शिकवतो.", "تم میں سب سے بہتر وہ ہے جو قرآن سیکھے اور سکھائے۔", "خيركم من تعلّم القرآن وعلّمه.") },
  { id: "d-enough", ref: "Quran 3:173", title: l("A dua", "Ek dua", "एक दुआ", "एक दुआ", "ایک دعا", "دعاء"), text: l("Hasbunallahu wa ni'mal wakil: Allah is enough for us, and the best to rely on.", "Hasbunallahu wa ni'mal wakil: Allah hamare liye kaafi hai, aur behtareen kaarsaaz hai.", "हस्बुनल्लाहु व निअमल वकील: अल्लाह हमारे लिए काफ़ी है, और बेहतरीन कारसाज़ है।", "हस्बुनल्लाहु व निअमल वकील: अल्लाह आम्हाला पुरेसा आहे आणि सर्वोत्तम कार्यसाधक आहे.", "حسبنا اللہ ونعم الوکیل: اللہ ہمارے لیے کافی ہے، اور بہترین کارساز ہے۔", "حسبنا الله ونعم الوكيل.") },
  { id: "d-speak", ref: "Bukhari 6018", title: l("Good words", "Achhi baat", "अच्छी बात", "चांगले बोलणे", "اچھی بات", "الكلمة الطيبة"), text: l("Whoever believes in Allah and the Last Day, let him speak good or keep silent.", "Jo Allah aur aakhirat ke din par imaan rakhta hai, woh achhi baat kahe ya chup rahe.", "जो अल्लाह और आख़िरत के दिन पर ईमान रखता है, वह अच्छी बात कहे या चुप रहे।", "जो अल्लाह व अंतिम दिवसावर ईमान ठेवतो, त्याने चांगले बोलावे किंवा गप्प राहावे.", "جو اللہ اور آخرت کے دن پر ایمان رکھتا ہے، وہ اچھی بات کہے یا چپ رہے۔", "من كان يؤمن بالله واليوم الآخر فليقل خيرًا أو ليصمت.") },
  { id: "d-burden", ref: "Quran 2:286", title: l("From the Quran", "Quran se", "क़ुरआन से", "क़ुरआनमधून", "قرآن سے", "من القرآن"), text: l("Allah does not burden a soul beyond what it can bear.", "Allah kisi jaan par uski taaqat se zyada bojh nahin daalta.", "अल्लाह किसी जान पर उसकी ताक़त से ज़्यादा बोझ नहीं डालता।", "अल्लाह कोणत्याही जीवावर त्याच्या क्षमतेपेक्षा जास्त भार टाकत नाही.", "اللہ کسی جان پر اس کی طاقت سے زیادہ بوجھ نہیں ڈالتا۔", "لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا.") },
  { id: "d-kind", ref: "Bukhari 2989", title: l("Good words", "Achhi baat", "अच्छी बात", "चांगले बोलणे", "اچھی بات", "الكلمة الطيبة"), text: l("A good word is charity.", "Achhi baat bhi sadqa hai.", "अच्छी बात भी सदक़ा है।", "चांगला शब्द हेही दान आहे.", "اچھی بات بھی صدقہ ہے۔", "الكلمة الطيبة صدقة.") },
  { id: "d-near", ref: "Quran 2:186", title: l("From the Quran", "Quran se", "क़ुरआन से", "क़ुरआनमधून", "قرآن سے", "من القرآن"), text: l("I am near. I answer the call of the one who calls upon Me.", "Main qareeb hoon. Pukaarne waale ki pukaar ka jawab deta hoon.", "मैं क़रीब हूँ। पुकारने वाले की पुकार का जवाब देता हूँ।", "मी जवळ आहे. हाक मारणाऱ्याच्या हाकेला मी उत्तर देतो.", "میں قریب ہوں۔ پکارنے والے کی پکار کا جواب دیتا ہوں۔", "فَإِنِّي قَرِيبٌ أُجِيبُ دَعْوَةَ الدَّاعِ إِذَا دَعَانِ.") },
];

/* ------------------------------------------------------------------ which one shows */

const DAY_MS = 86400000;
const IST_MS = 330 * 60000;
/** an Islamic night is the evening before: from 3 pm a night's reminder takes over */
const EVENING = 15 * 60;

/** The reminder for this moment in Pewe, by the Hijri date as the office has set it (shift: -1, 0 or +1 day). */
export function reminderNow(now = new Date(), shift = 0): Reminder {
  const istMs = now.getTime() + IST_MS;
  const today = Math.floor(istMs / DAY_MS);
  const minute = Math.floor((istMs % DAY_MS) / 60000);
  const evening = minute >= EVENING;
  const weekday = new Date(today * DAY_MS).getUTCDay(); // 0 Sunday … 5 Friday
  const h = hijriOf(today, shift);
  const t = hijriOf(today + 1, shift);

  const on = (x: { month: number; day: number }) => OCCASIONS.find((o) => o.month === x.month && o.day === x.day);
  // tonight's night, from the afternoon before
  const tonight = evening ? on(t) : undefined;
  if (tonight?.night) return { ...tonight, tonight: true };
  // today's day (a night's reminder stays through its day too)
  const day = on(h);
  if (day) return day;
  // the odd nights of the last ten of Ramadan
  if (h.month === 9 && h.day >= 21) return OCCASIONS.find((o) => o.id === "ramadan-21")!;
  if (evening && t.month === 9 && t.day === 21) return OCCASIONS.find((o) => o.id === "ramadan-21")!;
  // the 9th and 10th of Muharram
  if (h.month === 1 && h.day === 10) return OCCASIONS.find((o) => o.id === "muharram-9")!;
  // the first ten days of Dhul Hijjah
  if (h.month === 12 && h.day < 9) return OCCASIONS.find((o) => o.id === "dhulhijjah-1")!;
  // Friday, from Thursday afternoon
  if (weekday === 5 || (weekday === 4 && evening)) return FRIDAY;
  // the Monday and Thursday fasts, the evening before
  if (evening && weekday === 0) return MON_THU("mon");
  if (evening && weekday === 3) return MON_THU("thu");
  // the White Days, from the evening before the 13th
  if ((h.day >= 13 && h.day <= 15) || (evening && t.day === 13)) return WHITE_DAYS;
  return DAILY[((today % DAILY.length) + DAILY.length) % DAILY.length];
}

/** The text to share on WhatsApp. */
export const reminderShare = (r: { title: string; text: string; ref?: string }) =>
  `*${r.title}*\n\n${r.text}${r.ref ? `\n(${r.ref})` : ""}\n\nhttps://pewe-psws.com`;
