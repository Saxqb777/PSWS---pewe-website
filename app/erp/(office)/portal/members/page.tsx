import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { portalOn } from "@/lib/erp/flags";
import { listPortalMembers } from "@/lib/erp/portal";
import { OWNER_PHONE, inr, showPhone } from "@/lib/erp/labels";
import { waLink } from "@/lib/erp/form-state";
import { GREETING } from "@/lib/site";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead, Section } from "@/components/erp/ui";
import styles from "@/components/erp/erp.module.css";
import { addMember } from "../actions";

export const metadata = { title: "Members and their numbers" };

export default async function PortalMembers() {
  const u = await requireUser("editor");
  if (!portalOn()) notFound();
  const people = await listPortalMembers();
  const office = people.filter((m) => m.role !== "member");
  const members = people.filter((m) => m.role === "member");

  // one tappable row per person, not a wide table: phones are narrow and the text is often big
  const owner = u.phone === OWNER_PHONE;
  const table = (rows: typeof people) => (
    <ul className={styles.list}>
      {rows.map((m) => {
        const main = (
          <span className={styles.rowMain}>
            <span className={styles.rowTitle}>
              {m.name}
              {m.post ? <span className={styles.muted}> · {m.post}</span> : null}
            </span>
            <span className={styles.rowMeta}>
              {m.member_no ?? "PSWS number given at first sign-in"} · {m.has_password ? "Signed in" : "Not signed in yet"}
              {m.gave_paise ? ` · gave ${inr(m.gave_paise)} this year` : ""}
              {m.collected_paise ? ` · collected ${inr(m.collected_paise)}` : ""}
            </span>
          </span>
        );
        // the control room has no page for the owner or the Accountant
        const opens = owner && m.phone !== OWNER_PHONE && m.role !== "accountant";
        return (
          <li key={m.id} className={styles.row} style={m.active ? undefined : { opacity: 0.5 }}>
            {opens ? (
              <Link href={`/erp/control/people/${m.id}`} className={styles.rowLink}>
                {main}
                <span className={styles.rowAmt} aria-hidden>
                  ›
                </span>
              </Link>
            ) : (
              <div className={styles.rowStatic}>{main}</div>
            )}
            {m.phone && m.phone !== OWNER_PHONE && (
              <div className={styles.actions} style={{ paddingBottom: 10 }}>
                <a href={`tel:+${m.phone}`} className={styles.btnQuiet}>
                  Ring {showPhone(m.phone)}
                </a>
                <a href={waLink(m.phone, `${GREETING} ${m.name},`)} target="_blank" rel="noopener noreferrer" className={styles.btnQuiet}>
                  WhatsApp
                </a>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      <PageHead
        title="Members and their numbers"
        sub="Everyone gets a PSWS number of their own the first time they sign in. Only the office sees this list."
        back={{ href: "/erp/portal", label: "Members' portal" }}
      />

      <Section title={`Members (${members.length})`} />
      {members.length ? table(members) : <p className={styles.note}>No members with only a portal yet.</p>}

      <Section title={`The office's people (${office.length})`} />
      {table(office)}

      <Section title="Add a member" />
      <p className={styles.p}>
        They get their own portal and nothing in the office. The first time, they sign in with this mobile number and Gmail and
        choose their own password.
      </p>
      <ErpForm action={addMember} resetOnDone>
        <div className={styles.grid}>
          <Field label="Name" name="name" wide>
            <input name="name" autoComplete="off" />
          </Field>
          <Field label="Mobile number" hint="From abroad, start with +" name="phone">
            <input name="phone" type="tel" inputMode="tel" />
          </Field>
          <Field label="Gmail" hint="They need it the first time" name="email">
            <input name="email" type="email" inputMode="email" autoCapitalize="none" spellCheck={false} />
          </Field>
          <Field label="Lives in" hint="Optional: Pewe, Mumbai, Dubai…" name="lives_in">
            <input name="lives_in" autoComplete="off" />
          </Field>
        </div>
        <div className={styles.actions}>
          <Submit>Add the member</Submit>
        </div>
      </ErpForm>
    </>
  );
}
