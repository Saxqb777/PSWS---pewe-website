import { LIVE_URL } from "@/lib/site";
import { qrWithSeal } from "@/lib/qr";
import d from "./doc-mark.module.css";

const HOST = LIVE_URL.replace(/^https?:\/\//, "www.");

/**
 * The small mark at the foot of every paper the office prints or sends:
 * the website's QR code with Pewe's seal, and the website as a link.
 * It prints in black on white, so it scans from paper too.
 */
export function DocMark({ id }: { /** a unique id for the seal inside the SVG, when a page has more than one */ id?: string }) {
  return (
    <a className={d.mark} href={LIVE_URL} target="_blank" rel="noopener noreferrer">
      <span className={d.code} dangerouslySetInnerHTML={{ __html: qrWithSeal(LIVE_URL, { pad: 1, id: id ?? "pewe-doc-seal" }) }} />
      <span className={d.words}>
        <span className={d.host}>{HOST}</span>
        <span className={d.line}>Scan to open the website</span>
      </span>
    </a>
  );
}
