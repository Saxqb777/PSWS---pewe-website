"use client";

import styles from "@/components/erp/erp.module.css";

/** Something went wrong on the server: said plainly, with a way back, instead of a blank page. */
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className={styles.card} style={{ margin: "24px auto", maxWidth: 520 }}>
      <p className={styles.formError}>
        Something went wrong, and nothing was saved. Check the signal and try again. (Kuch galat hua; phir koshish kijiye.)
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.btn} onClick={() => reset()}>
          Try again
        </button>
        <a href="/erp/me" className={styles.btnQuiet}>
          Back to my page
        </a>
      </div>
    </div>
  );
}
