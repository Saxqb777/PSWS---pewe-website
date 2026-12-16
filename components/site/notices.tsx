"use client";

import { Go } from "@/components/site/go";
import { NEW_WORDS } from "@/lib/whats-new";
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/lang";
import { HTML_LANG, RTL } from "@/lib/lang";
import type { Highlight } from "@/lib/erp/notices";
import { PEWE_ONLY } from "@/lib/i18n/pewe-only";
import n from "./notices.module.css";

/** `deathLine`: a death is told without the name; the notice is on the board. */
const WORDS: Record<Lang, { bell: string; none: string; welcome: string; urgent: string; death: string; post: string; message: string; close: string; deathLine: string }> = {
  en: { bell: "What's new", none: "Nothing new in the last three days.", welcome: "Welcome to Pewe.", urgent: "Urgent", death: "Death", post: "New on the board", message: "From the Society", close: "Close", deathLine: "A death notice is on the board." },
  hn: { bell: "Naya kya hai", none: "Pichhle teen din mein kuch naya nahin.", welcome: "Pewe mein aapka swagat hai.", urgent: "Zaroori", death: "Inteqal", post: "Board par naya", message: "Society se", close: "Band", deathLine: "Board par inteqal ki khabar hai." },
  hi: { bell: "नया क्या है", none: "पिछले तीन दिन में कुछ नया नहीं।", welcome: "पेवे में आपका स्वागत है।", urgent: "ज़रूरी", death: "इंतक़ाल", post: "बोर्ड पर नया", message: "सोसाइटी से", close: "बंद", deathLine: "बोर्ड पर इंतक़ाल की सूचना है।" },
  mr: { bell: "नवीन काय", none: "मागील तीन दिवसांत काही नवे नाही.", welcome: "पेवेत आपले स्वागत आहे.", urgent: "तातडीचे", death: "निधन", post: "फलकावर नवे", message: "संस्थेकडून", close: "बंद", deathLine: "बोर्डवर निधनाची सूचना आहे." },
  ur: { bell: "نیا کیا ہے", none: "پچھلے تین دن میں کچھ نیا نہیں۔", welcome: "پیوے میں آپ کا خیر مقدم ہے۔", urgent: "ضروری", death: "انتقال", post: "بورڈ پر نیا", message: "سوسائٹی سے", close: "بند", deathLine: "بورڈ پر انتقال کی اطلاع ہے۔" },
  ar: { bell: "ما الجديد", none: "لا جديد في الأيام الثلاثة الأخيرة.", welcome: "أهلًا بك في بيوي.", urgent: "عاجل", death: "وفاة", post: "جديد على لوحة الإعلانات", message: "من الجمعية", close: "إغلاق", deathLine: "على لوحة الإعلانات إعلان وفاة." },
};

/** The welcome opens with the greeting this phone chose for its messages (components/site/greeting); Hello until then. */
const GREET: Record<"salam" | "namaskar" | "hello", Record<Lang, string>> = {
  salam: { en: "Assalamu Alaikum", hn: "Assalamu Alaikum", hi: "अस्सलामु अलैकुम", mr: "अस्सलामु अलैकुम", ur: "السلام علیکم", ar: "السلام عليكم" },
  namaskar: { en: "Namaskar", hn: "Namaskar", hi: "नमस्कार", mr: "नमस्कार", ur: "نمسکار", ar: "نمسكار" },
  hello: { en: "Hello", hn: "Hello", hi: "नमस्कार", mr: "नमस्कार", ur: "آداب", ar: "مرحبًا" },
};

const read = (k: string) => {
  try {
    return window.localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    window.localStorage.setItem(k, v);
  } catch {
    // private window: it simply shows again next time
  }
};

const tagsOf = (w: (typeof WORDS)[Lang]): Record<Highlight["kind"], string> => ({ urgent: w.urgent, message: w.message, death: w.death, post: w.post, locked: w.post });
/**
 * What a notice says: a death never with the name, only that its notice is on
 * the board; members' notices, to anyone not signed in, only how many.
 */
const textOf = (x: Highlight, w: (typeof WORDS)[Lang], lang: Lang) =>
  x.kind === "death" ? w.deathLine : x.kind === "locked" ? `${PEWE_ONLY[lang].fresh(Number(x.text))} · ${PEWE_ONLY[lang].read}` : x.text;

