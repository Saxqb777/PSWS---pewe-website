/**
 * A photo of a signature on paper, made into the same kind of picture the
 * drawing pad makes: the ink alone, on a clear background, ready to go on a
 * letter. All of it happens in the phone or computer; the photo itself is
 * never sent anywhere.
 *
 * The paper is found by its own brightness around each point, so a shadow
 * across the page or a dim room does not turn grey paper into ink. Whatever
 * is darker than the paper around it is ink; it is drawn in the pad's own
 * blue-black, cut to the signature with a little room around it, and made
 * small enough for the office to keep.
 */

/** The drawing pad's ink, #13245c, so drawn and uploaded signatures look alike on a letter. */
const INK = [19, 36, 92] as const;

/** The photo is read at most this many pixels on its long side: plenty for a signature, quick on a phone. */
const WORK = 1600;
/** The saved picture is at most this wide and this tall. */
const OUT_W = 600;
const OUT_H = 240;
/** The office keeps a signature under 300 KB; stay a little under. */
const MOST_BYTES = 290_000;
/** and over 200 bytes */
const LEAST_BYTES = 200;

export const PHOTO_ERRORS = {
  notPhoto: "That file is not a photo. Choose a JPG or PNG photo of your signature.",
  cannotOpen: "This photo could not be opened. Choose a JPG or PNG photo. (Yeh photo khul nahin rahi.)",
  tooBig: "This photo is too big to open. Choose a smaller photo, or take a new one.",
  tooSmall: "This picture is too small. Take a photo closer to the signature.",
  noInk: "No signature found in this photo. Sign with a dark pen on plain white paper, then take the photo close up. (Kaale ya neele pen se, safed kagaz par.)",
  tooDark: "The photo is too dark, or shows more than the paper. Take it again in good light, with only white paper around the signature.",
} as const;

/** A photo read once, so moving the clean-up slider is quick. */
export interface Photo {
  w: number;
  h: number;
  /** how bright each point is, 0 (black) to 255 (white) */
  lum: Float32Array;
  /** running totals of brightness, to find the paper's brightness around any point at once */
  sum: Float64Array;
}

export interface CleanSignature {
  /** data:image/png;base64,… as the save takes it */
  png: string;
  bytes: number;
  width: number;
  height: number;
  /** the ink runs to the edge of the photo: something may be cut off, or the table shows */
  atEdge: boolean;
}

/** Read the chosen file into a Photo. Throws an Error with words for the person. */
export async function readPhoto(file: File): Promise<Photo> {
  if (file.type && !file.type.startsWith("image/")) throw new Error(PHOTO_ERRORS.notPhoto);
  if (file.size > 40 * 1024 * 1024) throw new Error(PHOTO_ERRORS.tooBig);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
    } catch {
      throw new Error(PHOTO_ERRORS.cannotOpen);
    }
    // the browser turns a phone photo the right way up as it draws it
    const nw = img.naturalWidth;
    const nh = img.naturalHeight;
    if (nw < 80 || nh < 30) throw new Error(PHOTO_ERRORS.tooSmall);
    const k = Math.min(1, WORK / Math.max(nw, nh));
    const w = Math.max(1, Math.round(nw * k));
    const h = Math.max(1, Math.round(nh * k));
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) throw new Error(PHOTO_ERRORS.cannotOpen);
    // a picture with a clear background reads as white paper
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, w, h);
    g.drawImage(img, 0, 0, w, h);
    const px = g.getImageData(0, 0, w, h).data;
    const lum = new Float32Array(w * h);
    for (let i = 0, j = 0; j < lum.length; i += 4, j++) lum[j] = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
    const W = w + 1;
    const sum = new Float64Array(W * (h + 1));
    for (let y = 1; y <= h; y++) {
      let row = 0;
      for (let x = 1; x <= w; x++) {
        row += lum[(y - 1) * w + (x - 1)];
        sum[y * W + x] = sum[(y - 1) * W + x] + row;
      }
    }
    return { w, h, lum, sum };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/**
 * Where the ink lies along one side: runs of lines with ink, joined where the
 * gap between them is small, keeping only the runs with a fair share of the
 * ink. A speck of dust off to one side is left out; the dot of an i is not.
 */
function inkSpan(counts: Float64Array, total: number): [number, number] | null {
  const n = counts.length;
  const gap = Math.max(6, Math.round(n * 0.05));
  const runs: { a: number; b: number; ink: number }[] = [];
  let cur: { a: number; b: number; ink: number } | null = null;
  for (let i = 0; i < n; i++) {
    if (!counts[i]) continue;
    if (cur && i - cur.b <= gap) {
      cur.b = i;
      cur.ink += counts[i];
    } else {
      cur = { a: i, b: i, ink: counts[i] };
      runs.push(cur);
    }
  }
  // a run counts when it holds a fair share of all the ink, and is not a speck beside the signature
  const biggest = Math.max(0, ...runs.map((r) => r.ink));
  const kept = runs.filter((r) => r.ink >= total * 0.03 && r.ink >= biggest * 0.08);
  return kept.length ? [kept[0].a, kept[kept.length - 1].b] : null;
}

