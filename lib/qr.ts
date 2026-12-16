import "server-only";
import QRCode from "qrcode";
import { QR_SEAL, sealHole, underSeal } from "./qr-seal";

/**
 * The website's QR code with Pewe's round seal in the middle, the same on
 * every page that shows one. It is made with the strongest error correction
 * (H, about 30% can be covered), the squares under the seal are left out, and
 * a white ring keeps the seal apart from them. The seal is the site's own
 * picture, so it is drawn wherever the page is.
 *
 * `pad` is the white edge in squares (none where the box around it gives one),
 * and `id` must differ for each code on one page.
 */
export function qrWithSeal(url: string, { pad = 2, id = "pewe-qr-seal" }: { pad?: number; id?: string } = {}): string {
  const q = QRCode.create(url, { errorCorrectionLevel: "H" });
  const n = q.modules.size;
  const size = n + pad * 2;
  const c = size / 2;
  const { r, ring } = sealHole(n);
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!q.modules.get(y, x) || underSeal(x, y, n)) continue;
      d += `M${x + pad} ${y + pad}h1v1h-1z`;
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${url.replace(/^https?:\/\//, "")}">` +
    `<rect width="${size}" height="${size}" rx="${pad ? 1.5 : 0}" fill="#ffffff"/>` +
    `<path d="${d}" fill="#18201d"/>` +
    `<circle cx="${c}" cy="${c}" r="${ring}" fill="#ffffff" shape-rendering="geometricPrecision"/>` +
    `<clipPath id="${id}"><circle cx="${c}" cy="${c}" r="${r}"/></clipPath>` +
    `<image href="${QR_SEAL}" x="${c - r}" y="${c - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#${id})" preserveAspectRatio="xMidYMid slice"/>` +
    `</svg>`
  );
}

/**
 * The same code with the seal, as rows of dark (1) and light (0) squares for
 * drawing it on the card picture in the phone. The squares under the seal are
 * already light; the picture puts the seal there with `sealHole`.
 */
export function qrRowsWithSeal(url: string): string[] {
  const q = QRCode.create(url, { errorCorrectionLevel: "H" });
  const n = q.modules.size;
  const rows: string[] = [];
  for (let y = 0; y < n; y++) {
    let row = "";
    for (let x = 0; x < n; x++) row += q.modules.get(y, x) && !underSeal(x, y, n) ? "1" : "0";
    rows.push(row);
  }
  return rows;
}
