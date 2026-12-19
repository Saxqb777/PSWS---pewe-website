"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { LETTER_AUTO, LETTER_EXTRA, LETTER_KINDS, type LetterExtra, type LetterKind, type PanchayatText } from "@/lib/i18n/panchayat";
import type { PanchayatMore } from "@/lib/i18n/panchayat-more";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { isLang } from "@/lib/lang";
import { DIAL_ALL, DIAL_TOP, cleanPhone, flag } from "@/lib/dial-codes";
import { CountryPhone } from "@/components/erp/country-phone";
import { SignPad } from "./sign-pad";
import { CheckNote } from "./check-note";
import { CHECK } from "@/lib/i18n/check";
import s from "./panchayat.module.css";

type LetterLang = "mr" | "en";
interface Filled {
  name: string;
  /** the wadi or address in Pewe */
  place: string;
  subject: string;
  detail: string;
  earlier: string;
  /** RTI: the years or months the information is for */
  period: string;
  /** second appeal: the date of the first appeal */
  appealDate: string;
}

/** Where the sender lives: in Pewe (the wadi box), or anywhere else in India or the world. */
interface Where {
  home: boolean;
  /** two-letter country code */
  country: string;
  state: string;
  district: string;
  /** a taluka from the list, OTHER, or typed where the list has none */
  taluka: string;
  talukaText: string;
  /** outside India */
  region: string;
  city: string;
  /** house, street and area */
  area: string;
  /** in India: a village from the list (its English name), OTHER, or typed where there is no list */
  village: string;
  villageText: string;
}
const OTHER = "\u0000other";
const START: Where = { home: true, country: "IN", state: "Maharashtra", district: "", taluka: "", talukaText: "", region: "", city: "", area: "", village: "", villageText: "" };

/** Which Gram Panchayat the letter goes to: Pewe's, or another village's anywhere in India. */
interface ToGp {
  pewe: boolean;
  state: string;
  district: string;
  /** a taluka from the list, OTHER, or typed where the list has none */
  taluka: string;
  talukaText: string;
  /** a village from the list (its English name), OTHER, or typed where there is no list */
  village: string;
  villageText: string;
}
const TO_START: ToGp = { pewe: true, state: "Maharashtra", district: "", taluka: "", talukaText: "", village: "", villageText: "" };

/** a village: its English name, and its Marathi name when the list has one */
type Village = readonly [en: string, mr?: string];
type VillageFile = { v: string; t: Record<string, Village[]> };
/**
 * Maharashtra's villages, one small file a district (public/villages/mh, from
 * the Local Government Directory's list of 8 December 2026), fetched only when
 * a district is picked. Other states have no list: the village is typed.
 */
const villageFiles = new Map<string, Promise<VillageFile | null>>();
const fileName = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function villageFile(state: string, district: string): Promise<VillageFile | null> | null {
  if (state !== "Maharashtra" || !district) return null;
  const key = fileName(district);
  let got = villageFiles.get(key);
  if (!got) {
    got = fetch(`/villages/mh/${key}.json`)
      .then((r) => (r.ok ? (r.json() as Promise<VillageFile>) : null))
      .catch(() => null);
    villageFiles.set(key, got);
  }
  return got;
}
/** a district's villages by taluka; "loading" while on the way; null when there is no list */
function useVillages(state: string, district: string): Record<string, Village[]> | "loading" | null {
  const key = `${state}|${district}`;
  const [got, setGot] = useState<{ key: string; t: Record<string, Village[]> | null } | null>(null);
  useEffect(() => {
    const p = villageFile(state, district);
    if (!p) return;
    let live = true;
    void p.then((f) => {
      if (live) setGot({ key, t: f?.t ?? null });
    });
    return () => {
      live = false;
    };
  }, [key, state, district]);
  if (state !== "Maharashtra" || !district) return null;
  return got?.key === key ? got.t : "loading";
}
/** the village picked or typed, in English and in Marathi (the typed name is the same in both) */
function villageOf(pick: string, typed: string, list: readonly Village[] | undefined): { en: string; mr: string } {
  if (pick && pick !== OTHER) return { en: pick, mr: list?.find((x) => x[0] === pick)?.[1] || pick };
  const t = typed.trim();
  return { en: t, mr: t };
}

/** The Gram Panchayat a letter is to, with the places around it in both languages. */
interface Gp {
  mh: boolean;
  /** the State Information Commission's Konkan bench hears second appeals from these districts */
  konkan: boolean;
  name: { en: string; mr: string };
  taluka: { en: string; mr: string };
  district: { en: string; mr: string };
  state: { en: string; mr: string };
  /** taluka, tehsil, mandal...: the state's own word */
  word: string;
}
const PEWE_GP: Gp = {
  mh: true,
  konkan: true,
  name: { en: "Peve", mr: "पेवे" },
  taluka: { en: "Guhagar", mr: "गुहागर" },
  district: { en: "Ratnagiri", mr: "रत्नागिरी" },
  state: { en: "Maharashtra", mr: "महाराष्ट्र" },
  word: "Taluka",
};
const KONKAN = new Set(["Thane", "Palghar", "Raigad", "Ratnagiri", "Sindhudurg"]);
function gpOf(to: ToGp, list: readonly Village[] | undefined, p: Places | null): Gp {
  if (to.pewe) return PEWE_GP;
  const mh = to.state === "Maharashtra";
  const mr = (x: string) => (mh && p?.MR_NAMES[x]) || x;
  const vil = villageOf(to.village, to.villageText, list);
  const taluka = (to.taluka && to.taluka !== OTHER ? to.taluka : to.talukaText).trim();
  const district = to.district.trim();
  return {
    mh,
    konkan: mh && KONKAN.has(district),
    name: { en: vil.en || BLANK, mr: vil.mr || BLANK },
    taluka: { en: taluka || BLANK, mr: mr(taluka) || BLANK },
    district: { en: district || BLANK, mr: mr(district) || BLANK },
    state: { en: to.state.trim() || BLANK, mr: mr(to.state.trim()) || BLANK },
    word: p ? p.subdistrictWord(to.state) : "Taluka",
  };
}
/** "ता. गुहागर, जि. रत्नागिरी" / "Taluka Guhagar, District Ratnagiri", with the state outside Maharashtra */
const gpPlace = (g: Gp, l: LetterLang) =>
  l === "mr"
    ? `ता. ${g.taluka.mr}, जि. ${g.district.mr}${g.mh ? "" : `, ${g.state.mr}`}`
    : `${g.word} ${g.taluka.en}, District ${g.district.en}${g.mh ? "" : `, ${g.state.en}`}`;

/** India's states, districts and talukas: fetched only when "Somewhere else" is picked. */
type Places = typeof import("@/lib/india-places");

/** Another part of the page (the wadi finder, the RTI steps) opens a letter: which kind, from which wadi. */
export const LETTER_EVENT = "pewe:letter";
export interface LetterAsk {
  kind?: LetterKind;
  place?: string;
}
export function openLetter(ask: LetterAsk) {
  window.dispatchEvent(new CustomEvent<LetterAsk>(LETTER_EVENT, { detail: ask }));
}

/** a blank to fill by hand when a box was left empty */
const BLANK = "……………………";
const or = (v: string) => v.trim() || BLANK;
/** the line a pen signature goes on; a signature drawn on the screen takes its place */
const SIGN_MARK: Record<LetterLang, string> = { mr: "(सही)", en: "(Signature)" };

function today(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}
/** today on this phone; the page drawn on the server leaves it for the phone to fill */
const noWatch = () => () => {};
const useToday = () => useSyncExternalStore(noWatch, today, () => "");

/** a list of things wanted starts on a line of its own, under its point */
const listed = (d: string) => (d.includes("\n") ? `\n${d}` : ` ${d}`);

/** letter-gram-panchayat-2026-12-13.pdf */
function pdfName(): string {
  const d = new Date();
  return `letter-gram-panchayat-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.pdf`;
}

/** Country names for an address: the full names ("United States", not "USA / Canada"). */
const COUNTRY = new Map<string, string>(DIAL_ALL.map((d) => [d[0], d[1]]));
const countryName = (iso: string) => COUNTRY.get(iso) ?? iso;
/** first in the country list: where most of the village's people are */
const COUNTRY_TOP = [...new Set([...DIAL_TOP.map((d) => d[0]), "CA"])];
const COUNTRY_ALL = [...new Set(DIAL_ALL.map((d) => d[0]))];

/**
 * A number as typed, written out whole with its country code and spaced the
 * way it is read: "+91 XXXXX XXXXX", "+971 5X XXX XXXX". Left as typed when
 * it cannot be a mobile number for the country picked.
 */
