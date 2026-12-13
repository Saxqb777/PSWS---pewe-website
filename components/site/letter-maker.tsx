"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LETTER_KINDS, type LetterKind, type PanchayatText } from "@/lib/i18n/panchayat";
import type { PanchayatMore } from "@/lib/i18n/panchayat-more";
import s from "./panchayat.module.css";

type LetterLang = "mr" | "en";
interface Filled {
  name: string;
  place: string;
  mobile: string;
  subject: string;
  detail: string;
  earlier: string;
  /** RTI: the years or months the information is for */
  period: string;
  /** second appeal: the date of the first appeal */
  appealDate: string;
}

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

function today(): string {
  const d = new Date();
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

/** The letter itself, in Marathi or English. Neutral words, so it fits anyone who signs it. */
function letter(kind: LetterKind, l: LetterLang, v: Filled): string {
  const name = or(v.name);
  const place = or(v.place);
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
    const who = `१. अपीलकर्त्याचे नाव: ${name}\n२. पत्ता: ${place}, पेवे, ता. गुहागर, जि. रत्नागिरी\n३. जन माहिती अधिकारी: जन माहिती अधिकारी, ग्रामपंचायत पेवे, ता. गुहागर`;
    const body = {
      complaint: `आपणास नम्रपणे कळविण्यात येते की,\n${detail}\n\nकृपया या तक्रारीची नोंद घेऊन लवकरात लवकर योग्य ती कार्यवाही करावी, ही विनंती.`,
      request: `आपणास नम्र विनंती आहे की,\n${detail}\n\nकृपया या विनंतीचा विचार करून योग्य ती कार्यवाही करावी.`,
      rti: `माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अन्वये खालील माहिती मिळावी, ही विनंती.\n\n१. अर्जदाराचे नाव: ${name}\n२. पत्ता: ${place}, पेवे, ता. गुहागर, जि. रत्नागिरी\n३. माहितीचा विषय: ${subject}\n४. कालावधी: ${period}\n५. हवी असलेली माहिती: ${detail}\n६. माहिती कशी हवी: कागदपत्रांच्या साक्षांकित प्रती (मी स्वतः घेईन)\n७. अर्ज शुल्क: ₹१० चा कोर्ट फी स्टॅम्प लावला आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही; BPL कार्डची प्रत जोडावी.)`,
      appeal1: `मी दिनांक ${earlier} रोजी ग्रामपंचायत पेवे येथील जन माहिती अधिकारी यांच्याकडे माहितीचा अधिकार अधिनियम, २००५ अंतर्गत अर्ज दिला होता. त्यावर मला समाधानकारक माहिती मिळालेली नाही, म्हणून हे प्रथम अपील करत आहे.\n\n${who}\n४. माहिती अधिकार अर्जाचा दिनांक: ${earlier}\n५. मागितलेली माहिती: ${subject}\n६. अपिलाचे कारण: ${detail}\n७. मागणी: मागितलेली माहिती लवकरात लवकर देण्याचे आदेश जन माहिती अधिकारी यांना द्यावेत, ही विनंती.\n८. अपील शुल्क: ₹२० चा कोर्ट फी स्टॅम्प लावला आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही.)\n\nसोबत: माहिती अधिकार अर्जाची प्रत आणि मिळालेल्या उत्तराची प्रत (असल्यास).`,
      appeal2: `माहितीचा अधिकार अधिनियम, २००५ अंतर्गत मी केलेल्या अर्जावर आणि प्रथम अपिलावर मला माहिती मिळालेली नाही, म्हणून हे द्वितीय अपील करत आहे.\n\n${who}\n४. प्रथम अपिलीय अधिकारी: प्रथम अपिलीय अधिकारी, पंचायत समिती गुहागर\n५. माहिती अधिकार अर्जाचा दिनांक: ${earlier}\n६. प्रथम अपिलाचा दिनांक: ${appealDate}\n७. मागितलेली माहिती: ${subject}\n८. द्वितीय अपिलाचे कारण: ${detail}\n९. मागणी: मागितलेली माहिती देण्याचे आदेश द्यावेत, आणि अधिनियमाच्या कलम २० अन्वये योग्य ती कार्यवाही करावी, ही विनंती.\n१०. अपील शुल्क: ₹२० चा कोर्ट फी स्टॅम्प लावला आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही.)\n\nसोबत: माहिती अधिकार अर्ज, प्रथम अपील आणि मिळालेल्या उत्तरांच्या प्रती.`,
      follow: `मी दिनांक ${earlier} रोजी "${subject}" या विषयावर अर्ज दिला होता.\n${v.detail.trim() ? `${v.detail.trim()}\n` : ""}अद्याप त्यावर कार्यवाही झालेली नाही किंवा उत्तर मिळालेले नाही. कृपया लवकरात लवकर कार्यवाही करून कळवावे, ही विनंती.`,
    }[kind];
    const from = [name, `${place}, पेवे, ता. गुहागर`, v.mobile.trim() ? `मोबाइल: ${v.mobile.trim()}` : null].filter(Boolean).join("\n");
    return `${to}\n\n${subj}\n\nमहोदय,\n\n${body}\n\nदिनांक: ${today()}\nठिकाण: पेवे\n\nआपला/आपली विश्वासू,\n\n\n(सही)\n${from}`;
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
  const who = `1. Appellant: ${name}\n2. Address: ${place}, Pewe, Taluka Guhagar, District Ratnagiri\n3. Public Information Officer: Public Information Officer, Gram Panchayat Peve, Taluka Guhagar`;
  const body = {
    complaint: `I wish to bring the following to your notice:\n${detail}\n\nPlease register this complaint and take the right action as soon as possible.`,
    request: `I humbly request the following:\n${detail}\n\nPlease consider this request and take the right action.`,
    rti: `Under Section 6(1) of the Right to Information Act, 2005, please give me the following information.\n\n1. Name: ${name}\n2. Address: ${place}, Pewe, Taluka Guhagar, District Ratnagiri\n3. Subject: ${subject}\n4. Period: ${period}\n5. Information needed: ${detail}\n6. How I want it: certified copies of the papers (I will collect them)\n7. Fee: a Rs 10 court fee stamp is fixed. (No fee for applicants below the poverty line; a copy of the BPL card is attached.)`,
    appeal1: `On ${earlier} I applied under the Right to Information Act, 2005 to the Public Information Officer, Gram Panchayat Peve. I have not received the information properly, so I make this first appeal.\n\n${who}\n4. Date of the RTI application: ${earlier}\n5. Information asked for: ${subject}\n6. Why I appeal: ${detail}\n7. What I ask: please direct the Public Information Officer to give the information asked for, without delay.\n8. Appeal fee: a Rs 20 court fee stamp is fixed. (No fee for applicants below the poverty line.)\n\nAttached: a copy of my RTI application and of any reply I received.`,
    appeal2: `I have not received the information asked for under the Right to Information Act, 2005, after my application and my first appeal, so I make this second appeal.\n\n${who}\n4. First Appellate Authority: First Appellate Authority, Panchayat Samiti Guhagar\n5. Date of the RTI application: ${earlier}\n6. Date of the first appeal: ${appealDate}\n7. Information asked for: ${subject}\n8. Why I appeal: ${detail}\n9. What I ask: please order that the information be given, and take action under Section 20 of the Act.\n10. Appeal fee: a Rs 20 court fee stamp is fixed. (No fee for applicants below the poverty line.)\n\nAttached: copies of the RTI application, the first appeal and any replies received.`,
    follow: `On ${earlier} I gave an application about "${subject}".\n${v.detail.trim() ? `${v.detail.trim()}\n` : ""}I have not yet had a reply or seen any action. Please act on it soon and let me know.`,
  }[kind];
  const from = [name, `${place}, Pewe, Taluka Guhagar`, v.mobile.trim() ? `Mobile: ${v.mobile.trim()}` : null].filter(Boolean).join("\n");
  return `${to}\n\n${subj}\n\nSir/Madam,\n\n${body}\n\nDate: ${today()}\nPlace: Pewe\n\nYours faithfully,\n\n\n(Signature)\n${from}`;
}

/** Print only the letter: a plain page of its own, so the site around it is not printed. */
function printLetter(text: string, l: LetterLang) {
  const esc = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const html = `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><title>Letter</title><style>@page{size:A4;margin:22mm}body{margin:0;font:16px/1.6 "Noto Sans Devanagari","Mukta",system-ui,sans-serif;color:#000}pre{white-space:pre-wrap;font:inherit;margin:0}</style></head><body><pre>${esc}</pre><script>window.onload=function(){window.print()}</script></body></html>`;
  const w = window.open("", "_blank");
  if (!w) return window.print();
  w.document.open();
  w.document.write(html);
  w.document.close();
}

/** Ready letters to the Gram Panchayat, made on the phone. The name, wadi and mobile are never sent or kept. */
export type LetterWords = Pick<PanchayatText, "letterTitle" | "letterLang" | "kind" | "f" | "optional" | "copy" | "copied" | "print"> & {
  more: Pick<PanchayatMore, "kind" | "f" | "tidy" | "privateLine">;
};

type Tidy = { state: "idle" } | { state: "busy" } | { state: "done"; before: { subject: string; detail: string } } | { state: "error"; text: string };

export function LetterMaker({ t, lang }: { t: LetterWords; lang: string }) {
  const [kind, setKind] = useState<LetterKind>("complaint");
  const [l, setL] = useState<LetterLang>(lang === "mr" || lang === "hi" ? "mr" : "en");
  const [v, setV] = useState<Filled>({ name: "", place: "", mobile: "", subject: "", detail: "", earlier: "", period: "", appealDate: "" });
  const [copied, setCopied] = useState(false);
  const [tidy, setTidy] = useState<Tidy>({ state: "idle" });
  const box = useRef<HTMLDivElement>(null);
  const text = useMemo(() => letter(kind, l, v), [kind, l, v]);
  const m = t.more;
  const kindName = (k: LetterKind) => (k === "appeal1" || k === "appeal2" ? m.kind[k] : t.kind[k]);
  const appeal = kind === "appeal1" || kind === "appeal2";
  const set = (k: keyof Filled) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCopied(false);
    if (k === "subject" || k === "detail") setTidy((x) => (x.state === "busy" ? x : { state: "idle" }));
    setV((x) => ({ ...x, [k]: e.target.value }));
  };

  // the wadi finder and the RTI steps open a letter here
  useEffect(() => {
    const on = (e: Event) => {
      const ask = (e as CustomEvent<LetterAsk>).detail ?? {};
      if (ask.kind) setKind(ask.kind);
      if (ask.place) setV((x) => ({ ...x, place: ask.place! }));
      setCopied(false);
      box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(LETTER_EVENT, on);
    return () => window.removeEventListener(LETTER_EVENT, on);
  }, []);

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
      setV((x) => ({ ...x, subject: out.subject ?? x.subject, detail: typeof out.detail === "string" && before.detail.trim() ? out.detail : x.detail }));
      setCopied(false);
      setTidy({ state: "done", before });
    } catch {
      setTidy({ state: "error", text: m.tidy.failed });
    }
  }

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
        {(["mr", "en"] as const).map((x) => (
          <button
            key={x}
            type="button"
            role="radio"
            aria-checked={l === x}
            className={s.langBtn}
            onClick={() => {
              setL(x);
              setTidy((y) => (y.state === "busy" ? y : { state: "idle" }));
            }}
          >
            {x === "mr" ? "मराठी" : "English"}
          </button>
        ))}
      </div>

      <div className={s.fields}>
        <label className={s.field}>
          <span>{t.f.name}</span>
          <input value={v.name} onChange={set("name")} maxLength={60} autoComplete="name" />
        </label>
        <label className={s.field}>
          <span>{t.f.place}</span>
          <input value={v.place} onChange={set("place")} maxLength={80} placeholder={t.f.placePh} />
        </label>
        <label className={s.field}>
          <span>
            {t.f.mobile} <small>· {t.optional}</small>
          </span>
          <input value={v.mobile} onChange={set("mobile")} maxLength={15} inputMode="tel" autoComplete="tel" />
        </label>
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
              setV((x) => ({ ...x, subject: b.subject, detail: b.detail }));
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

      <pre className={s.letter} lang={l} dir="ltr" aria-live="polite">
        {text}
      </pre>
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
        <button type="button" className={s.secondary} onClick={() => printLetter(text, l)}>
          {t.print}
        </button>
      </div>
      <p className={s.private}>{m.privateLine}</p>
    </div>
  );
}
