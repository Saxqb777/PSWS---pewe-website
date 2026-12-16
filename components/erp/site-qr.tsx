import { LIVE_URL } from "@/lib/site";
import { qrWithSeal } from "@/lib/qr";
import q from "./site-qr.module.css";

const HOST = LIVE_URL.replace(/^https?:\/\//, "");

/**
 * The website's QR code with Pewe's seal in the middle, for the office and
 * the members' pages: scanned from the screen it opens pewe-psws.com on a
 * phone, and a tap opens it here.
 */
export function SiteQr({ line = "Scan to open the website", wide = false }: { line?: string; /** the code beside the words, for a phone's menu */ wide?: boolean }) {
  return (
    <a className={`${q.qr} ${wide ? q.wide : ""}`} href={LIVE_URL} target="_blank" rel="noopener noreferrer">
      <span className={q.code} dangerouslySetInnerHTML={{ __html: qrWithSeal(LIVE_URL, { id: wide ? "pewe-qr-seal-menu" : "pewe-qr-seal" }) }} />
      <span className={q.words}>
        <span className={q.line}>{line}</span>
        <span className={q.host}>{HOST}</span>
      </span>
    </a>
  );
}
