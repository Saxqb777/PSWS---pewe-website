import Link from "next/link";
import { requireUser, siteOrigin } from "@/lib/erp/auth";
import { listReaders, type ReaderRow } from "@/lib/erp/readers";
import { showPhone, showWhen } from "@/lib/erp/labels";
import { waLink } from "@/lib/erp/form-state";
import { ErpForm, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import rd from "@/components/erp/readers.module.css";
import { decideReaderAction } from "./actions";

export const metadata = { title: "Members who see the account" };

function Who({ r }: { r: ReaderRow }) {
  return (
    <span className={styles.rowMain}>
      <span className={styles.rowTitle}>{r.name}</span>
      <span className={styles.rowMeta}>{[r.lives_in, showPhone(r.phone), r.email].filter(Boolean).join(" · ")}</span>
      <span className={styles.rowMeta}>
        {r.status === "waiting"
          ? `Asked ${showWhen(r.created_at)}`
          : [
              r.decided_at &&
                `${r.status === "approved" ? "Yes" : r.status === "declined" ? "No" : "Taken off"} ${showWhen(r.decided_at)}${r.decided_by_name ? ` by ${r.decided_by_name}` : ""}`,
              r.status === "approved" && (r.last_seen_at ? `last in ${showWhen(r.last_seen_at)}` : "not signed in yet"),
            ]
              .filter(Boolean)
              .join(" · ")}
      </span>
    </span>
  );
}

function Decide({
  id,
  to,
  label,
  quiet = false,
  danger = false,
  confirm,
}: {
  id: number;
  to: string;
  label: string;
  quiet?: boolean;
  danger?: boolean;
  confirm?: string;
}) {
  return (
    <ErpForm action={decideReaderAction} confirm={confirm} className={rd.inline}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="to" value={to} />
      <Submit quiet={quiet} danger={danger} busy="…">
        {label}
      </Submit>
    </ErpForm>
  );
}

/**
 * Members ask with their Google account to see the Pewe account (the balance,
 * money in and money given out, totals only); one of the committee says yes
 * or no here. Admins only: the list holds members' mobile numbers.
 */
export default async function ReadersPage({
  searchParams,
}: {
  searchParams: Promise<{ yes?: string; done?: string }>;
}) {
  await requireUser("admin");
  const sp = await searchParams;
  const [all, origin] = await Promise.all([listReaders(), siteOrigin()]);
  const said = all.find((r) => String(r.id) === sp.yes && r.status === "approved");
  const sayYes = said
    ? `Assalamu alaikum ${said.name.split(" ")[0]}. The PSWS Management has said yes: you can see the Pewe account now.\n\nOpen ${origin}/erp/pewe and tap Sign in with Google (with ${said.email}).`
    : "";
  const waiting = all.filter((r) => r.status === "waiting");
  const seeing = all.filter((r) => r.status === "approved");
  const off = all.filter((r) => r.status === "declined" || r.status === "removed");
  const groupMessage = [
    "Members can now see the Pewe account: what is in it, the money received and the money given out, month by month. Totals only, no names.",
    "",
    `1. Open ${origin}/erp/pewe`,
    "2. Tap Sign in with Google (your Gmail).",
    "3. The first time, give your name, mobile and town. One of the Management says yes, then sign in again.",
  ].join("\n");

  return (
    <>
      <PageHead
        title="Members who see the account"
        sub="Members sign in with Google and see the Pewe account: the balance, money received and money given out, in totals. No names, no phones, no single payments."
      />

      {said && (
        <section className={styles.line} style={{ marginBottom: 16 }}>
          <span className={styles.formDone} style={{ margin: 0 }}>
            {said.name} can see the Pewe account now.
          </span>
          <a className={styles.btn} href={waLink(said.phone, sayYes)} target="_blank" rel="noopener noreferrer">
            Tell {said.name.split(" ")[0]} on WhatsApp
          </a>
        </section>
      )}
      {sp.done && (
        <p className={styles.formDone}>
          {sp.done === "declined" ? "Done: not given." : "Done: they can no longer see the account."}
        </p>
      )}

      <section className={styles.line} style={{ marginBottom: 16 }}>
        <span>
          <Link href="/erp/pewe">See what members see</Link>
        </span>
        <a className={styles.btn} href={waLink(null, groupMessage)} target="_blank" rel="noopener noreferrer">
          Tell the group
        </a>
      </section>

      <h2 className={styles.h2}>Waiting for a yes or no {waiting.length > 0 && `(${waiting.length})`}</h2>
      {waiting.length === 0 ? (
        <p className={styles.p}>Nobody is waiting.</p>
      ) : (
        <ul className={styles.list}>
          {waiting.map((r) => (
            <li key={r.id} className={styles.row}>
              <div className={styles.rowStatic}>
                <Who r={r} />
              </div>
              <div className={rd.decide}>
                <Decide id={r.id} to="approved" label="Yes, let them see" />
                <Decide id={r.id} to="declined" label="No" quiet confirm={`Say no to ${r.name}?`} />
              </div>
            </li>
          ))}
        </ul>
      )}

      <h2 className={styles.h2}>Can see the account {seeing.length > 0 && `(${seeing.length})`}</h2>
      {seeing.length === 0 ? (
        <p className={styles.p}>Nobody yet.</p>
      ) : (
        <ul className={styles.list}>
          {seeing.map((r) => (
            <li key={r.id} className={styles.row}>
              <div className={styles.rowStatic}>
                <Who r={r} />
                <Decide
                  id={r.id}
                  to="removed"
                  label="Take off"
                  quiet
                  danger
                  confirm={`${r.name} will no longer see the Pewe account. Take them off?`}
                />
              </div>
            </li>
          ))}
        </ul>
      )}

      {off.length > 0 && (
        <>
          <h2 className={styles.h2}>Said no, or taken off</h2>
          <ul className={styles.list}>
            {off.map((r) => (
              <li key={r.id} className={`${styles.row} ${styles.cancelled}`}>
                <div className={styles.rowStatic}>
                  <Who r={r} />
                  <Decide id={r.id} to="approved" label="Let them see" quiet />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
