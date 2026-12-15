import { Go } from "@/components/site/go";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { PlaceIcon, type IconName } from "@/components/site/place-icon";
import l from "./shell.module.css";
import s from "./sections.module.css";

type Tile = { href: string; icon: IconName; name: Record<Lang, string>; line: Record<Lang, string> };

/** The village's own errands, in the order people come for them: Panchayat first, then papers, schemes, numbers, the bus, the board and land. */
const TILES: Tile[] = [
  {
    href: "/panchayat",
    icon: "panchayat",
    name: { en: "Gram Panchayat", hn: "Gram Panchayat", hi: "ग्राम पंचायत", mr: "ग्रामपंचायत", ur: "گرام پنچایت", ar: "غرام بانتشايات" },
    line: {
      en: "Who is who, funds and village facts",
      hn: "Kaun kya hai, fund aur gaon ki jaankari",
      hi: "कौन क्या है, फ़ंड और गाँव की जानकारी",
      mr: "कोण कोण, निधी आणि गावाची माहिती",
      ur: "کون کیا ہے، فنڈ اور گاؤں کی معلومات",
      ar: "من هو من، والأموال، ومعلومات القرية",
    },
  },
  {
    href: "/panchayat#letters",
    icon: "send",
    name: { en: "Write a letter", hn: "Letter likhiye", hi: "पत्र लिखिए", mr: "पत्र लिहा", ur: "خط لکھیے", ar: "اكتب رسالة" },
    line: {
      en: "Complaint or request, ready to print and sign",
      hn: "Shikayat ya arzi, print aur sign ke liye taiyaar",
      hi: "शिकायत या अर्ज़ी, प्रिंट और साइन के लिए तैयार",
      mr: "तक्रार किंवा अर्ज, छापून सही करायला तयार",
      ur: "شکایت یا عرضی، پرنٹ اور دستخط کے لیے تیار",
      ar: "شكوى أو طلب، جاهز للطباعة والتوقيع",
    },
  },
  {
    href: "/panchayat#rti",
    icon: "papers",
    name: { en: "RTI", hn: "RTI", hi: "सूचना का अधिकार", mr: "माहितीचा अधिकार", ur: "آر ٹی آئی", ar: "الحق في المعلومات" },
    line: {
      en: "Ask for records, step by step",
      hn: "Record maangiye, step by step",
      hi: "रिकॉर्ड माँगिए, एक-एक क़दम",
      mr: "कागदपत्रे मागा, टप्प्याटप्प्याने",
      ur: "ریکارڈ مانگیے، قدم بہ قدم",
      ar: "اطلب السجلات، خطوة بخطوة",
    },
  },
  {
    href: "/yojana",
    icon: "yojana",
    name: { en: "Sarkari yojana", hn: "Sarkari yojana", hi: "सरकारी योजनाएँ", mr: "सरकारी योजना", ur: "سرکاری یوجنا", ar: "الخطط الحكومية (يوجنا)" },
    line: {
      en: "Schemes you can apply for, and how",
      hn: "Kaunsi yojana mil sakti hai, aur kaise",
      hi: "कौन-सी योजना मिल सकती है, और कैसे",
      mr: "कोणती योजना मिळू शकते, आणि कशी",
      ur: "کون سی یوجنا مل سکتی ہے، اور کیسے",
      ar: "الخطط التي يمكنك التقديم عليها، وكيف",
    },
  },
  {
    href: "/docs",
    icon: "docs",
    name: { en: "Document helper", hn: "Document helper", hi: "दस्तावेज़ सहायक", mr: "कागदपत्र मदतनीस", ur: "دستاویز مددگار", ar: "مساعد المستندات" },
    line: {
      en: "PDF, form photo and signature, small files",
      hn: "PDF, form ki photo aur sign, chhoti file",
      hi: "PDF, फ़ॉर्म की फ़ोटो और हस्ताक्षर, छोटी फ़ाइल",
      mr: "PDF, फॉर्मसाठी फोटो आणि सही, लहान फाइल",
      ur: "PDF، فارم کی تصویر اور دستخط، چھوٹی فائل",
      ar: "PDF، وصورة النموذج والتوقيع، وملفات صغيرة",
    },
  },
  {
    href: "/numbers",
    icon: "numbers",
    name: { en: "Pewe numbers", hn: "Pewe ke number", hi: "पेवे के नंबर", mr: "पेवेचे नंबर", ur: "پیوے کے نمبر", ar: "أرقام بيوي" },
    line: {
      en: "Panchayat, Talathi, doctor, electricity",
      hn: "Panchayat, Talathi, doctor, bijli",
      hi: "पंचायत, तलाठी, डॉक्टर, बिजली",
      mr: "ग्रामपंचायत, तलाठी, डॉक्टर, वीज",
      ur: "پنچایت، تلاٹھی، ڈاکٹر، بجلی",
      ar: "البانتشايت، والتلاتهي، والطبيب، والكهرباء",
    },
  },
  {
    href: "/bus",
    icon: "bus",
    name: { en: "ST bus", hn: "ST bus", hi: "एसटी बस", mr: "एसटी बस", ur: "ایس ٹی بس", ar: "حافلة إس تي" },
    line: {
      en: "Next bus to Guhagar and Chiplun",
      hn: "Guhagar aur Chiplun ki agli bus",
      hi: "गुहागर और चिपलून की अगली बस",
      mr: "गुहागर आणि चिपळूणची पुढची बस",
      ur: "گوہاگر اور چپلون کی اگلی بس",
      ar: "الحافلة التالية إلى غوهاغار وتشيبلون",
    },
  },
  {
    href: "/board",
    icon: "board",
    name: { en: "Notice board", hn: "Notice board", hi: "सूचना पट", mr: "सूचना फलक", ur: "نوٹس بورڈ", ar: "لوحة الإعلانات" },
    line: {
      en: "Notices, janaza, weddings, jobs",
      hn: "Elaan, janaza, shaadi, naukri",
      hi: "सूचनाएँ, जनाज़ा, शादी, नौकरी",
      mr: "सूचना, जनाजा, लग्न, नोकरी",
      ur: "اعلان، جنازہ، شادی، نوکری",
      ar: "إعلانات، جنائز، أعراس، وظائف",
    },
  },
  {
    href: "/property",
    icon: "property",
    name: { en: "Land and property", hn: "Zameen aur property", hi: "ज़मीन और प्रॉपर्टी", mr: "जमीन आणि मालमत्ता", ur: "زمین اور پراپرٹی", ar: "الأرض والعقار" },
    line: {
      en: "Guntha and acre converter, land rates",
      hn: "Guntha, acre badliye, zameen ke bhaav",
      hi: "गुंठा, एकड़ बदलिए, ज़मीन के भाव",
      mr: "गुंठा, एकर रूपांतर, जमिनीचे भाव",
      ur: "گنٹھا، ایکڑ بدلیے، زمین کے بھاؤ",
      ar: "تحويل الغونتا والإيكر، وأسعار الأرض",
    },
  },
];

