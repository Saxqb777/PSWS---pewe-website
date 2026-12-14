import type * as PdfJsNs from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";

/**
 * Drawing the pages of a PDF on the phone: small pictures of each page,
 * pages turned into photos, and pages redrawn smaller to make a file
 * lighter. The reader is fetched only when a tool first needs it; its heavy
 * part runs in a worker so the page keeps answering taps.
 */

type PdfJs = typeof PdfJsNs;
export type { PDFDocumentProxy };

/**
 * The picture decoders some scanned PDFs need (JPEG 2000 and the black and
 * white scanner format). The files are part of the site; the reader asks for
 * them only when a page has such a picture.
 */
const DECODERS: Record<string, () => string> = {
  "openjpeg.wasm": () => new URL("../../node_modules/pdfjs-dist/wasm/openjpeg.wasm", import.meta.url).href,
  "jbig2.wasm": () => new URL("../../node_modules/pdfjs-dist/wasm/jbig2.wasm", import.meta.url).href,
};

class Decoders {
  constructor(_: unknown) {}
  async fetch({ kind, filename }: { kind: string; filename: string }): Promise<Uint8Array> {
    const at = kind === "wasmUrl" ? DECODERS[filename] : undefined;
    if (!at) throw new Error(`not available: ${filename}`);
    const res = await fetch(at());
    if (!res.ok) throw new Error(`could not fetch ${filename}`);
    return new Uint8Array(await res.arrayBuffer());
  }
}

let js: Promise<PdfJs> | null = null;
export function pdfjs(): Promise<PdfJs> {
  if (!js) {
    js = import("pdfjs-dist/legacy/build/pdf.mjs")
      .then((m) => {
        if (!m.GlobalWorkerOptions.workerPort) {
          m.GlobalWorkerOptions.workerPort = new Worker(new URL("./pdf-worker.ts", import.meta.url), { type: "module" });
        }
        return m as unknown as PdfJs;
      })
      .catch((e) => {
        js = null;
        throw e;
      });
  }
  return js;
}

/** The PDF needs a password to be drawn (wrong: the one given did not open it). */
export class DrawPassword extends Error {
  constructor(public wrong: boolean) {
    super("password");
  }
}

/** Open a PDF to draw its pages. The bytes are copied: the reader takes its copy away to the worker. */
export async function openForDrawing(bytes: Uint8Array, password?: string): Promise<PDFDocumentProxy> {
  const L = await pdfjs();
  const task = L.getDocument({
    data: bytes.slice(),
    password,
    enableXfa: false,
    useWorkerFetch: false,
    wasmUrl: "/",
    BinaryDataFactory: Decoders,
    verbosity: 0,
  });
  try {
    return await task.promise;
  } catch (e) {
    const err = e as { name?: string; code?: number };
    if (err?.name === "PasswordException") {
      await task.destroy().catch(() => {});
      throw new DrawPassword(err.code === 2);
    }
    await task.destroy().catch(() => {});
    throw e;
  }
}

/** A page's size in points, turned the way it shows. */
export async function pageSize(doc: PDFDocumentProxy, n: number): Promise<{ w: number; h: number }> {
  const page = await doc.getPage(n);
  const vp = page.getViewport({ scale: 1 });
  return { w: vp.width, h: vp.height };
}

/**
 * One page drawn on a white canvas, at `scale` (1 = 72 dots an inch), but
 * never more than maxPixels, so a poster-sized page cannot run the phone out of memory.
 */
export async function drawPage(doc: PDFDocumentProxy, n: number, scale: number, maxPixels = 6_000_000): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(n);
  let vp = page.getViewport({ scale });
  const px = vp.width * vp.height;
  if (px > maxPixels) vp = page.getViewport({ scale: scale * Math.sqrt(maxPixels / px) });
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.floor(vp.width));
  c.height = Math.max(1, Math.floor(vp.height));
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  await page.render({ canvas: c, canvasContext: g, viewport: vp }).promise;
  page.cleanup();
  return c;
}
