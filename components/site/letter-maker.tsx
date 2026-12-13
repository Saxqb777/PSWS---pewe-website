"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { LETTER_EXTRA, LETTER_KINDS, type LetterKind, type PanchayatText } from "@/lib/i18n/panchayat";
import type { PanchayatMore } from "@/lib/i18n/panchayat-more";
import { PHONE_WORDS } from "@/lib/i18n/phone";
import { isLang } from "@/lib/lang";
import { DIAL_ALL, DIAL_TOP, cleanPhone, flag } from "@/lib/dial-codes";
import { CountryPhone } from "@/components/erp/country-phone";
import { SignPad } from "./sign-pad";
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
}
const OTHER = "\u0000other";
const START: Where = { home: true, country: "IN", state: "Maharashtra", district: "", taluka: "", talukaText: "", region: "", city: "", area: "" };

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
function addressOf(l: LetterLang, wadi: string, w: Where, p: Places | null): { line: string; at: string } {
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
    const parts = [
      area,
      taluka && (l === "mr" ? `ता. ${nm(taluka)}` : `${word} ${taluka}`),
      district && (l === "mr" ? `जि. ${nm(district)}` : `District ${district}`),
      state && nm(state),
    ];
    return { line: joinParts(parts), at: nm(taluka || district) || BLANK };
  }
  const city = w.city.trim();
  const country = countryName(w.country);
  return { line: joinParts([area, city, w.region.trim(), country]), at: city || country };
}

