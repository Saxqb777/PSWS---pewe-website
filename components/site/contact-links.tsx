import { SOCIETY } from "@/lib/site";

/**
 * The office's numbers, each to call or to WhatsApp. The numbers come from
 * the server (lib/erp/contacts), never from this code, so a client
 * component takes them as a prop.
 */
export interface Contact {
  /** as shown: +91 98765 43210 */
  shown: string;
  /** tel:+919876543210 */
  tel: string;
  /** digits with the country code, for WhatsApp; null when there is none */
  wa: string | null;
}

/** A WhatsApp chat with this number, with the message typed in. */
export const waLink = (digits: string, text?: string) => `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

/** The salam every message to the office opens with, as it is written. */
export const SALAM = "السَّلاَمُ عَلَيْكُمْ وَرَحْمَةُ اللهِ وَبَرَكَاتُهُ";

/** The usual opening, for a chat with the office. */
export const WA_HELLO = `${SALAM}\n\nI am writing to the ${SOCIETY.shortName} office.`;

/** An SMS to this number, with the message typed in. */
export const smsLink = (digits: string, text?: string) => `sms:+${digits}${text ? `?body=${encodeURIComponent(text)}` : ""}`;

/** Each number as "number · WhatsApp · SMS", on one line. A landline gets neither. */
export function ContactLines({
  contacts,
  text = WA_HELLO,
  className,
  linkClass,
}: {
  contacts: Contact[];
  /** what the WhatsApp message starts with */
  text?: string;
  className?: string;
  linkClass?: string;
}) {
  return (
    <span className={className}>
      {contacts.map((c, i) => (
        <span key={c.tel} style={{ display: "inline-block", marginInlineEnd: i < contacts.length - 1 ? 16 : 0 }}>
          <a className={linkClass} href={c.tel}>
            {c.shown}
          </a>
          {c.wa && (
            <>
              {" · "}
              <a className={linkClass} href={waLink(c.wa, text)} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              {" · "}
              <a className={linkClass} href={smsLink(c.wa, text)}>
                SMS
              </a>
            </>
          )}
        </span>
      ))}
    </span>
  );
}
