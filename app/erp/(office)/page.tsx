import Link from "next/link";
import { requireUser } from "@/lib/erp/auth";
import { listMoney, listRequests, stipendLines, totals } from "@/lib/erp/data";
import { KINDS, canDo, fyOf, fyRange, inr, showDate, showDay, showMonth, thisMonthIST, todayIST, labelOf, handlesMoney } from "@/lib/erp/labels";
import { Empty, MoneyList, Section } from "@/components/erp/ui";
import { ACTION_LABEL, approvalsForMe, fundBalances, getOpening, placeBalances } from "@/lib/erp/books";
import { portalOn } from "@/lib/erp/flags";
import { officeWaiting } from "@/lib/erp/portal";
import { openEnquiries } from "@/lib/erp/enquiry";
import styles from "@/components/erp/erp.module.css";
import { maskMoneyRow, maskRequest, seesNames } from "@/lib/erp/privacy";
import { NotifyCard } from "@/components/erp/notify";
import { Icon, type IconName } from "@/components/erp/icons";
import { lettersForMe } from "@/lib/erp/ack";
import { paidWaitingCount } from "@/lib/erp/paid";
import { collectWaitingCount } from "@/lib/erp/collect";
import { waitingCount } from "@/lib/erp/board";
import { pushPublicKey } from "@/lib/erp/push";
import p from "@/components/erp/portal.module.css";

export const metadata = { title: "Home" };

