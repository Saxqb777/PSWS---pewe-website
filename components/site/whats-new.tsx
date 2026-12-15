"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { NEW_WORDS, RELEASE, STEPS } from "@/lib/whats-new";
import type { Lang } from "@/lib/lang";
import { PlaceIcon } from "./place-icon";
import s from "./whats-new.module.css";

const SEEN = "pewe_whats_new";
const TOUR = "pewe_tour";

/** Pages where nothing pops up: the office, sign-in, forms being filled, the 3D village. */
const QUIET = /^\/(erp|login|enter|kyc|mom|minutes|vote|meet|request|give|board\/send|card|c|village|api|__no-such-page)(\/|$)/;

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {}
};
const tourAt = (): number | null => {
  try {
    const t = JSON.parse(read(TOUR) ?? "null") as { r: string; i: number } | null;
    return t && t.r === RELEASE && t.i >= 0 && t.i < STEPS.length ? t.i : null;
  } catch {
    return null;
  }
};

// Read once, as the page first loads and before anything on it writes to the phone:
// has this phone been here before? A first visit gets no "what's new".
let returning = false;
let willShow = false;
if (typeof window !== "undefined") {
  try {
    // the front page's intro writes its own note before this runs, and a ?lang= link sets the language
    // cookie on the way in: neither alone is an earlier visit
    returning = Object.keys(localStorage).some((k) => /^(pewe|psws)/.test(k) && k !== "pewe:intro") || (/(?:^|; )psws_lang=/.test(document.cookie) && !/[?&]lang=/.test(location.search));
    willShow = (returning && read(SEEN) !== RELEASE && !QUIET.test(location.pathname)) || tourAt() !== null;
    // the list or the tour, not the welcome note as well
    if (willShow) sessionStorage.setItem("pewe:toasted", "1");
  } catch {}
}

const LANG_OF: Record<string, Lang> = { en: "en", "hi-Latn": "hn", hi: "hi", mr: "mr", ur: "ur", ar: "ar" };

/**
 * After an update, once on each phone that has been here before: a short
 * list of what is new, and a tour that goes to each new thing in turn, a
 * ring around it and a few words beside it. Later keeps it under the bell
 * ("See what's new"), which opens the list again at any time.
 */