const WORDS: Record<Lang, { eyebrow: string; title: string; lead: string }> = {
  en: { eyebrow: "For every villager", title: "Village corner", lead: "Panchayat, schemes, letters and numbers: one tap away." },
  hn: { eyebrow: "Har gaonwale ke liye", title: "Gaon ka kona", lead: "Panchayat, yojana, letter aur number: bas ek tap." },
  hi: { eyebrow: "हर गाँव वाले के लिए", title: "गाँव का कोना", lead: "पंचायत, योजनाएँ, पत्र और नंबर: बस एक टैप।" },
  mr: { eyebrow: "प्रत्येक गावकऱ्यासाठी", title: "गावाचा कोपरा", lead: "ग्रामपंचायत, योजना, पत्रे आणि नंबर: फक्त एक टॅप." },
  ur: { eyebrow: "ہر گاؤں والے کے لیے", title: "گاؤں کا کونا", lead: "پنچایت، یوجنا، خط اور نمبر: بس ایک ٹیپ۔" },
  ar: { eyebrow: "لكل أهل القرية", title: "ركن القرية", lead: "البانتشايت، والخطط، والرسائل، والأرقام: على بُعد لمسة واحدة." },
};

/**
 * Near the top of the home page: the things villagers come to the site for
 * (the Panchayat, a letter, RTI, schemes, numbers, the bus, the board, land),
 * as big tiles with a plain line under each, in every language.
 */
export function VillageCorner({ lang }: { lang: Lang }) {
  const w = WORDS[lang];
  const rtl = RTL[lang];
  return (
    <section className={`${s.section} ${s.vc}`} id="village-corner" data-tone="paper" aria-labelledby="vc-h" lang={HTML_LANG[lang]} dir={rtl ? "rtl" : undefined}>
      <div className={l.wrap}>
        <p className={s.vcEyebrow}>{w.eyebrow}</p>
        <h2 className={s.vcTitle} id="vc-h">
          {w.title}
        </h2>
        <p className={s.lead}>{w.lead}</p>
        <ul className={`${s.dir} ${s.vcGrid}`}>
          {TILES.map((x) => (
            <li key={x.href}>
              <Go className={s.dirTile} href={x.href}>
                <PlaceIcon name={x.icon} size={30} />
                <b>{x.name[lang]}</b>
                <small>{x.line[lang]}</small>
              </Go>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
