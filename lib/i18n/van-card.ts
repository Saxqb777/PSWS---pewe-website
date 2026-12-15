import type { Lang } from "@/lib/lang";

/** The words around a driver's visiting card (Transport, Pewe business, the home page). */
export const VAN_WORDS: Record<Lang, { title: string; save: string; send: string; open: string; alt: (name: string) => string }> = {
  en: { title: "Visiting card", save: "Save card", send: "Send card on WhatsApp", open: "Open the card", alt: (n) => `${n}: visiting card, vehicle on hire` },
  hn: { title: "Visiting card", save: "Card save karein", send: "Card WhatsApp par bhejein", open: "Card kholiye", alt: (n) => `${n}: visiting card, gaadi kiraye par` },
  hi: { title: "विज़िटिंग कार्ड", save: "कार्ड सेव करें", send: "कार्ड WhatsApp पर भेजें", open: "कार्ड खोलें", alt: (n) => `${n}: विज़िटिंग कार्ड, गाड़ी किराये पर` },
  mr: { title: "व्हिजिटिंग कार्ड", save: "कार्ड सेव्ह करा", send: "कार्ड WhatsApp वर पाठवा", open: "कार्ड उघडा", alt: (n) => `${n}: व्हिजिटिंग कार्ड, गाडी भाड्याने मिळेल` },
  ur: { title: "وزیٹنگ کارڈ", save: "کارڈ محفوظ کریں", send: "کارڈ واٹس ایپ پر بھیجیں", open: "کارڈ کھولیں", alt: (n) => `${n}: وزیٹنگ کارڈ، گاڑی کرائے پر` },
  ar: { title: "بطاقة العمل", save: "احفظ البطاقة", send: "أرسل البطاقة على واتساب", open: "افتح البطاقة", alt: (n) => `${n}: بطاقة عمل، سيارة للإيجار` },
};
