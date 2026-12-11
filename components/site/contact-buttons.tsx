import { waLink } from "./contact-links";
import c from "./contact-buttons.module.css";

/** A phone handset. */
export function CallIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
    </svg>
  );
}

/** WhatsApp's speech bubble with the handset inside. */
export function WaIcon({ size = 20 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3Z" />
    </svg>
  );
}

/**
 * Two big buttons for one number: Call, showing the number, and WhatsApp
 * with the message typed in. A landline gets Call only.
 */
export function ContactButtons({
  digits,
  shown,
  text,
  call = "Call",
  wa = "WhatsApp",
  who,
  className,
}: {
  /** with the country code: 919876543210 */
  digits: string;
  /** as shown on the button: +91 98765 43210 */
  shown: string;
  /** the WhatsApp message */
  text: string;
  call?: string;
  wa?: string;
  /** whose number, read out by screen readers */
  who?: string;
  className?: string;
}) {
  const mobile = /^91[6-9]/.test(digits);
  return (
    <span className={`${c.buttons} ${className ?? ""}`}>
      <a className={c.call} href={`tel:+${digits}`} aria-label={who ? `${call} ${who}, ${shown}` : `${call} ${shown}`}>
        <CallIcon />
        <span className={c.number} dir="ltr">
          {shown}
        </span>
      </a>
      {mobile && (
        <a className={c.wa} href={waLink(digits, text)} target="_blank" rel="noopener noreferrer" aria-label={who ? `${wa} ${who}` : wa}>
          <WaIcon />
          {wa}
        </a>
      )}
    </span>
  );
}
