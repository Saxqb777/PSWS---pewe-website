/**
 * Society constants, taken from the official letterhead and seal.
 */

export const SOCIETY = {
  shortName: "PSWS",
  name: "Pewe Social Welfare Society",
  nameMarathi: "पेवे सोशल वेल्फेअर सोसायटी",
  nameUrdu: "پیوے سوشل ولفیئر سوسائٹی",

  registrationNo: "F/3584/RTG",
  societyRegNo: "MH/5602/RTG",
  foundedYear: 2015,

  address: {
    line1: "At & Post Pewe",
    line2: "Taluka Guhagar",
    line3: "Dist. Ratnagiri",
    state: "Maharashtra",
    country: "India",
    pin: "415703",
  },

  phone: "+91 2359 247253",
  phoneHref: "tel:+912359247253",
  email: "office@pewe-sws.org",
  website: "www.pewe-sws.org",

  /**
   * HERO ARTWORK
   * ------------
   * "engraving" — the drawn Konkan scene (current, no photo needed).
   * "photo"     — layered photographs.
   *
   * To switch to photos: drop these four files into public/images/hero/
   * and change heroMode to "photo". Nothing else needs touching.
   *   sky.jpg      distant sky + cloud
   *   ridge.jpg    the Sahyadri hills behind          (transparent PNG better)
   *   building.jpg the community building itself      (transparent PNG better)
   *   fore.jpg     palms + boundary wall in front     (transparent PNG better)
   *
   * A single un-layered photo also works — name it hero.jpg and set
   * heroMode to "photo-flat".
   */
  heroMode: "band" as "engraving" | "photo" | "photo-flat" | "band",
} as const;

/** The financial year the public pages speak of. */
export const FISCAL_YEAR = "2026–27";

/**
 * How a message opens. Pewe is home to many faiths, so it opens with "Hello"
 * until the sender picks their own greeting once (components/site/greeting.tsx
 * remembers it on the phone and puts it in every message from then on).
 */
export const GREETING = "Hello";
export const GREETINGS = {
  salam: "السَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ",
  namaskar: "नमस्कार 🙏",
  hello: GREETING,
} as const;

/** The website's address today, for links shared on WhatsApp. Change it when pewe-sws.org is connected. */
export const LIVE_URL = "https://psws-pewe-website.vercel.app";

/** The Society on Facebook. */
export const FACEBOOK_URL = "https://www.facebook.com/psws.india";

/** India's emergency numbers, shown at the foot of every page. */
export const EMERGENCY = [
  { name: "Ambulance", number: "108" },
  { name: "Police", number: "112" },
  { name: "Fire", number: "101" },
] as const;
