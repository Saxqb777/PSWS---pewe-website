"use client";

import { useEffect, useRef, useState } from "react";
import { GREETING, GREETINGS } from "@/lib/site";
import g from "./greeting.module.css";

type Choice = keyof typeof GREETINGS;
const KEY = "psws-greeting";
const MESSAGE = /^(https:\/\/wa\.me\/|https:\/\/api\.whatsapp\.com\/send|whatsapp:\/\/send|sms:)/i;

const WORDS: Record<string, { title: string; line: string; change: string }> = {
  en: { title: "Start your messages with", line: "Chosen once, kept on this phone. You can change it at the bottom of any page.", change: "Message greeting" },
  hn: { title: "Message kis salaam se shuru ho", line: "Ek baar chuniye, is phone mein yaad rahega. Kisi bhi page ke neeche badal sakte hain.", change: "Message ka salaam" },
  hi: { title: "संदेश किस अभिवादन से शुरू हो", line: "एक बार चुनिए, इस फ़ोन में याद रहेगा। किसी भी पेज के नीचे बदल सकते हैं।", change: "संदेश का अभिवादन" },
  mr: { title: "संदेश कोणत्या अभिवादनाने सुरू व्हावा", line: "एकदा निवडा, या फोनमध्ये लक्षात राहील. कोणत्याही पानाच्या खाली बदलता येईल.", change: "संदेशाचे अभिवादन" },
  ur: { title: "پیغام کس سلام سے شروع ہو", line: "ایک بار چنیے، اس فون میں یاد رہے گا۔ کسی بھی صفحے کے نیچے بدل سکتے ہیں۔", change: "پیغام کا سلام" },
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

/** The same link with its message opening with the chosen greeting. */
function withGreeting(href: string, choice: Choice): string {
  if (choice === "hello") return href;
  try {
    const u = new URL(href);
    const key = u.searchParams.has("text") ? "text" : u.searchParams.has("body") ? "body" : null;
    if (!key) return href;
    const text = u.searchParams.get(key) ?? "";
    if (!text.startsWith(GREETING)) return href;
    u.searchParams.set(key, GREETINGS[choice] + text.slice(GREETING.length));
    // keep spaces as %20, which every app reads
    return u.toString().replace(/\+/g, "%20");
  } catch {
    return href;
  }
}

/** Does this link send a message that opens with the default greeting? */
function opensWithHello(href: string): boolean {
  if (!MESSAGE.test(href)) return false;
  try {
    const u = new URL(href);
    return (u.searchParams.get("text") ?? u.searchParams.get("body") ?? "").startsWith(GREETING);
  } catch {
    return false;
  }
}

/**
 * Every WhatsApp and SMS message from the site opens with "Hello". The first
 * time someone sends one, this asks how they greet (Assalamu alaikum,
 * Namaskar or Hello), remembers it on the phone, and puts it in that message
 * and every one after. On every page, office included.
 */
export function GreetingPicker() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pending = useRef<{ href: string; blank: boolean } | null>(null);
  const [w, setW] = useState(WORDS.en);

  useEffect(() => {
    setW(WORDS[lang()]);
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || !opensWithHello(a.href)) return;
      const choice = saved();
      if (choice) {
        a.href = withGreeting(a.href, choice);
        return;
      }
      e.preventDefault();
      pending.current = { href: a.href, blank: a.target === "_blank" };
      setW(WORDS[lang()]);
      dialog.current?.showModal();
    };
    const ask = () => {
      pending.current = null;
      setW(WORDS[lang()]);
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
        {(Object.keys(GREETINGS) as Choice[]).map((c) => (
          <button key={c} type="button" onClick={() => pick(c)} lang={c === "salam" ? "ar" : undefined}>
            {LABELS[c]}
          </button>
        ))}
      </div>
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
