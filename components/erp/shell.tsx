"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import styles from "./erp.module.css";

/** The office's menu: a rail on a computer, a sheet behind a button on a phone. */

const GROUPS: { href: string; label: string; admin?: boolean; accountant?: boolean; portal?: boolean; owner?: boolean; money?: boolean; collect?: boolean }[][] = [
  [
    { href: "/erp", label: "Home" },
    { href: "/erp/dashboard", label: "Dashboard" },
    { href: "/erp/money", label: "Money" },
    { href: "/erp/payments", label: "Payments to find", money: true },
    { href: "/erp/ack", label: "Acknowledgement" },
    { href: "/erp/collect", label: "Collection links", collect: true },
    { href: "/erp/accounts", label: "Accounts" },
    { href: "/erp/families", label: "Families" },
    { href: "/erp/stipends", label: "Monthly Stipend" },
    { href: "/erp/works", label: "Village works" },
  ],
  [
    { href: "/erp/members", label: "Members" },
    { href: "/erp/meetings", label: "Meetings and notices" },
  ],
  [
    { href: "/erp/portal", label: "Members' portal", portal: true },
    { href: "/erp/requests", label: "Requests" },
    { href: "/erp/board", label: "Pewe board" },
    { href: "/erp/social", label: "Social media" },
    { href: "/erp/cards", label: "Pewe cards" },
    { href: "/erp/message", label: "Website message" },
    { href: "/erp/flash", label: "Front page flash" },
    { href: "/erp/chat", label: "Pewe chat" },
    { href: "/erp/music", label: "Music list" },
    { href: "/erp/cricket", label: "Cricket guesses" },
    { href: "/erp/approvals", label: "Approvals" },
    { href: "/erp/reports", label: "Reports and Excel" },
    { href: "/erp/history", label: "Who changed what" },
  ],
  [
    // the Accountant keeps the masjid board's times too
    { href: "/erp/namaz", label: "Namaz times", admin: true, accountant: true },
    { href: "/erp/rates", label: "Rates and cricket", admin: true },
    { href: "/erp/people", label: "People with access", admin: true },
    { href: "/erp/readers", label: "Members who see the account", admin: true },
    { href: "/erp/account", label: "My account" },
    { href: "/erp/control", label: "Control room", owner: true },
    { href: "/erp/control/tickets", label: "Tickets", owner: true },
  ],
];

function isHere(path: string, href: string) {
  return href === "/erp" ? path === "/erp" : path === href || path.startsWith(href + "/");
}

