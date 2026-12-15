"use client";

import { Go } from "@/components/site/go";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { EMERGENCY, SOCIETY } from "@/lib/site";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { BAR_WORDS, DESKTOP_BAR, DESKTOP_BAR_NARROW, NAV_GROUPS, PLACES_NAV, familyOf, isHere, type Place } from "@/lib/nav";
import { NUMBERS } from "@/lib/i18n/numbers";
import type { Highlight } from "@/lib/erp/notices";
import { NoticeBell, NoticeFlash } from "./notices";
import { FindBox } from "./find-box";
import n from "./nav.module.css";
import { PlaceIcon, type IconName } from "./place-icon";
import p from "./pages.module.css";

/** The pages of the book, in order. The front page is the cover. */
export const PAGES = [
  { href: "/about", label: "About us" },
  { href: "/works", label: "Our work" },
  { href: "/accounts", label: "Accounts" },
  { href: "/give", label: "Donate" },
  { href: "/members", label: "Members sign in" },
];

export function pageIndex(pathname: string): number {
  return PAGES.findIndex((x) => pathname === x.href || pathname.startsWith(x.href + "/"));
}

/** Small line pictures for the bottom bar: the same stroke as the rest of the site. */
function Icon({ name, size = 24 }: { name: "home" | "board" | "help" | "numbers" | "menu" | "give" | "hand"; size?: number }) {
  const d: Record<typeof name, React.ReactNode> = {
    home: <path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5" />,
    board: (
      <>
        <rect x="4" y="4" width="16" height="16" />
        <path d="M8 9h8M8 13h8M8 17h5" />
      </>
    ),
    help: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
    // a hand holding a heart: Donate
    give: (
      <>
        <path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16" />
        <path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" />
        <path d="m2 15 6 6" />
        <path d="M19.5 8.5c.7-.7 1.5-1.6 1.5-2.7A2.73 2.73 0 0 0 16 4a2.78 2.78 0 0 0-5 1.8c0 1.2.8 2 1.5 2.8L16 12Z" />
      </>
    ),
    // a hand held out: Ask for help
    hand: (
      <>
        <path d="M11 12h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 14" />
        <path d="m7 18 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9" />
        <path d="m2 13 6 6" />
      </>
    ),
    numbers: <path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z" />,
    menu: (
      <>
        <rect x="4" y="4" width="6.5" height="6.5" />
        <rect x="13.5" y="4" width="6.5" height="6.5" />
        <rect x="4" y="13.5" width="6.5" height="6.5" />
        <rect x="13.5" y="13.5" width="6.5" height="6.5" />
      </>
    ),
  };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d[name]}
    </svg>
  );
}

/** The menu: the emergency numbers first, then every place in three groups, as big tiles. */
function MenuSheet({ lang, pathname, onClose }: { lang: Lang; pathname: string; onClose: () => void }) {
  const t = BAR_WORDS[lang];
  const sos = NUMBERS[lang].sos;
  const wide = typeof window !== "undefined" && window.matchMedia("(min-width: 840px)").matches;
  // a page inside a family (the Zakat calculator, the marriage dates...) lights its family's door
  const family = familyOf(pathname)?.tabs[0]?.href;
  const exact = NAV_GROUPS.some((g) => g.places.some((k) => isHere(pathname, PLACES_NAV[k].href)));
  const on = (href: string) => isHere(pathname, href) || (!exact && href === family);
  return (
    <div className={n.sheet} role="dialog" aria-modal="true" aria-label={t.menu} lang={HTML_LANG[lang]} dir={RTL[lang] ? "rtl" : undefined}>
      <div className={n.sheetHead}>
        <p className={n.sheetTitle}>{t.menu}</p>
        <button type="button" className={n.sheetClose} onClick={onClose}>
          {t.close}
        </button>
      </div>
      <FindBox lang={lang} onGo={onClose} />
      <p className={n.groupName}>{t.emergency}</p>
      <div className={n.sos}>
        {EMERGENCY.map((e) => (
          <a key={e.number} href={`tel:${e.number}`}>
            <b>{e.number}</b>
            <span>{sos[e.number] ?? e.name}</span>
          </a>
        ))}
      </div>
      {NAV_GROUPS.map((g, i) => {
        // the group of the page being read stays open, and the first; on a wide screen all are open
        const open = wide || i === 0 || g.places.some((k) => on(PLACES_NAV[k].href));
        return (
          <details key={g.id} className={n.group} open={open}>
            <summary className={n.groupName}>
              <span className={n.groupText}>
                {g.name[lang]}
                {lang === "en" && <span> · {g.line}</span>}
              </span>
            </summary>
            <div className={n.tiles}>
              {g.places.map((k) => {
                const x: Place = PLACES_NAV[k];
                return (
                  <Go
                    key={k}
                    href={x.href}
                    className={`${n.tile} ${on(x.href) ? n.tileOn : ""} ${k === "request" ? n.tileHelp : ""} ${k === "give" ? n.tileGive : ""}`}
                    aria-current={pathname === x.href ? "page" : undefined}
                    title={lang === "en" ? x.line : undefined}
                    onClick={onClose}
                  >
                    <b>
                      <PlaceIcon name={k as IconName} size={18} />
                      {x.name[lang]}
                    </b>
                  </Go>
                );
              })}
            </div>
          </details>
        );
      })}
      <div className={n.sheetFoot}>
        <Go href="/" onClick={onClose}>
          {t.home}
        </Go>
        <a href="/erp/login">{t.signIn}</a>
      </div>
    </div>
  );
}