/** Bytes in a data: URL's base64. */
const bytesOf = (url: string) => {
  const b64 = url.slice(url.indexOf(",") + 1);
  return Math.floor((b64.length * 3) / 4) - (b64.endsWith("==") ? 2 : b64.endsWith("=") ? 1 : 0);
};

/** Draw a canvas smaller in halves, so thin lines stay smooth on every browser. */
function shrink(src: HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  let cur = src;
  while (cur.width / 2 >= w && cur.height / 2 >= h) {
    const half = document.createElement("canvas");
    half.width = Math.max(1, Math.round(cur.width / 2));
    half.height = Math.max(1, Math.round(cur.height / 2));
    const g = half.getContext("2d")!;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(cur, 0, 0, half.width, half.height);
    cur = half;
  }
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const g = out.getContext("2d")!;
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.drawImage(cur, 0, 0, w, h);
  return out;
}

/**
 * The signature from the photo, as a clear PNG. `strength` (about 0.06 to
 * 0.36) is how much darker than the paper a point must be to count as ink:
 * higher clears more shadow and dust, lower keeps faint lines.
 * Throws an Error with words for the person when there is no signature to take.
 */
export function cleanSignature(p: Photo, strength: number): CleanSignature {
  const { w, h, lum, sum } = p;
  const W = w + 1;
  const half = Math.max(8, Math.round(Math.max(w, h) / 24));
  const alpha = new Uint8ClampedArray(w * h);
  const cols = new Float64Array(w);
  const rows = new Float64Array(h);
  let total = 0;

  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - half);
    const y1 = Math.min(h, y + half + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - half);
      const x1 = Math.min(w, x + half + 1);
      const paper = (sum[y1 * W + x1] - sum[y0 * W + x1] - sum[y1 * W + x0] + sum[y0 * W + x0]) / ((x1 - x0) * (y1 - y0));
      // ink is darker than the paper around it, and never near-white
      const line = Math.min(paper * (1 - strength), 200);
      const i = y * w + x;
      const l = lum[i];
      if (l >= line) continue;
      // a soft edge, as a pen's line has
      const a = Math.min(1, (line - l) / Math.max(14, line * 0.3));
      alpha[i] = Math.round(a * 255);
      if (a >= 0.5) {
        cols[x]++;
        rows[y]++;
        total++;
      }
    }
  }

  if (total < Math.max(60, w * h * 0.0002)) throw new Error(PHOTO_ERRORS.noInk);
  const xs = inkSpan(cols, total);
  const ys = inkSpan(rows, total);
  if (!xs || !ys) throw new Error(PHOTO_ERRORS.noInk);

  // how much of the box is ink: a signature is mostly paper
  let inBox = 0;
  for (let y = ys[0]; y <= ys[1]; y++) for (let x = xs[0]; x <= xs[1]; x++) if (alpha[y * w + x] >= 128) inBox++;
  const boxArea = (xs[1] - xs[0] + 1) * (ys[1] - ys[0] + 1);
  if (inBox / boxArea > 0.4) throw new Error(PHOTO_ERRORS.tooDark);
  const atEdge = xs[0] <= 1 || ys[0] <= 1 || xs[1] >= w - 2 || ys[1] >= h - 2;

  // cut to the signature, with a little room round it
  const pad = Math.max(4, Math.round((ys[1] - ys[0]) * 0.08));
  const bx = Math.max(0, xs[0] - pad);
  const by = Math.max(0, ys[0] - pad);
  const bw = Math.min(w, xs[1] + pad + 1) - bx;
  const bh = Math.min(h, ys[1] + pad + 1) - by;
  if (bw < 12 || bh < 6) throw new Error(PHOTO_ERRORS.noInk);

  const crop = document.createElement("canvas");
  crop.width = bw;
  crop.height = bh;
  const cg = crop.getContext("2d")!;
  const out = cg.createImageData(bw, bh);
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const o = (y * bw + x) * 4;
      out.data[o] = INK[0];
      out.data[o + 1] = INK[1];
      out.data[o + 2] = INK[2];
      out.data[o + 3] = alpha[(y + by) * w + (x + bx)];
    }
  }
  cg.putImageData(out, 0, 0);

  // small enough for a letter, and for the office to keep
  let scale = Math.min(1, OUT_W / bw, OUT_H / bh);
  for (let tries = 0; tries < 8; tries++) {
    const ow = Math.max(1, Math.round(bw * scale));
    const oh = Math.max(1, Math.round(bh * scale));
    const png = shrink(crop, ow, oh).toDataURL("image/png");
    const bytes = bytesOf(png);
    if (bytes <= MOST_BYTES) {
      if (bytes < LEAST_BYTES) throw new Error(PHOTO_ERRORS.noInk);
      return { png, bytes, width: ow, height: oh, atEdge };
    }
    scale *= 0.8;
  }
  throw new Error(PHOTO_ERRORS.tooDark);
}
