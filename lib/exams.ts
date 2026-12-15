import { dateIn, type Lang } from "@/lib/lang";

/**
 * The 10th Board (SSC) examination, February–March 2027, from the Maharashtra
 * State Board's own timetable (public/exams/ssc-2027-timetable.pdf, six pages,
 * signed by the Board's Secretary). One row a day; the languages and the
 * smaller papers of a day are named together. The Board says the printed
 * timetable each school hands out before the exam is the final one.
 */

type Five = Record<Lang, string>;

export interface ExamDay {
  date: string;
  /** start and end, 24-hour, as [hour, minute] */
  from: [number, number];
  to: [number, number];
  /** the short name, for the front page line */
  short: Five;
  /** what is written that day */
  subject: Five;
  /** a second sitting or a paper for some candidates only, the same day */
  also?: { from: [number, number]; to: [number, number]; subject: Five };
}

export const SSC_2027 = {
  /** the front page line shows from this day: the countdown runs from when the timetable came out */
  show: "2026-12-13",
  start: "2027-02-15",
  end: "2027-03-15",
  pdf: "/exams/ssc-2027-timetable.pdf",
  name: {
    en: "10th Board exam 2027",
    hn: "10vi Board pariksha 2027",
    hi: "10वीं बोर्ड परीक्षा 2027",
    mr: "दहावी बोर्ड परीक्षा 2027",
    ur: "دسویں بورڈ امتحان 2027",
    ar: "امتحان البورد للصف العاشر 2027",
  } satisfies Five,
  days: [
    {
      date: "2027-02-15",
      from: [11, 0],
      to: [14, 0],
      short: { en: "First language", hn: "Pehli bhasha", hi: "प्रथम भाषा", mr: "प्रथम भाषा", ur: "پہلی زبان", ar: "اللغة الأولى" },
      subject: {
        en: "First language: Marathi, Hindi, Urdu, Gujarati and the others",
        hn: "Pehli bhasha: Marathi, Hindi, Urdu, Gujarati aur baaki",
        hi: "प्रथम भाषा: मराठी, हिंदी, उर्दू, गुजराती और अन्य",
        mr: "प्रथम भाषा: मराठी, हिंदी, उर्दू, गुजराती व इतर",
        ur: "پہلی زبان: مراٹھی، ہندی، اردو، گجراتی اور باقی",
        ar: "اللغة الأولى: الماراثية، الهندية، الأردية، الغوجاراتية وغيرها",
      },
      also: {
        from: [15, 0],
        to: [18, 0],
        subject: {
          en: "German, French (second or third language)",
          hn: "German, French (doosri ya teesri bhasha)",
          hi: "जर्मन, फ्रेंच (द्वितीय या तृतीय भाषा)",
          mr: "जर्मन, फ्रेंच (द्वितीय वा तृतीय भाषा)",
          ur: "جرمن، فرانسیسی (دوسری یا تیسری زبان)",
          ar: "الألمانية، الفرنسية (لغة ثانية أو ثالثة)",
        },
      },
    },
    {
      date: "2027-02-16",
      from: [11, 0],
      to: [14, 0],
      short: { en: "Vocational subjects", hn: "Vyavsayik vishay", hi: "व्यावसायिक विषय", mr: "व्यावसायिक विषय", ur: "پیشہ ورانہ مضامین", ar: "المواد المهنية" },
      subject: {
        en: "Vocational and technical subjects (IT, electrical, electronics, beauty, tourism and the others)",
        hn: "Vyavsayik aur technical vishay (IT, electrical, electronics, beauty, tourism aur baaki)",
        hi: "व्यावसायिक और तकनीकी विषय (आईटी, इलेक्ट्रिकल, इलेक्ट्रॉनिक्स, ब्यूटी, टूरिज़्म और अन्य)",
        mr: "व्यावसायिक व तांत्रिक विषय (आयटी, इलेक्ट्रिकल, इलेक्ट्रॉनिक्स, ब्युटी, टुरिझम व इतर)",
        ur: "پیشہ ورانہ اور تکنیکی مضامین (آئی ٹی، الیکٹریکل، الیکٹرانکس، بیوٹی، ٹورزم اور باقی)",
        ar: "المواد المهنية والتقنية (تقنية المعلومات، الكهرباء، الإلكترونيات، التجميل، السياحة وغيرها)",
      },
    },
    {
      date: "2027-02-18",
      from: [11, 0],
      to: [14, 0],
      short: { en: "Marathi (second language)", hn: "Marathi (doosri bhasha)", hi: "मराठी (द्वितीय भाषा)", mr: "मराठी (द्वितीय भाषा)", ur: "مراٹھی (دوسری زبان)", ar: "الماراثية (لغة ثانية)" },
      subject: {
        en: "Second or third language: Marathi, Kannada, Tamil and the others",
        hn: "Doosri ya teesri bhasha: Marathi, Kannada, Tamil aur baaki",
        hi: "द्वितीय या तृतीय भाषा: मराठी, कन्नड़, तमिल और अन्य",
        mr: "द्वितीय वा तृतीय भाषा: मराठी, कन्नड, तमिळ व इतर",
        ur: "دوسری یا تیسری زبان: مراٹھی، کنڑ، تمل اور باقی",
        ar: "لغة ثانية أو ثالثة: الماراثية، الكانادية، التاميلية وغيرها",
      },
      also: {
        from: [11, 0],
        to: [13, 0],
        subject: { en: "Marathi (composite course)", hn: "Marathi (sanyukt)", hi: "मराठी (संयुक्त)", mr: "मराठी (संयुक्त)", ur: "مراٹھی (کمپوزٹ)", ar: "الماراثية (المنهج المركّب)" },
      },
    },
    {
      date: "2027-02-20",
      from: [11, 0],
      to: [14, 0],
      short: { en: "Urdu, Arabic (second language)", hn: "Urdu, Arabi (doosri bhasha)", hi: "उर्दू, अरबी (द्वितीय भाषा)", mr: "उर्दू, अरबी (द्वितीय भाषा)", ur: "اردو، عربی (دوسری زبان)", ar: "الأردية، العربية (لغة ثانية)" },
      subject: {
        en: "Second or third language: Urdu, Arabic, Persian, Gujarati, Sanskrit and the others",
        hn: "Doosri ya teesri bhasha: Urdu, Arabi, Farsi, Gujarati, Sanskrit aur baaki",
        hi: "द्वितीय या तृतीय भाषा: उर्दू, अरबी, फ़ारसी, गुजराती, संस्कृत और अन्य",
        mr: "द्वितीय वा तृतीय भाषा: उर्दू, अरबी, पर्शियन, गुजराती, संस्कृत व इतर",
        ur: "دوسری یا تیسری زبان: اردو، عربی، فارسی، گجراتی، سنسکرت اور باقی",
        ar: "لغة ثانية أو ثالثة: الأردية، العربية، الفارسية، الغوجاراتية، السنسكريتية وغيرها",
      },
    },
    {
      date: "2027-02-22",
      from: [11, 0],
      to: [14, 0],
      short: { en: "English", hn: "English", hi: "अंग्रेज़ी", mr: "इंग्रजी", ur: "انگریزی", ar: "الإنجليزية" },
      subject: {
        en: "English (first or third language)",
        hn: "English (pehli ya teesri bhasha)",
        hi: "अंग्रेज़ी (प्रथम या तृतीय भाषा)",
        mr: "इंग्रजी (प्रथम वा तृतीय भाषा)",
        ur: "انگریزی (پہلی یا تیسری زبان)",
        ar: "الإنجليزية (لغة أولى أو ثالثة)",
      },
    },
    {
      date: "2027-02-24",
      from: [11, 0],
      to: [14, 0],
      short: { en: "Hindi", hn: "Hindi", hi: "हिंदी", mr: "हिंदी", ur: "ہندی", ar: "الهندية" },
      subject: {
        en: "Hindi (second or third language)",
        hn: "Hindi (doosri ya teesri bhasha)",
        hi: "हिंदी (द्वितीय या तृतीय भाषा)",
        mr: "हिंदी (द्वितीय वा तृतीय भाषा)",
        ur: "ہندی (دوسری یا تیسری زبان)",
        ar: "الهندية (لغة ثانية أو ثالثة)",
      },
      also: {
        from: [11, 0],
        to: [13, 0],
        subject: { en: "Hindi (composite course)", hn: "Hindi (sanyukt)", hi: "हिंदी (संयुक्त)", mr: "हिंदी (संयुक्त)", ur: "ہندی (کمپوزٹ)", ar: "الهندية (المنهج المركّب)" },
      },
    },
    {
      date: "2027-02-26",
      from: [11, 0],
      to: [13, 0],
      short: { en: "Composite languages", hn: "Sanyukt bhashaayein", hi: "संयुक्त भाषाएँ", mr: "संयुक्त भाषा", ur: "کمپوزٹ زبانیں", ar: "اللغات بالمنهج المركّب" },
      subject: {
        en: "Second or third language, composite course: Urdu, Arabic, Persian, Sanskrit, French, German and the others",
        hn: "Doosri ya teesri bhasha, sanyukt: Urdu, Arabi, Farsi, Sanskrit, French, German aur baaki",
        hi: "द्वितीय या तृतीय भाषा, संयुक्त: उर्दू, अरबी, फ़ारसी, संस्कृत, फ्रेंच, जर्मन और अन्य",
        mr: "द्वितीय वा तृतीय भाषा, संयुक्त अभ्यासक्रम: उर्दू, अरबी, पर्शियन, संस्कृत, फ्रेंच, जर्मन व इतर",
        ur: "دوسری یا تیسری زبان، کمپوزٹ: اردو، عربی، فارسی، سنسکرت، فرانسیسی، جرمن اور باقی",
        ar: "لغة ثانية أو ثالثة، المنهج المركّب: الأردية، العربية، الفارسية، السنسكريتية، الفرنسية، الألمانية وغيرها",
      },
    },
    {
      date: "2027-03-02",
      from: [11, 0],
      to: [13, 0],
      short: { en: "Maths Part I", hn: "Ganit bhaag 1", hi: "गणित भाग 1", mr: "गणित भाग 1", ur: "ریاضی حصہ 1", ar: "الرياضيات الجزء 1" },
      subject: {
        en: "Mathematics Part I (Algebra)",
        hn: "Ganit bhaag 1 (Algebra)",
        hi: "गणित भाग 1 (बीजगणित)",
        mr: "गणित भाग 1 (बीजगणित)",
        ur: "ریاضی حصہ 1 (الجبرا)",
        ar: "الرياضيات الجزء 1 (الجبر)",
      },
      also: {
        from: [11, 0],
        to: [13, 0],
        subject: {
          en: "Arithmetic (only for eligible Divyang candidates)",
          hn: "Arithmetic (sirf paatra Divyang vidyarthiyon ke liye)",
          hi: "अंकगणित (केवल पात्र दिव्यांग परीक्षार्थियों के लिए)",
          mr: "अंकगणित (फक्त पात्र दिव्यांग परीक्षार्थ्यांसाठी)",
          ur: "حساب (صرف اہل معذور امیدواروں کے لیے)",
          ar: "الحساب (فقط للمتقدمين المؤهلين من ذوي الإعاقة)",
        },
      },
    },
    {
      date: "2027-03-04",
      from: [11, 0],
      to: [13, 0],
      short: { en: "Maths Part II", hn: "Ganit bhaag 2", hi: "गणित भाग 2", mr: "गणित भाग 2", ur: "ریاضی حصہ 2", ar: "الرياضيات الجزء 2" },
      subject: {
        en: "Mathematics Part II (Geometry)",
        hn: "Ganit bhaag 2 (Geometry)",
        hi: "गणित भाग 2 (ज्यामिति)",
        mr: "गणित भाग 2 (भूमिती)",
        ur: "ریاضی حصہ 2 (جیومیٹری)",
        ar: "الرياضيات الجزء 2 (الهندسة)",
      },
    },
    {
      date: "2027-03-08",
      from: [11, 0],
      to: [13, 0],
      short: { en: "Science Part I", hn: "Science bhaag 1", hi: "विज्ञान भाग 1", mr: "विज्ञान भाग 1", ur: "سائنس حصہ 1", ar: "العلوم الجزء 1" },
      subject: {
        en: "Science and Technology Part I",
        hn: "Science aur Technology bhaag 1",
        hi: "विज्ञान और प्रौद्योगिकी भाग 1",
        mr: "विज्ञान आणि तंत्रज्ञान भाग 1",
        ur: "سائنس اور ٹیکنالوجی حصہ 1",
        ar: "العلوم والتكنولوجيا الجزء 1",
      },
      also: {
        from: [11, 0],
        to: [13, 30],
        subject: {
          en: "Physiology, Hygiene and Home Science (only for eligible Divyang candidates)",
          hn: "Physiology, Hygiene aur Home Science (sirf paatra Divyang vidyarthiyon ke liye)",
          hi: "शरीर विज्ञान, स्वास्थ्य विज्ञान और गृह विज्ञान (केवल पात्र दिव्यांग परीक्षार्थियों के लिए)",
          mr: "शरीरशास्त्र, आरोग्यशास्त्र व गृहशास्त्र (फक्त पात्र दिव्यांग परीक्षार्थ्यांसाठी)",
          ur: "فزیالوجی، حفظان صحت اور ہوم سائنس (صرف اہل معذور امیدواروں کے لیے)",
          ar: "علم وظائف الأعضاء، والصحة العامة، والاقتصاد المنزلي (فقط للمتقدمين المؤهلين من ذوي الإعاقة)",
        },
      },
    },
    {
      date: "2027-03-11",
      from: [11, 0],
      to: [13, 0],
      short: { en: "Science Part II", hn: "Science bhaag 2", hi: "विज्ञान भाग 2", mr: "विज्ञान भाग 2", ur: "سائنس حصہ 2", ar: "العلوم الجزء 2" },
      subject: {
        en: "Science and Technology Part II",
        hn: "Science aur Technology bhaag 2",
        hi: "विज्ञान और प्रौद्योगिकी भाग 2",
        mr: "विज्ञान आणि तंत्रज्ञान भाग 2",
        ur: "سائنس اور ٹیکنالوجی حصہ 2",
        ar: "العلوم والتكنولوجيا الجزء 2",
      },
    },
    {
      date: "2027-03-13",
      from: [11, 0],
      to: [13, 0],
      short: { en: "History and Political Science", hn: "Itihas aur Rajyashastra", hi: "इतिहास और राजनीति विज्ञान", mr: "इतिहास व राज्यशास्त्र", ur: "تاریخ اور سیاسیات", ar: "التاريخ والعلوم السياسية" },
      subject: {
        en: "Social Sciences Paper I (History and Political Science)",
        hn: "Samajik vigyan paper 1 (Itihas aur Rajyashastra)",
        hi: "सामाजिक विज्ञान पेपर 1 (इतिहास और राजनीति विज्ञान)",
        mr: "सामाजिक शास्त्रे पेपर 1 (इतिहास व राज्यशास्त्र)",
        ur: "سماجی علوم پرچہ 1 (تاریخ اور سیاسیات)",
        ar: "العلوم الاجتماعية الورقة 1 (التاريخ والعلوم السياسية)",
      },
    },
    {
      date: "2027-03-15",
      from: [11, 0],
      to: [13, 0],
      short: { en: "Geography", hn: "Bhugol", hi: "भूगोल", mr: "भूगोल", ur: "جغرافیہ", ar: "الجغرافيا" },
      subject: {
        en: "Social Sciences Paper II (Geography)",
        hn: "Samajik vigyan paper 2 (Bhugol)",
        hi: "सामाजिक विज्ञान पेपर 2 (भूगोल)",
        mr: "सामाजिक शास्त्रे पेपर 2 (भूगोल)",
        ur: "سماجی علوم پرچہ 2 (جغرافیہ)",
        ar: "العلوم الاجتماعية الورقة 2 (الجغرافيا)",
      },
    },
  ] satisfies ExamDay[],
};