/** The bell in the top bar: how many are new to this phone, and the list. */
export function NoticeBell({ items, lang }: { items: Highlight[]; lang: Lang }) {
  const w = WORDS[lang];
  const [open, setOpen] = useState(false);
  const [unseen, setUnseen] = useState(0);
  // where the list opens: just under the bell, wherever the top bar is at that moment
  const [at, setAt] = useState<{ top: number; end: number } | null>(null);
  const bell = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const seen = new Set((read("pewe:bell-seen") ?? "").split(",").filter(Boolean));
    setUnseen(items.filter((x) => !seen.has(x.id)).length);
  }, [items]);
  // it closes on Escape, on a tap anywhere else, and when the page is turned sideways
  useEffect(() => {
    if (!open) return;
    const ac = new AbortController();
    const shut = (focus: boolean) => {
      setOpen(false);
      if (focus) bell.current?.focus();
    };
    document.addEventListener("keydown", (e) => e.key === "Escape" && shut(true), { signal: ac.signal });
    document.addEventListener(
      "pointerdown",
      (e) => {
        const t = e.target as Node;
        if (!panel.current?.contains(t) && !bell.current?.contains(t)) shut(false);
      },
      { signal: ac.signal },
    );
    window.addEventListener("resize", () => shut(false), { signal: ac.signal });
    panel.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    return () => ac.abort();
  }, [open]);
  const toggle = () => {
    const r = bell.current?.getBoundingClientRect();
    const rtl = RTL[lang];
    if (r) setAt({ top: Math.round(r.bottom + 10), end: Math.max(12, Math.round(rtl ? r.left : window.innerWidth - r.right)) });
    setOpen((o) => !o);
    write("pewe:bell-seen", items.map((x) => x.id).join(","));
    setUnseen(0);
  };
  const tags = tagsOf(w);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      <button ref={bell} type="button" className={n.bell} onClick={toggle} aria-expanded={open} aria-haspopup="dialog">
        <span className={n.sr}>
          {w.bell}
          {unseen > 0 ? ` (${unseen})` : ""}{" "}
        </span>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16ZM10 20a2 2 0 0 0 4 0" />
        </svg>
        {unseen > 0 && (
          <span className={n.count} aria-hidden="true">
            {unseen}
          </span>
        )}
      </button>
      {open && (
        <div
          ref={panel}
          className={n.panel}
          role="dialog"
          aria-label={w.bell}
          style={at ? { top: at.top, insetInlineEnd: at.end, maxHeight: `calc(100dvh - ${at.top + 100}px)` } : undefined}
          {...say}
        >
          <div className={n.panelHead}>
            <b>{w.bell}</b>
            <button type="button" onClick={() => setOpen(false)} aria-label={w.close} title={w.close}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {items.length ? (
            <ul>
              {items.map((x) => (
                <li key={x.id} className={x.kind === "urgent" ? n.itemUrgent : x.kind === "death" ? n.itemDeath : ""}>
                  <Go href={x.href} onClick={() => setOpen(false)}>
                    <small>{tags[x.kind]}</small>
                    <span dir="auto">{textOf(x, w, lang)}</span>
                  </Go>
                </li>
              ))}
            </ul>
          ) : (
            <p className={n.none}>{w.none}</p>
          )}
          {/* the list of what is new on the site after the last update, and its tour */}
          <button
            type="button"
            className={n.newOnSite}
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new Event("pewe:whats-new"));
            }}
          >
            <span>{NEW_WORDS[lang].bell}</span>
            <span aria-hidden="true">{RTL[lang] ? "←" : "→"}</span>
          </button>
        </div>
      )}
    </>
  );
}

/**
 * Under the top bar: an urgent message in red, gently flashing, until its
 * last day (or until closed on this phone); and for five seconds when a page
 * opens, a welcome on the first visit of the day, else the newest thing this
 * phone has not seen yet.
 *
 * `flash`: the page has its own flash strip (the front page). The urgent
 * message and the deaths are on it already, so the red bar is left out and
 * the five-second note never repeats them; `skip` names the other notices
 * the strip shows (the office's message, a news post).
 */
export function NoticeFlash({ items, lang, flash = false, skip }: { items: Highlight[]; lang: Lang; flash?: boolean; skip?: string[] }) {
  const w = WORDS[lang];
  const [toast, setToast] = useState<{ text: string; tag: string; href?: string } | null>(null);
  const [urgentClosed, setUrgentClosed] = useState(true);
  const urgent = flash ? undefined : items.find((x) => x.kind === "urgent");
  useEffect(() => {
    setUrgentClosed(!!urgent && read("pewe:urgent-closed") === urgent.id);
    // one a visit is enough: not again on every page opened after it
    try {
      if (sessionStorage.getItem("pewe:toasted")) return;
    } catch {
      // private window: shown as before
    }
    const seen = new Set((read("pewe:toast-seen") ?? "").split(",").filter(Boolean));
    // what the flash strip shows already (the office's message, a news post) is not said twice
    const first = items.find((x) => !seen.has(x.id) && !skip?.includes(x.id) && !(flash && (x.kind === "urgent" || x.kind === "death")));
    const day = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    let show: { text: string; tag: string; href?: string } | null = null;
    if (read("pewe:welcomed") !== day) {
      write("pewe:welcomed", day);
      const g = read("psws-greeting");
      const greet = GREET[g === "salam" || g === "namaskar" ? g : "hello"][lang];
      show = { text: `${greet}! ${w.welcome}`, tag: "Pewe" };
    } else if (first) {
      show = { text: textOf(first, w, lang), tag: tagsOf(w)[first.kind], href: first.href };
      seen.add(first.id);
      write("pewe:toast-seen", [...seen].slice(-40).join(","));
    }
    if (!show) return;
    try {
      sessionStorage.setItem("pewe:toasted", "1");
    } catch {
      // private window: shown as before
    }
    setToast(show);
    const id = window.setTimeout(() => setToast(null), 5000);
    return () => window.clearTimeout(id);
    // the list is the server's for this page; it does not change while the page is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  return (
    <>
      {urgent && !urgentClosed && (
        <div className={n.urgent} role="alert" {...say}>
          <b>{w.urgent}</b> <span>{urgent.text}</span>
          <button
            type="button"
            aria-label={w.close}
            onClick={() => {
              write("pewe:urgent-closed", urgent.id);
              setUrgentClosed(true);
            }}
          >
            ×
          </button>
        </div>
      )}
      {toast && (
        <Go
          className={n.toast}
          href={toast.href ?? "#"}
          onClick={(e) => !toast.href && e.preventDefault()}
          // gone when its fade ends, even on a phone too busy for the timer to be on time
          onAnimationEnd={(e) => /toastOut/.test(e.animationName) && setToast(null)}
          role="status"
          {...say}
        >
          <small>{toast.tag}</small>
          {toast.text}
        </Go>
      )}
    </>
  );
}
