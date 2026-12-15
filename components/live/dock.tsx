"use client";

import { Go } from "@/components/site/go";
import { useEffect, useRef, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FindBox } from "@/components/site/find-box";
import { HTML_LANG, RTL, type Lang } from "@/lib/lang";
import { LIVE } from "@/lib/i18n/live";
import { PLACES_NAV } from "@/lib/nav";
import l from "./shell.module.css";

const Icon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/**
 * On a phone: the floating ink pill at the bottom (Home, Namaz, Donate ringed
 * in gold, Ask for help in gold, Menu), the page in view marked; and the menu itself,
 * a full sheet with search, then every place in the four groups (the same
 * tiles as on the page, passed in).
 */
export function Dock({ lang, children }: { lang: Lang; children: ReactNode }) {
  const w = LIVE[lang];
  const menu = useRef<HTMLDialogElement>(null);
  const pathname = usePathname() ?? "/";
  const on = (x: string) => (x === "/" ? pathname === "/" : pathname === x || pathname.startsWith(`${x}/`)) ? ("page" as const) : undefined;
  useEffect(() => {
    const open = () => menu.current?.showModal();
    window.addEventListener("live:menu", open);
    return () => window.removeEventListener("live:menu", open);
  }, []);
  const say = { lang: HTML_LANG[lang], dir: RTL[lang] ? ("rtl" as const) : undefined };
  const q = lang === "en" ? "" : `?lang=${lang}`;
  return (
    <>
      <nav className={l.dock} aria-label={w.menu} {...say}>
        <Go className={l.dockItem} href="/" aria-current={on("/")}>
          <Icon d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5M10 20v-5h4v5" />
          <span>{w.home}</span>
        </Go>
        <Go className={l.dockItem} href={`/namaz${q}`} aria-current={on("/namaz")}>
          <Icon d="M12 3a5 5 0 0 0 0 10 5 5 0 0 1 0-10ZM4 21h16M6 21v-6h12v6M12 13v2" />
          <span>{w.namaz}</span>
        </Go>
        {/* Donate stays in reach once the first screen's buttons have gone; the notice board is in the menu */}
        <Go className={`${l.dockItem} ${l.dockGive}`} href="/give" aria-current={on("/give")}>
          <Icon d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM9 7.5h6M9 10.5h6M13.2 7.5c0 2.6-1.4 3.9-4.2 3.9l5 5.1" />
          <span>{w.donate}</span>
        </Go>
        <Go className={`${l.dockItem} ${l.dockHelp}`} href="/request" aria-current={on("/request")}>
          <Icon d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10Z" />
          <span>{w.help}</span>
        </Go>
        <button type="button" className={l.dockItem} onClick={() => menu.current?.showModal()} aria-haspopup="dialog">
          <Icon d="M4 7h16M4 12h16M4 17h10" />
          <span>{w.menu}</span>
        </button>
      </nav>

      <dialog ref={menu} className={l.menu} aria-label={w.menu} {...say}>
        <div className={l.menuIn}>
          <div className={l.sheetHead}>
            <h2>{w.menu}</h2>
            <button type="button" className={`${l.iconBtn} ${l.close}`} onClick={() => menu.current?.close()} aria-label={w.close}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          {/* search every page, as from the front page's Ask Pewe */}
          <div className={l.menuFind}>
            <FindBox lang={lang} onGo={() => menu.current?.close()} />
          </div>
          <div className={l.menuActs}>
            <Go className={`${l.btn} ${l.acc}`} href="/give">
              {w.donate}
            </Go>
            <Go className={`${l.btn} ${l.ink}`} href="/request">
              {w.askHelp}
            </Go>
            <Go className={`${l.btn} ${l.ghost}`} href="/board">
              {PLACES_NAV.board.name[lang]}
            </Go>
            <Go className={`${l.btn} ${l.ghost}`} href="/card">
              {PLACES_NAV.card.name[lang]}
            </Go>
            <a className={`${l.btn} ${l.ghost}`} href="/erp/login">
              {w.membersIn}
            </a>
            <a className={`${l.btn} ${l.ghost}`} href="/erp/login">
              {w.officeIn}
            </a>
          </div>
          {children}
        </div>
      </dialog>
      <div className={l.dockSpace} aria-hidden="true" />
    </>
  );
}
