/**
 * Which country a typed place is in: "abudhabi" → the UAE, "Jeddah" →
 * Saudi Arabia, "Chiplun" → India. Shown beside a place box so the person
 * sees it understood them. Plain data, safe in a client component.
 */
import { CITIES_ONLY, STATES } from "@/lib/places";
import { flag } from "@/lib/dial-codes";

/** How each country is said in one or two words. */
const SHORT: Record<string, string> = {
  IN: "India",
  AE: "UAE",
  SA: "Saudi Arabia",
  QA: "Qatar",
  OM: "Oman",
  KW: "Kuwait",
  BH: "Bahrain",
  GB: "UK",
  US: "USA",
  CA: "Canada",
  AU: "Australia",
  SG: "Singapore",
  MY: "Malaysia",
  TZ: "Tanzania",
  RW: "Rwanda",
  KE: "Kenya",
  ZA: "South Africa",
  NZ: "New Zealand",
  DE: "Germany",
  FR: "France",
  IE: "Ireland",
  NL: "Netherlands",
};

/** Other ways people write a place or a country. */
const MORE: Record<string, string[]> = {
  IN: [
    "india",
    "bharat",
    "hindustan",
    "maharashtra",
    "konkan",
    "bombay",
    "mumbra",
    "dahisar",
    "andheri",
    "kurla",
    "byculla",
    "dongri",
    "nagpada",
    "goregaon",
    "malad",
    "borivali",
    "jogeshwari",
    "bandra",
    "dadar",
    "vashi",
    "nerul",
    "kharghar",
    "belapur",
    "airoli",
    "taloja",
    "mahad",
    "poladpur",
    "alibag",
    "raigad",
    "kokan",
    "delhi",
    "newdelhi",
    "bengaluru",
    "bangalore",
    "hyderabad",
    "chennai",
    "kolkata",
    "ahmedabad",
    "surat",
    "kerala",
    "karnataka",
    "gujarat",
    "gujrat",
    "uttarpradesh",
    "up",
  ],
  AE: [
    "uae",
    "emirates",
    "unitedarabemirates",
    "abudabi",
    "abudhabhi",
    "abudhaabi",
    "musaffah",
    "mussafah",
    "deira",
    "bur dubai",
    "burdubai",
    "karama",
    "jebelali",
    "alain",
    "rak",
    "ummalquwain",
    "khorfakkan",
  ],
  SA: [
    "saudi",
    "saudiarabia",
    "ksa",
    "mecca",
    "makka",
    "makkah",
    "medina",
    "madina",
    "madinah",
    "jedda",
    "jiddah",
    "jeddah",
    "khobar",
    "alkhobar",
    "jubail",
    "dammam",
    "riyad",
    "riyadh",
    "taif",
    "yanbu",
    "abha",
  ],
  QA: ["qatar", "doha"],
  OM: ["oman", "muscat", "masqat", "salalah", "sohar", "nizwa", "seeb", "ruwi"],
  KW: ["kuwait", "kuwaitcity", "salmiya", "farwaniya", "jahra", "mangaf", "fahaheel"],
  BH: ["bahrain", "manama", "muharraq", "riffa"],
  GB: [
    "uk",
    "unitedkingdom",
    "england",
    "britain",
    "greatbritain",
    "scotland",
    "wales",
    "london",
    "birmingham",
    "manchester",
    "leicester",
    "bradford",
    "glasgow",
    "leeds",
    "luton",
    "slough",
    "bolton",
    "blackburn",
    "preston",
    "coventry",
  ],
  US: [
    "usa",
    "us",
    "america",
    "unitedstates",
    "newyork",
    "nyc",
    "newjersey",
    "chicago",
    "houston",
    "dallas",
    "losangeles",
    "atlanta",
    "texas",
    "california",
  ],
  CA: ["canada", "toronto", "mississauga", "brampton", "vancouver", "calgary", "montreal", "ottawa", "edmonton"],
  AU: ["australia", "sydney", "melbourne", "brisbane", "perth", "adelaide"],
  SG: ["singapore"],
  MY: ["malaysia", "kualalumpur", "kl", "penang", "johor"],
  TZ: ["tanzania", "daressalaam", "zanzibar", "arusha"],
  RW: ["rwanda", "kigali"],
  KE: ["kenya", "nairobi", "mombasa"],
  ZA: ["southafrica", "johannesburg", "durban", "capetown"],
  NZ: ["newzealand", "auckland"],
  DE: ["germany", "berlin", "frankfurt", "munich"],
  FR: ["france", "paris"],
  IE: ["ireland", "dublin"],
  NL: ["netherlands", "holland", "amsterdam"],
};

