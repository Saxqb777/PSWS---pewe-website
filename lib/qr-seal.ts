/**
 * How big Pewe's seal sits in the middle of a QR code, in the code's own
 * squares, for a code `n` squares wide. The same sizes are used on the pages
 * (an SVG made on the server) and on the card picture (drawn in the phone).
 */
export function sealHole(n: number): { r: number; ring: number } {
  // the seal covers just over a quarter of the code's width: well inside what level H can lose
  const r = Math.round(n * 0.14 * 2) / 2;
  return { r, ring: r + 0.9 };
}

/** Whether the square at (x, y) of an `n`-wide code falls under the seal or its white ring. */
export function underSeal(x: number, y: number, n: number): boolean {
  const { ring } = sealHole(n);
  const c = n / 2;
  return (x + 0.5 - c) ** 2 + (y + 0.5 - c) ** 2 < (ring + 0.5) ** 2;
}

/** The seal picture used in the middle of every QR code. */
export const QR_SEAL = "/images/psws-seal.jpg";