export default async function OfficeHome({ searchParams }: { searchParams: Promise<{ denied?: string; welcome?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const today = todayIST();
  const month = thisMonthIST();
  const monthName = showMonth(month).split(" ")[0];
  const fy = fyOf(today);
  const year = fyRange(fy);
  const sees = seesNames(u);
  const editor = canDo(u.role, "editor");
  const money = handlesMoney(u);
  const [m, y, waitingAll, stipends, latestAll, opening, places, funds, forMe, portal, enquiries, letters, paidNotes, collectIn, board] =
    await Promise.all([
      totals(`${month}-01`, today),
      totals(year.from, year.to),
      listRequests({ open: true }),
      stipendLines(month),
      listMoney({ fy, month: null, dir: "all", q: null, sees }),
      getOpening(),
      placeBalances(),
      fundBalances(),
      approvalsForMe(u.id),
      portalOn() ? officeWaiting(u.id) : Promise.resolve(null),
      openEnquiries(),
      lettersForMe(u.id),
      money ? paidWaitingCount() : Promise.resolve(0),
      money ? collectWaitingCount() : Promise.resolve(0),
      editor ? waitingCount() : Promise.resolve(0),
    ]);
  // the people helped show by their code to anyone who may not see names
  const waiting = waitingAll.map((r) => maskRequest(r, sees));
  const latest = latestAll.map((r) => maskMoneyRow(r, sees));
  const zakat = funds.find((f) => f.head === "zakat");
  const paid = stipends.filter((s) => s.paid_voucher).length;
  const toPay = stipends.length - paid;
  const toFind = paidNotes + collectIn + (money ? (portal?.pledges ?? 0) : 0);

  // "Kya karna hai?": the four jobs this person does most
  const tiles: Tile[] = money
    ? [
        { href: "/erp/money/in/new", hi: "Paisa aaya", en: "Money received", icon: "in", tone: styles.toneIn },
        { href: "/erp/money/out/new", hi: "Paisa diya", en: "Money paid", icon: "out", tone: styles.toneOut },
        { href: "/erp/match", hi: "Bank mein dhoondo", en: "Find a payment", icon: "search", tone: styles.toneGold, n: toFind },
        { href: "/erp/money/out/new?for=family", hi: "Family ko madad", en: "Family helped", icon: "heart", tone: styles.toneLead },
      ]
    : editor
      ? [
          { href: "/erp/meetings/new", hi: "Baithak, notice", en: "Meeting or notice", icon: "cal", tone: styles.toneLead },
          { href: "/erp/requests/new", hi: "Arzi likho", en: "Request for help", icon: "hand", tone: styles.toneOut },
          { href: "/erp/works/new", hi: "Gaon ka kaam", en: "Village work", icon: "tools", tone: styles.toneGold },
          { href: "/erp/ack/new", hi: "Bank patra", en: "Letter", icon: "letter", tone: styles.toneIn },
        ]
      : [];

  // "Aapka kaam": everything waiting for this person, most pressing first
  const jobs: Job[] = [
    { href: "/erp/approvals", icon: "shield", text: "Approvals waiting for your yes", sub: "Haan ya na dijiye", n: forMe.length },
    { href: "/erp/ack", icon: "letter", text: "Letters to approve or sign", sub: "Sign here · Yahan sign karein", n: letters },
    money && { href: "/erp/match", icon: "search", text: "Payments to find in the bank", sub: "Mil gaya? Raseed banao", n: toFind },
    money && { href: "/erp/stipends", icon: "month", text: `${monthName} stipends to pay`, sub: `${paid} of ${stipends.length} paid`, n: toPay },
    { href: "/erp/requests", icon: "hand", text: "Requests for help, open", sub: "Arzi", n: enquiries },
    { href: "/erp/families", icon: "family", text: "Families waiting for a decision", sub: "Faisla baaki", n: waiting.length },
    portal && { href: "/erp/portal", icon: "globe", text: "Members' asks and messages", sub: "Members' portal", n: portal.asks + portal.messages },
    editor && { href: "/erp/board", icon: "mega", text: "Posts waiting on the Pewe board", sub: "Board", n: board },
  ].filter((j): j is Job => !!j && j.n > 0);

  return (
    <>
      <p className={styles.today}>
        {showDay(today)} {today.slice(0, 4)}
      </p>

      {sp.welcome && (
        <p className={styles.formDone}>You are in. On your phone, add this page to the home screen so the office is one tap away.</p>
      )}
      {sp.denied && (
        <p className={`${styles.banner} ${styles.bannerWarn}`}>
          You can see everything here but cannot add or change entries. Ask an admin if you need to.
        </p>
      )}

      <section className={styles.bal} aria-label="Money in hand">
        <p className={styles.balLab}>
          <span>{opening ? "Kul paisa · Total with PSWS" : `${monthName}: received`}</span>
          <Link href="/erp/accounts">
            Khate <Icon name="chev" size={18} />
          </Link>
        </p>
        <p className={styles.balAmt}>
          <span>₹</span>
          {(opening ? inr(places.cash + places.bank) : inr(m.in_paise)).replace("₹", "")}
        </p>
        <div className={styles.balSplit}>
          {opening ? (
            <>
              <div>
                Cash
                <b>{inr(places.cash)}</b>
              </div>
              <div>
                Bank
                <b>{inr(places.bank)}</b>
              </div>
              {zakat && (
                <div>
                  Zakat left
                  <b>{inr(zakat.left)}</b>
                </div>
              )}
            </>
          ) : (
            <>
              <div>
                {monthName}: paid
                <b>{inr(m.out_paise)}</b>
              </div>
              <div>
                Since 1 April
                <b>{inr(y.in_paise)}</b>
              </div>
            </>
          )}
        </div>
        <p className={styles.balFoot}>
          {monthName}: <b className={styles.balIn}>+{inr(m.in_paise)}</b> aaya · <b className={styles.balOut}>−{inr(m.out_paise)}</b> gaya
        </p>
      </section>

      {tiles.length > 0 && (
        <>
          <h2 className={styles.h2}>
            Kya karna hai?<small className={styles.h2Small}>What do you want to do?</small>
          </h2>
          <nav aria-label="Add" className={styles.tiles}>
            {tiles.map((t) => (
              <Link key={t.href} href={t.href} className={styles.tile}>
                <span className={`${styles.chip} ${t.tone}`}>
                  <Icon name={t.icon} size={22} />
                </span>
                <span>
                  <b>{t.hi}</b>
                  <small>{t.en}</small>
                </span>
                {!!t.n && <span className={styles.badge}>{t.n}</span>}
              </Link>
            ))}
          </nav>
        </>
      )}

      <h2 className={styles.h2} id="kaam">
        Aapka kaam<small className={styles.h2Small}>Waiting for you</small>
        {jobs.length > 0 && <span className={styles.pill}>{jobs.reduce((a, j) => a + j.n, 0)}</span>}
      </h2>
      {jobs.length ? (
        <ul className={styles.inbox}>
          {jobs.map((j) => (
            <li key={j.href}>
              <Link href={j.href}>
                <span className={`${styles.chip} ${styles.toneLead}`}>
                  <Icon name={j.icon} size={21} />
                </span>
                <span className={styles.inboxText}>
                  <b>{j.text}</b>
                  <small>{j.sub}</small>
                </span>
                <span className={styles.badge}>{j.n}</span>
                <Icon name="chev" size={20} className={styles.chev} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.allDone}>
          <span className={`${styles.chip} ${styles.toneIn}`}>
            <Icon name="check" size={22} />
          </span>
          <span>
            <b>Sab ho gaya</b>
            <small>Nothing is waiting for you right now.</small>
          </span>
        </p>
      )}

      {forMe.length > 0 && (
        <ul className={styles.list} style={{ marginTop: 10 }}>
          {forMe.slice(0, 3).map((a) => (
            <li key={a.id} className={styles.row}>
              <Link href={`/erp/approvals/${a.id}`} className={styles.rowLink}>
                <span className={styles.rowMain}>
                  <span className={styles.rowTitle}>
                    {ACTION_LABEL[a.action]} {a.summary}
                  </span>
                  <span className={styles.rowMeta}>
                    Asked by {a.asked_by_name}: {a.reason}
                  </span>
                </span>
                <span className={styles.rowAmt}>
                  {a.yes} of {a.needed}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {editor && (
        <NotifyCard
          className={p.install}
          button={styles.btn}
          publicKey={pushPublicKey()}
          line={
            money
              ? "A word when a member says they paid, or a change needs your approval."
              : "A word when an ask or a change needs your approval, or a member writes in."
          }
        />
      )}

      <Section title="Latest" link={latest.length ? { href: "/erp/money", label: "All money" } : undefined} />
      {latest.length ? (
        <MoneyList rows={latest.slice(0, 6)} />
      ) : (
        <Empty
          action={
            money ? (
              <Link href="/erp/money/in/new" className={styles.btn}>
                Add the first receipt
              </Link>
            ) : null
          }
        >
          Nothing entered yet. Start with the next receipt or payment; past years can be brought in later.
        </Empty>
      )}

      {waiting.length > 0 && (
        <>
          <Section title="Families waiting for a decision" link={{ href: "/erp/families", label: "Families" }} />
          <ul className={styles.list}>
            {waiting.slice(0, 4).map((r) => (
              <li key={r.id} className={styles.row}>
                <Link href={`/erp/families/${r.family_id}`} className={styles.rowLink}>
                  <span className={styles.rowMain}>
                    <span className={styles.rowTitle}>{r.family_name}</span>
                    <span className={styles.rowMeta}>
                      {labelOf(KINDS, r.kind, r.kind_other)} · asked {showDate(r.asked_on)}
                      {r.status === "approved" && <span className={`${styles.tag} ${styles.tagIn}`}>approved, to pay</span>}
                    </span>
                  </span>
                  <span className={styles.rowAmt}>
                    {r.approved_paise ? inr(r.approved_paise) : r.asked_paise ? inr(r.asked_paise) : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}

type Tile = { href: string; hi: string; en: string; icon: IconName; tone: string; n?: number };
type Job = { href: string; icon: IconName; text: string; sub: string; n: number };
