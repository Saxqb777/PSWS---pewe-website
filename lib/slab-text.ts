import type { Lang } from "@/lib/request-text";

/**
 * The hospital-bill slab, in the request page's five languages: what Zakat
 * pays of a patient's hospital bill. The numbers are the committee's
 * (lib/erp/zakat SLAB_ROWS, in English); this only says them in each language.
 */
export const SLAB_TEXT: Record<Lang, { title: string; line: string; bill: string; pays: string; rows: [string, string][] }> = {
  en: {
    title: "Hospital bills · the Zakat share",
    line: "For a patient admitted to hospital, Zakat pays a share of the bill by a fixed slab, so every family is treated the same. It does not cover OPD, outside tests, medicines, or paying back money already spent.",
    bill: "Hospital bill",
    pays: "Zakat pays",
    rows: [
      ["Up to ₹30,000", "100% of the bill"],
      ["₹30,001 to ₹40,000", "₹30,000"],
      ["₹40,001 to ₹60,000", "75% of the bill"],
      ["₹60,001 to ₹75,000", "₹45,000"],
      ["₹75,001 to ₹1,00,000", "60% of the bill"],
      ["₹1,00,001 to ₹1,50,000", "₹60,000"],
      ["₹1,50,001 to ₹2,00,000", "40% of the bill"],
      ["Above ₹2,00,000", "40% of the bill, at most ₹1,00,000"],
    ],
  },
  hn: {
    title: "Hospital ka bill · Zakat ka hissa",
    line: "Hospital mein bharti mareez ke liye Zakat bill ka ek hissa deti hai, tay slab ke hisaab se, taaki har ghar ke saath ek jaisa ho. OPD, bahar ke test, dawaiyan, ya pehle kharch kiya paisa wapas, ismein nahi aata.",
    bill: "Hospital ka bill",
    pays: "Zakat deti hai",
    rows: [
      ["₹30,000 tak", "Bill ka 100%"],
      ["₹30,001 se ₹40,000", "₹30,000"],
      ["₹40,001 se ₹60,000", "Bill ka 75%"],
      ["₹60,001 se ₹75,000", "₹45,000"],
      ["₹75,001 se ₹1,00,000", "Bill ka 60%"],
      ["₹1,00,001 se ₹1,50,000", "₹60,000"],
      ["₹1,50,001 se ₹2,00,000", "Bill ka 40%"],
      ["₹2,00,000 se upar", "Bill ka 40%, zyada se zyada ₹1,00,000"],
    ],
  },
  hi: {
    title: "अस्पताल का बिल · ज़कात का हिस्सा",
    line: "अस्पताल में भर्ती मरीज़ के लिए ज़कात बिल का एक हिस्सा देती है, तय स्लैब के हिसाब से, ताकि हर घर के साथ एक जैसा हो। OPD, बाहर के टेस्ट, दवाइयाँ, या पहले ख़र्च किया पैसा वापस, इसमें नहीं आता।",
    bill: "अस्पताल का बिल",
    pays: "ज़कात देती है",
    rows: [
      ["₹30,000 तक", "बिल का 100%"],
      ["₹30,001 से ₹40,000", "₹30,000"],
      ["₹40,001 से ₹60,000", "बिल का 75%"],
      ["₹60,001 से ₹75,000", "₹45,000"],
      ["₹75,001 से ₹1,00,000", "बिल का 60%"],
      ["₹1,00,001 से ₹1,50,000", "₹60,000"],
      ["₹1,50,001 से ₹2,00,000", "बिल का 40%"],
      ["₹2,00,000 से ऊपर", "बिल का 40%, ज़्यादा से ज़्यादा ₹1,00,000"],
    ],
  },
  mr: {
    title: "रुग्णालयाचे बिल · जकातचा वाटा",
    line: "रुग्णालयात दाखल रुग्णासाठी जकात बिलाचा ठराविक वाटा देते, ठरलेल्या स्लॅबप्रमाणे, म्हणजे प्रत्येक कुटुंबाला सारखा न्याय. OPD, बाहेरच्या चाचण्या, औषधे, किंवा आधी खर्च केलेले पैसे परत, यात येत नाहीत.",
    bill: "रुग्णालयाचे बिल",
    pays: "जकात देते",
    rows: [
      ["₹30,000 पर्यंत", "बिलाच्या 100%"],
      ["₹30,001 ते ₹40,000", "₹30,000"],
      ["₹40,001 ते ₹60,000", "बिलाच्या 75%"],
      ["₹60,001 ते ₹75,000", "₹45,000"],
      ["₹75,001 ते ₹1,00,000", "बिलाच्या 60%"],
      ["₹1,00,001 ते ₹1,50,000", "₹60,000"],
      ["₹1,50,001 ते ₹2,00,000", "बिलाच्या 40%"],
      ["₹2,00,000 पेक्षा जास्त", "बिलाच्या 40%, जास्तीत जास्त ₹1,00,000"],
    ],
  },
  ur: {
    title: "ہسپتال کا بل · زکوٰۃ کا حصہ",
    line: "ہسپتال میں داخل مریض کے لیے زکوٰۃ بل کا ایک حصہ دیتی ہے، طے شدہ سلیب کے مطابق، تاکہ ہر گھر کے ساتھ ایک جیسا ہو۔ OPD، باہر کے ٹیسٹ، دوائیں، یا پہلے خرچ کیا ہوا پیسہ واپس، اس میں نہیں آتا۔",
    bill: "ہسپتال کا بل",
    pays: "زکوٰۃ دیتی ہے",
    rows: [
      ["₹30,000 تک", "بل کا 100%"],
      ["₹30,001 سے ₹40,000", "₹30,000"],
      ["₹40,001 سے ₹60,000", "بل کا 75%"],
      ["₹60,001 سے ₹75,000", "₹45,000"],
      ["₹75,001 سے ₹1,00,000", "بل کا 60%"],
      ["₹1,00,001 سے ₹1,50,000", "₹60,000"],
      ["₹1,50,001 سے ₹2,00,000", "بل کا 40%"],
      ["₹2,00,000 سے اوپر", "بل کا 40%، زیادہ سے زیادہ ₹1,00,000"],
    ],
  },
};
