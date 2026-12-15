"use client";

import { Go } from "@/components/site/go";
import { PeweMap } from "@/components/site/pewe-map";
import { NO_JAMAAT, minutesNowIST, namazTimes, nextOfFive, ramadan, type Jamaat } from "@/lib/namaz";
import { NamazToday } from "@/components/site/namaz";
import { NAMAZ_WORDS } from "@/lib/i18n/namaz-words";
import { ContactLines, WA_HELLO, smsLink, waLink, type Contact } from "@/components/site/contact-links";
import { useCallback, useEffect, useRef, useState } from "react";
import { EMERGENCY, SOCIETY } from "@/lib/site";
import type { PeweEngine, ClockInfo } from "./engine/engine";
import { CARD_ORDER, PLACES, PLACE_BY_ID, type PlaceId } from "./places";
import { BUS_TIMES, NOTICES, THREE_HEADS, nextBuses } from "./content";
import { holidayDate, nextHolidays, todayInPewe } from "@/lib/holidays";
import { ToFill } from "./to-fill";
import { Seal } from "@/components/seal";
import styles from "./pewe.module.css";

type Phase = "loading" | "lite" | "intro" | "explore" | "tour" | "fallback";



/** When banks next shut, for the strip: "Fri 25 Dec" and "Christmas · banks shut", or today. */
function holidayPill(): { when: string; what: string } | null {
  const today = todayInPewe();
  const { bank } = nextHolidays(today);
  if (!bank) return null;
  const when = bank.date === today ? "Today" : holidayDate(bank.date).replace(/ \d{4}$/, "");
  return { when, what: bank.saturday ? "banks shut · calendar" : `${bank.name} · calendar` };
}
/** Today's date in Pewe, as "Sunday, 6 December 2026" (short: "Sun 6 Dec"), whatever the phone's own time zone. */
function dateInPewe(now = new Date(), short = false): string {
  const w = short ? "short" : "long";
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", weekday: w, day: "numeric", month: w, year: "numeric" })
      .formatToParts(now)
      .map((x) => [x.type, x.value]),
  );
  return short ? `${parts.weekday} ${parts.day} ${parts.month}` : `${parts.weekday}, ${parts.day} ${parts.month} ${parts.year}`;
}
/** Data Saver on, or a 2G connection: show the picture first and let the visitor ask for the 3D. */
function onSlowData() {
  const c = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  return !!c && (!!c.saveData || /(^|-)2g$/.test(c.effectiveType ?? ""));
}

/** The same five as every other page: nobody gets a different menu on the front page. */
const NAV = [
  { href: "#today", label: "Pewe today" },
  { href: "/request", label: "Ask for help" },
  { href: "/give", label: "Zakat & Donation" },
  { href: "/board", label: "Pewe board" },
  { href: "/news", label: "News" },
  { href: "/calendar", label: "Calendar and holidays" },
  { href: "/rates", label: "Rates: money, gold, fuel" },
  { href: "/cricket", label: "Cricket" },
  { href: "#latest", label: "Notices" },
  { href: "/about", label: "Who we are" },
  { href: "/works", label: "Our work" },
  { href: "/accounts", label: "Accounts" },
  { href: "/members", label: "Members" },
] as const;

const isPlace = (s: string | null | undefined): s is PlaceId => !!s && s in PLACE_BY_ID;

function safeGet(k: string) {
  try {
    return window.localStorage.getItem(k);
  } catch {
    return null;
  }
}
function safeSet(k: string, v: string) {
  try {
    window.localStorage.setItem(k, v);
  } catch {
    /* private mode: nothing to remember */
  }
}

function webglAvailable() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/** A Date for today in Pewe at the given minute of the day. */
function peweToday(minutes: number) {
  const ist = new Date(Date.now() + 330 * 60000);
  const midnight = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()) - 330 * 60000;
  return new Date(midnight + minutes * 60000);
}

function peweMinutesNow() {
  const ist = new Date(Date.now() + 330 * 60000);
  return ist.getUTCHours() * 60 + ist.getUTCMinutes();
}

const fmt = (m: number) => {
  const h = Math.floor(m / 60);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};

/**
 * The front page. `draft` is true on the private preview: the boxes that
 * list what the office still has to fill in show there, and nowhere else.
 */
