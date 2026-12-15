import type { Lang } from "@/lib/lang";

/** Where a Pewe person's business is, as Papa asked: each in its own block. */
export type Area = "konkan" | "chiplun" | "mumbai" | "india" | "nri";

export const AREAS: Area[] = ["konkan", "chiplun", "mumbai", "india", "nri"];

export const AREA_NAME: Record<Area, Record<Lang, string>> = {
  konkan: { en: "Pewe, Guhagar and nearby", hn: "Pewe, Guhagar aur aas-paas", hi: "पेवे, गुहागर और आस-पास", mr: "पेवे, गुहागर व परिसर", ur: "پیوے، گوہاگر اور آس پاس", ar: "بيوي، غوهاغار وما حولها" },
  chiplun: { en: "Chiplun", hn: "Chiplun", hi: "चिपलून", mr: "चिपळूण", ur: "چپلون", ar: "تشيبلون" },
  mumbai: { en: "Mumbai and Thane", hn: "Mumbai aur Thane", hi: "मुंबई और ठाणे", mr: "मुंबई व ठाणे", ur: "ممبئی اور تھانے", ar: "مومباي وتهانه" },
  india: { en: "All India", hn: "Poore Bharat mein", hi: "पूरे भारत में", mr: "संपूर्ण भारत", ur: "پورے بھارت میں", ar: "في كل الهند" },
  nri: { en: "Abroad (NRI)", hn: "Videsh mein (NRI)", hi: "विदेश में (NRI)", mr: "परदेशात (NRI)", ur: "بیرونِ ملک (NRI)", ar: "في الخارج (NRI)" },
};

const HINTS: [Area, RegExp][] = [
  ["nri", /\b(dubai|abu dhabi|sharjah|ajman|uae|saudi|riyadh|jeddah|dammam|qatar|doha|kuwait|oman|muscat|bahrain|london|uk|usa|canada|abroad|nri)\b/i],
  ["chiplun", /\bchiplun\b/i],
  ["mumbai", /\b(mumbai|mumbra|thane|kurla|navi mumbai|andheri|jogeshwari|bhiwandi|kalyan|vasai|panvel|dombivli|govandi|byculla|dongri)\b/i],
  ["konkan", /\b(pewe|guhagar|shringar ?tali|talwal|ratnagiri|khed|dapoli|chikli)\b/i],
  ["india", /\b(all india|india|pune|nashik|goa|bangalore|bengaluru|hyderabad|delhi|gujarat)\b/i],
];

/** Which block a business goes in: from the place it gave, then the line about it; All India when nothing says. */
export function areaOf(place: string | null, field: string | null): Area {
  for (const text of [place, field]) {
    if (!text) continue;
    for (const [area, re] of HINTS) if (re.test(text)) return area;
  }
  return "india";
}
