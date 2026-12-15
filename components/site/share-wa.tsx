import type { Lang } from "@/lib/lang";
import { LIVE_URL } from "@/lib/site";
import st from "./share-wa.module.css";

export const SHARE_WORDS: Record<Lang, { share: string; send: string; page: string }> = {
  en: { share: "Share", send: "Send on WhatsApp", page: "Send this page on WhatsApp" },
  hn: { share: "Share", send: "WhatsApp par bhejein", page: "Yeh page WhatsApp par bhejein" },
  hi: { share: "शेयर", send: "WhatsApp पर भेजें", page: "यह पन्ना WhatsApp पर भेजें" },
  mr: { share: "शेअर", send: "WhatsApp वर पाठवा", page: "हे पान WhatsApp वर पाठवा" },
  ur: { share: "شیئر", send: "واٹس ایپ پر بھیجیں", page: "یہ صفحہ واٹس ایپ پر بھیجیں" },
  ar: { share: "مشاركة", send: "أرسل على واتساب", page: "أرسل هذه الصفحة على واتساب" },
};

/** A WhatsApp message with the thing, then its link on the site. */
export const waText = (text: string, path?: string) =>
  `https://wa.me/?text=${encodeURIComponent(path ? `${text}\n\n${LIVE_URL}${path}` : text)}`;

/** The small button on its own line at the foot of a thing. */
export const shareRow = st.row;

/** WhatsApp's own mark, drawn in the button's colour. */
export function WaMark({ size = 18 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" className={st.mark}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.4 14.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l2 .9c.3.1.5.2.5.3.1.2.1.8-.1 1.4Z" />
    </svg>
  );
}

/**
 * Send one thing on WhatsApp: a small button beside it. The message is the
 * thing's own words, then its link on the site, so the family can open it.
 */
export function ShareWA({
  lang,
  text,
  path,
  label,
  big = false,
  className,
}: {
  lang: Lang;
  text: string;
  /** the thing's place on the site, e.g. "/yojana#pmay" */
  path?: string;
  /** what is sent, for a screen reader: "Send on WhatsApp: <label>" */
  label?: string;
  /** a full-width button under a card, instead of the small one beside a line */
  big?: boolean;
  className?: string;
}) {
  const w = SHARE_WORDS[lang];
  return (
    <a
      className={`${big ? st.big : st.small} ${className ?? ""}`}
      href={waText(text, path)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label ? `${w.send}: ${label}` : w.send}
    >
      <WaMark size={big ? 20 : 17} />
      <span>{big ? w.send : w.share}</span>
    </a>
  );
}