export function PeweExperience({
  initialPlace = null,
  draft = false,
  contacts = [],
  jamaat = NO_JAMAAT,
  board = null,
  dirham = null,
  cricketToday = null,
  siteBar = false,
  hijriShift = 0,
}: {
  /** the office's Hijri switch, -1, 0 or +1 day (hijriShift() on the server) */
  hijriShift?: number;
  /** the page already has the site's own bars (the 3D village page): this one's header and menu are left out */
  siteBar?: boolean;
  /** India's match today, as "India v Australia", from the server */
  cricketToday?: string | null;
  initialPlace?: PlaceId | null;
  /** one UAE dirham in rupees today, as "₹25.33", from the server */
  dirham?: string | null;
  /** the Pewe board: how many posts are up, and the latest few, from the server */
  board?: { up: number; latest: { id: number; kind: string; when: string; title: string }[] } | null;
  draft?: boolean;
  /** the office's numbers, from the server */
  contacts?: Contact[];
  /** the jamaat times the office keeps, from the server */
  jamaat?: Jamaat;
}) {
  const heroRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<PeweEngine | null>(null);
  const activeRef = useRef<PlaceId | null>(null);

  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0.05);
  const [introGone, setIntroGone] = useState(false);
  const [active, setActive] = useState<PlaceId | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [placesOpen, setPlacesOpen] = useState(false);
  const [caption, setCaption] = useState<string | null>(null);
  const [tourP, setTourP] = useState(0);
  const [clock, setClock] = useState<ClockInfo | null>(null);
  const [timeOpen, setTimeOpen] = useState(false);
  // today in Pewe, for the strip under the village and the clock card: worked out here, refreshed each minute
  const [today, setToday] = useState<{ date: string; short: string; hijri: string; namaz: string; bus: string[]; ramadan: string; iftar: boolean; holiday: { when: string; what: string } | null } | null>(null);
  useEffect(() => {
    const tick = () => {
      const t = namazTimes();
      const minute = minutesNowIST();
      const next = nextOfFive(t, jamaat, minute);
      const buses = nextBuses(minute);
      const r = ramadan(new Date(), hijriShift);
      setToday({
        date: dateInPewe(),
        short: dateInPewe(new Date(), true),
        hijri: r.hijri,
        namaz: `${next.name} ${next.at}`,
        bus: buses.map((b) => `${b.to} ${b.time}${b.tomorrow ? ", tomorrow" : ""}`),
        ramadan: r.day ? `Day ${r.day} · Iftar ${t.maghrib}` : r.daysToGo !== null ? `In ${r.daysToGo} days` : "",
        iftar: !!r.day,
        holiday: holidayPill(),
      });
    };
    tick();
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, [jamaat, hijriShift]);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [coarse, setCoarse] = useState(false);

  // the open place lives in the address, so a copied link opens it again
  const setHash = (id: PlaceId | null) => {
    const url = new URL(window.location.href);
    url.searchParams.delete("p");
    if (!id && !isPlace(url.hash.slice(1))) return;
    window.history.replaceState(null, "", url.pathname + url.search + (id ? `#${id}` : ""));
  };

  // bring the map up the screen; on a phone the text sits above it, so go to the map itself
  const revealMap = () => {
    const phone = window.innerWidth <= 760;
    const el = phone ? stageRef.current : heroRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (Math.abs(top) > 80) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const startTour = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine) return;
    activeRef.current = null;
    setActive(null);
    setHash(null);
    setPlacesOpen(false);
    setTimeOpen(false);
    setPhase("tour");
    setTourP(0);
    safeSet("pewe:seen", "1");
    await engine.tour((line, p) => {
      setCaption(line);
      setTourP(p);
    });
    setCaption(null);
    setPhase("explore");
  }, []);

  const select = useCallback(
    (id: PlaceId) => {
      const engine = engineRef.current;
      if (!engine) return;
      if (id === "busstop") {
        void startTour();
        return;
      }
      if (phase === "tour") engine.cancelTour();
      activeRef.current = id;
      setActive(id);
      setHash(id);
      // after the places list has folded away, so the scroll lands where it should
      if (window.innerWidth <= 760) requestAnimationFrame(() => requestAnimationFrame(revealMap));
      setPlacesOpen(false);
      setCaption(null);
      setPhase("explore");
      engine.focus(id);
      void engine.flyTo(id);
    },
    [phase, startTour],
  );

  const close = useCallback(() => {
    const engine = engineRef.current;
    const was = activeRef.current;
    activeRef.current = null;
    setActive(null);
    setHash(null);
    engine?.focus(null);
    if (was === "world") void engine?.flyTo("home");
  }, []);

  const next = useCallback(() => {
    const cur = activeRef.current;
    const i = cur ? CARD_ORDER.indexOf(cur) : -1;
    select(CARD_ORDER[(i + 1) % CARD_ORDER.length]);
  }, [select]);

  const skipTour = useCallback(() => {
    engineRef.current?.cancelTour();
    setCaption(null);
    setPhase("explore");
  }, []);

  /** From the sections below: go up to the map and open a place there. */
  const selectRef = useRef(select);
  selectRef.current = select;

  // 0 until the 3D is wanted: straight away, unless the visitor is on slow or metered data
  const [go, setGo] = useState(0);

  useEffect(() => {
    setCoarse(window.matchMedia("(pointer: coarse)").matches);
    if (!webglAvailable()) {
      setPhase("fallback");
      return;
    }
    const q = new URLSearchParams(window.location.search);
    if (go === 0 && (q.get("lite") === "1" || onSlowData())) {
      setPhase("lite");
      return;
    }
    let disposed = false;
    let engine: PeweEngine | null = null;
    const lowPower =
      q.get("low") === "1" ||
      window.matchMedia("(pointer: coarse)").matches ||
      Math.min(window.innerWidth, window.innerHeight) < 700 ||
      (navigator.hardwareConcurrency ?? 8) <= 4;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timeQ = q.get("time");
    const monthQ = Number(q.get("month"));

    (async () => {
      try {
        const { createEngine } = await import("./engine/engine");
        if (disposed || !canvasRef.current || !labelsRef.current) return;
        engine = await createEngine(canvasRef.current, {
          lowPower,
          reducedMotion: reduced,
          portrait: window.innerHeight > window.innerWidth,
          labelRoot: labelsRef.current,
          labelClasses: {
            root: styles.labels,
            major: styles.major,
            minor: styles.minor,
            city: styles.city,
            region: styles.region,
            active: styles.active,
            tag: styles.tag,
            stem: styles.stem,
          },
          timeOverride:
            timeQ && /^\d{1,2}:\d{2}$/.test(timeQ)
              ? peweToday(Number(timeQ.split(":")[0]) * 60 + Number(timeQ.split(":")[1]))
              : null,
          monthOverride: monthQ >= 1 && monthQ <= 12 ? monthQ : null,
          weatherOverride: q.get("weather"),
          onSelect: (id) => selectRef.current(id),
          onClock: (c) => setClock(c),
          onProgress: (p) => setProgress(p),
        });
        if (disposed) {
          engine.dispose();
          return;
        }
        engineRef.current = engine;
        const hash = window.location.hash.slice(1);
        const deep = initialPlace ?? (isPlace(hash) ? hash : null);
        const seen = safeGet("pewe:seen");
        setIntroGone(true);
        // if the visitor starts the tour or picks a place mid-intro, the intro gives way
        if (deep === "busstop") {
          const whole = await engine.playIntro(reduced ? "none" : "short");
          if (!disposed && whole) await startTour();
        } else if (deep) {
          setPhase("explore");
          const whole = await engine.playIntro(reduced ? "none" : "short");
          if (!disposed && whole) selectRef.current(deep);
        } else {
          setPhase("intro");
          await engine.playIntro(reduced ? "none" : seen ? "short" : "full");
          safeSet("pewe:seen", "1");
          if (!disposed) setPhase((p) => (p === "intro" ? "explore" : p));
        }
      } catch (e) {
        console.error(e);
        if (!disposed) setPhase("fallback");
      }
    })();

    const onResize = () => engine?.resize();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (activeRef.current) close();
      else skipTour();
      setPlacesOpen(false);
      setTimeOpen(false);
      setMenuOpen(false);
    };
    // stop drawing the map while it is scrolled out of view
    const io = new IntersectionObserver(([entry]) => engine?.setPaused(!entry.isIntersecting), { threshold: 0.02 });
    if (heroRef.current) io.observe(heroRef.current);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      disposed = true;
      io.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      engine?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [go]);

  // keep the open place in view beside (or above) its card, and the village clear of the welcome text
  useEffect(() => {
    const engine = engineRef.current;
    const stage = stageRef.current;
    if (!engine || !stage) return;
    const place = () => {
      const s = stage.getBoundingClientRect();
      const phone = window.innerWidth <= 760;
      const card = stage.querySelector<HTMLElement>("[data-card]");
      if (card) {
        const r = card.getBoundingClientRect();
        engine.setInset(phone ? 0 : s.right - r.left, phone ? s.bottom - r.top : 0);
        return;
      }
      const copy = copyRef.current;
      if (copy && !phone && phase !== "tour") {
        const r = copy.getBoundingClientRect();
        // only when the text sits over the left of the village, not above or below it
        if (r.top < s.bottom && r.bottom > s.top && r.left - s.left < 80 && r.right < s.left + s.width * 0.6) {
          engine.setInset(-(r.right - s.left) * 0.7, 0);
          return;
        }
      }
      engine.setInset(0, 0);
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active, phase]);

  const share = async (id: PlaceId) => {
    const p = PLACE_BY_ID[id];
    const url = `${window.location.origin}/#${id}`;
    const text = `${p.title}, Pewe`;
    try {
      if (navigator.share) {
        await navigator.share({ title: text, url });
        return;
      }
    } catch {
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}: ${url}`)}`, "_blank", "noopener");
  };

  const setTime = (m: number | null) => {
    setMinutes(m);
    engineRef.current?.setTime(m === null ? null : peweToday(m));
  };

  const touring = phase === "tour";
  const place = active ? PLACE_BY_ID[active] : null;
  const lite = phase === "lite";
  // the still picture stands in for the 3D: no WebGL, or the visitor has not asked for it yet
  const fallback = phase === "fallback" || lite;

  return (
    <div className={styles.site}>
      {!siteBar && (
        <>
      <header className={styles.bar}>
        <a className={styles.barBrand} href="#top" onClick={() => setMenuOpen(false)}>
          <span className={styles.barName}>Pewe</span>
          <span className={styles.barSub}>{SOCIETY.name}</span>
        </a>
        <nav className={styles.nav} aria-label="Pages">
          {/* Ask for help and Donate are buttons beside it; the rest of the list stays in the Menu */}
          {NAV.filter((n) => !["/request", "/give", "#latest", "/calendar", "/rates", "/cricket"].includes(n.href)).map((n) => (
            <Go key={n.href} className={styles.navItem} href={n.href}>
              {n.label}
            </Go>
          ))}
          <a className={styles.navMembers} href="/erp/login">
            Sign in
          </a>
        </nav>
        <Go className={styles.barHelp} href="/request">
          Ask for help
        </Go>
        <Go className={styles.barDonate} href="/give">
          Donate
        </Go>
        <button
          type="button"
          className={styles.menuButton}
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </header>

      {menuOpen && (
        <nav className={styles.menu} aria-label="Pages">
          {NAV.map((n) => (
            <a
              key={n.href}
              className={styles.menuItem}
              href={n.href}
              onClick={() => setMenuOpen(false)}
              target={n.href.startsWith("http") ? "_blank" : undefined}
              rel={n.href.startsWith("http") ? "noopener noreferrer" : undefined}
            >
              {n.label}
            </a>
          ))}
          <a className={styles.menuItem} href="/erp/login">
            Sign in
          </a>
        </nav>
      )}
        </>
      )}

      <main id="top">
        {/* ------------------------------------------------ the village */}
        <section ref={heroRef} className={styles.hero} aria-label="Pewe in 3D">
          <div ref={stageRef} className={styles.stage}>
            {fallback ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.stageFallback}
                src="/images/hero/hero.jpg"
                alt="Pewe in the monsoon: the Community Building across the paddy"
              />
            ) : (
              <>
                <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
                <div ref={labelsRef} className={styles.labels} />
              </>
            )}

            {!fallback && (
              <button
                type="button"
                className={`${styles.plate} ${styles.clock}`}
                onClick={() => setTimeOpen((o) => !o)}
                aria-expanded={timeOpen}
                aria-label="Pewe's time and weather. Open to see Pewe at another hour."
              >
                <span className={styles.clockLabel}>
                  {clock?.live === false ? "Pewe at" : today ? `Pewe now · ${today.short}` : "Pewe now"}
                </span>
                <span className={styles.clockTime}>{clock?.time ?? "—"}</span>
                <span className={styles.clockLine}>
                  {[clock?.tempC != null ? `${clock.tempC}°` : null, clock?.label || null]
                    .filter(Boolean)
                    .join(" · ") || "Konkan coast"}
                </span>
                {today && <span className={styles.clockLine}>Next namaz · {today.namaz}</span>}
                <span className={styles.clockHint}>Change the hour</span>
              </button>
            )}

            {timeOpen && (
              <div className={`${styles.plate} ${styles.timePanel}`}>
                <p className={styles.timeTitle}>See Pewe at {fmt(minutes ?? peweMinutesNow())}</p>
                <input
                  className={styles.range}
                  type="range"
                  min={0}
                  max={1439}
                  step={5}
                  value={minutes ?? peweMinutesNow()}
                  onChange={(e) => setTime(Number(e.target.value))}
                  aria-label="Hour of the day in Pewe"
                />
                <div className={styles.rangeScale}>
                  <span>Midnight</span>
                  <span>Noon</span>
                  <span>Midnight</span>
                </div>
                <button
                  type="button"
                  className={`${styles.secondary} ${styles.liveButton}`}
                  onClick={() => {
                    setTime(null);
                    setTimeOpen(false);
                  }}
                >
                  Back to Pewe now
                </button>
              </div>
            )}

            {place && (
              <aside data-card className={`${styles.plate} ${styles.card}`} key={place.id} aria-label={place.title}>
                <button type="button" className={styles.cardClose} onClick={close} aria-label="Close">
                  ×
                </button>
                <div className={styles.cardScroll}>
                  <p className={styles.coords}>{place.coords}</p>
                  <p className={styles.cardMeta}>{place.meta}</p>
                  <h2 className={styles.cardTitle}>{place.title}</h2>
                  <p className={styles.cardBody}>{place.body}</p>
                  {place.figure && (
                    <div className={styles.cardFigure}>
                      <p className={styles.cardFigureValue}>{place.figure.value}</p>
                      <p className={styles.cardFigureLabel}>{place.figure.label}</p>
                    </div>
                  )}
                  {place.photo && (
                    <figure className={styles.cardPhoto}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={place.photo.src} alt={place.photo.alt} loading="lazy" />
                      <figcaption>{place.photo.alt}</figcaption>
                    </figure>
                  )}
                </div>
                <div className={styles.cardActions}>
                  <button type="button" className={styles.cardAction} onClick={() => void share(place.id)}>
                    Share
                  </button>
                  <button type="button" className={`${styles.cardAction} ${styles.cardActionMain}`} onClick={next}>
                    Next place →
                  </button>
                </div>
              </aside>
            )}

            {touring && (
              <>
                <button type="button" className={`${styles.secondary} ${styles.skip}`} onClick={skipTour}>
                  Skip tour
                </button>
                {caption && (
                  <div className={`${styles.plate} ${styles.caption}`} role="status" aria-live="polite">
                    <div className={styles.progress}>
                      <div className={styles.progressFill} style={{ width: `${Math.round(tourP * 100)}%` }} />
                    </div>
                    <p className={styles.captionText} key={caption}>
                      {caption}
                    </p>
                  </div>
                )}
              </>
            )}

            {!fallback && (
              <div className={`${styles.intro} ${introGone ? styles.introGone : ""}`} aria-hidden={introGone}>
                <div className={styles.introInner}>
                  <p className={styles.introWord}>Pewe</p>
                  <p className={styles.introCoords}>17.5605° N · 73.2422° E</p>
                  <p className={styles.introPlace}>Guhagar · Ratnagiri · Konkan coast</p>
                  <div className={styles.introBar}>
                    <div className={styles.introBarFill} style={{ width: `${Math.round(progress * 100)}%` }} />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div
            ref={copyRef}
            className={`${styles.plate} ${styles.heroCopy} ${touring || active ? styles.heroCopyAway : ""}`}
          >
            <div className={styles.heroSeal}>
              <Seal size={46} />
              <p className={styles.eyebrow}>
                Reg. {SOCIETY.registrationNo} · Est. {SOCIETY.foundedYear}
                <br />
                Pewe · Guhagar · Ratnagiri
              </p>
            </div>
            <h1 className={styles.headline}>{SOCIETY.name}</h1>
            <p className={styles.heroAlt}>{SOCIETY.nameMarathi}</p>
            <p className={styles.lede}>
              Pewe gaon ki apni welfare society. Water, roads, the building repairs, and help for any household that
              needs it in a hurry, with every rupee accounted for and audited.
            </p>
            {lite && (
              <div className={styles.heroActions}>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => {
                    setPhase("loading");
                    setGo(1);
                  }}
                >
                  <span className={styles.play} aria-hidden="true" />
                  Show the 3D village
                </button>
              </div>
            )}
            {lite && (
              <p className={styles.hint}>
                You seem to be on slow or saved data, so the 3D waits until you ask. It is about 1 MB.
              </p>
            )}
            {!fallback && (
              <div className={styles.heroActions}>
                <button
                  type="button"
                  className={styles.primary}
                  onClick={() => void startTour()}
                  disabled={phase === "loading"}
                >
                  <span className={styles.play} aria-hidden="true" />
                  Take me through Pewe
                </button>
                <button
                  type="button"
                  className={`${styles.secondary} ${placesOpen ? styles.secondaryOn : ""}`}
                  onClick={() => setPlacesOpen((o) => !o)}
                  aria-expanded={placesOpen}
                >
                  Places
                </button>
              </div>
            )}
            {!fallback && (
              <p className={styles.hint}>
                {coarse
                  ? "Swipe sideways to turn the village · two fingers to zoom · tap a name"
                  : "Drag to look around · Ctrl + scroll to zoom · click a name"}
              </p>
            )}
            {today && (
              <Go className={styles.todayDate} href="/calendar" title="Calendar and holidays">
                <b>{today.date}</b>
                <span className="ltr">{today.hijri}</span>
              </Go>
            )}
            <nav className={styles.todayStrip} aria-label="Pewe today">
              <a className={styles.todayPill} href="#today">
                <b>{today?.namaz ?? "Namaz"}</b>
                <span>next namaz</span>
                {/* whose clock the time is, for those reading from the Gulf */}
                {today && <span>{NAMAZ_WORDS.en.where}</span>}
              </a>
              <a className={styles.todayPill} href="#today">
                {(today?.bus ?? ["Lal Pari"]).map((line) => (
                  <b key={line}>{line}</b>
                ))}
                <span>next bus</span>
              </a>
              {clock?.tempC != null && (
                <a className={styles.todayPill} href="#today">
                  <b>{clock.tempC}°</b>
                  <span>{clock.label || "Pewe now"}</span>
                </a>
              )}
              {today?.ramadan && (
                <a className={styles.todayPill} href="#today">
                  <b>Ramadan</b>
                  <span>{today.ramadan}</span>
                  {today.iftar && <span>{NAMAZ_WORDS.en.where}</span>}
                </a>
              )}
              <a className={styles.todayPill} href="#today">
                <b>Map</b>
                <span>find Pewe</span>
              </a>
              {today?.holiday && (
                <Go className={styles.todayPill} href="/calendar">
                  <b>{today.holiday.when}</b>
                  <span>{today.holiday.what}</span>
                </Go>
              )}
              {cricketToday && (
                <Go className={styles.todayPill} href="/cricket">
                  <b>{cricketToday}</b>
                  <span>cricket today</span>
                </Go>
              )}
              {dirham && (
                <Go className={styles.todayPill} href="/rates">
                  <b>{dirham}</b>
                  <span className="ltr">1 dirham · rates</span>
                </Go>
              )}
              <Go className={styles.todayPill} href="/board">
                <b>Pewe board</b>
                <span>{board?.up ? `${board.up} up now` : "send a post"}</span>
              </Go>
              <Go className={styles.todayPill} href="/news">
                <b>News</b>
                <span>Pewe and the papers</span>
              </Go>
            </nav>
            {placesOpen && (
              <ul className={styles.placesList}>
                {CARD_ORDER.map((id) => (
                  <li key={id}>
                    <button type="button" className={styles.placesItem} onClick={() => select(id)}>
                      <span>{PLACE_BY_ID[id].title}</span>
                      <span className={styles.placesMeta}>{PLACE_BY_ID[id].meta.split(" · ")[0]}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <a className={styles.scrollCue} href="#what">
            Read about PSWS <span aria-hidden="true">↓</span>
          </a>

          <nav className={styles.srOnly} aria-label="Places in Pewe">
            <ul>
              {PLACES.map((p) => (
                <li key={p.id}>
                  <button type="button" onClick={() => select(p.id)}>
                    {p.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </section>

        {/* ------------------------------------------------ today */}
        <section id="today" className={`${styles.section} ${styles.sectionAlt}`}>
          <div>
            <p className={styles.eyebrow}>Pewe today · Aaj Pewe mein</p>
            <h2 className={styles.sectionTitle}>Pewe today</h2>
            <nav className={styles.todayLinks} aria-label="More for today">
              <Go href="/calendar">Calendar and holidays</Go>
              <Go href="/rates">Rates: money, gold, fuel</Go>
              <Go href="/cricket">Cricket</Go>
              <Go href="/news">News</Go>
              <Go href="/board">Pewe board</Go>
            </nav>
            <div className={styles.todayGrid}>
              <div className={styles.todayCard}>
                <NamazToday facts={styles.facts} title={styles.subTitle} jamaat={jamaat} hijriShift={hijriShift} />
              </div>
              <div className={styles.todayCard}>
                <h3 className={styles.subTitle} style={{ marginTop: 36 }}>
                  By Lal Pari, the ST bus
                </h3>
                {today && (
                  <dl className={styles.facts} style={{ marginTop: 12 }}>
                    {today.bus.map((line) => (
                      <div key={line}>
                        <dt>Next to {line.split(" ")[0]}</dt>
                        <dd>
                          <b>{line.slice(line.indexOf(" ") + 1)}</b>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                <dl className={styles.facts} style={{ marginTop: 12 }}>
                  {BUS_TIMES.map((b) => (
                    <div key={b.route}>
                      <dt>{b.route}</dt>
                      <dd>{b.times}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div className={styles.todayCard}>
                <h3 className={styles.subTitle} style={{ marginTop: 36 }}>
                  The office
                </h3>
                {contacts.map((c) => (
                  <div key={c.tel} style={{ margin: "14px 0 0" }}>
                    <Go className={styles.bigPhone} href={c.tel}>
                      {c.shown}
                    </Go>
                    {c.wa && (
                      <span style={{ display: "flex", gap: 10, marginTop: 10 }}>
                        <a className={styles.secondary} href={waLink(c.wa, WA_HELLO)} target="_blank" rel="noopener noreferrer">
                          WhatsApp
                        </a>
                        <Go className={styles.secondary} href={smsLink(c.wa, WA_HELLO)}>
                          SMS
                        </Go>
                      </span>
                    )}
                  </div>
                ))}
                <dl className={styles.facts} style={{ marginTop: 18 }}>
                  <div>
                    <dt>Address</dt>
                    <dd>
                      {SOCIETY.address.line1}, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state}, PIN {SOCIETY.address.pin}
                    </dd>
                  </div>
                  <div>
                    <dt>News</dt>
                    <dd>
                      <Go href="/news">Pewe news and the papers</Go> · <Go href="/board">The Pewe board</Go>
                    </dd>
                  </div>
                </dl>
              {draft && (
                <ToFill
                  title="Office details"
                  asks={[
                    "Office timings",
                    "An email address, if the office has one",
                  ]}
                />
              )}
              </div>
              <div className={styles.todayCard}>
                <h3 className={styles.subTitle} style={{ marginTop: 36 }}>
                  Pewe on the map
                </h3>
                <PeweMap />
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------ three doors */}
        <section id="doors" className={`${styles.section} ${styles.sectionAlt}`}>
          <div>
            <p className={styles.eyebrow}>Where to go · Kahan jaana hai</p>
            <h2 className={styles.sectionTitle}>How you can take part</h2>
            <ul className={styles.doors}>
              <li>
                <p className={styles.threeHeadHinglish}>Madad</p>
                <h3 className={styles.doorTitle}>Ask for help</h3>
                <p className={styles.doorLine}>
                  For yourself or for someone else: a hospital bill, fees, a monthly stipend, a livelihood, an emergency. The
                  office rings back.
                </p>
                <Go className={styles.primary} href="/request">
                  Ask for help
                </Go>
              </li>
              <li>
                <p className={styles.threeHeadHinglish}>Dena</p>
                <h3 className={styles.doorTitle}>Give</h3>
                <p className={styles.doorLine}>
                  Pay PSWS from your own bank, GPay or PhonePe, send the screenshot, and your numbered receipt comes on
                  WhatsApp.
                </p>
                <Go className={styles.primary} href="/give">
                  Zakat &amp; Donation
                </Go>
                <Go className={styles.doorMore} href="/accounts">
                  Where the money goes →
                </Go>
              </li>
              <li>
                <p className={styles.threeHeadHinglish}>Members</p>
                <h3 className={styles.doorTitle}>Your own page</h3>
                <p className={styles.doorLine}>
                  What you gave and your receipts, the appeals, the office&rsquo;s notices and the committee&rsquo;s
                  minutes.
                </p>
                <a className={styles.secondary} href="/erp/login">
                  Sign in
                </a>
                <Go className={styles.doorMore} href="/members">
                  How to join →
                </Go>
              </li>
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------ the latest */}
        <section id="latest" className={styles.section}>
          <div className={`${styles.split} ${styles.splitTop}`}>
            <div>
              <p className={styles.eyebrow}>The latest · Taaza khabar</p>
              <h2 className={styles.sectionTitle}>Latest notices</h2>
              <p className={styles.text}>
                Every meeting notice and report goes up here. A member abroad sees it on the same day as a member in the
                village.
              </p>
              <Go className={styles.more} href="/board">
                The Pewe board: marriages, jobs, numbers →
              </Go>
            </div>
            <ol className={styles.notices}>
              {(board?.latest ?? []).map((n) => (
                <li key={`b${n.id}`} className={styles.notice}>
                  <p className={styles.noticeMeta}>
                    <span>{n.when}</span>
                    <span className={styles.noticeKind}>{n.kind}</span>
                  </p>
                  <h3 className={styles.noticeTitle}>{n.title}</h3>
                  <Go className={styles.noticeLink} href="/board">
                    On the Pewe board →
                  </Go>
                </li>
              ))}
              {NOTICES.slice(0, 2).map((n) => (
                <li key={n.title} className={styles.notice}>
                  <p className={styles.noticeMeta}>
                    <span>{n.date}</span>
                    <span className={styles.noticeKind}>{n.kind}</span>
                  </p>
                  <h3 className={styles.noticeTitle}>{n.title}</h3>
                  <p className={styles.noticeBody}>{n.body}</p>
                  <Go className={styles.noticeLink} href={n.link.href}>
                    {n.link.label} →
                  </Go>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ------------------------------------------------ what we do */}
        <section id="what" className={styles.section}>
          <div>
            <p className={styles.eyebrow}>What the Society does · Hum kya karte hain</p>
            <h2 className={styles.sectionTitle}>What the Society does</h2>
            <p className={styles.text}>
              The trust was set up for three things: to develop the village, to collect and distribute Zakat, and to
              carry out welfare projects. Everything the Society does falls under one of them.
            </p>
            <ul className={styles.threeHeads}>
              {THREE_HEADS.map((h) => (
                <li key={h.key}>
                  <Go className={styles.threeHead} href={h.href}>
                    <p className={styles.threeHeadHinglish}>{h.hinglish}</p>
                    <h3 className={styles.threeHeadTitle}>{h.title}</h3>
                    <p className={styles.threeHeadLine}>{h.line}</p>
                    <p className={styles.threeHeadFigure}>{h.figure}</p>
                    <p className={styles.threeHeadLabel}>{h.figureLabel}</p>
                  </Go>
                </li>
              ))}
            </ul>
          </div>
        </section>

      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <div className={styles.footerId}>
              <Seal size={56} />
              <div>
                <p className={styles.footerName}>{SOCIETY.name}</p>
                <p className={styles.footerAlt}>{SOCIETY.nameMarathi}</p>
                <p className={styles.footerAlt} dir="rtl" lang="ur">
                  {SOCIETY.nameUrdu}
                </p>
              </div>
            </div>
            <p className={styles.footerSmall}>
              {SOCIETY.address.line1}, {SOCIETY.address.line2}, {SOCIETY.address.line3}, {SOCIETY.address.state}, PIN {SOCIETY.address.pin}
              <br />
              <ContactLines contacts={contacts} />
            </p>
            <p className={styles.footerSmall}>
              <b>Emergency:</b>{" "}
              {EMERGENCY.map((x, i) => (
                <span key={x.number}>
                  {i > 0 && " · "}
                  {x.name} <a href={`tel:${x.number}`}>{x.number}</a>
                </span>
              ))}
            </p>
            <p className={styles.footerSmall}>
              Public Trust Reg. {SOCIETY.registrationNo} · Society Reg. {SOCIETY.societyRegNo} · Est.{" "}
              {SOCIETY.foundedYear}
            </p>
          </div>
          <nav className={styles.footerCols} aria-label="More">
            <div>
              <p className={styles.footerHead}>
                Pewe today <span>Aaj Pewe mein</span>
              </p>
              <a href="#today">Namaz and the bus</a>
              <a href="#today">The map and the office</a>
              <a href="#latest">Notices</a>
              <Go href="/board">The Pewe board</Go>
              <Go href="/board/send">Send a post</Go>
              <Go href="/news">News and the papers</Go>
              <Go href="/calendar">Calendar and holidays</Go>
              <Go href="/rates">Rates: money, gold, fuel</Go>
              <Go href="/cricket">Cricket</Go>
            </div>
            <div>
              <p className={styles.footerHead}>
                Take part <span>Saath dijiye</span>
              </p>
              <Go href="/request">Ask for help</Go>
              <Go href="/give">Zakat &amp; Donation</Go>
              <Go href="/give#how">Bank details and UPI</Go>
              <Go href="/members">The members&rsquo; portal</Go>
              <a href="/erp/login">Sign in</a>
            </div>
            <div>
              <p className={styles.footerHead}>
                The Society <span>Society</span>
              </p>
              <Go href="/about">Who we are</Go>
              <Go href="/about#committee">The committee</Go>
              <Go href="/works">Our work</Go>
              <Go href="/accounts">Accounts</Go>
            </div>
          </nav>
        </div>
        <p className={styles.footerCredits}>
          The land in the 3D village is drawn from the Copernicus DEM GLO-30, © DLR e.V. 2010–2014 and © Airbus Defence
          and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA. Coastlines from Natural
          Earth. Weather from Open-Meteo.
        </p>
      </footer>
    </div>
  );
}
