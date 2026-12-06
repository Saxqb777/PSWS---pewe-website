"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { SOCIETY } from "@/lib/site";
import pewe from "@/components/pewe/pewe.module.css";
import p from "./pages.module.css";

/** The pages of the book, in order. The front page is the cover. */
export const PAGES = [
  { href: "/about", label: "Who we are" },
  { href: "/works", label: "Our work" },
  { href: "/accounts", label: "Accounts" },
  { href: "/give", label: "Zakat & Donation" },
  { href: "/members", label: "Members" },
];

const NAV = [
  { href: "/#today", label: "Pewe today" },
  { href: "/request", label: "Ask for help" },
  { href: "/give", label: "Zakat & Donation" },
  { href: "/board", label: "Pewe board" },
  { href: "/news", label: "News" },
  { href: "/calendar", label: "Calendar and holidays" },
  { href: "/rates", label: "Rates: money, gold, fuel" },
  { href: "/cricket", label: "Cricket" },
  { href: "/#latest", label: "Notices" },
  { href: "/about", label: "Who we are" },
  { href: "/works", label: "Our work" },
  { href: "/accounts", label: "Accounts" },
  { href: "/members", label: "Members" },
];

/** Links the bar already has as buttons (Ask for help, Donate), or the front page shows (Notices, the date): left out of the row, kept in the Menu. */
const BUTTONED = ["/request", "/give", "/#latest", "#latest", "/calendar", "/rates", "/cricket"];

export function pageIndex(pathname: string): number {
  return PAGES.findIndex((x) => pathname === x.href || pathname.startsWith(x.href + "/"));
}

/** The same bar as the front page, pointing at the pages instead of the sections. */
export function SiteBar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const on = (href: string) => (pathname === href ? p.navOn : "");

  return (
    <>
      <header className={pewe.bar}>
        <a className={pewe.barBrand} href="/" onClick={() => setOpen(false)}>
          <span className={pewe.barName}>Pewe</span>
          <span className={pewe.barSub}>{SOCIETY.name}</span>
        </a>
        <nav className={pewe.nav} aria-label="Pages">
          {NAV.filter((n) => !BUTTONED.includes(n.href)).map((n) => (
            <a
              key={n.href}
              className={`${pewe.navItem} ${on(n.href)}`}
              href={n.href}
              aria-current={pathname === n.href ? "page" : undefined}
            >
              {n.label}
            </a>
          ))}
          <a className={pewe.menuItem} href="/erp/login">
            Sign in
          </a>
        </nav>
        <a className={pewe.barHelp} href="/request" aria-current={pathname === "/request" ? "page" : undefined}>
          Ask for help
        </a>
        <a className={pewe.barDonate} href="/give" aria-current={pathname === "/give" ? "page" : undefined}>
          Donate
        </a>
        <button type="button" className={pewe.menuButton} onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          {open ? "Close" : "Menu"}
        </button>
      </header>

      {open && (
        <nav className={pewe.menu} aria-label="Pages">
          <a className={pewe.menuItem} href="/">
            Home
          </a>
          {NAV.map((n) => (
            <a
              key={n.href}
              className={pewe.menuItem}
              href={n.href}
              onClick={() => setOpen(false)}
              target={n.href.startsWith("http") ? "_blank" : undefined}
              rel={n.href.startsWith("http") ? "noopener noreferrer" : undefined}
            >
              {n.label}
            </a>
          ))}
          <a className={pewe.menuItem} href="/erp/login">
            Sign in
          </a>
        </nav>
      )}

    </>
  );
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
        <a href={prev.href}>
          <p className={p.turnLabel}>← Before this</p>
          <p className={p.turnTitle}>{prev.label}</p>
        </a>
        <a href={next.href}>
          <p className={p.turnLabel}>Next →</p>
          <p className={p.turnTitle}>{next.label}</p>
        </a>
      </nav>
    </div>
  );
}
