"use client";

import { useState } from "react";
import { useFieldError } from "@/components/erp/form";
import { SOCIALS, type Social, type SocialKind } from "@/lib/socials";
import styles from "@/components/erp/erp.module.css";
import k from "./social-rows.module.css";

/**
 * One or more social media handles: the site, and the handle or link. Up to six.
 * With `initial` (a card being changed) the saved handles fill the rows; without it, one empty row.
 */
export function SocialRows({
  words,
  initial,
}: {
  words: { label: string; hint: string; add: string; remove: string; ph: string; optional: string };
  /** the handles already on a card */
  initial?: Social[];
}) {
  const [rows, setRows] = useState<{ key: number; kind: SocialKind; handle?: string }[]>(() =>
    initial?.length ? initial.slice(0, 6).map((x, i) => ({ key: i + 1, kind: x.kind, handle: x.handle })) : [{ key: 1, kind: "instagram" }],
  );
  const err = useFieldError("socials");
  return (
    <fieldset className={`${styles.field} ${styles.wide} ${k.socials}`}>
      <legend className={styles.label}>
        {words.label} · {words.optional}
        <span className={styles.hint}>{words.hint}</span>
      </legend>
      {rows.map((r) => (
        <div key={r.key} className={k.socialRow}>
          <select
            name="social_kind"
            aria-label={words.label}
            value={r.kind}
            onChange={(e) => setRows((rs) => rs.map((x) => (x.key === r.key ? { ...x, kind: e.target.value as SocialKind } : x)))}
          >
            {SOCIALS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
          <input name="social_handle" autoComplete="off" maxLength={120} defaultValue={r.handle} placeholder={r.kind === "website" ? "www.example.com" : words.ph} dir="ltr" />
          {rows.length > 1 && (
            <button type="button" className={k.socialX} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))} aria-label={words.remove}>
              ×
            </button>
          )}
        </div>
      ))}
      {rows.length < 6 && (
        <button
          type="button"
          className={styles.btnQuiet}
          style={{ justifySelf: "start" }}
          onClick={() => setRows((rs) => [...rs, { key: Date.now(), kind: rs.some((x) => x.kind === "facebook") ? "youtube" : "facebook" }])}
        >
          {words.add}
        </button>
      )}
      {err && <span className={styles.err}>{err}</span>}
    </fieldset>
  );
}
