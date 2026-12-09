import { notFound } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { ackRules, keepsRules, officePeople } from "@/lib/erp/ack";
import { OWNER_PHONE } from "@/lib/erp/labels";
import { ErpForm, Field, Submit } from "@/components/erp/form";
import { PageHead } from "@/components/erp/ui";
import { saveRulesAction } from "../actions";
import styles from "@/components/erp/erp.module.css";

export const metadata = { title: "Who approves and signs" };
export const dynamic = "force-dynamic";

/**
 * Who approves letters, how many must say yes, who signs for each post, and
 * how many signatures make a letter complete. Kept by those chosen for it
 * (Afzal and Irfan to begin with); the website owner chooses who that is.
 */
export default async function RulesPage() {
  const u = await requireUser();
  const [rules, people] = await Promise.all([ackRules(), officePeople()]);
  if (!keepsRules(u, rules)) notFound();
  const owner = u.phone === OWNER_PHONE;
  return (
    <>
      <PageHead
        title="Who approves and signs"
        sub="Each new letter follows these. A letter already sent keeps the rules it was sent with."
        back={{ href: "/erp/ack", label: "Acknowledgement" }}
      />
      <ErpForm action={saveRulesAction}>
        <fieldset className={styles.card} style={{ margin: 0, display: "grid", gap: 10 }}>
          <legend style={{ fontWeight: 700, padding: "0 6px" }}>1. Who approves a letter</legend>
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
            {people.map((p) => (
              <label key={p.id} style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}>
                <input type="checkbox" name="approvers" value={p.id} defaultChecked={rules.approvers.includes(p.id)} style={{ width: 22, height: 22 }} />
                <span>
                  {p.name}
                  {p.post ? <span className={styles.muted}> · {p.post}</span> : null}
                </span>
              </label>
            ))}
          </div>
          <Field label="How many of them must say yes" name="need_yes">
            <select name="need_yes" defaultValue={rules.need_yes}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          <Field label="" name="approvers">
            <span className={styles.muted}>Whoever makes a letter never approves their own.</span>
          </Field>
        </fieldset>

        <fieldset className={styles.card} style={{ margin: 0, display: "grid", gap: 10 }}>
          <legend style={{ fontWeight: 700, padding: "0 6px" }}>2. Who signs</legend>
          <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
            {people.map((p) => (
              <label key={p.id} style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}>
                <input type="checkbox" name="signers" value={p.id} defaultChecked={rules.signers.includes(p.id)} style={{ width: 22, height: 22 }} />
                <span>
                  {p.name}
                  {p.post ? <span className={styles.muted}> · {p.post}</span> : null}
                </span>
              </label>
            ))}
          </div>
          <Field label="How many signatures make a letter complete" hint="as the bank's mandate says, often any 2 of 3" name="need_signs">
            <select name="need_signs" defaultValue={rules.need_signs}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
        </fieldset>

        {owner && (
          <fieldset className={styles.card} style={{ margin: 0, display: "grid", gap: 10 }}>
            <legend style={{ fontWeight: 700, padding: "0 6px" }}>3. Who may change these rules (only you see this)</legend>
            <input type="hidden" name="keepers_sent" value="1" />
            <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))" }}>
              {people.map((p) => (
                <label key={p.id} style={{ display: "flex", gap: 10, alignItems: "center", minHeight: 44 }}>
                  <input type="checkbox" name="keepers" value={p.id} defaultChecked={rules.keepers.includes(p.id)} style={{ width: 22, height: 22 }} />
                  <span>{p.name}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <Submit>Save</Submit>
      </ErpForm>
    </>
  );
}
