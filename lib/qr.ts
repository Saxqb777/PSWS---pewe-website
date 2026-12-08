import "server-only";
import QRCode from "qrcode";

/** A QR code as an SVG drawing, in the card's ink, for a link. */
export async function qrSvg(url: string): Promise<string> {
  return QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#18201d", light: "#ffffff" } });
}

/** The same QR code as rows of dark (1) and light (0) squares, for drawing it on a picture in the phone. */
export function qrRows(url: string): string[] {
  const q = QRCode.create(url, { errorCorrectionLevel: "M" });
  const n = q.modules.size;
  const rows: string[] = [];
  for (let y = 0; y < n; y++) {
    let r = "";
    for (let x = 0; x < n; x++) r += q.modules.get(y, x) ? "1" : "0";
    rows.push(r);
  }
  return rows;
}
