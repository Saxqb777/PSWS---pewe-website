"use client";

import { useEffect, useRef, useState } from "react";
import { GREETING, GREETINGS } from "@/lib/site";
import g from "./greeting.module.css";

type Choice = keyof typeof GREETINGS;
const KEY = "psws-greeting";
/** set when someone ticks "Don't ask again": their greeting then goes on by itself */
const FIXED = "psws-greeting-fixed";
const MESSAGE = /^(https:\/\/wa\.me\/|https:\/\/api\.whatsapp\.com\/send|whatsapp:\/\/send|sms:)/i;

const WORDS: Record<string, { title: string; line: string; change: string; fixed: string; last: string }> = {
  en: { title: "Start this message with", line: "Asked before each message. Tick below to keep one greeting; change it any time at the bottom of a page.", change: "Message greeting", fixed: "Don't ask again on this phone", last: "last time" },
  hn: { title: "Message kis salaam se shuru ho", line: "Har message se pehle poochha jaata hai. Ek hi rakhna ho to neeche tick kariye; kisi bhi page ke neeche badal sakte hain.", change: "Message ka salaam", fixed: "Is phone par phir mat poochhiye", last: "pichhli baar" },
  hi: { title: "यह संदेश किस अभिवादन से शुरू हो", line: "हर संदेश से पहले पूछा जाता है। एक ही रखना हो तो नीचे टिक कीजिए; किसी भी पेज के नीचे बदल सकते हैं।", change: "संदेश का अभिवादन", fixed: "इस फ़ोन पर फिर मत पूछिए", last: "पिछली बार" },
  mr: { title: "हा संदेश कोणत्या अभिवादनाने सुरू व्हावा", line: "प्रत्येक संदेशाआधी विचारले जाते. एकच ठेवायचे असल्यास खाली टिक करा; कोणत्याही पानाच्या खाली बदलता येईल.", change: "संदेशाचे अभिवादन", fixed: "या फोनवर पुन्हा विचारू नका", last: "मागच्या वेळी" },
  ur: { title: "یہ پیغام کس سلام سے شروع ہو", line: "ہر پیغام سے پہلے پوچھا جاتا ہے۔ ایک ہی رکھنا ہو تو نیچے ٹک کیجیے؛ کسی بھی صفحے کے نیچے بدل سکتے ہیں۔", change: "پیغام کا سلام", fixed: "اس فون پر پھر مت پوچھیے", last: "پچھلی بار" },
  ar: { title: "ابدأ هذه الرسالة بـ", line: "نسألك قبل كل رسالة. ضع علامة في الأسفل لتثبيت تحية واحدة؛ ويمكنك تغييرها متى شئت في أسفل أي صفحة.", change: "تحية الرسالة", fixed: "لا تسأل مرة أخرى على هذا الهاتف", last: "المرة السابقة" },
};

const LABELS: Record<Choice, string> = {
  salam: "السلام عليكم · Assalamu alaikum",
  namaskar: "नमस्कार · Namaskar",
  hello: "Hello",
};

function lang(): string {
  const m = document.cookie.match(/(?:^|; )psws_lang=([a-z]{2})/);
  return m && WORDS[m[1]] ? m[1] : "en";
}

function saved(): Choice | null {
  try {
    const v = localStorage.getItem(KEY);
    return v && v in GREETINGS ? (v as Choice) : null;
  } catch {
    return null;
  }
}

function fixed(): boolean {
  try {
    return localStorage.getItem(FIXED) === "1";
  } catch {
    return false;
  }
}

/** The same link with its message opening with the chosen greeting. */
function withGreeting(href: string, choice: Choice): string {
  const greet = GREETINGS[choice];
  try {
    const u = new URL(href);
    const key = /^sms:/i.test(href) ? "body" : "text";
    const text = u.searchParams.get(key) ?? u.searchParams.get(key === "text" ? "body" : "text") ?? "";
    // the default greeting is swapped; a shared message gets the greeting above it; a bare chat gets it as its first words
    const next = !text ? greet : text.startsWith(GREETING) ? greet + text.slice(GREETING.length) : text.startsWith(greet) ? text : `${greet}\n\n${text}`;
    u.searchParams.set(key, next);
    // keep spaces as %20, which every app reads
    return u.toString().replace(/\+/g, "%20");
  } catch {
    return href;
  }
}

/** Is this a WhatsApp or SMS message from the site? */
const isMessage = (href: string) => MESSAGE.test(href);

/**
 * Every WhatsApp and SMS message from the site, to a person or shared to a
 * group, first asks how to greet: Assalamu alaikum, Namaskar or Hello, the
 * last one chosen on top. One tap opens WhatsApp with it. "Don't ask again"
 * keeps that greeting and stops asking; the footer's "Message greeting"
 * asks again. On every page, office included.
 */
export function GreetingPicker() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<{ href: string; blank: boolean } | null>(null);
  const [w, setW] = useState(WORDS.en);
  const [last, setLast] = useState<Choice | null>(null);
  const [keep, setKeep] = useState(false);

  useEffect(() => {
    setW(WORDS[lang()]);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !isMessage(a.href)) return;
      // a page that sends its own words (the meeting's share button) is left alone
      if (a.hasAttribute("data-no-greeting")) return;
      const choice = saved();
      if (choice && fixed()) {
        a.href = withGreeting(a.href, choice);
        return;
      }
      e.preventDefault();
      pending.current = { href: a.href, blank: a.target === "_blank" };
      setW(WORDS[lang()]);
      setLast(choice);
      setKeep(false);
      dialog.current?.showModal();
    };
    const ask = () => {
      pending.current = null;
      setW(WORDS[lang()]);
      setLast(saved());
      setKeep(fixed());
      dialog.current?.showModal();
    };
    document.addEventListener("click", onClick, true);
    window.addEventListener("psws:greeting", ask);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("psws:greeting", ask);
    };
  }, []);

  const pick = (c: Choice) => {
    try {
      localStorage.setItem(KEY, c);
      if (keep) localStorage.setItem(FIXED, "1");
      else localStorage.removeItem(FIXED);
    } catch {
      // not kept, but this message still goes with it
    }
    dialog.current?.close();
    const p = pending.current;
    pending.current = null;
    if (!p) return;
    const href = withGreeting(p.href, c);
    if (p.blank) window.open(href, "_blank", "noopener,noreferrer");
    else window.location.href = href;
  };

  return (
    <dialog ref={dialog} className={g.dialog} aria-labelledby="greet-title" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
      <h2 id="greet-title">{w.title}</h2>
      <div className={g.choices}>
        {/* the one chosen last time first, so a single tap sends as before */}
        {(Object.keys(GREETINGS) as Choice[])
          .sort((x, y) => Number(y === last) - Number(x === last))
          .map((c) => (
            <button key={c} type="button" className={c === last ? g.last : undefined} onClick={() => pick(c)} lang={c === "salam" ? "ar" : undefined}>
              {LABELS[c]}
              {c === last && <small>{w.last}</small>}
            </button>
          ))}
      </div>
      <label className={g.keep}>
        <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
        <span>{w.fixed}</span>
      </label>
      <p>{w.line}</p>
    </dialog>
  );
}

/** "Message greeting": opens the choice again, from the footer. */
export function GreetingChange({ className }: { className?: string }) {
  const [label, setLabel] = useState(WORDS.en.change);
  useEffect(() => setLabel(WORDS[lang()].change), []);
  return (
    <button type="button" className={className} onClick={() => window.dispatchEvent(new Event("psws:greeting"))}>
      {label}
    </button>
  );
}