/**
 * The bars of every page. At the top: Pewe, the daily places (on a wide
 * screen), the Menu, Ask for help and Donate. On a phone the top keeps only
 * Pewe and Donate, and a bar fixed at the bottom holds Home, the board, Ask
 * for help, the numbers and the Menu, one tap from anywhere.
 */
export function SiteBar({
  lang = "en",
  bottom = true,
  notices = [],
  flash = false,
  skip,
}: {
  lang?: Lang;
  bottom?: boolean;
  notices?: Highlight[];
  /** the page shows its own flash strip and urgent line (the front page): no red bar under the top bar */
  flash?: boolean;
  /** notices already on the page's flash strip (their Highlight ids): the five-second note does not repeat them */
  skip?: string[];
}) {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  // another page (also by the browser's back button): the menu is not left open over it
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setOpen(false);
  }
  const t = BAR_WORDS[lang];
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", key);
    const was = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = was;
    };
  }, [open]);
  const here = (href: string) => isHere(pathname, href);

  return (
    <>
      <header className={n.top} lang={HTML_LANG[lang]}>
        <Go className={n.brand} href="/" onClick={() => setOpen(false)} aria-label={`Pewe · ${t.home}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={n.seal} src="/images/psws-seal.jpg" alt="" width={40} height={40} />
          <span className={n.brandText}>
            <span className={n.brandName}>Pewe</span>
            <span className={n.brandHome}>
              <Icon name="home" size={12} />
              {t.home}
            </span>
          </span>
          <span className={n.brandSub}>{SOCIETY.name}</span>
        </Go>
        <nav className={n.links} aria-label="Pages">
          {DESKTOP_BAR.map((k) => (
            <Go
              key={k}
              href={PLACES_NAV[k].href}
              className={`${n.link} ${DESKTOP_BAR_NARROW.includes(k) ? "" : n.wideOnly} ${here(PLACES_NAV[k].href) ? n.linkOn : ""}`}
              aria-current={pathname === PLACES_NAV[k].href ? "page" : undefined}
            >
              <PlaceIcon name={k as IconName} size={17} />
              {PLACES_NAV[k].name[lang]}
            </Go>
          ))}
        </nav>
        <Go className={n.callTop} href="/numbers" aria-label={PLACES_NAV.numbers.name[lang]} aria-current={pathname === "/numbers" ? "page" : undefined}>
          <Icon name="numbers" size={22} />
        </Go>
        <NoticeBell items={notices} lang={lang} />
        <button type="button" className={n.menuButton} onClick={() => setOpen((o) => !o)} aria-expanded={open} data-tour="menu">
          {t.menu}
        </button>
        <Go className={n.help} href="/request" aria-current={pathname === "/request" ? "page" : undefined}>
          <Icon name="hand" size={22} />
          <span>{PLACES_NAV.request.name[lang]}</span>
        </Go>
        <Go className={n.donate} href="/give" aria-current={pathname === "/give" ? "page" : undefined}>
          <Icon name="give" size={22} />
          <span>{PLACES_NAV.give.name[lang]}</span>
        </Go>
      </header>
      <NoticeFlash items={notices} lang={lang} flash={flash} skip={skip} />

      {open && (
        <>
          <div className={n.scrim} onClick={() => setOpen(false)} aria-hidden="true" />
          <MenuSheet lang={lang} pathname={pathname} onClose={() => setOpen(false)} />
        </>
      )}

      {bottom && (
        <>
          <nav className={n.bottom} aria-label="Main" lang={HTML_LANG[lang]} data-tour="bar">
            <Go href="/" className={here("/") ? n.bottomOn : ""} aria-current={pathname === "/" ? "page" : undefined}>
              <Icon name="home" />
              <span>{t.home}</span>
            </Go>
            <Go href="/namaz" className={here("/namaz") ? n.bottomOn : ""} aria-current={pathname === "/namaz" ? "page" : undefined}>
              <PlaceIcon name="namaz" size={24} />
              <span>{t.namaz}</span>
            </Go>
            <Go href="/board" className={here("/board") ? n.bottomOn : ""}>
              <Icon name="board" />
              <span>{t.board}</span>
            </Go>
            <Go href="/request" className={`${n.bottomHelp} ${here("/request") ? n.bottomOn : ""}`}>
              <Icon name="hand" size={26} />
              <span>{t.help}</span>
            </Go>
            <button type="button" className={open ? n.bottomOn : ""} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
              <Icon name="menu" />
              <span>{open ? t.close : t.menu}</span>
            </button>
          </nav>
        </>
      )}
    </>
  );
}

/** Room at the very end of a page, so the bottom bar on a phone never covers the footer. */
export function BottomSpace() {
  return <div className={n.bottomSpace} aria-hidden="true" />;
}

/** The turn of the page: the page before and the page after. */
export function PageTurn() {
  const pathname = usePathname();
  const here = pageIndex(pathname);
  if (here < 0) return null;
  const prev = here > 0 ? PAGES[here - 1] : { href: "/", label: "Pewe, the front page" };
  const next = here < PAGES.length - 1 ? PAGES[here + 1] : { href: "/", label: "Back to the village" };
  return (
    <div className={p.turnWrap}>
      <nav className={p.turn} aria-label="Page before and after">
        <Go href={prev.href}>
          <p className={p.turnLabel}>← Before this</p>
          <p className={p.turnTitle}>{prev.label}</p>
        </Go>
        <Go href={next.href}>
          <p className={p.turnLabel}>Next →</p>
          <p className={p.turnTitle}>{next.label}</p>
        </Go>
      </nav>
    </div>
  );
}
