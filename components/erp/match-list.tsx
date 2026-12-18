"use client";

import Link from "next/link";
import { useState } from "react";
import { showDate } from "@/lib/erp/labels";
import { Icon } from "./icons";
import styles from "./erp.module.css";

export type Waiting = {
  key: string;
  /** where the "I have paid" came from */
  from: string;
  name: string;
  paise: number | null;
  amount: string;
  reference: string | null;
  on: string;
  /** makes the receipt from it */
  open: string;
  /** the page it came from, to mark it not found */
  other: string | null;
};

const digits = (s: string) => s.replace(/[^0-9]/g, "");

/** The list, with one box on top: type the amount or the UTR the bank shows, and the match comes first. */
export function MatchList({ rows }: { rows: Waiting[] }) {
  const [q, setQ] = useState("");
  const d = digits(q);
  const hits = (w: Waiting) => {
    if (!q.trim()) return true;
    if (w.name.toLowerCase().includes(q.trim().toLowerCase())) return true;
    if (!d) return false;
    const rupees = w.paise != null ? String(Math.round(w.paise / 100)) : "";
    return rupees === d || (d.length >= 3 && digits(w.reference ?? "").includes(d));
  };
  const shown = rows.filter(hits);
  return (
    <>
      <label className={styles.findBox}>
        <Icon name="search" />
        <input
          type="search"
          inputMode="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Amount, UTR digits or name"
          aria-label="Find by amount, UTR or name"
          autoComplete="off"
        />
      </label>
      {rows.length === 0 ? (
        <p className={styles.allDone}>
          <span className={`${styles.chip} ${styles.toneIn}`}>
            <Icon name="check" size={22} />
          </span>
          <span>
            <b>Sab mil gaya</b>
            <small>Nobody is waiting for their payment to be found.</small>
          </span>
        </p>
      ) : shown.length === 0 ? (
        <p className={styles.allDone}>
          <span className={`${styles.chip} ${styles.toneGold}`}>
            <Icon name="info" size={22} />
          </span>
          <span>
            <b>No match for “{q}”</b>
            <small>Check the amount, or try the last 4 digits of the UTR.</small>
          </span>
        </p>
      ) : (
        <ul className={styles.inbox}>
          {shown.map((w) => (
            <li key={w.key} className={styles.matchRow}>
              <div className={styles.matchTop}>
                <span className={styles.inboxText}>
                  <b>{w.name}</b>
                  <small>
                    {w.from} · {showDate(w.on)}
                    {w.reference ? ` · UTR ${w.reference}` : ""}
                  </small>
                </span>
                <span className={`${styles.matchAmt} ${styles.in}`}>{w.amount}</span>
              </div>
              <div className={styles.matchActs}>
                <Link href={w.open} className={styles.btn}>
                  <Icon name="check" size={20} /> Raseed banao
                </Link>
                {w.other && (
                  <Link href={w.other} className={styles.btnQuiet}>
                    Nahin mila
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
