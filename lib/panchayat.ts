/**
 * Pewe Gram Panchayat: only facts from government records. The Panchayat's
 * own people, office hours, wards and money are not here until the office
 * gives them; the page says so instead of guessing.
 *
 * Sources: Census of India 2011, District Census Handbook, Ratnagiri; the
 * Panchayat code from the Local Government Directory (LGD).
 */

export const PANCHAYAT = {
  lgd: "187734",
  taluka: { en: "Guhagar", mr: "गुहागर" },
  district: { en: "Ratnagiri", mr: "रत्नागिरी" },
  /** the other Panchayat of the same name, easy to pick by mistake on government sites */
  otherPeve: { taluka: "Mandangad", lgd: "187961" },
  census: { year: 2011, people: 1536, households: 429, men: 689, women: 847 },
  villages: [
    // the census spells Pewe "Pere"
    { en: "Pewe", mr: "पेवे", censusName: "Pere", code: "565363", people: 830, households: 222 },
    { en: "Kharyachakond", mr: "Kharyachakond", censusName: "Kharyachakond", code: "565370", people: 706, households: 207 },
  ],
} as const;

/** Government pages a villager can use without anyone's help. */
export const PANCHAYAT_LINKS = [
  { id: "egram", href: "https://egramswaraj.gov.in/", host: "egramswaraj.gov.in" },
  { id: "aaple", href: "https://aaplesarkar.mahaonline.gov.in/", host: "aaplesarkar.mahaonline.gov.in" },
  { id: "zp", href: "https://zpratnagiri.gov.in/", host: "zpratnagiri.gov.in" },
  { id: "lgd", href: "https://lgdirectory.gov.in/", host: "lgdirectory.gov.in" },
] as const;
export type PanchayatLink = (typeof PANCHAYAT_LINKS)[number]["id"];
