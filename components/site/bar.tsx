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
  { href: "/about", label: "Who we are" },
  { href: "/works", label: "Our work" },
  { href: "/accounts", label: "Accounts" },
  { href: "/members", label: "Members" },
  { href: "/#notices", label: "Notices" },
  { href: "/#contact", label: "Contact" },
];

export function pageIndex(pathname: string): number {
  return PAGES.findIndex((x) => pathname === x.href || pathname.startsWith(x.href + "/"));
}

/** The same bar as the front page, pointing at the pages instead of the sections. */
export function SiteBar({ whatsapp }: { whatsapp: string | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const here = pageIndex(pathname);
  const on = (href: string) => (pathname === href ? p.navOn : "");

  return (
    <>
      <header className={pewe.bar}>
        <a className={pewe.barBrand} href="/" onClick={() => setOpen(false)}>
          <span className={pewe.barName}>Pewe</span>
          <span className={pewe.barSub}>{SOCIETY.name}</span>
        </a>
        <nav className={pewe.nav} aria-label="Pages">
          {NAV.map((n) => (
            <a
              key={n.href}
              className={`${pewe.navItem} ${on(n.href)}`}
              href={n.href}
              aria-current={pathname === n.href ? "page" : undefined}
            >
              {n.label}
            </a>
          ))}
          <a className={pewe.navGive} href="/give" aria-current={pathname === "/give" ? "page" : undefined}>
            Zakat &amp; Donation
          </a>
          <a className={pewe.navMembers} href="/erp/login">
            Sign in
          </a>
        </nav>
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
            <a key={n.href} className={pewe.menuItem} href={n.href} onClick={() => setOpen(false)}>
              {n.label}
            </a>
          ))}
          <a className={pewe.menuItem} href="/give" onClick={() => setOpen(false)}>
            Zakat &amp; Donation
          </a>
          <a className={pewe.menuItem} href="/erp/login">
            Sign in
          </a>
          <a className={`${pewe.menuItem} ${pewe.menuCall}`} href={SOCIETY.phoneHref}>
            Call the office · {SOCIETY.phone}
          </a>
        </nav>
      )}

      {here >= 0 && (
        <nav className={p.dock} aria-label="Quick actions">
          <a className={p.dockGive} href={pathname === "/give" ? "#how" : "/give"}>
            {pathname === "/give" ? "Bank details & UPI" : "Zakat & Donation"}
          </a>
          {whatsapp ? (
            <a className={p.dockCall} href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer">
              WhatsApp the office
            </a>
          ) : (
            <a className={p.dockCall} href={SOCIETY.phoneHref}>
              Call the office
            </a>
          )}
        </nav>
      )}

      {here >= 0 && (
        <div className={p.running} aria-hidden="true">
          <span>
            {SOCIETY.name} · Reg. {SOCIETY.registrationNo} · Est. {SOCIETY.foundedYear}
          </span>
          <span>
            <b>{PAGES[here].label}</b> · {here + 1} / {PAGES.length}
          </span>
        </div>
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
