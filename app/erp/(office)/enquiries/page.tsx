import Link from "next/link";
import { requireUser } from "@/lib/erp/auth";
import { listEnquiries } from "@/lib/erp/enquiry";
import { KINDS, canDo, showPhone, showWhen } from "@/lib/erp/labels";
import { WHO_SEES, seesNames } from "@/lib/erp/privacy";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { Empty, PageHead } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { enquiryDone } from "./actions";

export const metadata = { title: "From the website" };

/** Requests for help written in from the website by anyone in the village: ring them back, then mark each done. */
export default async function EnquiriesPage({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const done = sp.show === "done";
  const sees = seesNames(u);
  const editor = canDo(u.role, "editor");
  const list = await listEnquiries(!done);

  return (
    <>
      <PageHead
        title="From the website"
        sub="Anyone in the village can ask for help on the website, with no login. Ring them back; the Zakat committee decides."
      />

      {!sees && (
        <p className={`${styles.banner} ${styles.note}`}>
          The name and number on a request are seen only by {WHO_SEES}. Everyone else sees what the help is for.
        </p>
      )}

      <nav className={styles.tabs} aria-label="Show">
        <Link href="/erp/enquiries" aria-current={!done ? "page" : undefined}>
          Waiting for a call
        </Link>
        <Link href="/erp/enquiries?show=done" aria-current={done ? "page" : undefined}>
          Done
        </Link>
      </nav>

      {list.length === 0 ? (
        <Empty>{done ? "Nothing closed yet." : "No one is waiting. New requests appear here, and the admins' phones are told."}</Empty>
      ) : (
        <div style={{ display: "grid", gap: 14 }}>
          {list.map((e) => (
            <article key={e.id} className={styles.card}>
              <p style={{ margin: 0 }}>
                <b>{KINDS[e.kind].en}</b>
                {e.place && <span className={styles.tag}>{e.place}</span>}
                <span className={styles.tag}>{showWhen(e.created_at)}</span>
              </p>
              <p style={{ margin: "6px 0 0" }}>
                {sees ? (
                  <>
                    {e.name} · <a href={`tel:+${e.phone}`}>{showPhone(e.phone)}</a>
                  </>
                ) : (
                  <span className={styles.muted}>Name and number: with {WHO_SEES}.</span>
                )}
                {e.by_name && (
                  <span className={styles.muted}>
                    {" "}
                    · written in by {sees ? e.by_name : "someone else"}
                    {sees && e.by_phone ? `, ${showPhone(e.by_phone)}` : ""}
                  </span>
                )}
              </p>
              <p style={{ margin: "10px 0 0", whiteSpace: "pre-line" }}>{e.details}</p>
              {e.photo_id && sees && (
                <p style={{ margin: "10px 0 0" }}>
                  <a className={styles.link} href={`/erp/file/${e.photo_id}`} target="_blank" rel="noopener">
                    The paper they sent
                  </a>
                </p>
              )}
              {done ? (
                <p className={styles.muted} style={{ margin: "10px 0 0" }}>
                  Done {e.closed_at ? showWhen(e.closed_at) : ""}
                  {e.closed_by_name ? ` by ${e.closed_by_name}` : ""}
                  {e.close_note ? `: ${e.close_note}` : ""}
                </p>
              ) : (
                editor && (
                  <ErpForm action={enquiryDone.bind(null, e.id)} className={styles.form}>
                    <Field label="What was done" hint="Rung back, helped, added as a family, not for PSWS…" name="note" wide>
                      <input name="note" maxLength={200} autoComplete="off" />
                    </Field>
                    <div className={styles.actions}>
                      <Submit quiet>Done</Submit>
                      {sees && (
                        <Link href="/erp/families/new" className={styles.btnQuiet}>
                          Add as a family
                        </Link>
                      )}
                    </div>
                  </ErpForm>
                )
              )}
            </article>
          ))}
        </div>
      )}
    </>
  );
}