export const EXAM_WORDS: Record<
  Lang,
  {
    label: string;
    line: string;
    final: string;
    pdf: string;
    share: string;
    today: string;
    next: string;
    first: (days: number) => string;
  }
> = {
  en: {
    label: "10th Board",
    line: "Maharashtra State Board, Secondary School Certificate (SSC). Each day's papers and times, from the Board's timetable.",
    final: "The Board says: the printed timetable your school gives you before the exam is the final one. Check against it.",
    pdf: "The Board's timetable (PDF)",
    share: "10th Board exam timetable",
    today: "Today",
    next: "Next",
    first: (d) => (d === 1 ? "First paper tomorrow" : `First paper in ${d} days`),
  },
  hn: {
    label: "10vi Board",
    line: "Maharashtra State Board, SSC. Har din ke paper aur samay, Board ke timetable se.",
    final: "Board kehta hai: pariksha se pehle school jo chhapa hua timetable deta hai, wahi aakhri hai. Usse mila lijiye.",
    pdf: "Board ka timetable (PDF)",
    share: "10vi Board pariksha ka timetable",
    today: "Aaj",
    next: "Agla",
    first: (d) => (d === 1 ? "Pehla paper kal" : `Pehla paper ${d} din mein`),
  },
  hi: {
    label: "10वीं बोर्ड",
    line: "महाराष्ट्र राज्य बोर्ड, एसएससी। हर दिन के पेपर और समय, बोर्ड के टाइमटेबल से।",
    final: "बोर्ड कहता है: परीक्षा से पहले स्कूल जो छपा हुआ टाइमटेबल देता है, वही अंतिम है। उससे मिला लीजिए।",
    pdf: "बोर्ड का टाइमटेबल (PDF)",
    share: "10वीं बोर्ड परीक्षा का टाइमटेबल",
    today: "आज",
    next: "अगला",
    first: (d) => (d === 1 ? "पहला पेपर कल" : `पहला पेपर ${d} दिन में`),
  },
  mr: {
    label: "दहावी बोर्ड",
    line: "महाराष्ट्र राज्य मंडळ, एसएससी. रोजचे पेपर आणि वेळ, मंडळाच्या वेळापत्रकातून.",
    final: "मंडळ सांगते: परीक्षेपूर्वी शाळा देईल ते छापील वेळापत्रक अंतिम असेल. त्यावरून खात्री करून घ्या.",
    pdf: "मंडळाचे वेळापत्रक (PDF)",
    share: "दहावी बोर्ड परीक्षेचे वेळापत्रक",
    today: "आज",
    next: "पुढचा",
    first: (d) => (d === 1 ? "पहिला पेपर उद्या" : `पहिला पेपर ${d} दिवसांनी`),
  },
  ur: {
    label: "دسویں بورڈ",
    line: "مہاراشٹر اسٹیٹ بورڈ، ایس ایس سی۔ ہر دن کے پرچے اور وقت، بورڈ کے ٹائم ٹیبل سے۔",
    final: "بورڈ کہتا ہے: امتحان سے پہلے اسکول جو چھپا ہوا ٹائم ٹیبل دے، وہی آخری ہے۔ اس سے ملا لیجیے۔",
    pdf: "بورڈ کا ٹائم ٹیبل (PDF)",
    share: "دسویں بورڈ امتحان کا ٹائم ٹیبل",
    today: "آج",
    next: "اگلا",
    first: (d) => (d === 1 ? "پہلا پرچہ کل" : `پہلا پرچہ ${d} دن میں`),
  },
  ar: {
    label: "بورد الصف العاشر",
    line: "مجلس ولاية ماهاراشترا، شهادة المدرسة الثانوية (SSC). مواد كل يوم وأوقاتها، من جدول المجلس.",
    final: "يقول المجلس: الجدول المطبوع الذي تعطيك إياه مدرستك قبل الامتحان هو الجدول النهائي. راجِع عليه.",
    pdf: "جدول المجلس (PDF)",
    share: "جدول امتحان البورد للصف العاشر",
    today: "اليوم",
    next: "التالي",
    first: (d) => (d === 1 ? "أول ورقة غدًا" : d === 2 ? "أول ورقة بعد يومين" : d % 100 >= 3 && d % 100 <= 10 ? `أول ورقة بعد ${d} أيام` : `أول ورقة بعد ${d} يومًا`),
  },
};

