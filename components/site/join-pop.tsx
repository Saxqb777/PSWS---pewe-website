"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { JOIN, type JoinItem } from "@/lib/join";
import { RELEASE } from "@/lib/whats-new";
import { JoinIcon } from "./join-band";
import s from "./join-pop.module.css";

const DAY_KEY = "pewe:join-day";
const WAIT_MS = 8000;
const SHOW_MS = 40000;

const read = (k: string): string | null => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};

// Read once, as the page first loads and before anything on it writes to the
// phone: has this phone been here before? A first visit gets no note, and the
// whole first visit counts: a second page in the same tab is still the first
// visit, so it is marked for the tab and the note waits for another day.
const FIRST_VISIT = "pewe:first-visit";
let returning = false;
if (typeof window !== "undefined") {
  try {
    // the front page's intro writes its own note before this runs, and a ?lang= link sets the language
    // cookie on the way in: neither alone is an earlier visit
    returning = Object.keys(localStorage).some((k) => /^(pewe|psws)/.test(k) && k !== "pewe:intro") || (/(?:^|; )psws_lang=/.test(document.cookie) && !/[?&]lang=/.test(location.search));
    if (sessionStorage.getItem(FIRST_VISIT)) returning = false;
    else if (!returning) sessionStorage.setItem(FIRST_VISIT, "1");
  } catch {}
}

const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** the "what's new" list or its tour has this visit: the note waits for another day */
function whatsNewUp(): boolean {
  if (read("pewe_whats_new") !== RELEASE) return true;
  try {
    const t = JSON.parse(read("pewe_tour") ?? "null") as { r?: string; i?: number } | null;
    return !!t && t.r === RELEASE && typeof t.i === "number" && t.i >= 0;
  } catch {
    return false;
  }
}

/**
 * Once a day on the front page, a few seconds after it opens: a small note
 * with one thing Pewe is doing together (the match guess while it is open,
 * else one in turn), so people know it is there. Never on a first visit,
 * never over the "what's new" list or its tour, never over anything else that
 * is open, and never while someone is typing. "Not now" puts it away for the day.
 */
export function JoinPop({ lang, item }: { lang: Lang; item: JoinItem }) {
  const [open, setOpen] = useState(false);
  const village = useRef(false);
  const w = JOIN[lang];

  useEffect(() => {
    const onIdle = (e: Event) => {
      village.current = !!(e as CustomEvent<boolean>).detail;
    };
    window.addEventListener("pewe:idle", onIdle);
    if (!returning || whatsNewUp() || read(DAY_KEY) === todayIST()) return () => window.removeEventListener("pewe:idle", onIdle);
    const id = window.setTimeout(() => {
      const busy =
        whatsNewUp() ||
        document.visibilityState !== "visible" ||
        document.body.style.overflow === "hidden" ||
        !!document.querySelector("dialog[open], [role='dialog'][aria-modal='true'], [aria-labelledby='tour-title'], [aria-labelledby='whats-new-title']") ||
        village.current ||
        (document.activeElement instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
      if (busy) return;
      try {
        localStorage.setItem(DAY_KEY, todayIST());
      } catch {
        return;
      }
      setOpen(true);
    }, WAIT_MS);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("pewe:idle", onIdle);
    };
  }, []);

  // it goes away by itself after a while, and with Escape
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => setOpen(false), SHOW_MS);
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", key);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", key);
    };
  }, [open]);

  if (!open) return null;
  const arrow = RTL[lang] ? "←" : "→";
  return (
    <dialog open className={s.pop} aria-labelledby="join-pop-title" lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined} style={{ "--edge": item.colour } as React.CSSProperties}>
      <p className={s.eyebrow}>{w.today}</p>
      <div className={s.row}>
        <span className={s.icon} aria-hidden="true">
          <JoinIcon id={item.id} size={26} />
        </span>
        <span className={s.words}>
          <b id="join-pop-title">{item.title}</b>
          <span>{item.line}</span>
        </span>
      </div>
      <div className={s.buttons}>
        <Go className={s.go} href={item.href} onClick={() => setOpen(false)}>
          {item.go} <span aria-hidden="true">{arrow}</span>
        </Go>
        <a className={s.all} href="#join" onClick={() => setOpen(false)}>
          {w.seeAll}
        </a>
        <button type="button" className={s.later} onClick={() => setOpen(false)}>
          {w.notNow}
        </button>
      </div>
    </dialog>
  );
}
