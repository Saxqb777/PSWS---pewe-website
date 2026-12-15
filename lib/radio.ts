/**
 * Live radio on the Music page: Akashvani (All India Radio) stations from
 * Prasar Bharati's own live streams. Ratnagiri first, our own station. The
 * newer streams play everywhere; the older Mumbai ones play on phones, and
 * a computer browser that cannot play them is sent to Akashvani's player.
 */

export interface Station {
  id: string;
  name: string;
  /** what it plays, in a few words */
  line: { en: string; hn: string; hi: string; mr: string; ur: string; ar: string };
  url: string;
  /** plays in any browser (the stream allows other sites); else phones play it, computers go to Akashvani */
  everywhere: boolean;
}

export const AKASHVANI_LIVE = "https://akashvani.gov.in/radio/live.php";

export const STATIONS: Station[] = [
  {
    id: "ratnagiri",
    name: "Akashvani Ratnagiri",
    line: { en: "Our own station: Marathi news and songs", hn: "Apna station: Marathi khabar aur gaane", hi: "अपना स्टेशन: मराठी ख़बरें और गाने", mr: "आपले केंद्र: मराठी बातम्या व गाणी", ur: "اپنا اسٹیشن: مراٹھی خبریں اور گانے", ar: "محطتنا: أخبار وأغانٍ بالماراثية" },
    url: "https://radio.wavespb.com/live/615b82703c7e8a4c/615b82703c7e8a4c.m3u8",
    everywhere: true,
  },
  {
    id: "vividh",
    name: "Vividh Bharati",
    line: { en: "Hindi film songs, old and new", hn: "Hindi filmi gaane, purane aur naye", hi: "हिंदी फ़िल्मी गाने, पुराने और नए", mr: "हिंदी चित्रपटगीते, जुनी व नवी", ur: "ہندی فلمی گانے، پرانے اور نئے", ar: "أغاني أفلام هندية، قديمة وجديدة" },
    url: "https://radio.wavespb.com/live/146ed6ec6dea5a24/146ed6ec6dea5a24.m3u8",
    everywhere: true,
  },
  {
    id: "asmita",
    name: "Akashvani Marathi Mumbai (Asmita)",
    line: { en: "Marathi from Mumbai", hn: "Mumbai se Marathi", hi: "मुंबई से मराठी", mr: "मुंबईहून मराठी", ur: "ممبئی سے مراٹھی", ar: "الماراثية من مومباي" },
    url: "https://d3r9rhourdc02u.cloudfront.net/assets/radio/airmum04/air052_Auto.m3u8",
    everywhere: false,
  },
  {
    id: "gold",
    name: "FM Gold Mumbai",
    line: { en: "Old songs and news", hn: "Purane gaane aur khabar", hi: "पुराने गाने और ख़बरें", mr: "जुनी गाणी व बातम्या", ur: "پرانے گانے اور خبریں", ar: "أغانٍ قديمة وأخبار" },
    url: "https://d3r9rhourdc02u.cloudfront.net/assets/radio/airmum01/air049_Auto.m3u8",
    everywhere: false,
  },
  {
    id: "rainbow",
    name: "FM Rainbow Mumbai",
    line: { en: "Songs all day", hn: "Din bhar gaane", hi: "दिन भर गाने", mr: "दिवसभर गाणी", ur: "دن بھر گانے", ar: "أغانٍ طوال اليوم" },
    url: "https://d3r9rhourdc02u.cloudfront.net/assets/radio/airmum02/air050_Auto.m3u8",
    everywhere: false,
  },
  {
    id: "news",
    name: "Akashvani Live News 24×7",
    line: { en: "News, all day and night", hn: "Khabrein, din raat", hi: "ख़बरें, दिन-रात", mr: "बातम्या, दिवस-रात्र", ur: "خبریں، دن رات", ar: "أخبار، ليلًا ونهارًا" },
    url: "https://d3r9rhourdc02u.cloudfront.net/assets/radio/airdelhi01/air001_Auto.m3u8",
    everywhere: false,
  },
];
