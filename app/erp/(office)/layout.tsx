import Link from "next/link";
import { OWNER_PHONE, holdsAccountant, requireUser, whoBehind } from "@/lib/erp/auth";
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
import { MobileMenu, Nav } from "@/components/erp/shell";
import { DemoTour } from "@/components/erp/demo-tour";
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
  const [needsMe, portal, behind, holder, board, paid, social, cards, letters, collect, readers] = await Promise.all([
    waitingForMe(u.id),
    portalOn() ? officeWaiting(u.id).then((w) => w.pledges + w.asks + w.messages) : Promise.resolve(null),
    accountant ? whoBehind() : Promise.resolve(null),
    // whoever holds the Accountant's account switches to it from here, without its password
    !accountant && u.phone !== OWNER_PHONE ? holdsAccountant(u.id) : Promise.resolve(false),
    // posts waiting for a committee member on the Pewe board
    canDo(u.role, "editor") ? waitingCount() : Promise.resolve(0),
    // "I have paid" notes from the Donate page, for whoever handles money
    accountant || u.phone === OWNER_PHONE ? paidWaitingCount() : Promise.resolve(null),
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
  ]);
  const collectWaiting = collect && (accountant || u.phone === OWNER_PHONE) ? await collectWaitingCount() : 0;
  return (
    <>
      <header className={styles.top}>
        <Link href="/erp" className={styles.brand}>
          PSWS <span className={styles.brandWord}>Office</span>
        </Link>
        <a href="/" className={styles.who} title="Open the PSWS website">
          Website ↗
        </a>
        {portal !== null && u.phone !== OWNER_PHONE && !accountant ? (
          <Link href="/erp/me" className={styles.who}>
            My portal
          </Link>
        ) : (
          <Link href="/erp/account" className={styles.who}>
            {u.name}
            {u.post ? ` · ${u.post}` : ""}
          </Link>
        )}
        <MobileMenu
          admin={admin}
          name={u.name}
          needsMe={needsMe}
          portal={portal}
          myPortal={portal !== null && u.phone !== OWNER_PHONE && !accountant}
          owner={u.phone === OWNER_PHONE}
          board={board}
          social={social}
          cards={cards}
          paid={paid}
          letters={letters}
          collect={collect}
          collectWaiting={collectWaiting}
          readers={readers}
          qr={<SiteQr wide />}
        />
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
          <Nav
            admin={admin}
            accountant={accountant}
            needsMe={needsMe}
            portal={portal}
            owner={u.phone === OWNER_PHONE}
            board={board}
            social={social}
            cards={cards}
            paid={paid}
            letters={letters}
            collect={collect}
            collectWaiting={collectWaiting}
            readers={readers}
          />
          <SiteQr />
        </aside>
        <main className={styles.main}>{children}</main>
      </div>
      <DemoTour />
    </>
  );
}
