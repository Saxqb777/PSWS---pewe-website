"use client";

import { Go } from "@/components/site/go";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { BAR_WORDS, NAV_GROUPS, PLACES_NAV, familyOf, tabOf, type PlaceKey } from "@/lib/nav";
import { HTML_LANG, LANGS, LANG_COOKIE, LANG_NAMES, RTL, type Lang } from "@/lib/lang";
import { PlaceIcon, type IconName } from "./place-icon";
import { TextSize } from "./text-size";
import { HILLS } from "./hills";
import { SHARE_WORDS, WaMark, waText } from "./share-wa";
import h from "./page-head.module.css";

export interface Guide {
  title: string;
  steps: string[];
}

/** Pages under a page, with their own picture. */
const SUB_ICON: Record<string, IconName> = {
  "/board/marriages": "marriages",
  "/board/send": "send",
  "/logistics/live": "gulf",
  "/logistics/countries": "world",
  "/logistics/tools": "work",
  "/logistics/downloads": "docs",
  "/logistics/academy": "learn",
  "/logistics/glossary": "learn",
  "/logistics/links": "papers",
  "/logistics/search": "search",
};

const placeAt = (href: string): PlaceKey | null =>
  (Object.keys(PLACES_NAV) as PlaceKey[]).find((k) => k !== "home" && PLACES_NAV[k].href === href) ?? null;

export const iconFor = (href: string): IconName => SUB_ICON[href] ?? ((placeAt(href) ?? "board") as IconName);

const WORDS: Record<Lang, { language: string; help: string; helpLong: string; close: string; bigger: string }> = {
  en: { language: "Language", help: "Help", helpLong: "Help: how to use this page", close: "Close", bigger: "Bigger text" },
  hn: { language: "Bhasha", help: "Madad", helpLong: "Is page ko kaise use karein", close: "Band karein", bigger: "Bade akshar" },
  hi: { language: "भाषा", help: "मदद", helpLong: "मदद: यह पन्ना कैसे इस्तेमाल करें", close: "बंद करें", bigger: "बड़े अक्षर" },
  mr: { language: "भाषा", help: "मदत", helpLong: "मदत: हे पान कसे वापरावे", close: "बंद करा", bigger: "मोठी अक्षरे" },
  ur: { language: "زبان", help: "مدد", helpLong: "مدد: یہ صفحہ کیسے استعمال کریں", close: "بند کریں", bigger: "بڑے حروف" },
  ar: { language: "اللغة", help: "مساعدة", helpLong: "مساعدة: كيف تستخدم هذه الصفحة", close: "إغلاق", bigger: "خط أكبر" },
};

/** Inside the public pages' frame: a page's own "?" guide then sits in the head's tools row. */
const InFrame = createContext(false);
export function HeadFrame({ children }: { children: React.ReactNode }) {
  return <InFrame.Provider value={true}>{children}</InFrame.Provider>;
}
export const useInFrame = () => useContext(InFrame);