/** A clock time in the reader's words: "11 am", "सुबह 11", "दुपारी 1:30", "دوپہر 2". */
function clock(lang: Lang, [h, m]: [number, number]): string {
  const h12 = h % 12 || 12;
  const n = m ? `${h12}:${String(m).padStart(2, "0")}` : String(h12);
  if (lang === "en" || lang === "hn") return `${n} ${h < 12 ? "am" : "pm"}`;
  const part = h < 12 ? 0 : h < 16 ? 1 : 2;
  const words = { hi: ["सुबह", "दोपहर", "शाम"], mr: ["सकाळी", "दुपारी", "सायंकाळी"], ur: ["صبح", "دوپہر", "شام"], ar: ["صباحًا", "ظهرًا", "مساءً"] }[lang];
  return lang === "ar" ? `${n} ${words[part]}` : `${words[part]} ${n}`;
}

/** "11 am – 2 pm", "सकाळी 11 ते दुपारी 2", "صبح 11 سے دوپہر 2" */
export function examTime(lang: Lang, from: [number, number], to: [number, number]): string {
  const join = { en: "–", hn: "–", hi: "से", mr: "ते", ur: "سے", ar: "إلى" }[lang];
  const sep = lang === "en" || lang === "hn" ? ` ${join} ` : ` ${join} `;
  return `${clock(lang, from)}${sep}${clock(lang, to)}`;
}

