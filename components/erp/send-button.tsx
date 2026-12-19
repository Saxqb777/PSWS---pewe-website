import styles from "./erp.module.css";

/** Send a page's figures on WhatsApp, as text, with the page's link at the foot. */
export function SendButton({ text, label = "Send on WhatsApp" }: { text: string; label?: string }) {
  return (
    <a className={styles.btn} href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}
