import { requireOwner } from "@/lib/erp/auth";
import { likeCounts, listTickets } from "@/lib/erp/feedback";
import { showPhone, showWhen } from "@/lib/erp/labels";
import { waLink } from "@/lib/erp/form-state";
import { LANG_NAMES, isLang } from "@/lib/lang";
import { PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { markTicketAction } from "./actions";

export const metadata = { title: "Tickets" };

const SHOW = { open: "Open", done: "Done", all: "All" } as const;
type Show = keyof typeof SHOW;

/** Notes from the thumbs-up in the website's top bar, and how many like it. Only the website owner. */
export default async function Tickets({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireOwner();
  const sp = await searchParams;
  const show: Show = sp.show && sp.show in SHOW ? (sp.show as Show) : "open";
  const [likes, all, shown] = await Promise.all([likeCounts(), listTickets("all"), listTickets(show)]);
  const count = (s: Show) => (s === "all" ? all.length : all.filter((t) => t.status === s).length);
  return (
    <>
      <PageHead
        title="Tickets"
        sub="What people write from the thumbs-up in the website's top bar. Only you see these. Mark each one done when it is fixed or answered."
        back={{ href: "/erp/control", label: "Control room" }}
      />

      <section className={styles.card} style={{ marginBottom: 20 }}>
        <h2 className={styles.h2} style={{ marginTop: 0 }}>
          👍 {likes.all} {likes.all === 1 ? "like" : "likes"}
        </h2>
        <p className={styles.p}>
          {likes.week} in the last 7 days · {likes.month} in the last 30 days. One a phone.
        </p>
      </section>

      <form className={styles.filters} method="get">
        <label className={styles.field}>
          <span className={styles.srOnly}>Show</span>
          <select name="show" defaultValue={show}>
            {(Object.keys(SHOW) as Show[]).map((s) => (
              <option key={s} value={s}>
                {SHOW[s]} ({count(s)})
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className={styles.btnQuiet}>
          Show
        </button>
      </form>

      <h2 className={styles.h2}>
        {SHOW[show]}: {shown.length}
      </h2>
      {shown.map((t) => (
        <section key={t.id} className={styles.card} style={{ marginBottom: 14 }}>
          <p className={styles.rowMeta} style={{ margin: 0 }}>
            {[
              `#${t.id}`,
              showWhen(t.created_at),
              t.page,
              t.lang && isLang(t.lang) ? LANG_NAMES[t.lang] : null,
              t.status === "done" && t.done_at ? `done ${showWhen(t.done_at)}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
            {t.status === "open" ? (
              <span className={`${styles.tag} ${styles.tagWarn}`}>open</span>
            ) : (
              <span className={`${styles.tag} ${styles.tagIn}`}>done</span>
            )}
          </p>
          <p className={styles.p} style={{ whiteSpace: "pre-wrap", fontSize: 17 }}>
            {t.note}
          </p>
          <p className={styles.p} style={{ margin: 0 }}>
            {t.name ?? "No name"}
            {t.phone ? ` · ${showPhone(t.phone)}` : " · no mobile"}
          </p>
          <div className={styles.actions}>
            <form action={markTicketAction}>
              <input type="hidden" name="id" value={t.id} />
              <input type="hidden" name="status" value={t.status === "open" ? "done" : "open"} />
              <button type="submit" className={t.status === "open" ? styles.btn : styles.btnQuiet}>
                {t.status === "open" ? "Mark done" : "Open again"}
              </button>
            </form>
            {t.phone && (
              <a className={styles.btnQuiet} href={waLink(t.phone, `About your note on the Pewe website: "${t.note.slice(0, 120)}"`)} target="_blank" rel="noopener noreferrer">
                Reply on WhatsApp
              </a>
            )}
          </div>
        </section>
      ))}
      {!shown.length && <p className={styles.p}>{show === "open" ? "Nothing open. All caught up." : "None here."}</p>}
    </>
  );
}