export function Nav({
  admin,
  needsMe = 0,
  portal = null,
  owner = false,
  board = 0,
  social = 0,
  cards = 0,
  paid = null,
  accountant = false,
  letters = 0,
  collect = false,
  collectWaiting = 0,
  readers = 0,
}: {
  admin: boolean;
  /** members waiting for a yes or no to see the Pewe account */
  readers?: number;
  /** letters waiting for this person to approve or sign */
  letters?: number;
  /** may make collection links, or handles the money they bring */
  collect?: boolean;
  /** payments from collection links waiting to be checked */
  collectWaiting?: number;
  /** the PSWS Accountant: keeps the namaz times too */
  accountant?: boolean;
  needsMe?: number;
  /** posts waiting for a committee member on the Pewe board */
  board?: number;
  /** pages waiting for the office on the Social media page */
  social?: number;
  /** business cards waiting to be made */
  cards?: number;
  /** for whoever handles money: "I have paid" notes waiting to be found in the bank; null hides the link */
  paid?: number | null;
  /** with the members' portal on: how much there is for the office to do there */
  portal?: number | null;
  /** the website owner, who alone has the control room */
  owner?: boolean;
}) {
  const path = usePathname();
  return (
    <nav className={styles.nav} aria-label="Office">
      {GROUPS.map((g, i) => (
        <div key={i}>
          {i > 0 && <div className={styles.navGroup} />}
          {g
            .filter((l) => (admin || !l.admin || (accountant && !!l.accountant)) && (portal !== null || !l.portal) && (owner || !l.owner) && (paid !== null || !l.money) && (collect || !l.collect))
            .map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`${styles.navLink} ${isHere(path, l.href) ? styles.navActive : ""}`}
                aria-current={isHere(path, l.href) ? "page" : undefined}
              >
                {l.label}
                {l.href === "/erp/approvals" && needsMe > 0 && (
                  <span className={styles.badge} aria-label={`${needsMe} waiting for you`}>
                    {needsMe}
                  </span>
                )}
                {l.href === "/erp/ack" && letters > 0 && (
                  <span className={styles.badge} aria-label={`${letters} letters waiting for you`}>
                    {letters}
                  </span>
                )}
                {l.href === "/erp/collect" && collectWaiting > 0 && (
                  <span className={styles.badge} aria-label={`${collectWaiting} payments to check`}>
                    {collectWaiting}
                  </span>
                )}
                {l.href === "/erp/payments" && !!paid && (
                  <span className={styles.badge} aria-label={`${paid} payments to find`}>
                    {paid}
                  </span>
                )}
                {l.href === "/erp/board" && board > 0 && (
                  <span className={styles.badge} aria-label={`${board} posts waiting`}>
                    {board}
                  </span>
                )}
                {l.href === "/erp/cards" && cards > 0 && (
                  <span className={styles.badge} aria-label={`${cards} cards waiting`}>
                    {cards}
                  </span>
                )}
                {l.href === "/erp/social" && social > 0 && (
                  <span className={styles.badge} aria-label={`${social} pages waiting`}>
                    {social}
                  </span>
                )}
                {l.href === "/erp/readers" && readers > 0 && (
                  <span className={styles.badge} aria-label={`${readers} members waiting`}>
                    {readers}
                  </span>
                )}
                {l.href === "/erp/portal" && !!portal && (
                  <span className={styles.badge} aria-label={`${portal} waiting for the office`}>
                    {portal}
                  </span>
                )}
              </Link>
            ))}
        </div>
      ))}
    </nav>
  );
}

export function MobileMenu({
  admin,
  name,
  needsMe = 0,
  portal = null,
  myPortal = false,
  owner = false,
  board = 0,
  social = 0,
  cards = 0,
  paid = null,
  letters = 0,
  collect = false,
  collectWaiting = 0,
  readers = 0,
  qr = null,
}: {
  admin: boolean;
  name: string;
  /** the website's QR code, drawn on the server, at the foot of the menu */
  qr?: React.ReactNode;
  readers?: number;
  letters?: number;
  collect?: boolean;
  collectWaiting?: number;
  needsMe?: number;
  board?: number;
  social?: number;
  /** business cards waiting to be made */
  cards?: number;
  paid?: number | null;
  portal?: number | null;
  /** a link to their own member's page, which a computer shows in the header instead */
  myPortal?: boolean;
  owner?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  return (
    <>
      <button
        type="button"
        className={styles.menuButton}
        aria-expanded={open}
        aria-controls="erp-menu"
        onClick={() => setOpen((o) => !o)}
      >
        {open ? "Close" : "Menu"}
        {!open && needsMe + board + social + cards + letters + collectWaiting + readers + (paid ?? 0) + (portal ?? 0) > 0 && (
          <span className={styles.badge}>{needsMe + board + social + cards + letters + collectWaiting + readers + (paid ?? 0) + (portal ?? 0)}</span>
        )}
      </button>
      {open && (
        <div id="erp-menu" className={styles.menuSheet}>
          <p className={styles.menuWho}>
            Signed in as {name}
            {myPortal && (
              <>
                {" · "}
                <Link href="/erp/me">My portal</Link>
              </>
            )}
          </p>
          <Nav admin={admin} needsMe={needsMe} portal={portal} owner={owner} board={board} social={social} cards={cards} paid={paid} letters={letters} collect={collect} collectWaiting={collectWaiting} readers={readers} />
          {qr}
        </div>
      )}
    </>
  );
}

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button type="button" className={styles.btnQuiet} onClick={() => window.print()}>
      {label}
    </button>
  );
}
