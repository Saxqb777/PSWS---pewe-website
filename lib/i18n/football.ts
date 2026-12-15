import type { Lang } from "@/lib/lang";

/** The football part of the Cricket & Football page: news only, no scores. */
export const FOOTBALL: Record<Lang, { eyebrow: string; title: string; line: string; none: string; every: string; jump: string; ago: (h: number) => string }> = {
  en: {
    eyebrow: "Football",
    title: "Big football news",
    line: "The biggest stories: national teams first, then the big clubs. Tap one to read it in full.",
    none: "The football news could not be read just now. Please look again a little later.",
    every: "Updated every half hour.",
    jump: "Football news",
    ago: (h) => (h < 1 ? "just now" : h < 24 ? `${h} h ago` : h < 48 ? "yesterday" : `${Math.floor(h / 24)} days ago`),
  },
  hn: {
    eyebrow: "Football",
    title: "Football ki badi khabar",
    line: "Sabse badi khabar: pehle desh ki teamein, phir bade club. Poori khabar padhne ke liye dabaiye.",
    none: "Abhi football ki khabar nahin mil paayi. Thodi der baad dekhiye.",
    every: "Har aadhe ghante mein nayi.",
    jump: "Football ki khabar",
    ago: (h) => (h < 1 ? "abhi" : h < 24 ? `${h} ghante pehle` : h < 48 ? "kal" : `${Math.floor(h / 24)} din pehle`),
  },
  hi: {
    eyebrow: "फ़ुटबॉल",
    title: "फ़ुटबॉल की बड़ी ख़बरें",
    line: "सबसे बड़ी ख़बरें: पहले देशों की टीमें, फिर बड़े क्लब। पूरी ख़बर पढ़ने के लिए दबाइए।",
    none: "अभी फ़ुटबॉल की ख़बरें नहीं मिल पाईं। थोड़ी देर बाद देखिए।",
    every: "हर आधे घंटे में नई।",
    jump: "फ़ुटबॉल की ख़बरें",
    ago: (h) => (h < 1 ? "अभी" : h < 24 ? `${h} घंटे पहले` : h < 48 ? "कल" : `${Math.floor(h / 24)} दिन पहले`),
  },
  mr: {
    eyebrow: "फुटबॉल",
    title: "फुटबॉलच्या मोठ्या बातम्या",
    line: "सर्वात मोठ्या बातम्या: आधी देशांचे संघ, मग मोठे क्लब. पूर्ण बातमी वाचण्यासाठी दाबा.",
    none: "आत्ता फुटबॉलच्या बातम्या मिळाल्या नाहीत. थोड्या वेळाने पुन्हा पाहा.",
    every: "दर अर्ध्या तासाने नवीन.",
    jump: "फुटबॉलच्या बातम्या",
    ago: (h) => (h < 1 ? "आत्ताच" : h < 24 ? `${h} तासांपूर्वी` : h < 48 ? "काल" : `${Math.floor(h / 24)} दिवसांपूर्वी`),
  },
  ur: {
    eyebrow: "فٹبال",
    title: "فٹبال کی بڑی خبریں",
    line: "سب سے بڑی خبریں: پہلے ملکوں کی ٹیمیں، پھر بڑے کلب۔ پوری خبر پڑھنے کے لیے دبائیں۔",
    none: "ابھی فٹبال کی خبریں نہیں مل سکیں۔ تھوڑی دیر بعد دیکھیں۔",
    every: "ہر آدھے گھنٹے میں نئی۔",
    jump: "فٹبال کی خبریں",
    ago: (h) => (h < 1 ? "ابھی" : h < 24 ? `${h} گھنٹے پہلے` : h < 48 ? "کل" : `${Math.floor(h / 24)} دن پہلے`),
  },
  ar: {
    eyebrow: "كرة القدم",
    title: "أهم أخبار كرة القدم",
    line: "أكبر الأخبار: المنتخبات أولًا، ثم الأندية الكبيرة. اضغط على الخبر لتقرأه كاملًا.",
    none: "تعذّرت قراءة أخبار كرة القدم الآن. انظر مرة أخرى بعد قليل.",
    every: "تُحدَّث كل نصف ساعة.",
    jump: "أخبار كرة القدم",
    ago: (h) => {
      if (h < 1) return "الآن";
      if (h < 24) return h === 1 ? "قبل ساعة" : h === 2 ? "قبل ساعتين" : h <= 10 ? `قبل ${h} ساعات` : `قبل ${h} ساعة`;
      if (h < 48) return "أمس";
      const d = Math.floor(h / 24);
      return d === 2 ? "قبل يومين" : d <= 10 ? `قبل ${d} أيام` : d <= 99 ? `قبل ${d} يومًا` : `قبل ${d} يوم`;
    },
  },
};
