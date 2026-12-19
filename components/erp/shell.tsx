"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon, type IconName } from "./icons";
import styles from "./erp.module.css";
import { printPage } from "@/lib/print-page";

/**
 * The office's menu: grouped with icons in a rail on a computer; on a phone a
 * bar at the foot (Ghar · Paisa · ＋ · Madad · Aur), where ＋ holds the jobs
 * this person does most and Aur holds the whole menu.
 */

/** What the person signed in may see. Every page checks for itself as well: this only hides links. */
export type Who = {
  admin: boolean;
  /** editor or more: may add and change */
  editor: boolean;
  /** the PSWS Accountant: keeps the namaz times too */
  accountant: boolean;
  /** the website owner, who alone has the control room */
  owner: boolean;
  /** receives and pays money: the Accountant, or the owner */
  money: boolean;
  /** may make collection links, or handles the money they bring */
  collect: boolean;
  /** the members' portal is on */
  portal: boolean;
};

/** How much is waiting, for the little red numbers. */
export type Counts = {
  needsMe: number;
  letters: number;
  collectWaiting: number;
  /** payments to find in the bank: "I have paid" notes, collection entries, portal pledges */
  match: number;
  board: number;
  social: number;
  cards: number;
  readers: number;
  portal: number;
};

type Need = "admin" | "editor" | "namaz" | "owner" | "money" | "collect" | "portal";
type Item = { href: string; label: string; hi?: string; icon: IconName; need?: Need; badge?: keyof Counts };
type Group = { title: string | null; hi?: string; icon?: IconName; items: Item[] };

const GROUPS: Group[] = [
  { title: null, items: [{ href: "/erp", label: "Home", hi: "Ghar", icon: "home" }] },
  {
    title: "Money",
    hi: "Paisa",
    icon: "rupee",
    items: [
      { href: "/erp/money", label: "Money in and out", hi: "Aaya, diya", icon: "rupee" },
      { href: "/erp/match", label: "Find in the bank", hi: "Bank mein dhoondo", icon: "search", need: "money", badge: "match" },
      { href: "/erp/accounts", label: "Bank and cash", hi: "Khate", icon: "bank" },
      { href: "/erp/collect", label: "Collection links", hi: "Chanda link", icon: "cash", need: "collect", badge: "collectWaiting" },
      { href: "/erp/ack", label: "Letters", hi: "Bank patra, raseed", icon: "letter", badge: "letters" },
      { href: "/erp/approvals", label: "Approvals", hi: "Haan ya na", icon: "shield", badge: "needsMe" },
      { href: "/erp/reports", label: "Reports and Excel", hi: "Hisaab", icon: "chart" },
      { href: "/erp/dashboard", label: "Dashboard", hi: "Ek nazar", icon: "grid" },
    ],
  },
  {
    title: "Help",
    hi: "Madad",
    icon: "heart",
    items: [
      { href: "/erp/families", label: "Families", hi: "Parivaar", icon: "family" },
      { href: "/erp/stipends", label: "Monthly stipend", hi: "Har mahina", icon: "month" },
      { href: "/erp/requests", label: "Requests for help", hi: "Arzi", icon: "hand" },
      { href: "/erp/works", label: "Village works", hi: "Gaon ke kaam", icon: "tools" },
    ],
  },
  {
    title: "People",
    hi: "Log",
    icon: "users",
    items: [
      { href: "/erp/members", label: "Members", hi: "Sadasya", icon: "users" },
      { href: "/erp/meetings", label: "Meetings and notices", hi: "Baithak", icon: "cal" },
      { href: "/erp/portal", label: "Members' portal", icon: "globe", need: "portal", badge: "portal" },
      { href: "/erp/readers", label: "Members who see the account", icon: "eye", need: "admin", badge: "readers" },
    ],
  },
  {
    title: "Website",
    hi: "Site",
    icon: "globe",
    items: [
      { href: "/erp/board", label: "Pewe board", icon: "mega", badge: "board" },
      { href: "/erp/social", label: "Social media", icon: "globe", need: "editor", badge: "social" },
      { href: "/erp/cards", label: "Pewe cards", icon: "ticket", need: "editor", badge: "cards" },
      { href: "/erp/message", label: "Website message", icon: "pen", need: "editor" },
      { href: "/erp/flash", label: "Front page flash", icon: "mega", need: "editor" },
      { href: "/erp/chat", label: "Pewe chat", icon: "wa" },
      { href: "/erp/music", label: "Music list", icon: "book", need: "editor" },
      { href: "/erp/cricket", label: "Cricket guesses", icon: "check", need: "editor" },
    ],
  },
  {
    title: "Settings",
    hi: "Setting",
    icon: "gear",
    items: [
      { href: "/erp/namaz", label: "Namaz times", icon: "moon", need: "namaz" },
      { href: "/erp/rates", label: "Rates and cricket", icon: "chart", need: "admin" },
      { href: "/erp/people", label: "People with access", icon: "useradd", need: "admin" },
      { href: "/erp/account", label: "My account", hi: "Mera khata", icon: "user" },
      { href: "/erp/history", label: "Who changed what", icon: "history" },
      { href: "/erp/control", label: "Control room", icon: "gear", need: "owner" },
      { href: "/erp/control/tickets", label: "Tickets", icon: "ticket", need: "owner" },
    ],
  },
];

