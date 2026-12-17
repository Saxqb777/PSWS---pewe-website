"use client";

import { Children, useRef, useState } from "react";
import { useFormErrors } from "./form";
import styles from "./erp.module.css";

/**
 * A long office form, a few boxes at a time: Aage to go on, Peeche to go
 * back, then a check page with everything on it before Save. Every box stays
 * in the form the whole time, only out of sight, so what is sent is exactly
 * what the one long form sent. If the server sends something back to fix,
 * every step opens at once with the box marked.
 */
export function Steps({
  titles,
  needs = {},
  review,
  submit,
  children,
}: {
  /** one per step, then the check page's own title last */
  titles: string[];
  /** per step: boxes that must be filled before Aage, with what to say if not */
  needs?: Record<number, [name: string, say: string][]>;
  /** the check page, from what was filled in; go(n) opens step n to change it */
  review: (data: FormData, go: (n: number) => void) => React.ReactNode;
  /** the form's own Save button */
  submit: React.ReactNode;
  children: React.ReactNode;
}) {
  const parts = Children.toArray(children);
  const last = parts.length; // the check page
  const [at, setAt] = useState(0);
  const [miss, setMiss] = useState<string | null>(null);
  const [snap, setSnap] = useState<FormData | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const all = Object.keys(useFormErrors()).length > 0;

  const form = () => box.current?.closest("form") ?? null;
  const go = (n: number) => {
    setMiss(null);
    setAt(n);
    box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const next = () => {
    const f = form();
    if (!f) return;
    for (const [name, say] of needs[at] ?? []) {
      const el = f.elements.namedItem(name) as HTMLInputElement | null;
      const v = (el?.value ?? "").trim();
      const empty = name === "amount" ? !(Number(v.replace(/,/g, "")) > 0) : !v;
      if (empty) {
        setMiss(say);
        el?.focus();
        return;
      }
    }
    if (at + 1 === last) setSnap(new FormData(f));
    go(at + 1);
  };

  return (
    <div
      ref={box}
      className={styles.steps}
      onKeyDown={(e) => {
        // Enter in a box goes to the next step, never sends half a form
        if (e.key === "Enter" && !all && at < last && (e.target as HTMLElement).tagName === "INPUT") {
          e.preventDefault();
          next();
        }
      }}
    >
      {!all && (
        <div className={styles.stepTop}>
          <div className={styles.prog} aria-hidden="true">
            {titles.map((_, i) => (
              <i key={i} className={i <= at ? styles.progOn : undefined} />
            ))}
          </div>
          <p className={styles.stepName}>
            <span>
              Step {at + 1} of {titles.length}
            </span>
            {titles[at]}
          </p>
        </div>
      )}
      {parts.map((p, i) => (
        <div key={i} className={styles.stepBody} hidden={!all && i !== at}>
          {p}
        </div>
      ))}
      {!all && at === last && snap && <div className={styles.review}>{review(snap, go)}</div>}
      {miss && (
        <p role="alert" className={styles.formError}>
          {miss}
        </p>
      )}
      <div className={styles.stepNav}>
        {!all && at > 0 && (
          <button type="button" className={styles.btnQuiet} onClick={() => go(at - 1)}>
            ← Peeche
          </button>
        )}
        {!all && at < last && (
          <button type="button" className={styles.btn} onClick={next}>
            Aage →
          </button>
        )}
        {(all || at === last) && submit}
      </div>
    </div>
  );
}

/** "More details (optional)": closed until needed, open by itself when the server marks a box. */
export function MoreFold({ title, children }: { title: string; children: React.ReactNode }) {
  const all = Object.keys(useFormErrors()).length > 0;
  return (
    <details className={styles.fold} open={all || undefined}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  );
}

/** One line on the check page: what, and a link to change it. */
export function ReviewLine({ k, v, onChange }: { k: string; v: React.ReactNode; onChange?: () => void }) {
  if (v === null || v === undefined || v === "") return null;
  return (
    <div className={styles.kv}>
      <span>{k}</span>
      <b>{v}</b>
      {onChange && (
        <button type="button" onClick={onChange}>
          Badlo
        </button>
      )}
    </div>
  );
}