function phoneLine(p: { iso: string; number: string }): string | null {
  const raw = p.number.trim();
  if (!raw) return null;
  const whole = cleanPhone(p.iso, raw);
  const m = whole ? /^\+(\d+) (\d+)$/.exec(whole) : null;
  if (!m) return raw;
  const [, code, d] = m;
  const sizes = code === "91" && d.length === 10 ? [5, 5] : code === "44" && d.length === 10 ? [4, 6] : d.length <= 8 ? [d.length - 4, 4] : [d.length - 7, 3, 4];
  let i = 0;
  return `+${code} ${sizes
    .filter((n) => n > 0)
    .map((n) => d.slice(i, (i += n)))
    .join(" ")}`;
}

/** parts of an address joined, without empty ones or one said twice ("Abu Dhabi, Abu Dhabi") */
const joinParts = (parts: (string | false)[]) =>
  parts
    .filter((x): x is string => !!x)
    .filter((x, i, all) => i === 0 || x.toLowerCase() !== all[i - 1].toLowerCase())
    .join(", ");

/** The sender's address as one line, and the place the letter is written at. */
function addressOf(l: LetterLang, wadi: string, w: Where, p: Places | null, vil: { en: string; mr: string }): { line: string; at: string } {
  if (w.home) {
    return l === "mr"
      ? { line: `${or(wadi)}, पेवे, ता. गुहागर, जि. रत्नागिरी`, at: "पेवे" }
      : { line: `${or(wadi)}, Pewe, Taluka Guhagar, District Ratnagiri`, at: "Pewe" };
  }
  const area = w.area.trim() || BLANK;
  if (w.country === "IN") {
    const mh = w.state === "Maharashtra";
    const nm = (x: string) => (l === "mr" && mh && p?.MR_NAMES[x]) || x;
    const taluka = (w.taluka && w.taluka !== OTHER ? w.taluka : w.talukaText).trim();
    const district = w.district.trim();
    const state = w.state.trim();
    const word = p ? p.subdistrictWord(state) : "Taluka";
    const village = l === "mr" ? vil.mr : vil.en;
    const parts = [
      area,
      village,
      taluka && (l === "mr" ? `ता. ${nm(taluka)}` : `${word} ${taluka}`),
      district && (l === "mr" ? `जि. ${nm(district)}` : `District ${district}`),
      state && nm(state),
    ];
    return { line: joinParts(parts), at: village || nm(taluka || district) || BLANK };
  }
  const city = w.city.trim();
  const country = countryName(w.country);
  return { line: joinParts([area, city, w.region.trim(), country]), at: city || country };
}

/** The letter itself, in Marathi or English. Neutral words, so it fits anyone who signs it. */
function letter(kind: LetterKind, l: LetterLang, v: Filled, addr: { line: string; at: string }, mobile: string | null, when: { date: string; at: string }, g: Gp): string {
  const name = or(v.name);
  const subject = or(v.subject);
  const detail = v.detail.trim() || BLANK;
  const earlier = or(v.earlier);
  const appealDate = or(v.appealDate);
  const period = or(v.period);
  // the officer above the information officer: the Panchayat Samiti in Maharashtra, the block office elsewhere
  const above = { mr: g.mh ? `पंचायत समिती ${g.taluka.mr}` : `गट विकास अधिकारी कार्यालय, ${g.taluka.mr}`, en: g.mh ? `Panchayat Samiti ${g.taluka.en}` : `Block Development Office, ${g.taluka.en}` };
  if (l === "mr") {
    const gp = `ग्रामपंचायत ${g.name.mr},\n${gpPlace(g, "mr")}.`;
    // as in English: the Gram Sevak in Maharashtra, the Panchayat Secretary elsewhere
    const head = `प्रति,\nमा. सरपंच / ${g.mh ? "ग्रामसेवक" : "पंचायत सचिव"},\n${gp}`;
    const to = {
      complaint: head,
      request: head,
      follow: head,
      rti: `प्रति,\nजन माहिती अधिकारी,\n${gp}`,
      appeal1: `प्रति,\nप्रथम अपिलीय अधिकारी,\n(माहितीचा अधिकार अधिनियम, २००५),\n${above.mr},\n${gpPlace(g, "mr")}.`,
      appeal2: g.konkan
        ? "प्रति,\nमा. राज्य माहिती आयुक्त,\nराज्य माहिती आयोग, कोकण खंडपीठ,\n५ वा मजला, कोकण भवन, सी.बी.डी. बेलापूर,\nनवी मुंबई ४००६१४."
        : g.mh
          ? `प्रति,\nमा. राज्य माहिती आयुक्त,\nराज्य माहिती आयोग, महाराष्ट्र,\n(${g.district.mr} जिल्ह्याचे खंडपीठ).`
          : `प्रति,\nमा. राज्य माहिती आयुक्त,\n${g.state.mr} राज्य माहिती आयोग.`,
    }[kind];
    const subj = {
      complaint: `विषय: ${subject} बाबत तक्रार.`,
      request: `विषय: ${subject} बाबत विनंती अर्ज.`,
      rti: "विषय: माहितीचा अधिकार अधिनियम, २००५ अंतर्गत माहिती मिळण्याबाबत.",
      appeal1: "विषय: माहितीचा अधिकार अधिनियम, २००५ च्या कलम १९(१) अन्वये प्रथम अपील.",
      appeal2: "विषय: माहितीचा अधिकार अधिनियम, २००५ च्या कलम १९(३) अन्वये द्वितीय अपील.",
      follow: `विषय: दिनांक ${earlier} रोजीच्या अर्जाबाबत स्मरणपत्र.`,
    }[kind];
    const who = `१. अपीलकर्त्याचे नाव: ${name}\n२. पत्ता: ${addr.line}\n३. जन माहिती अधिकारी: जन माहिती अधिकारी, ग्रामपंचायत ${g.name.mr}, ता. ${g.taluka.mr}`;
    const fee = g.mh ? "₹१० चा कोर्ट फी स्टॅम्प लावला आहे." : "राज्याच्या नियमानुसार ₹१० भरले आहेत.";
    const appealFee = (n: string) => (g.mh ? `${n}. अपील शुल्क: ₹२० चा कोर्ट फी स्टॅम्प लावला आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही.)` : `${n}. अपील शुल्क: राज्याच्या नियमानुसार. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही.)`);
    const body = {
      complaint: `आपणास नम्रपणे कळविण्यात येते की,\n${detail}\n\nकृपया या तक्रारीची नोंद घेऊन लवकरात लवकर योग्य ती कार्यवाही करावी, ही विनंती.`,
      request: `आपणास नम्र विनंती आहे की,\n${detail}\n\nकृपया या विनंतीचा विचार करून योग्य ती कार्यवाही करावी.`,
      rti: `माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अन्वये खालील माहिती मिळावी, ही विनंती.\n\n१. अर्जदाराचे नाव: ${name}\n२. पत्ता: ${addr.line}\n३. माहितीचा विषय: ${subject}\n४. कालावधी: ${period}\n५. हवी असलेली माहिती:${listed(detail)}\n६. माहिती कशी हवी: कागदपत्रांच्या साक्षांकित प्रती (मी स्वतः घेईन)\n७. अर्ज शुल्क: ${fee} (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही; BPL कार्डची प्रत जोडावी.)`,
      appeal1: `मी दिनांक ${earlier} रोजी ग्रामपंचायत ${g.name.mr} येथील जन माहिती अधिकारी यांच्याकडे माहितीचा अधिकार अधिनियम, २००५ अंतर्गत अर्ज दिला होता. त्यावर मला समाधानकारक माहिती मिळालेली नाही, म्हणून हे प्रथम अपील करत आहे.\n\n${who}\n४. माहिती अधिकार अर्जाचा दिनांक: ${earlier}\n५. मागितलेली माहिती: ${subject}\n६. अपिलाचे कारण:${listed(detail)}\n७. मागणी: मागितलेली माहिती लवकरात लवकर देण्याचे आदेश जन माहिती अधिकारी यांना द्यावेत, ही विनंती.\n${appealFee("८")}\n\nसोबत: माहिती अधिकार अर्जाची प्रत आणि मिळालेल्या उत्तराची प्रत (असल्यास).`,
      appeal2: `माहितीचा अधिकार अधिनियम, २००५ अंतर्गत मी केलेल्या अर्जावर आणि प्रथम अपिलावर मला माहिती मिळालेली नाही, म्हणून हे द्वितीय अपील करत आहे.\n\n${who}\n४. प्रथम अपिलीय अधिकारी: प्रथम अपिलीय अधिकारी, ${above.mr}\n५. माहिती अधिकार अर्जाचा दिनांक: ${earlier}\n६. प्रथम अपिलाचा दिनांक: ${appealDate}\n७. मागितलेली माहिती: ${subject}\n८. द्वितीय अपिलाचे कारण:${listed(detail)}\n९. मागणी: मागितलेली माहिती देण्याचे आदेश द्यावेत, आणि अधिनियमाच्या कलम २० अन्वये योग्य ती कार्यवाही करावी, ही विनंती.\n${appealFee("१०")}\n\nसोबत: माहिती अधिकार अर्ज, प्रथम अपील आणि मिळालेल्या उत्तरांच्या प्रती.`,
      follow: `मी दिनांक ${earlier} रोजी "${subject}" या विषयावर अर्ज दिला होता.\n${v.detail.trim() ? `${v.detail.trim()}\n` : ""}अद्याप त्यावर कार्यवाही झालेली नाही किंवा उत्तर मिळालेले नाही. कृपया लवकरात लवकर कार्यवाही करून कळवावे, ही विनंती.`,
    }[kind];
    const from = [name, addr.line, mobile ? `मोबाइल: ${mobile}` : null].filter(Boolean).join("\n");
    return `${to}\n\n${subj}\n\nमहोदय,\n\n${body}\n\nदिनांक: ${or(when.date)}\nठिकाण: ${or(when.at)}\n\nआपला/आपली विश्वासू,\n\n\n${SIGN_MARK.mr}\n${from}`;
  }
  const gp = `Gram Panchayat ${g.name.en},\n${gpPlace(g, "en")}.`;
  // the Gram Sevak is Maharashtra's word; elsewhere the Panchayat Secretary
  const panchayat = `To,\nThe Sarpanch / ${g.mh ? "Gram Sevak" : "Panchayat Secretary"},\n${gp}`;
  const to = {
    complaint: panchayat,
    request: panchayat,
    follow: panchayat,
    rti: `To,\nThe Public Information Officer,\n${gp}`,
    appeal1: `To,\nThe First Appellate Authority,\n(Right to Information Act, 2005),\n${above.en},\n${gpPlace(g, "en")}.`,
    appeal2: g.konkan
      ? "To,\nThe State Information Commissioner,\nMaharashtra State Information Commission, Konkan Bench,\n5th Floor, Konkan Bhavan, CBD Belapur,\nNavi Mumbai 400614."
      : g.mh
        ? `To,\nThe State Information Commissioner,\nMaharashtra State Information Commission\n(the bench for ${g.district.en} district).`
        : `To,\nThe State Information Commissioner,\n${g.state.en} State Information Commission.`,
  }[kind];
  const subj = {
    complaint: `Subject: Complaint about ${subject}.`,
    request: `Subject: Request about ${subject}.`,
    rti: "Subject: Application for information under the Right to Information Act, 2005.",
    appeal1: "Subject: First appeal under Section 19(1) of the Right to Information Act, 2005.",
    appeal2: "Subject: Second appeal under Section 19(3) of the Right to Information Act, 2005.",
    follow: `Subject: Reminder about my application of ${earlier}.`,
  }[kind];
  const who = `1. Appellant: ${name}\n2. Address: ${addr.line}\n3. Public Information Officer: Public Information Officer, Gram Panchayat ${g.name.en}, ${g.word} ${g.taluka.en}`;
  const fee = g.mh ? "a Rs 10 court fee stamp is fixed." : "Rs 10, paid as the state's rules say.";
  const appealFee = (n: string) => (g.mh ? `${n}. Appeal fee: a Rs 20 court fee stamp is fixed. (No fee for applicants below the poverty line.)` : `${n}. Appeal fee: as the state's rules say. (No fee for applicants below the poverty line.)`);
  const body = {
    complaint: `I wish to bring the following to your notice:\n${detail}\n\nPlease register this complaint and take the right action as soon as possible.`,
    request: `I humbly request the following:\n${detail}\n\nPlease consider this request and take the right action.`,
    rti: `Under Section 6(1) of the Right to Information Act, 2005, please give me the following information.\n\n1. Name: ${name}\n2. Address: ${addr.line}\n3. Subject: ${subject}\n4. Period: ${period}\n5. Information needed:${listed(detail)}\n6. How I want it: certified copies of the papers (I will collect them)\n7. Fee: ${fee} (No fee for applicants below the poverty line; a copy of the BPL card is attached.)`,
    appeal1: `On ${earlier} I applied under the Right to Information Act, 2005 to the Public Information Officer, Gram Panchayat ${g.name.en}. I have not received the information properly, so I make this first appeal.\n\n${who}\n4. Date of the RTI application: ${earlier}\n5. Information asked for: ${subject}\n6. Why I appeal:${listed(detail)}\n7. What I ask: please direct the Public Information Officer to give the information asked for, without delay.\n${appealFee("8")}\n\nAttached: a copy of my RTI application and of any reply I received.`,
    appeal2: `I have not received the information asked for under the Right to Information Act, 2005, after my application and my first appeal, so I make this second appeal.\n\n${who}\n4. First Appellate Authority: First Appellate Authority, ${above.en}\n5. Date of the RTI application: ${earlier}\n6. Date of the first appeal: ${appealDate}\n7. Information asked for: ${subject}\n8. Why I appeal:${listed(detail)}\n9. What I ask: please order that the information be given, and take action under Section 20 of the Act.\n${appealFee("10")}\n\nAttached: copies of the RTI application, the first appeal and any replies received.`,
    follow: `On ${earlier} I gave an application about "${subject}".\n${v.detail.trim() ? `${v.detail.trim()}\n` : ""}I have not yet had a reply or seen any action. Please act on it soon and let me know.`,
  }[kind];
  const from = [name, addr.line, mobile ? `Mobile: ${mobile}` : null].filter(Boolean).join("\n");
  return `${to}\n\n${subj}\n\nSir/Madam,\n\n${body}\n\nDate: ${or(when.date)}\nPlace: ${or(when.at)}\n\nYours faithfully,\n\n\n${SIGN_MARK.en}\n${from}`;
}

