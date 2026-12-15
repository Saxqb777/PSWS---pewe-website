import { Go } from "@/components/site/go";
import { EMERGENCY, SOCIETY } from "@/lib/site";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { NUMBERS } from "@/lib/i18n/numbers";
import pewe from "@/components/pewe/pewe.module.css";
import i from "@/components/live/inner.module.css";
import s from "./lost-page.module.css";
import "../../app/live-fonts.css";

const WORDS: Record<Lang, { lostTitle: string; lostLine: string; brokeTitle: string; brokeLine: string; again: string; home: string; emergency: string }> = {
  en: {
    lostTitle: "This page is not here",
    lostLine: "The link may be old or typed wrong. Everything on the site is one tap from the front page.",
    brokeTitle: "This page could not open",
    brokeLine: "Please try again in a moment. If it keeps happening, the office can help.",
    again: "Try again",
    home: "Go to the front page",
    emergency: "Emergency",
  },
  hn: {
    lostTitle: "Yeh page yahan nahin hai",
    lostLine: "Link purana ya galat type hua ho sakta hai. Site ki har cheez front page se ek tap par hai.",
    brokeTitle: "Yeh page khul nahin paaya",
    brokeLine: "Thodi der mein dobara koshish kariye. Baar baar ho to office madad karega.",
    again: "Dobara koshish",
    home: "Front page par jaiye",
    emergency: "Emergency",
  },
  hi: {
    lostTitle: "यह पन्ना यहाँ नहीं है",
    lostLine: "लिंक पुराना या ग़लत टाइप हुआ हो सकता है। साइट की हर चीज़ मुख्य पन्ने से एक टैप पर है।",
    brokeTitle: "यह पन्ना खुल नहीं पाया",
    brokeLine: "थोड़ी देर में दोबारा कोशिश कीजिए। बार-बार हो तो दफ़्तर मदद करेगा।",
    again: "दोबारा कोशिश",
    home: "मुख्य पन्ने पर जाइए",
    emergency: "आपातकाल",
  },
  mr: {
    lostTitle: "हे पान इथे नाही",
    lostLine: "लिंक जुनी किंवा चुकीची टाइप झाली असेल. साइटवरील सर्व काही मुख्यपानापासून एका टॅपवर आहे.",
    brokeTitle: "हे पान उघडू शकले नाही",
    brokeLine: "थोड्या वेळाने पुन्हा प्रयत्न करा. वारंवार होत असल्यास कार्यालय मदत करेल.",
    again: "पुन्हा प्रयत्न करा",
    home: "मुख्यपानावर जा",
    emergency: "आणीबाणी",
  },
  ur: {
    lostTitle: "یہ صفحہ یہاں نہیں ہے",
    lostLine: "لنک پرانا یا غلط ٹائپ ہوا ہو سکتا ہے۔ سائٹ کی ہر چیز پہلے صفحے سے ایک ٹیپ پر ہے۔",
    brokeTitle: "یہ صفحہ کھل نہیں سکا",
    brokeLine: "تھوڑی دیر میں دوبارہ کوشش کیجیے۔ بار بار ہو تو دفتر مدد کرے گا۔",
    again: "دوبارہ کوشش",
    home: "پہلے صفحے پر جائیے",
    emergency: "ایمرجنسی",
  },
  ar: {
    lostTitle: "هذه الصفحة غير موجودة",
    lostLine: "قد يكون الرابط قديمًا أو مكتوبًا بشكل خاطئ. كل ما في الموقع على بُعد لمسة واحدة من الصفحة الرئيسية.",
    brokeTitle: "تعذّر فتح هذه الصفحة",
    brokeLine: "يرجى المحاولة مرة أخرى بعد قليل. إذا تكرر ذلك، يمكن للمكتب أن يساعد.",
    again: "حاول مرة أخرى",
    home: "اذهب إلى الصفحة الرئيسية",
    emergency: "الطوارئ",
  },
};

/**
 * The page a visitor sees when an address has no page, or a page fails:
 * Pewe's name, one plain line, the way back, and the emergency numbers,
 * which must never be more than a tap away.
 */
export function LostPage({ lang, broken = false, onAgain }: { lang: Lang; broken?: boolean; onAgain?: () => void }) {
  const w = WORDS[lang];
  const sos = NUMBERS[lang].sos;
  return (
    <div className={`${pewe.site} ${i.inner} ${s.page}`} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <main className={s.card}>
        <Go className={s.brand} href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/psws-seal.jpg" alt="" width={56} height={56} />
          <span>
            <b>Pewe</b>
            <small>{SOCIETY.name}</small>
          </span>
        </Go>
        {/* the creek, drawn once: the site's own mark */}
        <svg className={s.creek} viewBox="0 0 320 24" aria-hidden="true">
          <path d="M2 14 C 40 4, 70 22, 110 12 S 180 4, 220 14 S 290 22, 318 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <h1 className={s.title}>{broken ? w.brokeTitle : w.lostTitle}</h1>
        <p className={s.line}>{broken ? w.brokeLine : w.lostLine}</p>
        <div className={s.actions}>
          {broken && onAgain && (
            <button type="button" className={s.again} onClick={onAgain}>
              {w.again}
            </button>
          )}
          <Go className={broken ? s.home : s.again} href="/">
            {w.home}
          </Go>
        </div>
        <p className={s.sosHead}>{w.emergency}</p>
        <div className={s.sos}>
          {EMERGENCY.map((e) => (
            <a key={e.number} href={`tel:${e.number}`}>
              <b>{e.number}</b>
              <span>{sos[e.number] ?? e.name}</span>
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