/** The language, as one 44px box: the list opens from a tap anywhere on it. Choosing keeps it for every page. */
function LangBox({ lang }: { lang: Lang }) {
  const w = WORDS[lang];
  const choose = (l: Lang) => {
    document.cookie = `${LANG_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    const u = new URL(window.location.href);
    u.searchParams.set("lang", l);
    window.location.assign(u.toString());
  };
  return (
    <label className={`${h.tl} ${h.lang}`}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" className={h.ic}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
      </svg>
      <span className={h.lw}>{lang === "en" ? "Language · भाषा" : w.language}</span>
      <select value={lang} onChange={(e) => choose(e.target.value as Lang)} aria-label={`${w.language}: ${LANG_NAMES[lang]}`}>
        {LANGS.map((l) => (
          <option key={l} value={l} lang={HTML_LANG[l]}>
            {LANG_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Send this page on WhatsApp: its name, then its link (without the language, so each person sees their own). */
function PageShare({ lang }: { lang: Lang }) {
  const pathname = usePathname();
  const [href, setHref] = useState("https://wa.me/");
  // this page, as it is now: the head stays while pages open in place under it
  const now = () => waText(`${document.querySelector("h1")?.textContent?.trim() || document.title} · Pewe`, window.location.pathname);
  useEffect(() => setHref(now()), [pathname]);
  const w = SHARE_WORDS[lang];
  return (
    <a
      className={`${h.tl} ${h.shareT}`}
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={w.page}
      onClick={(e) => {
        e.currentTarget.href = now();
      }}
    >
      <WaMark size={19} />
      <span className={h.tlW}>{w.share}</span>
    </a>
  );
}

/** "?": a short guide to what can be done on the page, in a sheet over it. */
export function HelpBox({ lang, guide }: { lang: Lang; guide: Guide }) {
  const box = useRef<HTMLDialogElement>(null);
  const w = WORDS[lang];
  return (
    <>
      <button type="button" className={`${h.tl} ${h.helpT}`} onClick={() => box.current?.showModal()} aria-label={w.helpLong}>
        <span className={h.q} aria-hidden="true">
          ?
        </span>
        <span className={h.tlW}>{w.help}</span>
      </button>
      <dialog
        ref={box}
        className={h.dialog}
        lang={HTML_LANG[lang]}
        dir={RTL[lang] ? "rtl" : undefined}
        aria-label={guide.title}
        onClick={(e) => {
          if (e.target === box.current) box.current?.close();
        }}
      >
        <div className={h.sheet}>
          <h2 className={h.sheetTitle}>{guide.title}</h2>
          <ol className={h.sheetSteps}>
            {guide.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <button type="button" className={h.sheetClose} onClick={() => box.current?.close()}>
            {w.close}
          </button>
        </div>
      </dialog>
    </>
  );
}

/** A page's guide, handed up from the page into the head it sits under. */
export function HelpInHead({ lang, guide }: { lang: Lang; guide: Guide }) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  useEffect(() => setSlot(document.getElementById("ph-help")), []);
  return slot ? createPortal(<HelpBox lang={lang} guide={guide} />, slot) : null;
}

/**
 * The head of every public page: a navy band with Pewe's contour lines in its
 * corner. Back to Home and the page tools on top; then the page's group, its
 * own picture and name. With a title it is the page's whole head (title,
 * one line, and an answer or one action beside it); without, the layout's
 * slim head for a page that keeps its own title below.
 */
export function PageHead({
  lang,
  title,
  em,
  lede,
  side,
  action = false,
  look,
  guide,
  tabs = true,
  kicker,
  icon,
}: {
  lang: Lang;
  /** the page's name; the part in em is set in brass */
  title?: string;
  em?: string;
  lede?: React.ReactNode;
  /** an answer plate, or one action with its note */
  side?: React.ReactNode;
  /** the side holds an action (a line at its start on a wide screen) */
  action?: boolean;
  /** the two core pages' icon frames */
  look?: "ask" | "give";
  guide?: Guide;
  tabs?: boolean;
  /** the small line over the title, for a page that is not in the menu (the group's name otherwise) */
  kicker?: string;
  /** the page's own picture, for a page that is not in the menu */
  icon?: IconName;
}) {
  const pathname = usePathname() ?? "/";
  const family = tabs ? familyOf(pathname) : null;
  const key = placeAt(pathname) ?? (family ? placeAt(family.tabs[0].href) : null);
  const group = NAV_GROUPS.find((g) => key && g.places.includes(key));
  const rtl = RTL[lang];
  const full = !!title;
  const name = key ? (familyOf(pathname)?.tabs.find((t) => t.href === pathname)?.name[lang] ?? PLACES_NAV[key].name[lang]) : null;
  const hasTabs = !!family && family.tabs.length > 1;
  const current = family ? tabOf(pathname, family.tabs) : null;
  return (
    <header
      className={`${h.phead} ${full ? h.full : h.slim} ${hasTabs ? h.hasTabs : ""}`}
      lang={HTML_LANG[lang]}
      dir={rtl ? "rtl" : undefined}
    >
      <svg className={h.hills} viewBox="0 0 200 130" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
        {HILLS.map((d) => (
          <path key={d.slice(0, 24)} d={d} />
        ))}
      </svg>
      <div className={h.wrap}>
        <div className={h.bar}>
          <Go className={h.crumb} href="/">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className={`${h.back} fwd`}>
              <path d="M20 12H5M11 6l-6 6 6 6" />
            </svg>
            {BAR_WORDS[lang].home}
          </Go>
          <div className={h.tools}>
            <TextSize lang={lang} className={`${h.tl} ${h.size}`} />
            <LangBox lang={lang} />
            <PageShare lang={lang} />
            {full ? guide && <HelpBox lang={lang} guide={guide} /> : <span id="ph-help" className={h.helpSlot} />}
          </div>
        </div>
        {full ? (
          <div className={h.grid}>
            <div className={h.main}>
              {(kicker ?? group) && <p className={h.kicker}>{kicker ?? group?.name[lang]}</p>}
              <div className={h.t}>
                <span className={`${h.icon} ${look === "ask" ? h.ask : look === "give" ? h.give : ""}`} aria-hidden="true">
                  <PlaceIcon name={icon ?? iconFor(pathname)} size={26} />
                </span>
                <h1>
                  {title}
                  {em && (
                    <>
                      {" "}
                      <em>{em}</em>
                    </>
                  )}
                </h1>
              </div>
              {lede && <p className={h.lede}>{lede}</p>}
            </div>
            {side && <div className={`${h.side} ${action ? "" : h.bare}`}>{side}</div>}
          </div>
        ) : (
          <>
            {key && name && (
              <p className={h.slimName}>
                <span className={h.slimIcon} aria-hidden="true">
                  <PlaceIcon name={iconFor(pathname)} size={20} />
                </span>
                {group && <span className={h.slimGroup}>{group.name[lang]}</span>}
                <b>{name}</b>
              </p>
            )}
          </>
        )}
        {hasTabs && (
          <nav className={h.ftabs} aria-label={BAR_WORDS[lang].pages}>
            {family!.tabs.map((x) => (
              <Go key={x.href} href={x.href} className={h.ftab} aria-current={x.href === current ? (x.href === pathname ? "page" : "true") : undefined}>
                <PlaceIcon name={iconFor(x.href)} size={20} />
                <span>{x.name[lang]}</span>
              </Go>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
