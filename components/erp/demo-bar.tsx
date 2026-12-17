import type { DemoSeat } from "@/lib/erp/auth";
import styles from "./erp.module.css";

const SEATS: { seat: DemoSeat; label: string; hi: string }[] = [
  { seat: "committee", label: "Committee", hi: "President" },
  { seat: "accountant", label: "Accountant", hi: "Paisa, bank" },
  { seat: "member", label: "Member", hi: "Apna khata" },
];

/**
 * The preview's strip at the very top: sample data only, and one tap to see
 * the office as someone else. Plain links, never prefetched, because opening
 * one changes who is signed in.
 */
export function DemoBar({ seat }: { seat: DemoSeat }) {
  return (
    <div className={styles.demoBar} role="region" aria-label="Preview">
      <p>
        <b>Preview</b> · sample data, nothing is sent
      </p>
      <div className={styles.demoSeats}>
        <span>Dekhiye:</span>
        {SEATS.map((s) => (
          <a
            key={s.seat}
            href={`/erp/demo?as=${s.seat}`}
            className={s.seat === seat ? styles.demoSeatOn : undefined}
            aria-current={s.seat === seat ? "true" : undefined}
          >
            {s.label}
            <small>{s.hi}</small>
          </a>
        ))}
      </div>
    </div>
  );
}
