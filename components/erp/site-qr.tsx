import { LIVE_URL } from "@/lib/site";
import { qrWithSeal } from "@/lib/qr";
import q from "./site-qr.module.css";
import d from "./docs.module.css";

const HOST = LIVE_URL.replace(/^https?:\/\//, "");

/**
 * The website's QR code with Pewe's seal in the middle, for the office and
 * the members' pages: scanned from the screen it opens pewe-psws.com on a
 * phone, and a tap opens it here.
 *
 * `small` is the little one on a document (a receipt, a letter, minutes):
 * the code and the address under it, about `size` pixels wide, and it prints
 * with the page. Give each one on a page its own `id`.
 */
export function SiteQr({
  line = "Scan to open the website",
  wide = false,
  small = false,
  size = 60,
  id,
  className = "",
}: {
  line?: string;
  /** the code beside the words, for a phone's menu */
  wide?: boolean;
  /** the small code on a printed document */
  small?: boolean;
  /** how wide the small code is, in pixels */
  size?: number;
  /** a name for the code's seal, different for each code on one page */
  id?: string;
  className?: string;
}) {
  if (small) {
    return (
      <a className={`${d.qr} ${className}`} href={LIVE_URL} target="_blank" rel="noopener noreferrer" title="Scan to open the website">
        <span
          className={d.qrCode}
          style={{ width: size, height: size }}
          dangerouslySetInnerHTML={{ __html: qrWithSeal(LIVE_URL, { pad: 1, id: id ?? "pewe-qr-seal-doc" }) }}
        />
        <span className={d.qrHost}>{HOST}</span>
      </a>
    );
  }
  return (
    <a className={`${q.qr} ${wide ? q.wide : ""} ${className}`} href={LIVE_URL} target="_blank" rel="noopener noreferrer">
      <span className={q.code} dangerouslySetInnerHTML={{ __html: qrWithSeal(LIVE_URL, { id: id ?? (wide ? "pewe-qr-seal-menu" : "pewe-qr-seal") }) }} />
      <span className={q.words}>
        <span className={q.line}>{line}</span>
        <span className={q.host}>{HOST}</span>
      </span>
    </a>
  );
}
