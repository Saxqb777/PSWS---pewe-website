import { Go } from "@/components/site/go";
import { GREETING, LIVE_URL, SOCIETY } from "@/lib/site";

export { GREETING };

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

/** The message, ending with the website, unless it already has it. */
const withSite = (text: string) => (text.includes(LIVE_URL) ? text : `${text}\n\n${LIVE_URL}`);

/** A WhatsApp chat with this number, with the message typed in, ending with the website. */
export const waLink = (digits: string, text?: string) => `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(withSite(text))}` : ""}`;

/** The usual opening, for a chat with the office. */
export const WA_HELLO = `${GREETING}\n\nI am writing to the ${SOCIETY.shortName} office.`;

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
          <Go className={linkClass} href={c.tel}>
            {c.shown}
          </Go>
          {c.wa && (
            <>
              {" · "}
              <a className={linkClass} href={waLink(c.wa, text)} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
              {" · "}
              <Go className={linkClass} href={smsLink(c.wa, text)}>
                SMS
              </Go>
            </>
          )}
        </span>
      ))}
    </span>
  );
}
