/**
 * The chat's word filter: strong swearing in English, Hindi and Urdu (in
 * Roman letters, Devanagari and Urdu script) and Marathi is stopped; mild,
 * everyday words ("idiot", "pagal", "gadha", "ullu") are left alone. Spacing
 * letters out, stars and number-for-letter tricks are seen through.
 */

// whole roots: a message holding any of these (once squashed) is stopped
const STRONG = [
  // English
  "fuck", "fuk", "fck", "motherfucker", "bitch", "bastard", "asshole", "cunt", "whore", "slut", "dickhead", "pussy", "nigger", "faggot",
  // Hindi / Urdu, Roman letters
  "madarchod", "maderchod", "mc bc", "behenchod", "bhenchod", "benchod", "bhanchod", "chutiya", "chutia", "chootiya", "chutiye", "gaandu", "gandu", "gaand", "rundi", "bhosdi", "bhosdike", "bhosda", "bhosadi", "laude", "lauda", "lavda", "lawda", "chodu", "harami", "haramkhor", "haraamzada", "haramzada", "kutiya", "suar ki aulad", "teri maa ki", "teri behen ki", "jhaat", "jhant",
  // Marathi, Roman letters
  "zavnya", "zhavnya", "zavadya", "zhavadya", "aai zav", "aaizavli", "bhadva", "bhadvya", "bhadwa", "chinal", "raand", "lavdya", "gandit",
  // Devanagari
  "मादरचोद", "मादरचोत", "बहनचोद", "भेनचोद", "बहनचोत", "चूतिया", "चुतिया", "चूत", "गांडू", "गांड", "रंडी", "भोसडी", "भोसडा", "लौड़ा", "लौडा", "लंड", "हरामी", "हरामखोर", "हरामज़ादा", "कुतिया", "झवाड्या", "झवन्या", "भडवा", "भडव्या", "चिनाल", "रांड", "लवड्या",
  // Urdu script
  "مادرچود", "مادر چود", "بہن چود", "بھین چود", "چوتیا", "چوت", "گانڈو", "گانڈ", "رنڈی", "بھوسڑی", "لنڈ", "لوڑا", "حرامی", "حرام زادہ", "حرامزادہ", "کتیا",
];

// short ones that hide inside harmless words ("ass" in "class"): only as whole words
const WHOLE = ["mc", "bc", "bsdk", "mkc", "bkl", "chu", "lodu", "loda", "lund", "chut", "randi", "tmkc", "dick", "cock", "tits", "boobs"];

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i" };

const lower = (s: string) => s.toLowerCase().normalize("NFKC");
/** letters only (with their vowel signs): "f u c k", "f.u.c.k", "fu-ck" all become "fuck" */
const squash = (s: string) =>
  lower(s)
    .replace(/[0-9@$!]/g, (c) => LEET[c] ?? c)
    .replace(/[^\p{L}\p{M}*]+/gu, "");

/** A pattern for a starred word: "f*ck" → /f.ck/. */
const starred = (word: string) => new RegExp(`^${word.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".")}$`);

/** True when the text holds strong swearing. */
export function isAbusive(text: string): boolean {
  const flat = squash(text);
  if (!flat) return false;
  for (const w of STRONG) {
    const root = squash(w);
    if (root.length >= 4 && flat.includes(root)) return true;
  }
  const words = lower(text)
    .replace(/[0-9@$!]/g, (c) => LEET[c] ?? c)
    .split(/[^\p{L}\p{M}*]+/u)
    .filter(Boolean);
  for (const word of words) {
    if (WHOLE.includes(word) || STRONG.some((w) => squash(w).length < 4 && squash(w) === word)) return true;
    // a word with stars: matched against every strong root of the same length
    if (word.includes("*")) {
      const re = starred(word);
      if ([...STRONG, ...WHOLE].some((w) => re.test(squash(w)))) return true;
    }
  }
  return false;
}

/** Phone numbers and email addresses are hidden in the chat: nobody's number is passed around here. */
export const hideContacts = (text: string) =>
  text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "••••••").replace(/\+?\d[\d\s-]{7,}\d/g, "••••••");
