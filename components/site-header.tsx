"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SOCIETY } from "@/lib/site";
import { Seal } from "@/components/seal";

/** Where the public site goes. Everything else is a section of the home page. */
const NAV = [
  { href: "/", label: "Home", hinglish: "Mukhya" },
  { href: "/about", label: "The Society", hinglish: "Society ke baare mein" },
  { href: "/works", label: "Village Works", hinglish: "Gaon ke kaam" },
  { href: "/give", label: "Zakat & Give", hinglish: "Zakat aur madad" },
  { href: "/accounts", label: "Accounts", hinglish: "Poora hisaab" },
  { href: "/members", label: "Members", hinglish: "Members ka portal" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="relative z-40 bg-paper">
      {/* Masthead */}
      <div className="border-b-2 border-ink">
        <div className="mx-auto flex max-w-[1320px] items-center gap-4 px-4 py-4 sm:px-8 lg:px-12">
          <Link href="/" className="flex min-w-0 items-center gap-3.5">
            <Seal size={46} />
            <span className="min-w-0">
              <span className="display block text-[19px] leading-tight sm:text-[22px]">{SOCIETY.name}</span>
              <span className="marathi block text-[13px] leading-tight text-ink-3">
                {SOCIETY.nameMarathi} · Reg. {SOCIETY.registrationNo}
              </span>
            </span>
          </Link>

          <nav className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => {
                const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`block px-4 py-2.5 text-[13px] font-semibold uppercase tracking-[0.09em] transition-colors ${
                        active ? "bg-ink text-paper" : "text-ink-2 hover:text-maroon"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-3 lg:ml-4">
            <Link
              href="/give"
              className="hidden border border-maroon bg-maroon px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.1em] text-paper transition-colors hover:bg-maroon-dark sm:inline-block"
            >
              Give
            </Link>
            <Link
              href="/erp/login"
              className="hidden border border-ink px-5 py-3 text-[13px] font-semibold uppercase tracking-[0.09em] text-ink transition-colors hover:bg-ink hover:text-paper xl:inline-block"
            >
              Members&apos; Portal
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label="Menu"
              className="flex h-11 w-11 cursor-pointer flex-col items-center justify-center gap-[5px] border border-ink lg:hidden"
            >
              <span className={`block h-[1.5px] w-5 bg-ink transition-transform ${open ? "translate-y-[6.5px] rotate-45" : ""}`} />
              <span className={`block h-[1.5px] w-5 bg-ink transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`block h-[1.5px] w-5 bg-ink transition-transform ${open ? "-translate-y-[6.5px] -rotate-45" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu, each item with its Hinglish line so nobody has to guess */}
      {open && (
        <nav className="border-b-2 border-ink bg-paper-2 lg:hidden">
          <ul className="mx-auto max-w-[1320px] px-4 py-1 sm:px-8">
            {NAV.map((item) => (
              <li key={item.href} className="border-b border-rule">
                <Link href={item.href} onClick={() => setOpen(false)} className="block py-3.5">
                  <span className="block text-[15.5px] font-semibold uppercase tracking-[0.08em] text-ink">{item.label}</span>
                  <span className="block text-[14px] italic text-brass">{item.hinglish}</span>
                </Link>
              </li>
            ))}
            <li className="border-b border-rule">
              <Link href="/erp/login" onClick={() => setOpen(false)} className="block py-3.5">
                <span className="block text-[15.5px] font-semibold uppercase tracking-[0.08em] text-ink">Members&apos; Portal</span>
                <span className="block text-[14px] italic text-brass">Apna portal</span>
              </Link>
            </li>
            <li className="py-4">
              <Link
                href="/give"
                onClick={() => setOpen(false)}
                className="block w-full border border-maroon bg-maroon px-6 py-3.5 text-center text-[13px] font-semibold uppercase tracking-[0.1em] text-paper"
              >
                Zakat &amp; Give
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
