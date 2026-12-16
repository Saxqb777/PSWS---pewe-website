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

/**
 * The website's QR code with Pewe's round seal in the middle. It is made with
 * the strongest error correction (H, about 30% can be covered), the squares
 * under the seal are left out, and a white ring keeps the seal apart from them.
 * The seal is the site's own picture, so it is drawn wherever the page is.
 */
export function qrWithSeal(url: string, seal = "/images/psws-seal.jpg"): string {
  const q = QRCode.create(url, { errorCorrectionLevel: "H" });
  const n = q.modules.size;
  const pad = 2;
  const size = n + pad * 2;
  const c = size / 2;
  // the seal covers just over a quarter of the code's width: well inside what level H can lose
  const r = Math.round(n * 0.14 * 2) / 2;
  const ring = r + 0.9;
  let d = "";
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!q.modules.get(y, x)) continue;
      const mx = x + pad + 0.5;
      const my = y + pad + 0.5;
      if ((mx - c) ** 2 + (my - c) ** 2 < (ring + 0.5) ** 2) continue;
      d += `M${x + pad} ${y + pad}h1v1h-1z`;
    }
  }
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${url.replace(/^https?:\/\//, "")}">` +
    `<rect width="${size}" height="${size}" rx="1.5" fill="#ffffff"/>` +
    `<path d="${d}" fill="#18201d"/>` +
    `<circle cx="${c}" cy="${c}" r="${ring}" fill="#ffffff" shape-rendering="geometricPrecision"/>` +
    `<clipPath id="pewe-qr-seal"><circle cx="${c}" cy="${c}" r="${r}"/></clipPath>` +
    `<image href="${seal}" x="${c - r}" y="${c - r}" width="${r * 2}" height="${r * 2}" clip-path="url(#pewe-qr-seal)" preserveAspectRatio="xMidYMid slice"/>` +
    `</svg>`
  );
}
