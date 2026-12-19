import Link from "next/link";
import { Icon } from "./icons";
import styles from "./erp.module.css";

/**
 * Just saved: a big tick, the number it was given, and the next things
 * people do — send it, add another, or go home.
 */
export function DoneCard({
  title,
  line,
  wa,
  waLabel = "Send receipt on WhatsApp",
  again,
}: {
  title: string;
  line: React.ReactNode;
  /** the receipt on WhatsApp, when there is someone to send it to */
  wa?: string | null;
  /** what the WhatsApp button says, when it sends something other than a receipt */
  waLabel?: string;
  /** the same form again, empty */
  again: { href: string; label: string };
}) {
  return (
    <section className={`${styles.done} ${styles.noPrint}`} role="status">
      <span className={styles.doneTick}>
        <Icon name="check" size={46} />
      </span>
      <h2>{title}</h2>
      <p>{line}</p>
      <div className={styles.doneActs}>
        {wa && (
          <a className={`${styles.btn} ${styles.btnWa}`} href={wa} target="_blank" rel="noopener noreferrer">
            <Icon name="wa" /> {waLabel}
          </a>
        )}
        <Link href={again.href} className={styles.btnQuiet}>
          <Icon name="plus" /> {again.label}
        </Link>
        <Link href="/erp" className={styles.btnQuiet}>
          <Icon name="home" /> Ghar
        </Link>
      </div>
    </section>
  );
}
