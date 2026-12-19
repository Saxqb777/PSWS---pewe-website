import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { collects, counted, makesLinks, seesLinks } from "@/lib/erp/collect";
import { inr, showDate } from "@/lib/erp/labels";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { DateInput } from "@/components/erp/date-input";
import { PageHead } from "@/components/erp/ui";
import { makeCollectAction } from "./actions";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Collection links" };
export const dynamic = "force-dynamic";

const WHY = { date: "last date passed", full: "target reached", office: "closed by the office" } as const;

/**
 * Collection links: make one for any collection, share it on WhatsApp, and
 * see who has paid (with the screenshot) and who has committed.
 */
export default async function CollectPage() {
  const u = await requireUser();
  if (!(await seesLinks(u))) redirect("/erp?denied=1");
  const [list, maker] = await Promise.all([collects(), makesLinks(u)]);
  return (
    <>
      <PageHead
        title="Collection links"
        sub="Make a link for any collection and share it on WhatsApp. People open it and say “I have paid” with the screenshot, or “I will pay later”. Everything comes here; commitments stay open until they pay. A link closes by itself on its last date, or when the target is reached."
      />

      <section style={{ marginTop: 20 }}>
        <h2 className={styles.h2}>Collections</h2>
        {list.length ? (
          <ul style={{ padding: 0, display: "grid", gap: 12 }}>
            {list.map((c) => {
              const got = counted(c.totals);
              const pct = c.target_paise ? Math.min(100, Math.round((got / c.target_paise) * 100)) : null;
              return (
                <li key={c.id} style={{ listStyle: "none" }}>
                  {/* the whole card opens the collection */}
                  <Link href={`/erp/collect/${c.id}`} className={styles.card} style={{ display: "grid", gap: 6, color: "inherit", textDecoration: "none" }}>
                  <span style={{ fontSize: 19, fontWeight: 700, textDecoration: "underline" }}>{c.title}</span>
                  <span>
                    {c.status === "open" ? <b style={{ color: "var(--in)" }}>Open</b> : <b>Closed · {WHY[c.closed_why ?? "office"]}</b>}
                    {c.ends_on ? ` · last date ${showDate(c.ends_on)}` : ""}
                  </span>
                  <span>
                    {inr(got)}
                    {c.target_paise ? ` of ${inr(c.target_paise)} (${pct}%)` : ""} · {c.totals.people_paid} paid · {c.totals.people_promised} committed
                  </span>
                  {c.totals.paid > 0 && <span className={styles.muted}>{inr(c.totals.paid)} paid, waiting for the Accountant to find in the bank</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.muted}>No collection links yet.</p>
        )}
      </section>

      {maker && (
        <section style={{ marginTop: 28 }}>
          <h2 className={styles.h2}>Make a new collection link</h2>
          <ErpForm action={makeCollectAction}>
            <div className={styles.grid}>
              <Field label="What is it for" hint="e.g. Carpet for the hall" name="title" wide>
                <input name="title" maxLength={80} />
              </Field>
              <Field label="A few words for the people" hint="optional: why, and what it will buy" name="about" wide>
                <textarea name="about" maxLength={800} rows={3} />
              </Field>
              <Field label="Amount for each person" hint="optional, in rupees" name="each">
                <input name="each" inputMode="decimal" />
              </Field>
              <Field label="Target" hint="optional: the total needed, in rupees" name="target">
                <input name="target" inputMode="decimal" />
              </Field>
              <Field label="Last date" hint="optional: it closes after this day" name="ends_on">
                <DateInput name="ends_on" />
              </Field>
              <label className={styles.field} style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <input type="checkbox" name="close_when_full" defaultChecked style={{ width: 22, height: 22, minHeight: 0 }} />
                <span>Close by itself when the target is reached (paid and committed together)</span>
              </label>
            </div>
            <Submit>Make the link</Submit>
          </ErpForm>
        </section>
      )}
    </>
  );
}
