"use client";

import { useState } from "react";
import { ErpForm, Field, Submit, useFieldError, withCommas } from "./form";
import { DateInput } from "./date-input";
import { inr, rupeesInWords, toPaise } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";
import type { Payee } from "@/lib/erp/ack";
import styles from "./erp.module.css";

type Action = (state: FormState, data: FormData) => Promise<FormState>;

interface Row {
  key: number;
  name: string;
  account_no: string;
  ifsc: string;
  bank: string;
  branch: string;
  amount: string;
  /** what the IFSC look-up said */
  look: "" | "looking" | "found" | "none";
}

let nextKey = 1;
const blank = (): Row => ({ key: nextKey++, name: "", account_no: "", ifsc: "", bank: "", branch: "", amount: "", look: "" });
const fromPayee = (p: Payee): Row => ({
  key: nextKey++,
  name: p.name,
  account_no: p.account_no,
  ifsc: p.ifsc,
  bank: p.bank,
  branch: p.branch ?? "",
  amount: p.amount_paise ? withCommas(String(p.amount_paise / 100)) : "",
  look: "found",
});

const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** The bank and branch for an IFSC code, from the office's own look-up. */
async function lookUp(code: string): Promise<{ bank: string; branch: string } | null> {
  try {
    const r = await fetch(`/erp/ifsc/${code}`, { cache: "no-store" });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

function Payees({ rows, setRows, saved }: { rows: Row[]; setRows: (f: (r: Row[]) => Row[]) => void; saved: Payee[] }) {
  const err = useFieldError("payees");
  const set = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const total = rows.reduce((s, r) => s + (toPaise(r.amount) ?? 0), 0);
  const used = new Set(rows.map((r) => `${r.account_no}|${r.ifsc}`));
  const left = saved.filter((p) => !used.has(`${p.account_no}|${p.ifsc}`));

  return (
    <div className={styles.wide} style={{ display: "grid", gap: 14 }}>
      <h2 className={styles.h2} style={{ margin: 0 }}>
        Who gets the money ({rows.length})
      </h2>
      {err && <p className={styles.formError}>{err}</p>}
      {rows.map((r, i) => (
        <fieldset key={r.key} className={styles.card} style={{ display: "grid", gap: 12, margin: 0, minWidth: 0 }}>
          <legend style={{ fontWeight: 700, padding: "0 6px" }}>
            {i + 1}. {r.name || "Payee"}
          </legend>
          <div className={styles.grid} style={{ gap: 12 }}>
            <label className={`${styles.field} ${styles.wide}`}>
              <span className={styles.label}>
                Account name <span className={styles.hint}>as the bank has it</span>
              </span>
              <input value={r.name} maxLength={80} onChange={(e) => set(r.key, { name: e.target.value })} autoComplete="off" />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Account number</span>
              <input
                value={r.account_no}
                inputMode="numeric"
                maxLength={20}
                onChange={(e) => set(r.key, { account_no: e.target.value.replace(/[^\dA-Za-z]/g, "").toUpperCase() })}
                autoComplete="off"
              />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>
                IFSC code <span className={styles.hint}>fills the bank</span>
              </span>
              <input
                value={r.ifsc}
                maxLength={11}
                autoCapitalize="characters"
                autoComplete="off"
                onChange={async (e) => {
                  const ifsc = e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
                  set(r.key, { ifsc, look: "" });
                  if (IFSC.test(ifsc)) {
                    set(r.key, { look: "looking" });
                    const b = await lookUp(ifsc);
                    set(r.key, b ? { bank: b.bank, branch: b.branch, look: "found" } : { look: "none" });
                  }
                }}
              />
              {r.look === "looking" && <span className={styles.hint}>Finding the bank…</span>}
              {r.look === "none" && <span className={styles.err}>No bank found for this IFSC. Check it, or type the bank below.</span>}
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Bank</span>
              <input value={r.bank} maxLength={60} onChange={(e) => set(r.key, { bank: e.target.value })} />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Branch</span>
              <input value={r.branch} maxLength={60} onChange={(e) => set(r.key, { branch: e.target.value })} />
            </label>
            <label className={`${styles.field} ${styles.wide}`}>
              <span className={styles.label}>Amount (₹)</span>
              <input value={r.amount} inputMode="decimal" onChange={(e) => set(r.key, { amount: withCommas(e.target.value) })} />
            </label>
          </div>
          {rows.length > 1 && (
            <button type="button" className={styles.btnQuiet} style={{ justifySelf: "start" }} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>
              Remove this payee
            </button>
          )}
        </fieldset>
      ))}
      <div className={styles.actions}>
        <button type="button" className={styles.btnQuiet} onClick={() => setRows((rs) => [...rs, blank()])}>
          + Add another payee
        </button>
        {left.length > 0 && (
          <select
            aria-label="Add a payee from earlier letters"
            className={styles.btnQuiet}
            value=""
            onChange={(e) => {
              const p = left[Number(e.target.value)];
              if (p) setRows((rs) => [...rs.filter((x) => x.name || x.account_no), fromPayee(p)]);
            }}
            style={{ minHeight: 44 }}
          >
            <option value="">+ From earlier letters…</option>
            {left.map((p, i) => (
              <option key={i} value={i}>
                {p.name} · {p.bank} ·····{p.account_no.slice(-4)}
              </option>
            ))}
          </select>
        )}
      </div>
      <p className={styles.card} style={{ margin: 0, background: "var(--in-tint)" }}>
        <b style={{ fontSize: 20 }}>Total {inr(total)}</b>
        <br />
        <span>(Rupees : {rupeesInWords(total)}) only</span>
      </p>
      <input
        type="hidden"
        name="payees"
        value={JSON.stringify(
          rows.map((r) => ({ name: r.name.trim(), account_no: r.account_no, ifsc: r.ifsc, bank: r.bank.trim(), branch: r.branch.trim(), amount: r.amount })),
        )}
      />
    </div>
  );
}

export function LetterForm({
  kind,
  action,
  saved,
  today,
  toLines,
  copy,
}: {
  kind: "neft" | "letter";
  action: Action;
  saved: Payee[];
  today: string;
  toLines: string;
  /** a letter made again: its payees and words */
  copy?: { subject: string; body: string | null; payees: Payee[]; to_lines: string } | null;
}) {
  const [rows, setRows] = useState<Row[]>(() => (copy?.payees.length ? copy.payees.map(fromPayee) : [blank()]));
  return (
    <ErpForm action={action} confirm="Send this letter for approval? The approvers get a note on their phones.">
      <input type="hidden" name="kind" value={kind} />
      <div className={styles.grid}>
        <Field label="Date of the letter" name="letter_date">
          <DateInput name="letter_date" defaultValue={today} />
        </Field>
        {kind === "neft" ? (
          <Field label="What is it for" hint="for the office, e.g. December stipend" name="subject">
            <input name="subject" maxLength={80} defaultValue={copy?.subject ?? ""} />
          </Field>
        ) : (
          <Field label="Subject" name="subject">
            <input name="subject" maxLength={120} defaultValue={copy?.subject ?? ""} />
          </Field>
        )}
        <Field label="To" hint="one line each" name="to_lines" wide>
          <textarea name="to_lines" rows={4} defaultValue={copy?.to_lines ?? toLines} style={{ minHeight: 120 }} />
        </Field>
        {kind === "neft" ? (
          <Payees rows={rows} setRows={setRows} saved={saved} />
        ) : (
          <Field label="The letter" hint="after Dear Sir," name="body" wide>
            <textarea name="body" rows={10} defaultValue={copy?.body ?? ""} style={{ minHeight: 240 }} />
          </Field>
        )}
      </div>
      <Submit busy="Sending…">Send for approval</Submit>
    </ErpForm>
  );
}