/** The letter itself, in Marathi or English. Neutral words, so it fits anyone who signs it. */
function letter(kind: LetterKind, l: LetterLang, v: Filled, addr: { line: string; at: string }, mobile: string | null): string {
  const name = or(v.name);
  const subject = or(v.subject);
  const detail = v.detail.trim() || BLANK;
  const earlier = or(v.earlier);
  const appealDate = or(v.appealDate);
  const period = or(v.period);
  if (l === "mr") {
    const to = {
      complaint: "प्रति,\nमा. सरपंच / ग्रामसेवक,\nग्रामपंचायत पेवे,\nता. गुहागर, जि. रत्नागिरी.",
      request: "प्रति,\nमा. सरपंच / ग्रामसेवक,\nग्रामपंचायत पेवे,\nता. गुहागर, जि. रत्नागिरी.",
      follow: "प्रति,\nमा. सरपंच / ग्रामसेवक,\nग्रामपंचायत पेवे,\nता. गुहागर, जि. रत्नागिरी.",
      rti: "प्रति,\nजन माहिती अधिकारी,\nग्रामपंचायत पेवे,\nता. गुहागर, जि. रत्नागिरी.",
      appeal1: "प्रति,\nप्रथम अपिलीय अधिकारी,\n(माहितीचा अधिकार अधिनियम, २००५),\nपंचायत समिती गुहागर,\nता. गुहागर, जि. रत्नागिरी.",
      appeal2: "प्रति,\nमा. राज्य माहिती आयुक्त,\nराज्य माहिती आयोग, कोकण खंडपीठ,\n५ वा मजला, कोकण भवन, सी.बी.डी. बेलापूर,\nनवी मुंबई ४००६१४.",
    }[kind];
    const subj = {
      complaint: `विषय: ${subject} बाबत तक्रार.`,
      request: `विषय: ${subject} बाबत विनंती अर्ज.`,
      rti: "विषय: माहितीचा अधिकार अधिनियम, २००५ अंतर्गत माहिती मिळण्याबाबत.",
      appeal1: "विषय: माहितीचा अधिकार अधिनियम, २००५ च्या कलम १९(१) अन्वये प्रथम अपील.",
      appeal2: "विषय: माहितीचा अधिकार अधिनियम, २००५ च्या कलम १९(३) अन्वये द्वितीय अपील.",
      follow: `विषय: दिनांक ${earlier} रोजीच्या अर्जाबाबत स्मरणपत्र.`,
    }[kind];
    const who = `१. अपीलकर्त्याचे नाव: ${name}\n२. पत्ता: ${addr.line}\n३. जन माहिती अधिकारी: जन माहिती अधिकारी, ग्रामपंचायत पेवे, ता. गुहागर`;
    const body = {
      complaint: `आपणास नम्रपणे कळविण्यात येते की,\n${detail}\n\nकृपया या तक्रारीची नोंद घेऊन लवकरात लवकर योग्य ती कार्यवाही करावी, ही विनंती.`,
      request: `आपणास नम्र विनंती आहे की,\n${detail}\n\nकृपया या विनंतीचा विचार करून योग्य ती कार्यवाही करावी.`,
      rti: `माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अन्वये खालील माहिती मिळावी, ही विनंती.\n\n१. अर्जदाराचे नाव: ${name}\n२. पत्ता: ${addr.line}\n३. माहितीचा विषय: ${subject}\n४. कालावधी: ${period}\n५. हवी असलेली माहिती: ${detail}\n६. माहिती कशी हवी: कागदपत्रांच्या साक्षांकित प्रती (मी स्वतः घेईन)\n७. अर्ज शुल्क: ₹१० चा कोर्ट फी स्टॅम्प लावला आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही; BPL कार्डची प्रत जोडावी.)`,
      appeal1: `मी दिनांक ${earlier} रोजी ग्रामपंचायत पेवे येथील जन माहिती अधिकारी यांच्याकडे माहितीचा अधिकार अधिनियम, २००५ अंतर्गत अर्ज दिला होता. त्यावर मला समाधानकारक माहिती मिळालेली नाही, म्हणून हे प्रथम अपील करत आहे.\n\n${who}\n४. माहिती अधिकार अर्जाचा दिनांक: ${earlier}\n५. मागितलेली माहिती: ${subject}\n६. अपिलाचे कारण: ${detail}\n७. मागणी: मागितलेली माहिती लवकरात लवकर देण्याचे आदेश जन माहिती अधिकारी यांना द्यावेत, ही विनंती.\n८. अपील शुल्क: ₹२० चा कोर्ट फी स्टॅम्प लावला आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही.)\n\nसोबत: माहिती अधिकार अर्जाची प्रत आणि मिळालेल्या उत्तराची प्रत (असल्यास).`,
      appeal2: `माहितीचा अधिकार अधिनियम, २००५ अंतर्गत मी केलेल्या अर्जावर आणि प्रथम अपिलावर मला माहिती मिळालेली नाही, म्हणून हे द्वितीय अपील करत आहे.\n\n${who}\n४. प्रथम अपिलीय अधिकारी: प्रथम अपिलीय अधिकारी, पंचायत समिती गुहागर\n५. माहिती अधिकार अर्जाचा दिनांक: ${earlier}\n६. प्रथम अपिलाचा दिनांक: ${appealDate}\n७. मागितलेली माहिती: ${subject}\n८. द्वितीय अपिलाचे कारण: ${detail}\n९. मागणी: मागितलेली माहिती देण्याचे आदेश द्यावेत, आणि अधिनियमाच्या कलम २० अन्वये योग्य ती कार्यवाही करावी, ही विनंती.\n१०. अपील शुल्क: ₹२० चा कोर्ट फी स्टॅम्प लावला आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही.)\n\nसोबत: माहिती अधिकार अर्ज, प्रथम अपील आणि मिळालेल्या उत्तरांच्या प्रती.`,
      follow: `मी दिनांक ${earlier} रोजी "${subject}" या विषयावर अर्ज दिला होता.\n${v.detail.trim() ? `${v.detail.trim()}\n` : ""}अद्याप त्यावर कार्यवाही झालेली नाही किंवा उत्तर मिळालेले नाही. कृपया लवकरात लवकर कार्यवाही करून कळवावे, ही विनंती.`,
    }[kind];
    const from = [name, addr.line, mobile ? `मोबाइल: ${mobile}` : null].filter(Boolean).join("\n");
    return `${to}\n\n${subj}\n\nमहोदय,\n\n${body}\n\nदिनांक: ${today()}\nठिकाण: ${addr.at}\n\nआपला/आपली विश्वासू,\n\n\n${SIGN_MARK.mr}\n${from}`;
  }
  const panchayat = "To,\nThe Sarpanch / Gram Sevak,\nGram Panchayat Peve,\nTaluka Guhagar, District Ratnagiri.";
  const to = {
    complaint: panchayat,
    request: panchayat,
    follow: panchayat,
    rti: "To,\nThe Public Information Officer,\nGram Panchayat Peve,\nTaluka Guhagar, District Ratnagiri.",
    appeal1: "To,\nThe First Appellate Authority,\n(Right to Information Act, 2005),\nPanchayat Samiti Guhagar,\nTaluka Guhagar, District Ratnagiri.",
    appeal2: "To,\nThe State Information Commissioner,\nMaharashtra State Information Commission, Konkan Bench,\n5th Floor, Konkan Bhavan, CBD Belapur,\nNavi Mumbai 400614.",
  }[kind];
  const subj = {
    complaint: `Subject: Complaint about ${subject}.`,
    request: `Subject: Request about ${subject}.`,
    rti: "Subject: Application for information under the Right to Information Act, 2005.",
    appeal1: "Subject: First appeal under Section 19(1) of the Right to Information Act, 2005.",
    appeal2: "Subject: Second appeal under Section 19(3) of the Right to Information Act, 2005.",
    follow: `Subject: Reminder about my application of ${earlier}.`,
  }[kind];
  const who = `1. Appellant: ${name}\n2. Address: ${addr.line}\n3. Public Information Officer: Public Information Officer, Gram Panchayat Peve, Taluka Guhagar`;
  const body = {
    complaint: `I wish to bring the following to your notice:\n${detail}\n\nPlease register this complaint and take the right action as soon as possible.`,
    request: `I humbly request the following:\n${detail}\n\nPlease consider this request and take the right action.`,
    rti: `Under Section 6(1) of the Right to Information Act, 2005, please give me the following information.\n\n1. Name: ${name}\n2. Address: ${addr.line}\n3. Subject: ${subject}\n4. Period: ${period}\n5. Information needed: ${detail}\n6. How I want it: certified copies of the papers (I will collect them)\n7. Fee: a Rs 10 court fee stamp is fixed. (No fee for applicants below the poverty line; a copy of the BPL card is attached.)`,
    appeal1: `On ${earlier} I applied under the Right to Information Act, 2005 to the Public Information Officer, Gram Panchayat Peve. I have not received the information properly, so I make this first appeal.\n\n${who}\n4. Date of the RTI application: ${earlier}\n5. Information asked for: ${subject}\n6. Why I appeal: ${detail}\n7. What I ask: please direct the Public Information Officer to give the information asked for, without delay.\n8. Appeal fee: a Rs 20 court fee stamp is fixed. (No fee for applicants below the poverty line.)\n\nAttached: a copy of my RTI application and of any reply I received.`,
    appeal2: `I have not received the information asked for under the Right to Information Act, 2005, after my application and my first appeal, so I make this second appeal.\n\n${who}\n4. First Appellate Authority: First Appellate Authority, Panchayat Samiti Guhagar\n5. Date of the RTI application: ${earlier}\n6. Date of the first appeal: ${appealDate}\n7. Information asked for: ${subject}\n8. Why I appeal: ${detail}\n9. What I ask: please order that the information be given, and take action under Section 20 of the Act.\n10. Appeal fee: a Rs 20 court fee stamp is fixed. (No fee for applicants below the poverty line.)\n\nAttached: copies of the RTI application, the first appeal and any replies received.`,
    follow: `On ${earlier} I gave an application about "${subject}".\n${v.detail.trim() ? `${v.detail.trim()}\n` : ""}I have not yet had a reply or seen any action. Please act on it soon and let me know.`,
  }[kind];
  const from = [name, addr.line, mobile ? `Mobile: ${mobile}` : null].filter(Boolean).join("\n");
  return `${to}\n\n${subj}\n\nSir/Madam,\n\n${body}\n\nDate: ${today()}\nPlace: ${addr.at}\n\nYours faithfully,\n\n\n${SIGN_MARK.en}\n${from}`;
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

type Tidy = { state: "idle" } | { state: "busy" } | { state: "done"; before: { subject: string; detail: string } } | { state: "error"; text: string };
type Pdf = "idle" | "busy" | "saved" | "error";

export function LetterMaker({ t, lang }: { t: LetterWords; lang: string }) {
  const lg = isLang(lang) ? lang : "en";
  const x = LETTER_EXTRA[lg];
  const pw = PHONE_WORDS[lg];
  const [kind, setKind] = useState<LetterKind>("complaint");
  const [l, setL] = useState<LetterLang>(lang === "mr" || lang === "hi" ? "mr" : "en");
  const [v, setV] = useState<Filled>({ name: "", place: "", subject: "", detail: "", earlier: "", period: "", appealDate: "" });
  const [phone, setPhone] = useState({ iso: "IN", number: "" });
  const [phoneSeen, setPhoneSeen] = useState(false);
  const [where, setWhere] = useState<Where>(START);
  const [places, setPlaces] = useState<Places | "loading" | "failed" | null>(null);
  const [sign, setSign] = useState<string | null>(null);
  const [signing, setSigning] = useState(false);
  const [copied, setCopied] = useState(false);
  const [tidy, setTidy] = useState<Tidy>({ state: "idle" });
  const [pdf, setPdf] = useState<Pdf>("idle");
  const [canSend, setCanSend] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const signBtn = useRef<HTMLButtonElement>(null);
  const focusSign = useRef(false);
  /** the last PDF made, kept in memory only, so a second tap shares it at once */
  const made = useRef<{ key: string; file: File } | null>(null);
  const uid = useId();
  const loaded = places && typeof places === "object" ? places : null;
  const mobile = phoneLine(phone);
  const phoneBad = !!phone.number.trim() && !cleanPhone(phone.iso, phone.number);
  const addr = useMemo(() => addressOf(l, v.place, where, loaded), [l, v.place, where, loaded]);
  const text = useMemo(() => letter(kind, l, v, addr, mobile), [kind, l, v, addr, mobile]);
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
    if (k === "subject" || k === "detail") setTidy((y) => (y.state === "busy" ? y : { state: "idle" }));
    setV((y) => ({ ...y, [k]: e.target.value }));
  };
  const put = (patch: Partial<Where>) => {
    changed();
    setWhere((w) => ({ ...w, ...patch }));
  };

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

  /** Only the subject and the details go, to be put right in the letter's language. */
  async function tidyWords() {
    const before = { subject: v.subject, detail: v.detail };
    if (!before.subject.trim() && !before.detail.trim()) return;
    setTidy({ state: "busy" });
    try {
      const res = await fetch("/api/letter", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ subject: before.subject, detail: before.detail, to: l }),
      });
      if (res.status === 429) return setTidy({ state: "error", text: m.tidy.busyLimit });
      const out = (await res.json().catch(() => null)) as { subject?: string; detail?: string } | null;
      if (!res.ok || !out || typeof out.subject !== "string") return setTidy({ state: "error", text: m.tidy.failed });
      setV((y) => ({ ...y, subject: out.subject ?? y.subject, detail: typeof out.detail === "string" && before.detail.trim() ? out.detail : y.detail }));
      changed();
      setTidy({ state: "done", before });
    } catch {
      setTidy({ state: "error", text: m.tidy.failed });
    }
  }

  /** The letter as an A4 PDF, made on this phone: saved to its downloads, or handed to WhatsApp or email. */
  async function makePdf(how: "save" | "send") {
    setPdf("busy");
    try {
      const key = `${text}\u0000${sign ?? ""}`;
      let file = made.current?.key === key ? made.current.file : null;
      if (!file) {
        const { letterPdf } = await import("@/lib/letter-pdf");
        const blob = await letterPdf({ text, signMark: SIGN_MARK[l], sign, font: letterFont(l) });
        file = new File([blob], pdfName(), { type: "application/pdf" });
        made.current = { key, file };
      }
      if (how === "send" && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: t.letterTitle });
          setPdf("idle");
          return;
        } catch (e) {
          // closed without sending: nothing more to do; any other trouble: save it instead
          if (e instanceof DOMException && e.name === "AbortError") return setPdf("idle");
        }
      }
      download(file);
      setPdf("saved");
    } catch {
      setPdf("error");
    }
  }

  const india = where.country === "IN";
  const stateRow = loaded?.INDIA_STATES.find((r) => r[0] === where.state);
  const districtRow = stateRow?.[2].find((r) => r[0] === where.district);
  const talukas = loaded ? loaded.subdistrictsOf(districtRow) : [];
  const withMr = (name: string) => (loaded && (lg === "mr" || lg === "hi") && where.state === "Maharashtra" && loaded.MR_NAMES[name] ? `${name} · ${loaded.MR_NAMES[name]}` : name);

  return (
    <div className={s.maker} ref={box}>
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
            onClick={() => {
              setL(y);
              setTidy((z) => (z.state === "busy" ? z : { state: "idle" }));
            }}
          >
            {y === "mr" ? "मराठी" : "English"}
          </button>
        ))}
      </div>

      <div className={s.fields}>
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
                    <select value={where.state} onChange={(e) => put({ state: e.target.value, district: "", taluka: "", talukaText: "" })}>
                      {loaded.INDIA_STATES.map((r) => (
                        <option key={r[0]} value={r[0]}>
                          {r[0] === "Maharashtra" && (lg === "mr" || lg === "hi") ? `${r[0]} · ${loaded.MR_NAMES[r[0]]}` : r[0]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className={s.field}>
                    <span>{x.district}</span>
                    <select value={where.district} onChange={(e) => put({ district: e.target.value, taluka: "", talukaText: "" })}>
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
                      <select value={where.taluka} onChange={(e) => put({ taluka: e.target.value, talukaText: e.target.value === OTHER ? where.talukaText : "" })}>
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
          <input value={v.subject} onChange={set("subject")} maxLength={100} placeholder={t.f.subjectPh} />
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
          <textarea value={v.detail} onChange={set("detail")} maxLength={1200} rows={4} placeholder={appeal ? m.f.whyPh : t.f.detailPh} />
        </label>
      </div>

      <div className={s.tidy}>
        <button
          type="button"
          className={s.tidyBtn}
          onClick={tidyWords}
          disabled={tidy.state === "busy" || (!v.subject.trim() && !v.detail.trim())}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4" />
          </svg>
          {tidy.state === "busy" ? m.tidy.busy : l === "mr" ? m.tidy.mr : m.tidy.en}
        </button>
        {tidy.state === "done" && (
          <button
            type="button"
            className={s.undo}
            onClick={() => {
              const b = tidy.before;
              setV((y) => ({ ...y, subject: b.subject, detail: b.detail }));
              setTidy({ state: "idle" });
            }}
          >
            {m.tidy.undo}
          </button>
        )}
        <p className={s.tidySays} role="status" aria-live="polite">
          {tidy.state === "done" ? m.tidy.done : tidy.state === "error" ? tidy.text : m.tidy.sends}
        </p>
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
      <div className={s.actions}>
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
          <button type="button" className={s.secondary} onClick={() => makePdf("send")} disabled={pdf === "busy"}>
            {x.sendPdf}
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