function allowed(need: Need | undefined, w: Who) {
  switch (need) {
    case undefined:
      return true;
    case "namaz":
      return w.admin || w.accountant;
    default:
      return w[need];
  }
}

function isHere(path: string, href: string) {
  return href === "/erp" ? path === "/erp" : path === href || path.startsWith(href + "/");
}

function Badge({ n, what }: { n: number; what: string }) {
  if (!n) return null;
  return (
    <span className={styles.badge} aria-label={`${n} ${what}`}>
      {n}
    </span>
  );
}

/** The whole menu, in its groups. The rail on a computer; the Aur sheet on a phone. */
export function Nav({ who, counts }: { who: Who; counts: Counts }) {
  const path = usePathname();
  // the deepest link that matches is the one lit: Tickets, not Control room as well
  const here = GROUPS.flatMap((g) => g.items)
    .filter((l) => isHere(path, l.href))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav className={styles.nav} aria-label="Office">
      {GROUPS.map((g, i) => {
        const items = g.items.filter((l) => allowed(l.need, who));
        if (!items.length) return null;
        return (
          <div key={i} className={styles.navGroup}>
            {g.title && (
              <p className={styles.navHead}>
                {g.icon && <Icon name={g.icon} size={16} />}
                {g.title}
                {g.hi && <span>{g.hi}</span>}
              </p>
            )}
            {items.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`${styles.navLink} ${here === l.href ? styles.navActive : ""}`}
                aria-current={here === l.href ? "page" : undefined}
              >
                <span className={styles.navIcon}>
                  <Icon name={l.icon} size={19} />
                </span>
                <span className={styles.navText}>
                  {l.label}
                  {l.hi && <small>{l.hi}</small>}
                </span>
                {l.badge && <Badge n={counts[l.badge]} what="waiting" />}
              </Link>
            ))}
          </div>
        );
      })}
    </nav>
  );
}

type Job = { href: string; label: string; hi: string; icon: IconName; tone: "in" | "out" | "gold" | "lead" };

/** The ＋ sheet: what this person does most, by what they do in the office. */
function jobsFor(w: Who): Job[] {
  if (w.money) {
    return [
      { href: "/erp/money/in/new", label: "Money received", hi: "Paisa aaya", icon: "in", tone: "in" },
      { href: "/erp/money/out/new", label: "Money paid", hi: "Paisa diya", icon: "out", tone: "out" },
      { href: "/erp/money/out/new?for=family", label: "Family helped", hi: "Madad di", icon: "heart", tone: "out" },
      { href: "/erp/match", label: "Find in the bank", hi: "Bank mein dhoondo", icon: "search", tone: "gold" },
      { href: "/erp/accounts#move", label: "Bank ⇄ Cash", hi: "Jama, nikala", icon: "swap", tone: "lead" },
      { href: "/erp/ack/new", label: "Letter", hi: "Bank patra", icon: "letter", tone: "lead" },
    ];
  }
  if (!w.editor) return [];
  const jobs: Job[] = [
    { href: "/erp/meetings/new", label: "Meeting or notice", hi: "Baithak", icon: "cal", tone: "lead" },
    { href: "/erp/requests/new", label: "Request for help", hi: "Arzi likho", icon: "hand", tone: "out" },
    { href: "/erp/families/new", label: "New family", hi: "Parivaar", icon: "family", tone: "out" },
    { href: "/erp/works/new", label: "Village work", hi: "Gaon ka kaam", icon: "tools", tone: "gold" },
    { href: "/erp/ack/new", label: "Letter", hi: "Bank patra", icon: "letter", tone: "lead" },
  ];
  if (w.collect) jobs.push({ href: "/erp/collect", label: "Collection link", hi: "Chanda link", icon: "cash", tone: "in" });
  return jobs;
}

