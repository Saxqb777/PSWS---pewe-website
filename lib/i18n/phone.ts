import type { Lang } from "@/lib/lang";
import type { PhoneWords } from "@/components/erp/country-phone";

/** The country list beside a mobile number box, and the place helper, in the site's five languages. */
export const PHONE_WORDS: Record<Lang, PhoneWords> = {
  en: {
    cc: "Country",
    top: "Where most of us are",
    all: "Every country",
    bad: "This number does not look right for the country picked.",
    setCountry: "tap to choose it",
  },
  hn: {
    cc: "Desh",
    top: "Zyada tar log yahan",
    all: "Sab desh",
    bad: "Yeh number chune hue desh ke liye sahi nahi lag raha.",
    setCountry: "chunne ke liye dabaiye",
  },
  hi: {
    cc: "देश",
    top: "ज़्यादातर लोग यहाँ",
    all: "सभी देश",
    bad: "यह नंबर चुने हुए देश के लिए सही नहीं लग रहा।",
    setCountry: "चुनने के लिए दबाएँ",
  },
  mr: {
    cc: "देश",
    top: "बहुतेक लोक इथे",
    all: "सर्व देश",
    bad: "हा नंबर निवडलेल्या देशासाठी बरोबर वाटत नाही.",
    setCountry: "निवडण्यासाठी दाबा",
  },
  ur: {
    cc: "ملک",
    top: "زیادہ تر لوگ یہاں",
    all: "سب ملک",
    bad: "یہ نمبر چنے ہوئے ملک کے لیے درست نہیں لگ رہا۔",
    setCountry: "چننے کے لیے دبائیں",
  },
  ar: {
    cc: "الدولة",
    top: "حيث يعيش أغلبنا",
    all: "كل الدول",
    bad: "هذا الرقم لا يبدو صحيحًا للدولة المختارة.",
    setCountry: "اضغط لاختيارها",
  },
};
