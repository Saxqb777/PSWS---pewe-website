"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { PLACES_NAV, familyOf, type PlaceKey } from "@/lib/nav";
import { HTML_LANG, LANGS, LANG_COOKIE, LANG_NAMES, RTL, type Lang } from "@/lib/lang";
import { CITIES, PEWE_TZ, offsetMinutes } from "@/lib/world";
import { TEXT_SIZES, TEXT_SIZE_KEY, TEXT_SIZE_LABELS, TEXT_SIZE_NORMAL } from "@/lib/text-size";
import type { Highlight } from "@/lib/erp/notices";
import { LIVE } from "@/lib/i18n/live";
import { NoticeBell } from "@/components/site/notices";
import { FindBox } from "@/components/site/find-box";
import { FeedbackButton } from "@/components/site/feedback-button";
import l from "./shell.module.css";

const hm = (m: number) => {
  const x = ((m % 1440) + 1440) % 1440;
  const h = Math.floor(x / 60);
  return `${h % 12 || 12}:${String(x % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
/** a page's own name, as the menu names it (a tab's name inside a family of pages) */
function pageName(pathname: string, lang: Lang): string | null {
  const tab = familyOf(pathname)?.tabs.find((t) => t.href === pathname);
  if (tab) return tab.name[lang];
  const key = (Object.keys(PLACES_NAV) as PlaceKey[]).find((k) => k !== "home" && PLACES_NAV[k].href === pathname);
  return key ? PLACES_NAV[key].name[lang] : null;
}

/** The time with its "am"/"pm" apart, so a phone's bar can leave it out to make room. */
function Clock({ m, ampm }: { m: number; ampm: string }) {
  const t = hm(m);
  const i = t.lastIndexOf(" ");
  return (
    <>
      {t.slice(0, i)}
      <span className={ampm}>{t.slice(i)}</span>
    </>
  );
}

const minuteNow = () => Math.floor((Date.now() + 330 * 60000) / 60000) % 1440;

/** The search button in the bar, and the heading of the search screen it opens. */
const SEARCH_WORDS: Record<Lang, { button: string; title: string }> = {
  en: { button: "Search", title: "Search Pewe" },
  hn: { button: "Search", title: "Pewe mein search kijiye" },
  hi: { button: "खोजें", title: "पेवे में खोजें" },
  mr: { button: "शोधा", title: "पेवेमध्ये शोधा" },
  ur: { button: "تلاش", title: "پیوے میں تلاش کیجیے" },
  ar: { button: "بحث", title: "ابحث في بيوي" },
};

/** What the A− and A+ buttons in the bar do, for screen readers and on a long press. */
const SIZE_WORDS: Record<Lang, { smaller: string; bigger: string }> = {
  en: { smaller: "Smaller text", bigger: "Bigger text" },
  hn: { smaller: "Chhote akshar", bigger: "Bade akshar" },
  hi: { smaller: "छोटे अक्षर", bigger: "बड़े अक्षर" },
  mr: { smaller: "लहान अक्षरे", bigger: "मोठी अक्षरे" },
  ur: { smaller: "چھوٹے حروف", bigger: "بڑے حروف" },
  ar: { smaller: "خط أصغر", bigger: "خط أكبر" },
};

/**
 * The header: the seal; the section counter ("03 / 13" in big digits and
 * the section's name, written in by the page's motion); the live pill with
 * Pewe's time and sky (a tap shows Dubai and Riyadh); What's new; one
 * control for the language, the text size and the guide; Donate; and the
 * menu on a wide screen. A ruler under it fills as the page is read. Once
 * the page scrolls, it becomes a floating ink pill. On the other pages
 * (inner) the counter gives way to the page's own name.
 */
export function LiveHeader({
  lang,
  at,
  weather,
  notices,
  guide,
  inner = false,
}: {
  lang: Lang;
  /** a page other than the front page: its name in place of the part counter */
  inner?: boolean;
  /** the minute of the day (IST) the page was drawn at */
  at: number;
  weather: { temp: number; sky: string } | null;
  notices: Highlight[];
  guide: { title: string; steps: string[] };
}) {
  const w = LIVE[lang];
  const pathname = usePathname() ?? "/";
  const here = inner ? pageName(pathname, lang) : null;
  const [min, setMin] = useState(at);
  const [gulf, setGulf] = useState(false);
  const [size, setSize] = useState(TEXT_SIZE_NORMAL);
  const sheet = useRef<HTMLDialogElement>(null);
  // the search screen: the box is put in only while it is open, so it is ready to type in the moment it opens
  const find = useRef<HTMLDialogElement>(null);
  const [finding, setFinding] = useState(false);
  const openFind = () => {
    setFinding(true);
    find.current?.showModal();
  };

  useEffect(() => {
    const tick = () => setMin(minuteNow());
    tick();
    const id = window.setInterval(tick, 15000);
    try {
      const i = TEXT_SIZES.indexOf(parseFloat(localStorage.getItem(TEXT_SIZE_KEY) ?? "1"));
      if (i >= 0) setSize(i);
    } catch {}
    return () => window.clearInterval(id);
  }, []);

  const noon = new Date();
  const city = (id: string) => {
    const c = CITIES.find((x) => x.id === id)!;
    return { name: c.names[lang], t: hm(min + offsetMinutes(c.tz, noon) - offsetMinutes(PEWE_TZ, noon)) };
  };
  const dubai = city("dubai");
  const riyadh = city("riyadh");

  const choose = (x: Lang) => {
    document.cookie = `${LANG_COOKIE}=${x}; path=/; max-age=31536000; samesite=lax`;
    const u = new URL(window.location.href);
    u.searchParams.set("lang", x);
    window.location.assign(u.toString());
  };
  const setText = (i: number) => {
    setSize(i);
    try {
      localStorage.setItem(TEXT_SIZE_KEY, String(TEXT_SIZES[i]));
    } catch {}
    document.documentElement.style.setProperty("--pewe-zoom", String(TEXT_SIZES[i]));
  };
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };

  return (
    <header className={l.hdr} {...say}>
      <div className={l.bar}>
        <Go className={l.seal} href="/" aria-label="Pewe Social Welfare Society">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/psws-seal.jpg" alt="" width={38} height={38} />
          <span className={l.sealWord}>Pewe</span>
        </Go>

        {inner ? (
          <p className={l.counter} style={{ margin: 0 }}>
            {here && <span className={l.here}>{here}</span>}
          </p>
        ) : (
          <p className={l.counter} aria-hidden="true" style={{ margin: 0 }}>
            <span className={l.cNum} data-c-num dir="ltr">
              01
            </span>
            <span className={l.cOf} dir="ltr">
              / 13
            </span>
            <span className={l.cName} data-c-name>
              {w.sections[0]}
            </span>
          </p>
        )}

        <button type="button" className={l.livePill} onClick={() => setGulf((g) => !g)} aria-pressed={gulf}>
          <span className={l.sr}>{gulf ? `${w.gulfTime}: ${dubai.name} ${dubai.t}, ${riyadh.name} ${riyadh.t}` : `${w.peweTime}: ${hm(min)}${weather ? `, ${weather.sky} ${weather.temp}°` : ""}`}</span>
          <i className={l.liveDot} aria-hidden="true" />
          {gulf ? (
            <span aria-hidden="true">
              <span>{dubai.name} </span>
              <b dir="ltr">{dubai.t}</b>
              <span className={l.pillLong}>
                {" "}
                · {riyadh.name} <b dir="ltr">{riyadh.t}</b>
              </span>
            </span>
          ) : (
            <span aria-hidden="true">
              <span className={l.pillLong}>Pewe · </span>
              <b dir="ltr">
                <Clock m={min} ampm={l.ampm} />
              </b>
              {weather && (
                <span className={l.pillWx}>
                  {" "}
                  · <span className={l.pillLong}>{weather.sky} </span>
                  <b dir="ltr">{weather.temp}°</b>
                </span>
              )}
            </span>
          )}
        </button>

        {/* search, on every page: a tap opens the search screen, ready to type or speak */}
        <button type="button" className={l.iconBtn} onClick={openFind} aria-haspopup="dialog" aria-label={SEARCH_WORDS[lang].button} title={SEARCH_WORDS[lang].button}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m15.5 15.5 5 5" />
          </svg>
        </button>

        {/* feedback: a thumbs up, or a note for the website team */}
        <FeedbackButton lang={lang} closeLabel={w.close} />

        <span className={l.bellWrap}>
          <NoticeBell items={notices} lang={lang} />
        </span>

        {/* members sign in, up here on every screen (it was only in the menu and at the foot) */}
        <a className={`${l.iconBtn} ${l.memberTop}`} href="/erp/login" aria-label={w.membersIn} title={w.membersIn}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="12" cy="8.5" r="3.6" />
            <path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" />
          </svg>
          <span className={l.memberWord}>{w.membersIn}</span>
        </a>

        {/* A− and A+ right in the bar: a step smaller or bigger, kept on this phone (the four sizes are also in the settings) */}
        <span className={l.sizes} role="group" aria-label={w.textSize}>
          <button type="button" className={l.sizeBtn} onClick={() => setText(Math.max(0, size - 1))} disabled={size === 0} aria-label={SIZE_WORDS[lang].smaller} title={SIZE_WORDS[lang].smaller}>
            <span aria-hidden="true">A−</span>
          </button>
          <button type="button" className={`${l.sizeBtn} ${l.sizeUp}`} onClick={() => setText(Math.min(TEXT_SIZES.length - 1, size + 1))} disabled={size === TEXT_SIZES.length - 1} aria-label={SIZE_WORDS[lang].bigger} title={SIZE_WORDS[lang].bigger}>
            <span aria-hidden="true">A+</span>
          </button>
        </span>

        <button type="button" className={l.iconBtn} onClick={() => sheet.current?.showModal()} aria-label={w.settings} title={w.settings}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
          </svg>
        </button>

        <Go className={`${l.btn} ${l.acc} ${l.donate}`} href="/give">
          {w.donate}
        </Go>
        {/* on a computer there is no bottom bar, so Ask for help sits up here beside Donate */}
        <Go className={`${l.btn} ${l.paper} ${l.helpTop}`} href="/request">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />
          </svg>
          {w.askHelp}
        </Go>

        <button type="button" className={`${l.iconBtn} ${l.menuTop}`} onClick={() => window.dispatchEvent(new Event("live:menu"))} aria-label={w.menu} title={w.menu}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h10" />
          </svg>
        </button>
      </div>
      <div className={l.ruler} aria-hidden="true">
        <span className={l.rulerFill} />
      </div>

      <dialog
        ref={find}
        className={`${l.sheet} ${l.findSheet}`}
        aria-labelledby="live-find-h"
        onClose={() => setFinding(false)}
        onClick={(e) => {
          if (e.target === find.current) find.current?.close();
        }}
        lang={HTML_LANG[lang]}
        dir={RTL[lang] ? "rtl" : undefined}
      >
        <div className={l.sheetIn}>
          <div className={l.sheetHead}>
            <h2 id="live-find-h">{SEARCH_WORDS[lang].title}</h2>
            <button type="button" className={`${l.iconBtn} ${l.close}`} onClick={() => find.current?.close()} aria-label={w.close}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {finding && <FindBox lang={lang} autoFocus onGo={() => find.current?.close()} />}
        </div>
      </dialog>

      <dialog
        ref={sheet}
        className={l.sheet}
        aria-labelledby="live-settings-h"
        onClick={(e) => {
          if (e.target === sheet.current) sheet.current?.close();
        }}
      >
        <div className={l.sheetIn}>
          <div className={l.sheetHead}>
            <h2 id="live-settings-h">{w.settings}</h2>
            <button type="button" className={`${l.iconBtn} ${l.close}`} onClick={() => sheet.current?.close()} aria-label={w.close}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className={l.group} role="group" aria-labelledby="live-lang-h">
            <p className={l.mono} id="live-lang-h">
              {w.language}
            </p>
            <div className={l.choices}>
              {LANGS.map((x) => (
                <button key={x} type="button" className={l.choice} aria-pressed={x === lang} lang={HTML_LANG[x]} onClick={() => x !== lang && choose(x)}>
                  {LANG_NAMES[x]}
                </button>
              ))}
            </div>
          </div>
          <div className={l.group} role="group" aria-labelledby="live-size-h">
            <p className={l.mono} id="live-size-h">
              {w.textSize}
            </p>
            <div className={l.choices}>
              {TEXT_SIZES.map((z, i) => (
                <button key={z} type="button" className={l.choice} aria-pressed={i === size} onClick={() => setText(i)} style={{ fontSize: 14 + i * 3 }}>
                  {TEXT_SIZE_LABELS[i]}
                </button>
              ))}
            </div>
          </div>
          <div className={l.group}>
            <p className={l.mono}>{w.how}</p>
            <p style={{ fontWeight: 600 }}>{guide.title}</p>
            <ol className={l.steps}>
              {guide.steps.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </div>
        </div>
      </dialog>
    </header>
  );
}
