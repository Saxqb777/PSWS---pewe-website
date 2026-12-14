/**
 * "Make it clear": a photo of a paper made to look scanned. Each dot is
 * compared with the paper around it (not with the whole photo), so a shadow
 * across the page or a dim corner turns white instead of grey, and the ink
 * stays dark. Runs on the phone, on the canvas's own pixels.
 */

export type Clear = "none" | "grey" | "bw";

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/**
 * grey: a clean grey page (paper white, ink dark);
 * bw: black and white only, like a photocopy;
 * ink: paper white but the ink keeps its colour (a signature in blue stays blue).
 */
export function clearUp(c: HTMLCanvasElement, how: "grey" | "bw" | "ink") {
  const w = c.width;
  const h = c.height;
  if (!w || !h) return;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  // the brightness of each dot, and how many dots there are of each brightness
  const g = new Uint8Array(w * h);
  const hist = new Uint32Array(256);
  for (let i = 0, p = 0; i < g.length; i++, p += 4) {
    const v = ((d[p] * 299 + d[p + 1] * 587 + d[p + 2] * 114) / 1000) | 0;
    g[i] = v;
    hist[v]++;
  }
  // the paper: how bright the brighter part of the photo is (the 90th of every 100 dots)
  let seen = 0;
  let paper = 255;
  for (let v = 0; v < 256; v++) {
    seen += hist[v];
    if (seen >= g.length * 0.9) {
      paper = v;
      break;
    }
  }
  // never compare with paper darker than this, so a dark photo on an ID card stays dark
  const floor = Math.max(paper, 40) * 0.6;

  // a running sum, to average any square around a dot at once (fits: our pictures stay under 16 million dots)
  const W = w + 1;
  const sum = new Uint32Array(W * (h + 1));
  for (let y = 1; y <= h; y++) {
    let row = 0;
    for (let x = 1; x <= w; x++) {
      row += g[(y - 1) * w + (x - 1)];
      sum[y * W + x] = sum[(y - 1) * W + x] + row;
    }
  }

  const r = Math.max(8, Math.round(Math.min(w, h) / (how === "bw" ? 14 : 10)));
  // where ink ends and paper starts, as a share of the paper's brightness around it
  const lo = how === "ink" ? 0.45 : 0.5;
  const hi = how === "ink" ? 0.86 : 0.9;
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r);
    const y1 = Math.min(h, y + r + 1);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r);
      const x1 = Math.min(w, x + r + 1);
      const s = sum[y1 * W + x1] - sum[y0 * W + x1] - sum[y1 * W + x0] + sum[y0 * W + x0];
      const bg = Math.max(s / ((x1 - x0) * (y1 - y0)), floor);
      const i = y * w + x;
      const p = i * 4;
      const v = g[i] / bg;
      if (how === "bw") {
        const o = v < 0.84 ? 0 : 255;
        d[p] = d[p + 1] = d[p + 2] = o;
      } else if (how === "grey") {
        const o = Math.round(255 * smooth((v - lo) / (hi - lo)));
        d[p] = d[p + 1] = d[p + 2] = o;
      } else {
        // keep the colour of the ink: scale how far each colour is from white
        const target = 255 * smooth((v - lo) / (hi - lo));
        const k = g[i] >= 255 ? 0 : (255 - target) / (255 - g[i]);
        d[p] = 255 - Math.min(255, (255 - d[p]) * k);
        d[p + 1] = 255 - Math.min(255, (255 - d[p + 1]) * k);
        d[p + 2] = 255 - Math.min(255, (255 - d[p + 2]) * k);
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

/**
 * A black-and-white canvas (as clearUp(…, "bw") leaves it) as one bit a dot, eight dots a byte,
 * each row starting on a new byte: 1 for white, 0 for black. A page of 2000 × 1500 dots is under 400 KB
 * before squeezing, and mostly white, so it squeezes to a small part of that.
 */
export function packBits(c: HTMLCanvasElement): Uint8Array {
  const w = c.width;
  const h = c.height;
  const d = c.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, w, h).data;
  const row = (w + 7) >> 3;
  const out = new Uint8Array(row * h);
  for (let y = 0; y < h; y++) {
    const o = y * row;
    for (let x = 0, p = y * w * 4; x < w; x++, p += 4) {
      if (d[p + 1] > 127) out[o + (x >> 3)] |= 0x80 >> (x & 7);
    }
  }
  return out;
}
