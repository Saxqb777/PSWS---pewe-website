"use client";

import Link from "next/link";
import { printPage, sharePagePdf } from "@/lib/print-page";
import { Icon } from "./icons";
import styles from "./erp.module.css";

/**
 * Send the receipt itself: the page as a PDF, made by the site, then handed
 * to WhatsApp, the printer or the phone's files. Works where a phone will
 * not print.
 */
export function SendReceipt({
  path,
  name,
  caption,
  label = "Send receipt",
  wa = false,
  style,
}: {
  /** the receipt's own page, e.g. /erp/money/in/12 */
  path: string;
  /** the PDF's file name, without ".pdf" */
  name: string;
  /** a line that goes with the file where the phone allows one */
  caption?: string;
  label?: string;
  /** WhatsApp's green, for the "just saved" card */
  wa?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <button type="button" className={wa ? `${styles.btn} ${styles.btnWa}` : styles.btn} style={style} onClick={() => sharePagePdf(path, name, caption)}>
      {wa && <Icon name="wa" />} {label}
    </button>
  );
}

/** the quiet buttons: equal parts of one row, their words allowed to wrap on a narrow phone */
const QUIET: React.CSSProperties = {
  flex: "1 1 96px",
  minWidth: 0,
  padding: "0 10px",
  fontSize: "clamp(14px, 3.8vw, 16px)",
  lineHeight: 1.15,
  whiteSpace: "normal",
  textAlign: "center",
};

/**
 * What a receipt or a voucher's page offers at its head: one main button
 * (the PDF, to send or print), then the quiet ones in a row: the same as a
 * typed WhatsApp message, the browser's own Print, and Change.
 */
export function ReceiptActions({
  path,
  name,
  caption,
  label = "Send receipt",
  main = true,
  textHref,
  printLabel = "Print",
  change,
}: {
  path: string;
  name: string;
  caption?: string;
  label?: string;
  /** false when another card on the page already has the main button */
  main?: boolean;
  /** the receipt as a typed WhatsApp message */
  textHref?: string | null;
  printLabel?: string;
  /** the page that changes it, for those who may */
  change?: string | null;
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 8, flex: "1 1 auto", minWidth: 0, maxWidth: 620 }}>
      {main && <SendReceipt path={path} name={name} caption={caption} label={label} style={{ flex: "1 1 300px", minWidth: 0 }} />}
      {textHref && (
        <a className={styles.btnQuiet} style={QUIET} href={textHref} target="_blank" rel="noopener noreferrer">
          Send as text
        </a>
      )}
      <button type="button" className={styles.btnQuiet} style={QUIET} onClick={printPage}>
        {printLabel}
      </button>
      {change && (
        <Link href={change} className={styles.btnQuiet} style={QUIET}>
          Change
        </Link>
      )}
    </div>
  );
}
