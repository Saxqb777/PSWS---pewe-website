import { bytesOf, canvasBlob, free, pause } from "./files";
import { buildPdf, resave, type Part } from "./pdf";
import { drawPage, openForDrawing, pageSize } from "./render";

/**
 * A PDF made to fit under a size. First it is only saved again, tidier (its
 * words stay words); if that is not enough, each page is redrawn as a
 * picture, a little smaller and plainer each round, until it fits.
 */

/** dots an inch to try, from sharp to rough */
const DPIS = [150, 125, 100, 85, 72, 60, 50, 40];
/** JPEG qualities to try at each */
const QS = [0.82, 0.7, 0.58, 0.46, 0.36, 0.28];
/** the lowest quality still kind to small letters; below it a smaller page reads better */
const GOOD = 3;

export type Shrunk = { bytes: Uint8Array; fits: boolean; asText: boolean; preview?: Blob };

export async function shrinkPdf(src: Uint8Array, password: string | undefined, maxBytes: number, onStep: (done: number, all: number) => void): Promise<Shrunk> {
  // 1. saved again, tidier
  const tidy = await resave(src, password);
  if (tidy.length <= maxBytes) return { bytes: tidy, fits: true, asText: true };

  // 2. every page as a picture
  const doc = await openForDrawing(src, password);
  try {
    const n = doc.numPages;
    const sizes: { w: number; h: number }[] = [];
    for (let i = 1; i <= n; i++) sizes.push(await pageSize(doc, i));
    // the PDF's own bones: a little for the file and a little for each page
    const budget = maxBytes - 1500 - 350 * n;
    const area = sizes.reduce((a, s) => a + s.w * s.h, 0) / (72 * 72);

    // how many bytes a dot costs at each quality, from the first page
    const sample = await drawPage(doc, 1, 96 / 72, 2_000_000);
    const perDot: number[] = [];
    for (const q of QS) perDot.push((await canvasBlob(sample, "image/jpeg", q)).size / (sample.width * sample.height));
    free(sample);
    // start at the sharpest size a middle quality is likely to fit
    let start = DPIS.findIndex((d) => perDot[2] * area * d * d <= budget * 0.9);
    if (start < 0) start = DPIS.length - 1;

    const steps = (DPIS.length - start) * n;
    let step = 0;
    let fallback: Shrunk | null = null;
    for (let di = start; di < DPIS.length; di++) {
      const dpi = DPIS[di];
      const blobs: Blob[][] = [];
      for (let i = 1; i <= n; i++) {
        const c = await drawPage(doc, i, dpi / 72, 4_000_000);
        const row: Blob[] = [];
        for (const q of QS) row.push(await canvasBlob(c, "image/jpeg", q));
        blobs.push(row);
        free(c);
        onStep(++step, steps);
        await pause();
      }
      for (let qi = 0; qi < QS.length; qi++) {
        const total = blobs.reduce((a, row) => a + row[qi].size, 0);
        if (total > budget && di < DPIS.length - 1) continue;
        const parts: Part[] = [];
        for (let i = 0; i < n; i++) parts.push({ kind: "jpeg", bytes: await bytesOf(blobs[i][qi]), w: 0, h: 0, fit: sizes[i] });
        const out = await buildPdf(parts);
        const got: Shrunk = { bytes: out, fits: out.length <= maxBytes, asText: false, preview: blobs[0][qi] };
        if (!got.fits) {
          if (di === DPIS.length - 1 && qi === QS.length - 1) return fallback ?? got;
          continue;
        }
        // fits and still clear: done. Fits but rough: keep it, and see if a smaller page reads better.
        if (qi <= GOOD) return got;
        if (fallback) return fallback;
        fallback = got;
        break;
      }
      if (fallback && di > start + 1) return fallback;
    }
    return fallback!;
  } finally {
    await doc.loadingTask.destroy();
  }
}