const TONE = { in: styles.toneIn, out: styles.toneOut, gold: styles.toneGold, lead: styles.toneLead };

/** On a phone: the bar at the foot, the ＋ sheet and the whole menu. Hidden on a computer, which has the rail. */
export function Dock({
  who,
  counts,
  name,
  qr = null,
  myPortal = false,
}: {
  who: Who;
  counts: Counts;
  name: string;
  qr?: React.ReactNode;
  myPortal?: boolean;
}) {
  const [sheet, setSheet] = useState<null | "plus" | "menu">(null);
  const path = usePathname();
  useEffect(() => setSheet(null), [path]);
  useEffect(() => {
    if (!sheet) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setSheet(null);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [sheet]);
  const jobs = jobsFor(who);
  const all = Object.values(counts).reduce((a, b) => a + b, 0);
  const money = ["/erp/money", "/erp/match", "/erp/accounts", "/erp/payments", "/erp/collect", "/erp/ack", "/erp/approvals", "/erp/reports"].some((h) => isHere(path, h));
  const help = ["/erp/families", "/erp/stipends", "/erp/requests", "/erp/works"].some((h) => isHere(path, h));
  return (
    <>
      <nav className={styles.dock} aria-label="Office, quick">
        <Link href="/erp" className={path === "/erp" ? styles.dockOn : undefined} aria-current={path === "/erp" ? "page" : undefined}>
          <Icon name="home" />
          Ghar
        </Link>
        <Link href="/erp/money" className={money ? styles.dockOn : undefined}>
          <Icon name="rupee" />
          Paisa
        </Link>
        {jobs.length > 0 && (
          <button
            type="button"
            className={styles.dockPlus}
            aria-expanded={sheet === "plus"}
            aria-controls="erp-plus"
            onClick={() => setSheet((s) => (s === "plus" ? null : "plus"))}
          >
            <i>
              <Icon name={sheet === "plus" ? "x" : "plus"} size={28} />
            </i>
            <span className={styles.srOnly}>{sheet === "plus" ? "Close" : "Add something"}</span>
          </button>
        )}
        <Link href="/erp/families" className={help ? styles.dockOn : undefined}>
          <Icon name="heart" />
          Madad
        </Link>
        <button
          type="button"
          className={sheet === "menu" ? styles.dockOn : undefined}
          aria-expanded={sheet === "menu"}
          aria-controls="erp-menu"
          onClick={() => setSheet((s) => (s === "menu" ? null : "menu"))}
        >
          <Icon name="grid" />
          Aur
          {sheet !== "menu" && all > 0 && <span className={styles.dockDot} aria-label={`${all} waiting`} />}
        </button>
      </nav>

      {sheet && <button type="button" className={styles.dim} aria-label="Close" onClick={() => setSheet(null)} />}

      {sheet === "plus" && (
        <div id="erp-plus" className={styles.sheet} role="dialog" aria-label="What do you want to do?">
          <div className={styles.handle} />
          <p className={styles.sheetHead}>
            Kya karna hai?
            <small>What do you want to do?</small>
          </p>
          <div className={styles.sgrid}>
            {jobs.map((j) => (
              <Link key={j.href} href={j.href} className={styles.sjob}>
                <span className={`${styles.chip} ${TONE[j.tone]}`}>
                  <Icon name={j.icon} size={24} />
                </span>
                {j.hi}
                <small>{j.label}</small>
              </Link>
            ))}
          </div>
        </div>
      )}

      {sheet === "menu" && (
        <div id="erp-menu" className={`${styles.sheet} ${styles.sheetTall}`} role="dialog" aria-label="Menu">
          <div className={styles.handle} />
          <p className={styles.sheetHead}>
            Sab kuch
            <small>Signed in as {name}</small>
          </p>
          {myPortal && (
            <Link href="/erp/me" className={styles.sheetPortal}>
              <Icon name="user" size={20} />
              My portal
              <small>Apna khata, apni raseedein</small>
            </Link>
          )}
          <Nav who={who} counts={counts} />
          {qr}
        </div>
      )}
    </>
  );
}

export function PrintButton({ label = "Print" }: { label?: string }) {
  return (
    <button type="button" className={styles.btnQuiet} onClick={printPage}>
      {label}
    </button>
  );
}