export const examDate = (lang: Lang, iso: string) => dateIn(lang, iso, { year: false, weekday: true });

/** Where the exam is for the front page line, or null outside the window (13 Dec 2026 – 15 Mar 2027). */
export function sscNow(lang: Lang, today: string, minutesNow: number): { value: string } | null {
  const x = SSC_2027;
  if (today < x.show || today > x.end) return null;
  const w = EXAM_WORDS[lang];
  if (today < x.start) {
    const days = Math.round((Date.parse(`${x.start}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000);
    return { value: `${w.first(days)} · ${examDate(lang, x.start)}` };
  }
  const days: ExamDay[] = x.days;
  // today's paper until it ends, then the next one
  const now = days.find((d) => d.date === today && minutesNow < d.to[0] * 60 + d.to[1]);
  if (now) return { value: `${w.today}: ${now.short[lang]} · ${examTime(lang, now.from, now.to)}` };
  const next = days.find((d) => d.date > today);
  if (!next) return null;
  return { value: `${w.next}: ${next.short[lang]} · ${examDate(lang, next.date)}` };
}

/** The whole timetable as one WhatsApp message (the link is added by the share button). */
export function sscText(lang: Lang): string {
  const x = SSC_2027;
  const days: ExamDay[] = x.days;
  return [
    `*${x.name[lang]}*`,
    "",
    ...days.map(
      (d) =>
        `${examDate(lang, d.date)} · ${examTime(lang, d.from, d.to)}\n${d.subject[lang]}` +
        (d.also ? `\n+ ${examTime(lang, d.also.from, d.also.to)} · ${d.also.subject[lang]}` : ""),
    ),
    "",
    EXAM_WORDS[lang].final,
  ].join("\n");
}