export function WhatsNew() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<number | null>(null);
  const [box, setBox] = useState<DOMRect | null>(null);
  const [moving, setMoving] = useState(false);
  const target = useRef<HTMLElement | null>(null);
  const showBtn = useRef<HTMLButtonElement>(null);

  // the page's own language, as the server set it
  useEffect(() => {
    const pick = () => setLang(LANG_OF[document.documentElement.lang] ?? "en");
    pick();
    const mo = new MutationObserver(pick);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    return () => mo.disconnect();
  }, []);

  // the list after an update, a tour already under way, or the bell asking for it
  useEffect(() => {
    const at = tourAt();
    if (at !== null) setStep(at);
    else if (read(SEEN) !== RELEASE) {
      if (!returning) write(SEEN, RELEASE);
      else if (willShow) {
        const id = window.setTimeout(() => setOpen(true), 900);
        return () => window.clearTimeout(id);
      }
    }
  }, []);
  useEffect(() => {
    const ask = () => setOpen(true);
    window.addEventListener("pewe:whats-new", ask);
    return () => window.removeEventListener("pewe:whats-new", ask);
  }, []);

  // the list holds the page still while it is open
  useEffect(() => {
    if (!open) return;
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    showBtn.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && later();
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = was;
      window.removeEventListener("keydown", key);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const goTo = useCallback(
    (i: number) => {
      write(TOUR, JSON.stringify({ r: RELEASE, i }));
      setStep(i);
      setBox(null);
      target.current = null;
      if (window.location.pathname !== STEPS[i].href) {
        setMoving(true);
        router.push(STEPS[i].href);
      }
    },
    [router],
  );

  const later = () => {
    write(SEEN, RELEASE);
    setOpen(false);
  };
  const start = () => {
    write(SEEN, RELEASE);
    setOpen(false);
    goTo(0);
  };
  const end = () => {
    write(TOUR, null);
    write(SEEN, RELEASE);
    setStep(null);
    setBox(null);
    target.current = null;
  };

  // on the step's page: find the new thing, bring it into view and ring it
  useEffect(() => {
    if (step === null) return;
    const st = STEPS[step];
    if (pathname !== st.href) return;
    setMoving(false);
    let tries = 0;
    let found: HTMLElement | null = null;
    const look = window.setInterval(() => {
      tries++;
      found =
        st.targets
          .map((q) => document.querySelector<HTMLElement>(q))
          .find((el) => !!el && el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0) ?? null;
      if (!found && tries < 40) return;
      window.clearInterval(look);
      target.current = found;
      if (!found) return setBox(null);
      const r = found.getBoundingClientRect();
      // a straight jump, so the ring is drawn where the new thing really is, on any phone
      if (getComputedStyle(found).position !== "fixed") {
        const bar = document.querySelector<HTMLElement>("[class*='nav-module__'][class*='__top']")?.getBoundingClientRect().height ?? 64;
        window.scrollTo({ top: Math.max(0, r.top + window.scrollY - bar - 18), behavior: "instant" });
      }
      const el = found;
      const measure = () => setBox(el.getBoundingClientRect());
      measure();
      // and again once the page has settled (pictures and late parts can move it)
      timers.push(window.setTimeout(measure, 400), window.setTimeout(measure, 1200));
    }, 150);
    const timers: number[] = [];
    return () => {
      window.clearInterval(look);
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [step, pathname]);

  // the ring follows the new thing as the page scrolls or turns
  useLayoutEffect(() => {
    if (step === null) return;
    let raf = 0;
    const follow = () => {
      raf = 0;
      if (target.current) setBox(target.current.getBoundingClientRect());
    };
    const ask = () => {
      if (!raf) raf = requestAnimationFrame(follow);
    };
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [step]);

  if (QUIET.test(pathname) && step === null && !open) return null;
  const w = NEW_WORDS[lang];
  const say = { lang: lang === "hn" ? "hi-Latn" : lang, dir: lang === "ur" || lang === "ar" ? ("rtl" as const) : undefined };

  if (open) {
    return (
      <div className={s.shade} onClick={(e) => e.target === e.currentTarget && later()}>
        <div className={s.sheet} role="dialog" aria-modal="true" aria-labelledby="whats-new-title" {...say}>
          <button type="button" className={s.x} aria-label={w.later} onClick={later}>
            ×
          </button>
          <p className={s.eyebrow}>{w.eyebrow}</p>
          <h2 id="whats-new-title" className={s.title}>
            {w.title}
          </h2>
          <p className={s.lead}>{w.lead}</p>
          <ol className={s.list}>
            {STEPS.map((st) => (
              <li key={st.id}>
                <span className={s.icon} aria-hidden="true">
                  <PlaceIcon name={st.icon} size={20} />
                </span>
                <span>
                  <b>{st.t[lang].title}</b>
                  <small>{st.t[lang].line}</small>
                </span>
              </li>
            ))}
          </ol>
          <div className={s.actions}>
            <button ref={showBtn} type="button" className={s.primary} onClick={start}>
              {w.show}
            </button>
            <button type="button" className={s.quiet} onClick={later}>
              {w.later}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === null || moving) return null;
  const st = STEPS[step];
  const here = pathname === st.href;
  const last = step === STEPS.length - 1;
  // the note sits away from the ring: at the top when a small new thing is low on the screen;
  // under a tall one, so its heading stays in sight
  const low = !!box && box.height < window.innerHeight * 0.5 && box.top + box.height / 2 > window.innerHeight * 0.55;
  const pad = 8;
  return (
    <>
      {here && box && (
        <div
          className={s.ring}
          aria-hidden="true"
          style={{ top: box.top - pad, left: box.left - pad, width: box.width + pad * 2, height: box.height + pad * 2 }}
        />
      )}
      {here && !box && <div className={s.dim} aria-hidden="true" />}
      <div className={`${s.card} ${low ? s.cardTop : ""}`} role="dialog" aria-live="polite" aria-labelledby="tour-title" {...say}>
        <p className={s.count}>
          <span className={s.cardIcon} aria-hidden="true">
            <PlaceIcon name={st.icon} size={16} />
          </span>
          {w.step(step + 1, STEPS.length)}
        </p>
        <h2 id="tour-title" className={s.cardTitle}>
          {st.t[lang].title}
        </h2>
        <p className={s.note}>{st.t[lang].note}</p>
        <div className={s.cardActions}>
          <button type="button" className={s.quiet} onClick={end}>
            {w.end}
          </button>
          {!here ? (
            <button type="button" className={s.primary} onClick={() => goTo(step)}>
              {w.go} <span className="fwd" aria-hidden="true">→</span>
            </button>
          ) : last ? (
            <button type="button" className={s.primary} onClick={end}>
              {w.done}
            </button>
          ) : (
            <button type="button" className={s.primary} onClick={() => goTo(step + 1)}>
              {w.next} <span className="fwd" aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    </>
  );
}
