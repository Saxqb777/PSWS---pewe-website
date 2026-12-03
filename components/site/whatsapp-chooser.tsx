import pewe from "@/components/pewe/pewe.module.css";
import { WA_HELLO, waLink, type Contact } from "./contact-links";

/**
 * "WhatsApp the office": with one number it is a plain link; with more, a
 * tap opens the numbers to pick from, and the next tap opens WhatsApp with
 * the message typed in. No script: a details box, so it works on any phone.
 */
export function WhatsAppChooser({
  contacts,
  text = WA_HELLO,
  label = "WhatsApp the office",
  className,
  itemClass,
}: {
  contacts: Contact[];
  text?: string;
  label?: string;
  /** the button's look */
  className: string;
  /** each number's look */
  itemClass: string;
}) {
  const withWa = contacts.filter((c) => c.wa);
  if (withWa.length === 0) return null;
  if (withWa.length === 1)
    return (
      <a className={className} href={waLink(withWa[0].wa!, text)} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    );
  return (
    <details className={pewe.chooser}>
      <summary className={className}>{label}</summary>
      <div className={pewe.chooserList}>
        <p className={pewe.chooserHint}>Which number?</p>
        {withWa.map((c) => (
          <a key={c.tel} className={itemClass} href={waLink(c.wa!, text)} target="_blank" rel="noopener noreferrer">
            WhatsApp {c.shown}
          </a>
        ))}
      </div>
    </details>
  );
}
