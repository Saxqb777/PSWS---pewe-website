import type { Lang } from "@/lib/lang";

/** "PSWS on Facebook" on the front page, in five languages. The bio is the page's own, translated. */
export const FACEBOOK: Record<Lang, { title: string; line: string; bio: string; follow: string; photos: string; loading: string }> = {
  en: {
    title: "PSWS on Facebook",
    line: "Our news, photos and work in Pewe. Follow the page to see every new post.",
    bio: "Actively reaching out to people providing wazeefa, medical aid and engaged in several charity and welfare works in Pewe and its vicinity.",
    follow: "Follow on Facebook",
    photos: "See our photos",
    loading: "Loading our latest posts…",
  },
  hn: {
    title: "PSWS Facebook par",
    line: "Hamari khabrein, photos aur Pewe mein hamara kaam. Har naya post dekhne ke liye page follow kariye.",
    bio: "Pewe aur aas-paas ke logon tak wazeefa, ilaaj ki madad aur bhalai ke kai kaam pahunchate hain.",
    follow: "Facebook par follow kariye",
    photos: "Hamari photos dekhiye",
    loading: "Naye posts aa rahe hain…",
  },
  hi: {
    title: "PSWS फ़ेसबुक पर",
    line: "हमारी ख़बरें, फ़ोटो और पेवे में हमारा काम। हर नया पोस्ट देखने के लिए पेज फ़ॉलो कीजिए।",
    bio: "पेवे और आसपास के लोगों तक वज़ीफ़ा, इलाज की मदद और भलाई के कई काम पहुँचाते हैं।",
    follow: "फ़ेसबुक पर फ़ॉलो कीजिए",
    photos: "हमारी फ़ोटो देखिए",
    loading: "नए पोस्ट आ रहे हैं…",
  },
  mr: {
    title: "PSWS फेसबुकवर",
    line: "आमच्या बातम्या, फोटो आणि पेवेतील आमचे काम. प्रत्येक नवीन पोस्ट पाहण्यासाठी पेज फॉलो करा.",
    bio: "पेवे व परिसरातील लोकांपर्यंत वजीफा, वैद्यकीय मदत आणि अनेक समाजकल्याणाची कामे पोहोचवत आहोत.",
    follow: "फेसबुकवर फॉलो करा",
    photos: "आमचे फोटो पाहा",
    loading: "नवीन पोस्ट येत आहेत…",
  },
  ur: {
    title: "PSWS فیس بک پر",
    line: "ہماری خبریں، تصویریں اور پیوے میں ہمارا کام۔ ہر نئی پوسٹ دیکھنے کے لیے پیج فالو کیجیے۔",
    bio: "پیوے اور آس پاس کے لوگوں تک وظیفہ، علاج میں مدد اور بھلائی کے کئی کام پہنچاتے ہیں۔",
    follow: "فیس بک پر فالو کیجیے",
    photos: "ہماری تصویریں دیکھیے",
    loading: "نئی پوسٹیں آ رہی ہیں…",
  },
  ar: {
    title: "PSWS على فيسبوك",
    line: "أخبارنا وصورنا وعملنا في بيوي. تابع الصفحة لترى كل منشور جديد.",
    bio: "نصل إلى الناس في بيوي وما حولها بالمنح الدراسية والمساعدة في العلاج وأعمال خيرية كثيرة.",
    follow: "تابعنا على فيسبوك",
    photos: "شاهد صورنا",
    loading: "جارٍ تحميل أحدث منشوراتنا…",
  },
};