/** How a country itself is written, to see when a place already says it ("Jeddah, KSA"). */
const NAME_WORDS: Record<string, string[]> = {
  AE: ["uae", "emirates", "unitedarabemirates"],
  SA: ["saudi", "saudiarabia", "ksa"],
  GB: ["uk", "unitedkingdom", "england", "britain", "greatbritain", "scotland", "wales"],
  US: ["usa", "us", "america", "unitedstates"],
  TZ: ["tanzania"],
  ZA: ["southafrica"],
  NZ: ["newzealand"],
  NL: ["netherlands", "holland"],
};

const key = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z]/g, "");

const WHERE = new Map<string, string>();
const put = (iso: string, place: string) => {
  const k = key(place);
  if (k.length >= 2 && !WHERE.has(k)) WHERE.set(k, iso);
};
for (const [iso, words] of Object.entries(MORE)) for (const w of words) put(iso, w);
for (const [iso, regions] of Object.entries(STATES))
  for (const r of regions) {
    put(iso, r.name);
    for (const c of r.cities) put(iso, c);
  }
for (const [iso, cities] of Object.entries(CITIES_ONLY)) for (const c of cities) put(iso, c);

/** A known place's proper spelling, so "abudhabi" or "CHIPLUN" is kept as "Abu Dhabi" and "Chiplun". */
const PROPER = new Map<string, string>();
for (const regions of Object.values(STATES))
  for (const r of regions) for (const n of [r.name, ...r.cities]) if (!PROPER.has(key(n))) PROPER.set(key(n), n);
for (const cities of Object.values(CITIES_ONLY)) for (const c of cities) if (!PROPER.has(key(c))) PROPER.set(key(c), c);

export interface PlaceCountry {
  iso: string;
  name: string;
  flag: string;
}

/**
 * The country of a typed place, or null when it is not known. The whole
 * text is tried first ("abu dhabi" and "abudhabi" alike), then its parts
 * ("Musaffah, Abu Dhabi"), longest first. A two-letter part only counts
 * when it is the whole text, so "us" inside a sentence is not the USA.
 */
export function countryOfPlace(typed: string | null | undefined): PlaceCountry | null {
  const t = String(typed ?? "").trim();
  if (!t) return null;
  const found = (iso: string | undefined) => (iso ? { iso, name: SHORT[iso] ?? iso, flag: flag(iso) } : null);
  const whole = WHERE.get(key(t));
  if (whole) return found(whole);
  const words = t.split(/[\s,./()-]+/).filter(Boolean);
  for (let n = Math.min(3, words.length); n >= 1; n--)
    // the last words first: "Musaffah, Abu Dhabi" is in Abu Dhabi
    for (let i = words.length - n; i >= 0; i--) {
      const k = key(words.slice(i, i + n).join(""));
      if (k.length < 3) continue;
      const iso = WHERE.get(k);
      if (iso) return found(iso);
    }
  return null;
}

/** "abudhabi" → "Abu Dhabi, UAE"; no country added in India, or when the country is already in it or not known. */
export function placeWithCountry(typed: string | null | undefined): string | null {
  const raw = String(typed ?? "").trim();
  if (!raw) return null;
  const t = PROPER.get(key(raw)) ?? raw;
  const c = countryOfPlace(t);
  // a place in India needs no "India" after it
  if (!c || c.iso === "IN") return t;
  const k = key(t);
  if (k === key(c.name) || (NAME_WORDS[c.iso] ?? [key(c.name)]).some((w) => k.endsWith(w))) return t;
  return `${t}, ${c.name}`;
}

/** The state or emirate a known town is in, and the town's proper spelling: "abudhabi" → Abu Dhabi, Abu Dhabi; "Jeddah" → Makkah. */
export function placeParts(typed: string | null | undefined): { proper: string | null; region: string | null } {
  const k = key(String(typed ?? ""));
  if (!k) return { proper: null, region: null };
  for (const regions of Object.values(STATES))
    for (const r of regions) if (key(r.name) === k || r.cities.some((c) => key(c) === k)) return { proper: PROPER.get(k) ?? null, region: r.name };
  return { proper: PROPER.get(k) ?? null, region: null };
}

/** Places offered as suggestions on a place box; anything may be typed. */
export const PLACE_HINTS = [
  "Pewe",
  "Guhagar",
  "Chiplun",
  "Khed",
  "Ratnagiri",
  "Mumbai",
  "Navi Mumbai",
  "Thane",
  "Pune",
  "Dubai",
  "Abu Dhabi",
  "Sharjah",
  "Ajman",
  "Riyadh",
  "Jeddah",
  "Dammam",
  "Makkah",
  "Madinah",
  "Doha",
  "Muscat",
  "Kuwait City",
  "Manama",
  "London",
  "Dar es Salaam",
];
