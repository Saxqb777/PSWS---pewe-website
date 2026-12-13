"use client";

import { useMemo, useState } from "react";
import { LETTER_KINDS, type LetterKind, type PanchayatText } from "@/lib/i18n/panchayat";
import s from "./panchayat.module.css";

type LetterLang = "mr" | "en";
interface Filled {
  name: string;
  place: string;
  mobile: string;
  subject: string;
  detail: string;
  earlier: string;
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
  if (l === "mr") {
    const to =
      kind === "rti"
        ? "प्रति,\nजन माहिती अधिकारी,\nग्रामपंचायत पेवे,\nता. गुहागर, जि. रत्नागिरी."
        : "प्रति,\nमा. सरपंच / ग्रामसेवक,\nग्रामपंचायत पेवे,\nता. गुहागर, जि. रत्नागिरी.";
    const subj = {
      complaint: `विषय: ${subject} बाबत तक्रार.`,
      request: `विषय: ${subject} बाबत विनंती अर्ज.`,
      rti: "विषय: माहितीचा अधिकार अधिनियम, २००५ अंतर्गत माहिती मिळण्याबाबत.",
      follow: `विषय: दिनांक ${earlier} रोजीच्या अर्जाबाबत स्मरणपत्र.`,
    }[kind];
    const body = {
      complaint: `आपणास नम्रपणे कळविण्यात येते की,\n${detail}\n\nकृपया या तक्रारीची नोंद घेऊन लवकरात लवकर योग्य ती कार्यवाही करावी, ही विनंती.`,
      request: `आपणास नम्र विनंती आहे की,\n${detail}\n\nकृपया या विनंतीचा विचार करून योग्य ती कार्यवाही करावी.`,
      rti: `माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अन्वये खालील माहिती मिळावी, ही विनंती.\n\n१. अर्जदाराचे नाव: ${name}\n२. पत्ता: ${place}, पेवे, ता. गुहागर, जि. रत्नागिरी\n३. हवी असलेली माहिती: ${subject}\n   ${detail}\n४. माहिती कशी हवी: कागदपत्रांच्या साक्षांकित प्रती\n५. अर्ज शुल्क: ₹१० भरले आहे. (दारिद्र्यरेषेखालील अर्जदारांना शुल्क नाही.)`,
      follow: `मी दिनांक ${earlier} रोजी "${subject}" या विषयावर अर्ज दिला होता.\n${v.detail.trim() ? `${v.detail.trim()}\n` : ""}अद्याप त्यावर कार्यवाही झालेली नाही किंवा उत्तर मिळालेले नाही. कृपया लवकरात लवकर कार्यवाही करून कळवावे, ही विनंती.`,
    }[kind];
    const from = [name, `${place}, पेवे, ता. गुहागर`, v.mobile.trim() ? `मोबाइल: ${v.mobile.trim()}` : null].filter(Boolean).join("\n");
    return `${to}\n\n${subj}\n\nमहोदय,\n\n${body}\n\nदिनांक: ${today()}\nठिकाण: पेवे\n\nआपला/आपली विश्वासू,\n\n\n(सही)\n${from}`;
  }
  const to =
    kind === "rti"
      ? "To,\nThe Public Information Officer,\nGram Panchayat Peve,\nTaluka Guhagar, District Ratnagiri."
      : "To,\nThe Sarpanch / Gram Sevak,\nGram Panchayat Peve,\nTaluka Guhagar, District Ratnagiri.";
  const subj = {
    complaint: `Subject: Complaint about ${subject}.`,
    request: `Subject: Request about ${subject}.`,
    rti: "Subject: Application for information under the Right to Information Act, 2005.",
    follow: `Subject: Reminder about my application of ${earlier}.`,
  }[kind];
  const body = {
    complaint: `I wish to bring the following to your notice:\n${detail}\n\nPlease register this complaint and take the right action as soon as possible.`,
    request: `I humbly request the following:\n${detail}\n\nPlease consider this request and take the right action.`,
    rti: `Under Section 6(1) of the Right to Information Act, 2005, please give me the following information.\n\n1. Name: ${name}\n2. Address: ${place}, Pewe, Taluka Guhagar, District Ratnagiri\n3. Information needed: ${subject}\n   ${detail}\n4. How I want it: certified copies of the papers\n5. Fee: Rs 10 paid. (No fee for applicants below the poverty line.)`,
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

/** Ready letters to the Gram Panchayat, made on the phone. Nothing typed here is sent or kept. */
export type LetterWords = Pick<PanchayatText, "letterTitle" | "letterLang" | "kind" | "f" | "optional" | "copy" | "copied" | "print" | "privateLine">;

export function LetterMaker({ t, lang }: { t: LetterWords; lang: string }) {
  const [kind, setKind] = useState<LetterKind>("complaint");
  const [l, setL] = useState<LetterLang>(lang === "mr" || lang === "hi" ? "mr" : "en");
  const [v, setV] = useState<Filled>({ name: "", place: "", mobile: "", subject: "", detail: "", earlier: "" });
  const [copied, setCopied] = useState(false);
  const text = useMemo(() => letter(kind, l, v), [kind, l, v]);
  const set = (k: keyof Filled) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCopied(false);
    setV((x) => ({ ...x, [k]: e.target.value }));
  };

  return (
    <div className={s.maker}>
      <div className={s.kinds} role="radiogroup" aria-label={t.letterTitle}>
        {LETTER_KINDS.map((k) => (
          <button key={k} type="button" role="radio" aria-checked={kind === k} className={s.kindBtn} onClick={() => setKind(k)}>
            {t.kind[k]}
          </button>
        ))}
      </div>
      <div className={s.langRow} role="radiogroup" aria-label={t.letterLang}>
        <span>{t.letterLang}:</span>
        {(["mr", "en"] as const).map((x) => (
          <button key={x} type="button" role="radio" aria-checked={l === x} className={s.langBtn} onClick={() => setL(x)}>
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
          <span>{t.f.subject}</span>
          <input value={v.subject} onChange={set("subject")} maxLength={100} placeholder={t.f.subjectPh} />
        </label>
        {kind === "follow" && (
          <label className={s.field}>
            <span>{t.f.earlier}</span>
            <input value={v.earlier} onChange={set("earlier")} maxLength={20} placeholder="dd/mm/yyyy" />
          </label>
        )}
        <label className={`${s.field} ${s.wide}`}>
          <span>
            {t.f.detail}
            {kind === "follow" ? <small> · {t.optional}</small> : null}
          </span>
          <textarea value={v.detail} onChange={set("detail")} maxLength={1200} rows={4} placeholder={t.f.detailPh} />
        </label>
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
      <p className={s.private}>{t.privateLine}</p>
    </div>
  );
}