/** The letter cut where a drawn signature goes: the blank lines left for a pen give way to it. */
function cutAtSign(text: string, mark: string): [string, string] | null {
  const i = text.lastIndexOf(`\n${mark}\n`);
  return i < 0 ? null : [text.slice(0, i).replace(/\n+$/, ""), text.slice(i + mark.length + 2)];
}

/** The page's own fonts for the letter: its Devanagari font for Marathi, its plain font for English. */
function letterFont(l: LetterLang): string {
  const css = getComputedStyle(document.body);
  const v = (name: string) => css.getPropertyValue(name).trim();
  const sans = v("--font-plex-sans");
  return l === "mr"
    ? [v("--font-tiro-marathi"), '"Noto Sans Devanagari"', '"Noto Serif Devanagari"', "Mukta", sans, "serif"].filter(Boolean).join(", ")
    : [sans, "system-ui", "-apple-system", '"Segoe UI"', "Roboto", "Arial", "sans-serif"].filter(Boolean).join(", ");
}

/** the page's @font-face rules for these fonts, with whole addresses, so a page of its own can use them */
function fontFaces(font: string): string {
  const names = font.split(",").map((f) => f.trim().replace(/^["']|["']$/g, "").toLowerCase());
  let out = "";
  for (const sheet of Array.from(document.styleSheets)) {
    let list: CSSRuleList;
    try {
      list = sheet.cssRules;
    } catch {
      continue;
    }
    for (const r of Array.from(list)) {
      if (!(r instanceof CSSFontFaceRule)) continue;
      const fam = r.style.getPropertyValue("font-family").trim().replace(/^["']|["']$/g, "").toLowerCase();
      if (!names.includes(fam)) continue;
      out += `${r.cssText.replace(/url\((["']?)([^"')]+)\1\)/g, (_m, _q, u: string) => `url("${new URL(u, sheet.href ?? location.href).href}")`)}\n`;
    }
  }
  return out;
}

/** Print only the letter, on a plain A4 page of its own, so the site around it is not printed. */
function printLetter(text: string, l: LetterLang, sign: string | null, alt: string) {
  const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const js = (t: string) => JSON.stringify(t).replace(/</g, "\\u003c");
  const cut = sign ? cutAtSign(text, SIGN_MARK[l]) : null;
  const body = cut
    ? `<div class="t">${esc(cut[0])}</div><img class="sig" src="${esc(sign!)}" alt="${esc(alt)}"><div class="t">${esc(cut[1])}</div>`
    : `<div class="t">${esc(text)}</div>`;
  const font = letterFont(l);
  const title = pdfName().replace(/\.pdf$/, "");
  // the page prints itself once its letters have loaded (or after a short wait, whatever happens)
  const run = `(function(){var f=document.fonts,done=false;function go(){if(done)return;done=true;setTimeout(function(){window.focus();window.print()},80)}window.addEventListener("load",function(){if(!f||!f.load){go();return}setTimeout(go,3000);f.load("12.5pt "+${js(font)},${js([...new Set(text)].join(""))}).then(function(){return f.ready}).then(go,go)})})();`;
  const html = `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title><style>${fontFaces(font)}
@page{size:A4 portrait;margin:20mm}
html,body{margin:0;padding:0;background:#fff}
body{font-family:${font};font-size:12.5pt;line-height:1.55;color:#111;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.page{width:100%;box-sizing:border-box}
.t{white-space:pre-wrap;overflow-wrap:anywhere}
.sig{display:block;height:20mm;max-width:70mm;width:auto;margin:1.5mm 0 0;object-fit:contain;object-position:left bottom}
@media screen{body{padding:16px}.page{max-width:170mm;margin:0 auto}}
</style></head><body><div class="page">${body}</div><script>${run}</script></body></html>`;
  const w = window.open("", "_blank");
  if (w) {
    w.document.open();
    w.document.write(html);
    w.document.close();
    return;
  }
  // pop-ups blocked: print from a hidden frame in this page
  const f = document.createElement("iframe");
  f.setAttribute("aria-hidden", "true");
  f.tabIndex = -1;
  f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
  f.srcdoc = html;
  document.body.append(f);
  setTimeout(() => f.remove(), 120_000);
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.rel = "noopener";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Ready letters to the Gram Panchayat, made on the phone. The name, address, mobile and signature are never sent or kept. */
export type LetterWords = Pick<PanchayatText, "letterTitle" | "letterLang" | "kind" | "f" | "optional" | "copy" | "copied" | "print"> & {
  more: Pick<PanchayatMore, "kind" | "f" | "tidy" | "privateLine">;
};

type Pdf = "idle" | "busy" | "ready" | "saved" | "error";

/** the two boxes in the person's own words, the only ones ever sent */
type Two = { subject: string; detail: string };
/** what the one-line box fills in, and what its Undo puts back */
type Snap = Two & { kind: LetterKind; period: string; earlier: string };
/**
 * Work on the words, one piece at a time: a letter written from the one-line
 * box ("draft"), the words put right when a box is left or the button is
 * pressed ("tidy"), or written again in the other language ("lang").
 */
type What = "draft" | "tidy" | "lang";
type Work =
  | { state: "idle" }
  | { state: "busy"; what: What }
  | { state: "done"; what: What; to: LetterLang; kind: LetterKind; before: Partial<Snap> }
  | { state: "error"; what: What; text: string };

/** a box whose words still want writing in the letter's language */
const DIRTY = "\u0000dirty";
const BOXES = ["subject", "detail"] as const;
const oneLine = (x: string) => x.replace(/\s+/g, " ").trim();
/** long enough to write a letter from without being asked: a few words that say something */
const sayable = (line: string) => line.length >= 12 && line.split(" ").length >= 3;

type Said = { ok: true; out: unknown } | { ok: false; why: "busy" | "off" | "unclear" | "failed" | "stopped" };
const TIMEOUT = "timeout";

/**
 * One call to /api/letter. Only the one line, or the subject and details, with
 * the letter's kind and language, ever go: never the name, address, mobile or
 * signature.
 */
async function askServer(body: { ask: string; to: LetterLang; kind?: LetterKind } | (Two & { to: LetterLang; kind: LetterKind }), ctl: AbortController): Promise<Said> {
  const timer = setTimeout(() => ctl.abort(TIMEOUT), 60_000);
  try {
    const res = await fetch("/api/letter", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal: ctl.signal,
    });
    const out: unknown = await res.json().catch(() => null);
    if (res.ok && out && typeof out === "object") return { ok: true, out };
    if (res.status === 429) return { ok: false, why: "busy" };
    if (res.status === 422) return { ok: false, why: "unclear" };
    const error = out && typeof out === "object" && "error" in out ? out.error : null;
    return { ok: false, why: error === "off" ? "off" : "failed" };
  } catch {
    return { ok: false, why: ctl.signal.aborted && ctl.signal.reason !== TIMEOUT ? "stopped" : "failed" };
  } finally {
    clearTimeout(timer);
  }
}

const str = (o: Record<string, unknown>, k: string, n: number) => (typeof o[k] === "string" ? (o[k] as string).slice(0, n) : "");

/** the one-line box's answer, checked: a kind the site knows, and words that fit the boxes */
function asDraft(x: unknown): Snap | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  if (!LETTER_KINDS.includes(o.kind as LetterKind)) return null;
  const out: Snap = { kind: o.kind as LetterKind, subject: str(o, "subject", 100), detail: str(o, "detail", 1200), period: str(o, "period", 60), earlier: str(o, "earlier", 20) };
  return out.subject.trim() || out.detail.trim() ? out : null;
}

/** the tidied subject and details, checked */
function asTwo(x: unknown): Two | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  return typeof o.subject === "string" ? { subject: str(o, "subject", 100), detail: str(o, "detail", 1200) } : null;
}

/** A village: picked from the district's list (scrolled), or typed when it is not there or there is no list. */
function VillageField({
  label,
  hint,
  list,
  pick,
  typed,
  both,
  x,
  onPick,
  onType,
}: {
  label: ReactNode;
  hint?: string;
  list: readonly Village[] | undefined | "loading";
  pick: string;
  typed: string;
  /** show the Marathi name beside the English one */
  both: boolean;
  x: LetterExtra;
  onPick: (v: string) => void;
  onType: (v: string) => void;
}) {
  if (list === "loading") {
    return (
      <p className={s.placesWait} role="status">
        {x.loading}
      </p>
    );
  }
  const listed = !!list && list.length > 0;
  return (
    <>
      {listed && (
        <label className={s.field}>
          <span>{label}</span>
          <select value={pick} onChange={(e) => onPick(e.target.value)}>
            <option value="">{x.choose}</option>
            {list.map((v, i) => (
              <option key={`${v[0]}-${i}`} value={v[0]}>
                {both && v[1] ? `${v[0]} · ${v[1]}` : v[0]}
              </option>
            ))}
            <option value={OTHER}>{x.notInList}</option>
          </select>
          {hint && <small className={s.fieldHint}>{hint}</small>}
        </label>
      )}
      {(!listed || pick === OTHER) && (
        <label className={s.field}>
          <span>{label}</span>
          <input value={typed} onChange={(e) => onType(e.target.value)} maxLength={60} placeholder={x.typeIt} />
        </label>
      )}
    </>
  );
}

export function LetterMaker({ t, lang }: { t: LetterWords; lang: string }) {
  const lg = isLang(lang) ? lang : "en";
  const x = LETTER_EXTRA[lg];
  const a = LETTER_AUTO[lg];
  const pw = PHONE_WORDS[lg];
  const [kind, setKind] = useState<LetterKind>("complaint");
  const [l, setL] = useState<LetterLang>(lang === "mr" || lang === "hi" ? "mr" : "en");
  const [v, setV] = useState<Filled>({ name: "", place: "", subject: "", detail: "", earlier: "", period: "", appealDate: "" });
  const [phone, setPhone] = useState({ iso: "IN", number: "" });
  const [phoneSeen, setPhoneSeen] = useState(false);
  const [where, setWhere] = useState<Where>(START);
  const [to, setTo] = useState<ToGp>(TO_START);
  const [places, setPlaces] = useState<Places | "loading" | "failed" | null>(null);
  const [sign, setSign] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ask, setAsk] = useState("");
  const [work, setWork] = useState<Work>({ state: "idle" });
  /** the date and the place the letter is written at: null while they are the ones filled in */
  const [dateAt, setDateAt] = useState<string | null>(null);
  const [placeAt, setPlaceAt] = useState<string | null>(null);
  const [pdf, setPdf] = useState<Pdf>("idle");
  const [canSend, setCanSend] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const signBtn = useRef<HTMLButtonElement>(null);
  const focusSign = useRef(false);
  /** the last PDF made, kept in memory only, so a second tap shares it at once */
  const made = useRef<{ key: string; file: File } | null>(null);
  const subjectBox = useRef<HTMLInputElement>(null);
  const detailBox = useRef<HTMLTextAreaElement>(null);
  const actionsBox = useRef<HTMLDivElement>(null);
  /** what is on the screen now, for work that finishes later */
  const now = useRef({ v, l, kind });
  /** the words as last written or put right: a box is put right again only once its words differ from these */
  const settled = useRef<Two>({ subject: "", detail: "" });
  /** the one call going on; a newer one stops it */
  const job = useRef<{ ctl: AbortController; what: What; line?: string } | null>(null);
  /** letters already written from a line, by language and line, so the same line is never sent twice */
  const drafts = useRef(new Map<string, Snap>());
  /** the last line a letter was written from, and what it filled in */
  const lastDraft = useRef<{ line: string; out: Snap } | null>(null);
  /** the last line sent on its own, so a pause in typing does not send it again */
  const lastAuto = useRef("");
  /** nothing is sent on its own before this time, after a failure (for good when the service is off) */
  const pauseUntil = useRef(0);
  const uid = useId();
  const day = useToday();
  const loaded = places && typeof places === "object" ? places : null;
  const mobile = phoneLine(phone);
  const phoneBad = !!phone.number.trim() && !cleanPhone(phone.iso, phone.number);
  // the villages of the district picked, for the Gram Panchayat the letter is to and for the sender's address
  const toVillages = useVillages(to.pewe ? "" : to.state, to.district);
  const fromVillages = useVillages(where.home || where.country !== "IN" ? "" : where.state, where.district);
  const listOf = (all: typeof toVillages, taluka: string) => (all && all !== "loading" && taluka && taluka !== OTHER ? all[taluka] : undefined);
  const toList = listOf(toVillages, to.taluka);
  const fromList = listOf(fromVillages, where.taluka);
  const gp = useMemo(() => gpOf(to, toList, loaded), [to, toList, loaded]);
  const fromVillage = useMemo(() => villageOf(where.village, where.villageText, fromList), [where.village, where.villageText, fromList]);
  const addr = useMemo(() => addressOf(l, v.place, where, loaded, fromVillage), [l, v.place, where, loaded, fromVillage]);
  const when = useMemo(() => ({ date: dateAt ?? day, at: placeAt ?? addr.at }), [dateAt, day, placeAt, addr.at]);
  const text = useMemo(() => letter(kind, l, v, addr, mobile, when, gp), [kind, l, v, addr, mobile, when, gp]);
  const cut = sign ? cutAtSign(text, SIGN_MARK[l]) : null;
  const m = t.more;
  const kindName = (k: LetterKind) => (k === "appeal1" || k === "appeal2" ? m.kind[k] : t.kind[k]);
  const appeal = kind === "appeal1" || kind === "appeal2";
  const changed = () => {
    setCopied(false);
    setPdf((p) => (p === "busy" ? p : "idle"));
  };
  const set = (k: keyof Filled) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    changed();
    if (k === "subject" || k === "detail" || k === "period" || k === "earlier") {
      // a letter being written from the line would write over these: the words typed here win
      if (job.current?.line) stopJob();
      setWork((w) => (w.state === "busy" && !job.current?.line ? w : { state: "idle" }));
    }
    setV((y) => ({ ...y, [k]: e.target.value }));
  };
  const put = (patch: Partial<Where>) => {
    changed();
    setWhere((w) => ({ ...w, ...patch }));
  };
  const putTo = (patch: Partial<ToGp>) => {
    changed();
    setTo((w) => ({ ...w, ...patch }));
  };

  useEffect(() => {
    now.current = { v, l, kind };
  });

  // a pause in typing a long enough line writes the letter, if the boxes hold nothing of the person's own
  useEffect(() => {
    const line = oneLine(ask);
    if (!sayable(line)) return;
    const timer = setTimeout(() => {
      if (Date.now() < pauseUntil.current || !boxesFree()) return;
      void writeLetter({ line, to: now.current.l, how: "auto" });
    }, 2000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the line starts the wait; the rest is read when it ends
  }, [ask]);

  // the wadi finder and the RTI steps open a letter here
  useEffect(() => {
    const on = (e: Event) => {
      const ask = (e as CustomEvent<LetterAsk>).detail ?? {};
      if (ask.kind) setKind(ask.kind);
      if (ask.place) {
        setV((y) => ({ ...y, place: ask.place! }));
        setWhere((w) => ({ ...w, home: true }));
      }
      setCopied(false);
      box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(LETTER_EVENT, on);
    return () => window.removeEventListener(LETTER_EVENT, on);
  }, []);

  // after the pad closes, the focus comes back to the signature's own button
  useEffect(() => {
    if (signing || !focusSign.current) return;
    focusSign.current = false;
    signBtn.current?.focus();
  }, [signing, sign]);

  // a phone that can hand a file to WhatsApp or email gets a Send button too
  useEffect(() => {
    let ok = false;
    try {
      const probe = new File([new Uint8Array(8)], "letter.pdf", { type: "application/pdf" });
      ok = !!navigator.canShare?.({ files: [probe] }) && window.matchMedia("(pointer: coarse)").matches;
    } catch {
      ok = false;
    }
    setCanSend(ok);
  }, []);

  /** the state, district and taluka lists, fetched once, when they are first wanted */
  function getPlaces() {
    if (places) return;
    setPlaces("loading");
    import("@/lib/india-places").then(
      (p) => setPlaces(p),
      () => setPlaces("failed"),
    );
  }

  /** a new call, stopping the one going on */
  function startJob(what: What, line?: string): AbortController {
    job.current?.ctl.abort();
    const ctl = new AbortController();
    job.current = { ctl, what, line };
    return ctl;
  }
  /** stop the call going on, leaving every box as it is */
  function stopJob() {
    job.current?.ctl.abort();
    job.current = null;
    setWork({ state: "idle" });
  }
  /** after a failure, nothing more is sent on its own for a while */
  function pause(why: Exclude<Said, { ok: true }>["why"]) {
    const t = Date.now();
    if (why === "off") pauseUntil.current = Infinity;
    else if (why === "busy") pauseUntil.current = t + 5 * 60_000;
    else if (why === "failed") pauseUntil.current = t + 60_000;
  }
  /** the subject and details hold nothing typed by the person: empty, or just as the last letter written filled them */
  function boxesFree(): boolean {
    const c = now.current.v;
    const last = lastDraft.current?.out;
    return (!c.subject.trim() && !c.detail.trim()) || (!!last && c.subject === last.subject && c.detail === last.detail);
  }
  const snapOf = (c: Filled, k: LetterKind): Snap => ({ kind: k, subject: c.subject, detail: c.detail, period: c.period, earlier: c.earlier });
  const sameWords = (p: Snap, q: Snap) => p.subject === q.subject && p.detail === q.detail && p.period === q.period && p.earlier === q.earlier;
  const sameSnap = (p: Snap, q: Snap) => p.kind === q.kind && sameWords(p, q);

  /** fill the boxes from a letter written from a line; Undo puts `before` back */
  function putLetter(line: string, out: Snap, before: Snap, what: What, to: LetterLang) {
    const next: Snap = { ...out, period: out.period || before.period, earlier: out.earlier || before.earlier };
    lastDraft.current = { line, out: next };
    settled.current = { subject: next.subject, detail: next.detail };
    setKind(next.kind);
    setV((y) => ({ ...y, subject: next.subject, detail: next.detail, period: next.period, earlier: next.earlier }));
    setWork({ state: "done", what, to, kind: next.kind, before });
    changed();
  }

  /**
   * The letter written from the one line: its kind, subject and details, and
   * for an RTI the period, in the letter's language. Only the line goes.
   * "auto" is a pause in typing, "press" is Enter or the button, "lang" is the
   * same letter written again in the other language.
   */
  async function writeLetter(p: { line: string; to: LetterLang; how: "auto" | "press" | "lang"; kind?: LetterKind }) {
    const line = oneLine(p.line).slice(0, 300);
    const key = line.toLowerCase();
    const what: What = p.how === "lang" ? "lang" : "draft";
    if (line.length < 4) {
      if (p.how === "press") setWork({ state: "error", what, text: a.short });
      return;
    }
    // a pause in typing never sends, or puts back, the line last written from (not even after an Undo)
    if (p.how === "auto" && lastAuto.current === key) return;
    const c = now.current;
    const before = snapOf(c.v, c.kind);
    // the same line in the same language was written before: no need to send it again
    const known = drafts.current.get(`${p.to}|${key}`);
    if (known && (!p.kind || known.kind === p.kind)) {
      lastAuto.current = key;
      if (sameSnap(before, { ...known, period: known.period || before.period, earlier: known.earlier || before.earlier })) {
        if (job.current) stopJob();
        return;
      }
      job.current?.ctl.abort();
      job.current = null;
      putLetter(line, known, before, what, p.to);
      return;
    }
    lastAuto.current = key;
    const ctl = startJob(what, line);
    setWork({ state: "busy", what });
    const said = await askServer({ ask: line, to: p.to, ...(p.kind ? { kind: p.kind } : {}) }, ctl);
    if (job.current?.ctl !== ctl) return; // stopped, or a newer call took over
    job.current = null;
    if (!said.ok) {
      pause(said.why);
      setWork({ state: "error", what, text: said.why === "unclear" ? a.short : said.why === "busy" ? a.busyLimit : a.failed });
      return;
    }
    const out = asDraft(said.out);
    if (!out) {
      pause("failed");
      setWork({ state: "error", what, text: a.failed });
      return;
    }
    drafts.current.set(`${p.to}|${key}`, out);
    // typed over while it was being written: the person's own words stay
    if (!sameWords(before, snapOf(now.current.v, now.current.kind))) {
      setWork({ state: "idle" });
      return;
    }
    putLetter(line, out, before, what, p.to);
  }

  /**
   * The subject and details put right, in the letter's language. Both go, so
   * each reads with the other, but only the boxes that need it are changed:
   * not one typed in since, nor the one being typed in now.
   * "tidy" is a box left after a change, "press" the button, "lang" a change of the letter's language.
   */
  async function fixWords(how: "tidy" | "press" | "lang", to: LetterLang) {
    const c = now.current;
    const fields = BOXES.filter((k) => c.v[k].trim() && (how === "press" || c.v[k] !== settled.current[k]));
    if (!fields.length) return;
    const what: What = how === "lang" ? "lang" : "tidy";
    const sent: Two = { subject: c.v.subject, detail: c.v.detail };
    const ctl = startJob(what);
    setWork({ state: "busy", what });
    const said = await askServer({ subject: sent.subject, detail: sent.detail, to, kind: c.kind }, ctl);
    if (job.current?.ctl !== ctl) return;
    job.current = null;
    const out = said.ok ? asTwo(said.out) : null;
    if (!out) {
      const why = said.ok ? "failed" : said.why;
      pause(why);
      // not tried again on its own for the same words; a change, or the button, tries again
      for (const k of fields) settled.current[k] = sent[k];
      setWork({ state: "error", what, text: why === "busy" ? a.busyLimit : how === "press" ? m.tidy.failed : a.fixFailed });
      return;
    }
    const cur = now.current.v;
    const typing = document.activeElement;
    const after: Partial<Two> = {};
    const before: Partial<Two> = {};
    for (const k of fields) {
      if (cur[k] !== sent[k]) continue;
      if (typing && typing === (k === "subject" ? subjectBox.current : detailBox.current)) continue;
      const next = out[k].trim() ? out[k] : sent[k];
      settled.current[k] = next;
      if (next !== sent[k]) {
        after[k] = next;
        before[k] = sent[k];
      }
    }
    if (Object.keys(after).length) {
      setV((y) => ({ ...y, ...after }));
      changed();
    }
    setWork(Object.keys(after).length || how === "press" ? { state: "done", what, to, kind: now.current.kind, before } : { state: "idle" });
  }

  /**
   * The subject or details box left after its words changed: put right. Not
   * when going on to the other of the two (both are done once that is left),
   * nor straight to copy or print, nor to another app.
   */
  function leftBox(e: React.FocusEvent) {
    const next = e.relatedTarget as Node | null;
    if (next && (next === subjectBox.current || next === detailBox.current || actionsBox.current?.contains(next))) return;
    if (!document.hasFocus() || Date.now() < pauseUntil.current) return;
    if (job.current?.line) return; // a letter being written from the line covers it
    const due = BOXES.some((k) => {
      const words = v[k];
      if (words === settled.current[k] || !words.trim()) return false;
      return settled.current[k] === DIRTY || words.replace(/\s/g, "").length >= 3;
    });
    if (due) void fixWords("tidy", l);
  }

  /** the letter's language changed: the words already there are written again in it */
  function pickLang(y: LetterLang) {
    if (y === l) return;
    setL(y);
    changed();
    for (const k of BOXES) if (v[k].trim()) settled.current[k] = DIRTY;
    const going = job.current;
    if (going?.line) {
      // a letter being written from the line: write it in this language instead
      void writeLetter({ line: going.line, to: y, how: going.what === "lang" ? "lang" : "press", kind: going.what === "lang" ? kind : undefined });
      return;
    }
    if (Date.now() < pauseUntil.current) {
      setWork({ state: "idle" });
      return;
    }
    const last = lastDraft.current;
    if (last && sameSnap(snapOf(v, kind), last.out)) {
      // untouched since it was written from the line: write it again from the line, period and all
      void writeLetter({ line: last.line, to: y, how: "lang", kind });
      return;
    }
    if (v.subject.trim() || v.detail.trim()) void fixWords("lang", y);
    else setWork({ state: "idle" });
  }

  /** Undo: the boxes as they were before */
  function undo(before: Partial<Snap>) {
    stopJob();
    const { kind: k, ...words } = before;
    if (k) setKind(k);
    setV((y) => ({ ...y, ...words }));
    for (const k of BOXES) if (before[k] !== undefined) settled.current[k] = before[k];
    changed();
  }

  /** Hand the made PDF to WhatsApp or email, in the same tap: a phone refuses a file handed over after a wait. */
  function handPdf(file: File) {
    let can = false;
    try {
      can = !!navigator.share && !!navigator.canShare?.({ files: [file] });
    } catch {
      can = false;
    }
    if (!can) {
      download(file);
      setPdf("saved");
      return;
    }
    let going: Promise<void>;
    try {
      going = navigator.share({ files: [file], title: t.letterTitle });
    } catch (e) {
      going = Promise.reject(e);
    }
    going.then(
      () => setPdf("idle"),
      (e: unknown) => {
        // closed without sending: nothing more to do; any other trouble: save it instead
        if (e instanceof DOMException && e.name === "AbortError") return setPdf("idle");
        download(file);
        setPdf("saved");
      },
    );
  }

  /**
   * The letter as an A4 PDF, made on this phone: saved to its downloads, or
   * handed to WhatsApp or email. Sending a PDF already made happens at once;
   * one that has to be made first is sent by a second tap ("PDF ready").
   */
  function makePdf(how: "save" | "send") {
    const key = `${text}\u0000${sign ?? ""}`;
    const ready = made.current?.key === key ? made.current.file : null;
    if (ready && how === "send") return handPdf(ready);
    setPdf("busy");
    void (async () => {
      try {
        let file = ready;
        if (!file) {
          const { letterPdf } = await import("@/lib/letter-pdf");
          const blob = await letterPdf({ text, signMark: SIGN_MARK[l], sign, font: letterFont(l) });
          file = new File([blob], pdfName(), { type: "application/pdf" });
          made.current = { key, file };
        }
        if (how === "send") return setPdf("ready");
        download(file);
        setPdf("saved");
      } catch {
        setPdf("error");
      }
    })();
  }

  const india = where.country === "IN";
  const stateRow = loaded?.INDIA_STATES.find((r) => r[0] === where.state);
  const districtRow = stateRow?.[2].find((r) => r[0] === where.district);
  const talukas = loaded ? loaded.subdistrictsOf(districtRow) : [];
  const toStateRow = loaded?.INDIA_STATES.find((r) => r[0] === to.state);
  const toDistrictRow = toStateRow?.[2].find((r) => r[0] === to.district);
  const toTalukas = loaded ? loaded.subdistrictsOf(toDistrictRow) : [];
  const mrBeside = (name: string, state: string) =>
    loaded && (lg === "mr" || lg === "hi") && state === "Maharashtra" && loaded.MR_NAMES[name] ? `${name} · ${loaded.MR_NAMES[name]}` : name;
  const withMr = (name: string) => (loaded && (lg === "mr" || lg === "hi") && where.state === "Maharashtra" && loaded.MR_NAMES[name] ? `${name} · ${loaded.MR_NAMES[name]}` : name);

  /** what a piece of work says, under the place it was started from, with its Undo */
  function says(what: What) {
    if (work.state === "idle" || work.what !== what) return null;
    if (work.state === "busy") {
      return (
        <>
          <span className={s.spin} aria-hidden="true" />
          {what === "draft" ? a.writing : what === "lang" ? a.changing : a.correcting}
        </>
      );
    }
    if (work.state === "error") return <span className={s.noteBad}>{work.text}</span>;
    const before = work.before;
    const back = Object.keys(before).length > 0;
    const label = what === "draft" ? a.filled(kindName(work.kind)) : what === "lang" ? (work.to === "mr" ? a.inMr : a.inEn) : back ? a.corrected : m.tidy.done;
    return (
      <>
        <span className={s.noteOk}>
          <span aria-hidden="true">✓ </span>
          {label}
        </span>
        {back && (
          <>
            {" "}
            <span className={s.noteBack}>
              {what !== "draft" && <span aria-hidden="true">· </span>}
              <button type="button" className={s.noteUndo} onClick={() => undo(before)}>
                {a.undo}
              </button>
            </span>
          </>
        )}
      </>
    );
  }
  const drafting = work.state === "busy" && work.what === "draft";

  return (
    <div className={s.maker} ref={box}>
      <form
        className={s.ask}
        onSubmit={(e) => {
          e.preventDefault();
          void writeLetter({ line: ask, to: l, how: "press" });
        }}
        aria-busy={drafting}
      >
        <label htmlFor={`${uid}-ask`} className={s.askLabel}>
          {a.askLabel}
        </label>
        <textarea
          id={`${uid}-ask`}
          className={s.askBox}
          value={ask}
          rows={2}
          maxLength={300}
          dir="auto"
          enterKeyHint="go"
          autoComplete="off"
          placeholder={a.askPh}
          aria-describedby={`${uid}-ask-says ${uid}-ask-sends`}
          onChange={(e) => {
            const next = e.target.value.replace(/[\r\n]+/g, " ");
            setAsk(next);
            // a letter being written from the line as it was: no longer wanted
            const going = job.current;
            if (going?.what === "draft" && going.line && oneLine(next).toLowerCase() !== going.line.toLowerCase()) stopJob();
            setWork((w) => (w.state === "error" && w.what === "draft" ? { state: "idle" } : w));
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            if (!drafting) void writeLetter({ line: ask, to: l, how: "press" });
          }}
        />
        <div className={s.askRow}>
          <button type="submit" className={s.primary} disabled={drafting || oneLine(ask).length < 4}>
            {a.write}
          </button>
          <p id={`${uid}-ask-says`} className={s.note} role="status" aria-live="polite">
            {says("draft")}
          </p>
        </div>
        <p id={`${uid}-ask-sends`} className={s.askSends}>
          {a.sends}
        </p>
      </form>
      <p className={s.orPick}>{a.orPick}</p>

      <div className={s.kinds} role="radiogroup" aria-label={t.letterTitle}>
        {LETTER_KINDS.map((k) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className={s.kindBtn} onClick={() => setKind(k)}>
            {kindName(k)}
          </button>
        ))}
      </div>
      <div className={s.langRow} role="radiogroup" aria-label={t.letterLang}>
        <span>{t.letterLang}:</span>
        {(["mr", "en"] as const).map((y) => (
          <button
            key={y}
            type="button"
            role="radio"
            aria-checked={l === y}
            className={s.langBtn}
            onClick={() => pickLang(y)}
          >
            {y === "mr" ? "मराठी" : "English"}
          </button>
        ))}
      </div>
      <p className={s.note} role="status" aria-live="polite">
        {says("lang")}
      </p>

      <div className={s.fields}>
        <fieldset className={`${s.where} ${s.wide}`}>
          <legend>{x.toGp}</legend>
          <div className={s.whereBtns} role="radiogroup" aria-label={x.toGp}>
            <button type="button" role="radio" aria-checked={to.pewe} className={s.langBtn} onClick={() => putTo({ pewe: true })}>
              {x.toPewe}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!to.pewe}
              className={s.langBtn}
              onPointerEnter={getPlaces}
              onFocus={getPlaces}
              onClick={() => {
                getPlaces();
                putTo({ pewe: false });
              }}
            >
              {x.toOther}
            </button>
          </div>
          {!to.pewe && (
            <div className={s.places}>
              {places === "loading" && (
                <p className={s.placesWait} role="status">
                  {x.loading}
                </p>
              )}
              {loaded && (
                <>
                  <label className={s.field}>
                    <span>{x.state}</span>
                    <select value={to.state} onChange={(e) => putTo({ state: e.target.value, district: "", taluka: "", talukaText: "", village: "", villageText: "" })}>
                      {loaded.INDIA_STATES.map((r) => (
                        <option key={r[0]} value={r[0]}>
                          {r[0] === "Maharashtra" && (lg === "mr" || lg === "hi") ? `${r[0]} · ${loaded.MR_NAMES[r[0]]}` : r[0]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={s.field}>
                    <span>{x.district}</span>
                    <select value={to.district} onChange={(e) => putTo({ district: e.target.value, taluka: "", talukaText: "", village: "", villageText: "" })}>
                      <option value="">{x.choose}</option>
                      {toStateRow?.[2].map((r) => (
                        <option key={r[0]} value={r[0]}>
                          {mrBeside(r[0], to.state)}
                        </option>
                      ))}
                    </select>
                  </label>
                  {toDistrictRow && toTalukas.length > 0 && (
                    <label className={s.field}>
                      <span>{x.taluka}</span>
                      <select
                        value={to.taluka}
                        onChange={(e) => putTo({ taluka: e.target.value, talukaText: e.target.value === OTHER ? to.talukaText : "", village: "", villageText: "" })}
                      >
                        <option value="">{x.choose}</option>
                        {toTalukas.map((n) => (
                          <option key={n} value={n}>
                            {mrBeside(n, to.state)}
                          </option>
                        ))}
                        <option value={OTHER}>{x.notListed}</option>
                      </select>
                    </label>
                  )}
                  {toDistrictRow && (toTalukas.length === 0 || to.taluka === OTHER) && (
                    <label className={s.field}>
                      <span>{x.taluka}</span>
                      <input value={to.talukaText} onChange={(e) => putTo({ talukaText: e.target.value })} maxLength={60} />
                    </label>
                  )}
                  {toDistrictRow && (to.taluka || toTalukas.length === 0) && (
                    <VillageField
                      label={x.village}
                      hint={to.state === "Maharashtra" ? x.listFrom : undefined}
                      list={toVillages === "loading" ? "loading" : toList}
                      pick={to.village}
                      typed={to.villageText}
                      both={lg === "mr" || lg === "hi"}
                      x={x}
                      onPick={(v) => putTo({ village: v, villageText: v === OTHER ? to.villageText : "" })}
                      onType={(v) => putTo({ villageText: v })}
                    />
                  )}
                </>
              )}
              {places === "failed" && (
                <>
                  <label className={s.field}>
                    <span>{x.state}</span>
                    <input value={to.state} onChange={(e) => putTo({ state: e.target.value })} maxLength={60} />
                  </label>
                  <label className={s.field}>
                    <span>{x.district}</span>
                    <input value={to.district} onChange={(e) => putTo({ district: e.target.value })} maxLength={60} />
                  </label>
                  <label className={s.field}>
                    <span>{x.taluka}</span>
                    <input value={to.talukaText} onChange={(e) => putTo({ talukaText: e.target.value })} maxLength={60} />
                  </label>
                  <label className={s.field}>
                    <span>{x.village}</span>
                    <input value={to.villageText} onChange={(e) => putTo({ villageText: e.target.value })} maxLength={60} placeholder={x.typeIt} />
                  </label>
                </>
              )}
              <p className={`${s.toNote} ${s.wide}`} role="status">
                {x.toNote(lg === "mr" || lg === "hi" ? `${gp.name.mr}, ${gpPlace(gp, "mr")}` : `${gp.name.en}, ${gpPlace(gp, "en")}`)}
              </p>
            </div>
          )}
        </fieldset>

        <label className={s.field}>
          <span>{t.f.name}</span>
          <input value={v.name} onChange={set("name")} maxLength={60} autoComplete="name" />
        </label>
        <div className={`${s.field} ${s.phoneField}`} onBlur={() => setPhoneSeen(true)}>
          <label htmlFor={`${uid}-mobile`}>
            {t.f.mobile} <small>· {t.optional}</small>
          </label>
          <CountryPhone
            id={`${uid}-mobile`}
            name="letter-mobile"
            ccName="letter-cc"
            words={pw}
            onValue={(p) => {
              changed();
              setPhone(p);
            }}
          />
          {phoneSeen && phoneBad && (
            <small className={s.fieldWarn} role="status">
              {pw.bad}
            </small>
          )}
        </div>

        <fieldset className={`${s.where} ${s.wide}`}>
          <legend>{x.where}</legend>
          <div className={s.whereBtns} role="radiogroup" aria-label={x.where}>
            <button type="button" role="radio" aria-checked={where.home} className={s.langBtn} onClick={() => put({ home: true })}>
              {x.inPewe}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!where.home}
              className={s.langBtn}
              onPointerEnter={getPlaces}
              onFocus={getPlaces}
              onClick={() => {
                getPlaces();
                put({ home: false });
              }}
            >
              {x.elsewhere}
            </button>
          </div>
          {where.home ? (
            <label className={s.field}>
              <span>{t.f.place}</span>
              <input value={v.place} onChange={set("place")} maxLength={80} placeholder={t.f.placePh} autoComplete="off" />
            </label>
          ) : (
            <div className={s.places}>
              <label className={s.field}>
                <span>{x.country}</span>
                <select value={where.country} onChange={(e) => put({ country: e.target.value })} autoComplete="country">
                  <optgroup label={pw.top}>
                    {COUNTRY_TOP.map((iso) => (
                      <option key={`t-${iso}`} value={iso}>
                        {flag(iso)} {countryName(iso)}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={pw.all}>
                    {COUNTRY_ALL.map((iso) => (
                      <option key={`a-${iso}`} value={iso}>
                        {flag(iso)} {countryName(iso)}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              {india && places === "loading" && (
                <p className={s.placesWait} role="status">
                  {x.loading}
                </p>
              )}
              {india && loaded && (
                <>
                  <label className={s.field}>
                    <span>{x.state}</span>
                    <select value={where.state} onChange={(e) => put({ state: e.target.value, district: "", taluka: "", talukaText: "", village: "", villageText: "" })}>
                      {loaded.INDIA_STATES.map((r) => (
                        <option key={r[0]} value={r[0]}>
                          {r[0] === "Maharashtra" && (lg === "mr" || lg === "hi") ? `${r[0]} · ${loaded.MR_NAMES[r[0]]}` : r[0]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={s.field}>
                    <span>{x.district}</span>
                    <select value={where.district} onChange={(e) => put({ district: e.target.value, taluka: "", talukaText: "", village: "", villageText: "" })}>
                      <option value="">{x.choose}</option>
                      {stateRow?.[2].map((r) => (
                        <option key={r[0]} value={r[0]}>
                          {withMr(r[0])}
                        </option>
                      ))}
                    </select>
                  </label>
                  {districtRow && talukas.length > 0 && (
                    <label className={s.field}>
                      <span>{x.taluka}</span>
                      <select value={where.taluka} onChange={(e) => put({ taluka: e.target.value, talukaText: e.target.value === OTHER ? where.talukaText : "", village: "", villageText: "" })}>
                        <option value="">{x.choose}</option>
                        {talukas.map((n) => (
                          <option key={n} value={n}>
                            {withMr(n)}
                          </option>
                        ))}
                        <option value={OTHER}>{x.notListed}</option>
                      </select>
                    </label>
                  )}
                  {districtRow && (talukas.length === 0 || where.taluka === OTHER) && (
                    <label className={s.field}>
                      <span>
                        {x.taluka} <small>· {t.optional}</small>
                      </span>
                      <input value={where.talukaText} onChange={(e) => put({ talukaText: e.target.value })} maxLength={60} />
                    </label>
                  )}
                  {districtRow && (where.taluka || talukas.length === 0) && (
                    <VillageField
                      label={
                        <>
                          {x.villageOrTown} <small>· {t.optional}</small>
                        </>
                      }
                      list={fromVillages === "loading" ? "loading" : fromList}
                      pick={where.village}
                      typed={where.villageText}
                      both={lg === "mr" || lg === "hi"}
                      x={x}
                      onPick={(v) => put({ village: v, villageText: v === OTHER ? where.villageText : "" })}
                      onType={(v) => put({ villageText: v })}
                    />
                  )}
                </>
              )}
              {india && places === "failed" && (
                <>
                  <label className={s.field}>
                    <span>{x.state}</span>
                    <input value={where.state} onChange={(e) => put({ state: e.target.value })} maxLength={60} autoComplete="address-level1" />
                  </label>
                  <label className={s.field}>
                    <span>{x.district}</span>
                    <input value={where.district} onChange={(e) => put({ district: e.target.value })} maxLength={60} />
                  </label>
                  <label className={s.field}>
                    <span>{x.taluka}</span>
                    <input value={where.talukaText} onChange={(e) => put({ talukaText: e.target.value })} maxLength={60} />
                  </label>
                  <label className={s.field}>
                    <span>
                      {x.villageOrTown} <small>· {t.optional}</small>
                    </span>
                    <input value={where.villageText} onChange={(e) => put({ villageText: e.target.value })} maxLength={60} placeholder={x.typeIt} />
                  </label>
                </>
              )}
              {!india && (
                <>
                  <label className={s.field}>
                    <span>{x.region}</span>
                    <input value={where.region} onChange={(e) => put({ region: e.target.value })} maxLength={60} autoComplete="address-level1" />
                  </label>
                  <label className={s.field}>
                    <span>{x.city}</span>
                    <input value={where.city} onChange={(e) => put({ city: e.target.value })} maxLength={60} autoComplete="address-level2" />
                  </label>
                </>
              )}
              <label className={`${s.field} ${s.wide}`}>
                <span>{x.area}</span>
                <input value={where.area} onChange={(e) => put({ area: e.target.value })} maxLength={100} placeholder={x.areaPh} autoComplete="street-address" />
              </label>
            </div>
          )}
        </fieldset>

        <label className={s.field}>
          <span>{appeal ? m.f.asked : t.f.subject}</span>
          <input ref={subjectBox} value={v.subject} onChange={set("subject")} onBlur={leftBox} maxLength={100} placeholder={t.f.subjectPh} />
        </label>
        {kind === "rti" && (
          <label className={s.field}>
            <span>
              {m.f.period} <small>· {t.optional}</small>
            </span>
            <input value={v.period} onChange={set("period")} maxLength={60} placeholder={m.f.periodPh} />
          </label>
        )}
        {(kind === "follow" || appeal) && (
          <label className={s.field}>
            <span>{kind === "follow" ? t.f.earlier : m.f.rtiDate}</span>
            <input value={v.earlier} onChange={set("earlier")} maxLength={20} placeholder="dd/mm/yyyy" />
          </label>
        )}
        {kind === "appeal2" && (
          <label className={s.field}>
            <span>{m.f.appealDate}</span>
            <input value={v.appealDate} onChange={set("appealDate")} maxLength={20} placeholder="dd/mm/yyyy" />
          </label>
        )}
        <label className={`${s.field} ${s.wide}`}>
          <span>
            {appeal ? m.f.why : t.f.detail}
            {kind === "follow" ? <small> · {t.optional}</small> : null}
          </span>
          <textarea
            ref={detailBox}
            value={v.detail}
            onChange={set("detail")}
            onBlur={leftBox}
            maxLength={1200}
            rows={kind === "rti" ? 6 : 4}
            placeholder={appeal ? m.f.whyPh : t.f.detailPh}
          />
        </label>
      </div>

      <div className={s.tidy}>
        <p className={s.tidySays} role="status" aria-live="polite">
          {says("tidy")}
        </p>
        <button
          type="button"
          className={s.tidyBtn}
          onClick={() => void fixWords("press", l)}
          disabled={work.state === "busy" || (!v.subject.trim() && !v.detail.trim())}
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4" />
          </svg>
          {l === "mr" ? m.tidy.mr : m.tidy.en}
        </button>
      </div>

      <div className={s.fields}>
        <label className={s.field}>
          <span>
            {a.date}
            {dateAt === null && day ? <small> · {a.auto}</small> : null}
          </span>
          <input
            value={dateAt ?? day}
            onChange={(e) => {
              changed();
              setDateAt(e.target.value === day ? null : e.target.value);
            }}
            maxLength={20}
            placeholder="dd/mm/yyyy"
            autoComplete="off"
          />
        </label>
        <label className={s.field}>
          <span>
            {a.place}
            {placeAt === null && addr.at !== BLANK ? <small> · {a.auto}</small> : null}
          </span>
          <input
            value={placeAt ?? (addr.at === BLANK ? "" : addr.at)}
            onChange={(e) => {
              changed();
              setPlaceAt(e.target.value === addr.at ? null : e.target.value);
            }}
            maxLength={60}
            autoComplete="off"
          />
        </label>
      </div>

      <section className={s.sign} aria-labelledby={`${uid}-sign`}>
        <h3 id={`${uid}-sign`}>{x.sign.title}</h3>
        <p className={s.signLine}>{x.sign.line}</p>
        {signing ? (
          <SignPad
            words={x.sign}
            onDone={(png) => {
              if (png) {
                setSign(png);
                changed();
              }
              focusSign.current = true;
              setSigning(false);
            }}
          />
        ) : sign ? (
          <div className={s.signShow}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a picture drawn on this phone, never a file on the site */}
            <img src={sign} alt={x.sign.alt} className={s.signShot} />
            <div className={s.signBtns}>
              <button type="button" className={s.secondary} onClick={() => setSigning(true)} ref={signBtn}>
                {x.sign.again}
              </button>
              <button
                type="button"
                className={s.undo}
                onClick={() => {
                  setSign(null);
                  changed();
                  focusSign.current = true;
                }}
              >
                {x.sign.remove}
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className={s.secondary} onClick={() => setSigning(true)} ref={signBtn}>
            {x.sign.open}
          </button>
        )}
        <p className={s.signHint}>{sign ? x.sign.stays : x.sign.pen(SIGN_MARK[l])}</p>
      </section>

      <div className={s.letter} lang={l} dir="ltr" aria-live="polite">
        {cut ? (
          <>
            {cut[0]}
            {/* eslint-disable-next-line @next/next/no-img-element -- a picture drawn on this phone, never a file on the site */}
            <img src={sign!} alt={x.sign.alt} className={s.letterSign} />
            {cut[1]}
          </>
        ) : (
          text
        )}
      </div>
      <CheckNote lang={lg} text={CHECK[lg].letter} />
      <div className={s.actions} ref={actionsBox}>
        <button
          type="button"
          className={s.primary}
          onClick={() => {
            navigator.clipboard?.writeText(text).then(
              () => setCopied(true),
              () => setCopied(false),
            );
          }}
        >
          {copied ? `✓ ${t.copied}` : t.copy}
        </button>
        <button type="button" className={s.secondary} onClick={() => printLetter(text, l, sign, x.sign.alt)}>
          {t.print}
        </button>
        <button type="button" className={s.secondary} onClick={() => makePdf("save")} disabled={pdf === "busy"}>
          {x.savePdf}
        </button>
        {canSend && (
          <button type="button" className={s.secondary} style={pdf === "ready" ? { fontWeight: 700 } : undefined} onClick={() => makePdf("send")} disabled={pdf === "busy"}>
            {pdf === "ready" ? "PDF ready: tap to send" : x.sendPdf}
          </button>
        )}
      </div>
      <p className={s.pdfSays} role="status" aria-live="polite">
        {pdf === "busy" ? x.making : pdf === "saved" ? x.pdfSaved : pdf === "error" ? x.pdfFailed : ""}
      </p>
      <p className={s.private}>{m.privateLine}</p>
    </div>
  );
}
