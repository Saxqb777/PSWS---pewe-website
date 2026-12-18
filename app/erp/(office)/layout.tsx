import Link from "next/link";
import { OWNER_PHONE, holdsAccountant, isDemo, requireUser, whoBehind } from "@/lib/erp/auth";
import { canDo } from "@/lib/erp/labels";
import { waitingForMe } from "@/lib/erp/books";
import { portalOn } from "@/lib/erp/flags";
import { officeWaiting } from "@/lib/erp/portal";
import { waitingCount } from "@/lib/erp/board";
import { socialWaitingCount } from "@/lib/erp/social";
import { cardsWaitingCount } from "@/lib/erp/cards";
import { paidWaitingCount } from "@/lib/erp/paid";
import { lettersForMe } from "@/lib/erp/ack";
import { collectWaitingCount, seesLinks } from "@/lib/erp/collect";
import { waitingReaders } from "@/lib/erp/readers";
import { Dock, Nav, type Counts, type Who } from "@/components/erp/shell";
import { ViewPrefs } from "@/components/erp/view-prefs";
import { Icon } from "@/components/erp/icons";
import { SiteQr } from "@/components/erp/site-qr";
import styles from "@/components/erp/erp.module.css";
import { backToOwnerAction, switchToAccountantAction } from "./control/actions";

/**
 * The frame round every office page. Each page and each action checks who
 * is signed in for itself as well; this only draws the menu.
 */
export default async function OfficeLayout({ children }: { children: React.ReactNode }) {
  const u = await requireUser();
  const admin = canDo(u.role, "admin");
  const accountant = u.role === "accountant";
  const owner = u.phone === OWNER_PHONE;
  // the Accountant, or the owner covering for them
  const money = accountant || owner;
  const [needsMe, portal, behind, holder, board, paid, social, cards, letters, collect, readers, demo] = await Promise.all([
    waitingForMe(u.id),
    portalOn() ? officeWaiting(u.id) : Promise.resolve(null),
    accountant ? whoBehind() : Promise.resolve(null),
    // whoever holds the Accountant's account switches to it from here, without its password
    !accountant && u.phone !== OWNER_PHONE ? holdsAccountant(u.id) : Promise.resolve(false),
    // posts waiting for a committee member on the Pewe board
    canDo(u.role, "editor") ? waitingCount() : Promise.resolve(0),
    // "I have paid" notes from the Donate page, for whoever handles money
    money ? paidWaitingCount() : Promise.resolve(0),
    // pages sent for the website's Social media page
    canDo(u.role, "editor") ? socialWaitingCount() : Promise.resolve(0),
    // business cards waiting to be made
    canDo(u.role, "editor") ? cardsWaitingCount() : Promise.resolve(0),
    // letters waiting for this person to approve or sign
    lettersForMe(u.id),
    // collection links: those who make them, and whoever handles the money they bring
    seesLinks(u).catch(() => false),
    // members waiting for a yes or no to see the Pewe account (admins decide)
    admin ? waitingReaders().catch(() => 0) : Promise.resolve(0),
    isDemo(),
  ]);
  const collectWaiting = collect && money ? await collectWaitingCount() : 0;
  const who: Who = { admin, editor: canDo(u.role, "editor"), accountant, owner, money, collect, portal: portal !== null };
  const counts: Counts = {
    needsMe,
    letters,
    collectWaiting,
    // everything waiting to be found in the bank, on one page
    match: money ? paid + collectWaiting + (portal?.pledges ?? 0) : 0,
    board,
    social,
    cards,
    readers,
    portal: portal ? portal.pledges + portal.asks + portal.messages : 0,
  };
  const waiting = needsMe + letters + (money ? paid + collectWaiting : 0);
  return (
    <>
      <header className={styles.top}>
        <Link href="/erp" className={styles.brand}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/psws-seal.jpg" alt="" width={38} height={38} className={styles.seal} />
          <span>
            PSWS Office
            <small>
              {u.name}
              {u.post ? ` · ${u.post}` : ""}
            </small>
          </span>
        </Link>
        <div className={styles.topIcons}>
          <ViewPrefs />
          <a href="/" className={styles.topIcon} aria-label="Open the PSWS website" title="pewe-psws.com">
            <Icon name="globe" />
          </a>
          {portal !== null && !owner && !accountant && (
            <Link href="/erp/me" className={styles.topPill}>
              My portal
            </Link>
          )}
          <Link href="/erp#kaam" className={styles.topIcon} aria-label={waiting ? `${waiting} waiting for you` : "Nothing waiting for you"}>
            <Icon name="bell" />
            {waiting > 0 && <span className={styles.topDot} />}
          </Link>
          <Link href="/erp/account" className={styles.topIcon} aria-label="My account">
            <Icon name="user" />
          </Link>
        </div>
      </header>
      {behind && (
        <form action={backToOwnerAction} className={styles.workingAs}>
          <span>
            You are working as the <b>PSWS Accountant</b>.
          </span>
          <button type="submit">{behind.owner ? "Back to you" : `Back to ${behind.name.split(" ")[0]}`}</button>
        </form>
      )}
      {holder && (
        <form action={switchToAccountantAction} className={`${styles.workingAs} ${styles.switchBar}`}>
          <span>
            You hold the <b>PSWS Accountant</b> account.
          </span>
          <button type="submit">Switch to the Accountant</button>
        </form>
      )}
      <div className={styles.frame}>
        <aside className={styles.rail}>
          <Nav who={who} counts={counts} />
          <SiteQr />
        </aside>
        <main className={styles.main}>{children}</main>
      </div>
      <Dock who={who} counts={counts} name={u.name} qr={<SiteQr wide />} myPortal={portal !== null && !owner && !accountant} />
    </>
  );
}
