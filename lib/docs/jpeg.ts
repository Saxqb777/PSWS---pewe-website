import { canvasBlob, drawScaled, free } from "./files";

/**
 * The best JPEG of a canvas that is not bigger than maxBytes: the highest
 * quality that fits, found by halving the gap a few times. When even the
 * lowest quality is too big, the smallest one is given back with fits: false.
 */
export async function jpegUnder(c: HTMLCanvasElement, maxBytes: number, lo = 0.3, hi = 0.92): Promise<{ blob: Blob; q: number; fits: boolean }> {
  const top = await canvasBlob(c, "image/jpeg", hi);
  if (top.size <= maxBytes) return { blob: top, q: hi, fits: true };
  const bottom = await canvasBlob(c, "image/jpeg", lo);
  if (bottom.size > maxBytes) return { blob: bottom, q: lo, fits: false };
  let best = { blob: bottom, q: lo };
  let a = lo;
  let b = hi;
  for (let i = 0; i < 6; i++) {
    const q = (a + b) / 2;
    const blob = await canvasBlob(c, "image/jpeg", q);
    if (blob.size <= maxBytes) {
      best = { blob, q };
      a = q;
    } else b = q;
  }
  return { ...best, fits: true };
}

/**
 * A photo made to fit under maxBytes: first a lower quality, then a smaller
 * picture, a step at a time, keeping as much of it as the size allows.
 */
export async function photoUnder(src: CanvasImageSource & { width: number; height: number }, maxBytes: number, onStep?: () => void): Promise<{ blob: Blob; w: number; h: number; fits: boolean }> {
  let side = Math.min(3000, Math.max(src.width, src.height));
  let fallback: { blob: Blob; w: number; h: number; fits: boolean } | null = null;
  let first: { blob: Blob; w: number; h: number; fits: boolean } | null = null;
  while (side >= 120) {
    onStep?.();
    const c = drawScaled(src, side);
    const r = await jpegUnder(c, maxBytes, 0.3, 0.9);
    const out = { blob: r.blob, w: c.width, h: c.height, fits: r.fits };
    free(c);
    // a clear picture at this size: take it
    if (r.fits && r.q >= 0.6) return out;
    // it fits but looks rough: remember it, and see if a smaller picture looks better
    if (r.fits && !first) first = out;
    if (!fallback || out.blob.size < fallback.blob.size) fallback = out;
    side = Math.round(side * 0.8);
    if (first && side < 0.5 * Math.max(first.w, first.h)) break;
  }
  return first ?? fallback!;
}

/**
 * Forms that ask for "at least 10 KB" turn away a small clean picture. This
 * adds blank space inside the file (a JPEG comment) until it is big enough;
 * the picture itself does not change.
 */
export async function padJpeg(blob: Blob, minBytes: number): Promise<Blob> {
  if (blob.size >= minBytes) return blob;
  const src = new Uint8Array(await blob.arrayBuffer());
  if (src[0] !== 0xff || src[1] !== 0xd8) return blob;
  let need = minBytes - src.length;
  const parts: Uint8Array[] = [src.subarray(0, 2)];
  while (need > 0) {
    // one comment holds at most 65,533 bytes; each one costs 4 bytes of its own
    const body = Math.min(65533, Math.max(1, need - 4));
    const seg = new Uint8Array(body + 4);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = ((body + 2) >> 8) & 0xff;
    seg[3] = (body + 2) & 0xff;
    seg.fill(0x20, 4);
    parts.push(seg);
    need -= seg.length;
  }
  parts.push(src.subarray(2));
  return new Blob(parts as BlobPart[], { type: "image/jpeg" });
}
