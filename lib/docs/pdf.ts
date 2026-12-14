import type * as PdfLibNs from "@cantoo/pdf-lib";
import { pause } from "./files";

/**
 * Making and changing PDFs on the phone: photos into pages, files joined,
 * pages turned, moved or taken out, and a password put on or taken off.
 * The library is fetched only the first time a tool needs it.
 */

type PdfLib = typeof PdfLibNs;
type Doc = PdfLibNs.PDFDocument;

let lib: Promise<PdfLib> | null = null;
export function pdfLib(): Promise<PdfLib> {
  if (!lib) {
    lib = import("@cantoo/pdf-lib").catch((e) => {
      // no internet just now: let the next try fetch it again
      lib = null;
      throw e;
    });
  }
  return lib;
}

/** A PDF that needs its password (wrong: one was given and it did not open it). */
export class NeedsPassword extends Error {
  constructor(public wrong: boolean) {
    super("password");
  }
}

/** Not a PDF, or a broken one. */
export class BadPdf extends Error {
  constructor() {
    super("bad pdf");
  }
}

const isLockedError = (e: unknown, L: PdfLib) => e instanceof L.EncryptedPDFError || (e instanceof Error && e.name === "EncryptedPDFError");

/**
 * Open a PDF to change it. A PDF with a password opens with it; one that is
 * locked only against changes (it opens without a password) opens as it is.
 */
export async function loadPdf(bytes: Uint8Array, password?: string): Promise<Doc> {
  const L = await pdfLib();
  const opts = { updateMetadata: false, throwOnInvalidObject: false } as const;
  try {
    return await L.PDFDocument.load(bytes, opts);
  } catch (e) {
    if (!isLockedError(e, L)) throw new BadPdf();
  }
  try {
    return await L.PDFDocument.load(bytes, { ...opts, password: "" });
  } catch {
    // needs a real password
  }
  if (!password) throw new NeedsPassword(false);
  try {
    return await L.PDFDocument.load(bytes, { ...opts, password });
  } catch {
    throw new NeedsPassword(true);
  }
}

/** How many pages, and whether it needs a password to open. */
export async function inspectPdf(bytes: Uint8Array): Promise<{ pages: number; locked: boolean }> {
  try {
    const d = await loadPdf(bytes);
    return { pages: d.getPageCount(), locked: false };
  } catch (e) {
    if (e instanceof NeedsPassword) return { pages: 0, locked: true };
    throw e;
  }
}

/** Was the file locked at all (even only against changes)? */
export async function hasLock(bytes: Uint8Array): Promise<boolean> {
  const L = await pdfLib();
  try {
    const d = await L.PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false, throwOnInvalidObject: false });
    return d.isEncrypted;
  } catch {
    throw new BadPdf();
  }
}

/** A4 in points (1/72 inch): what a printer and every form expect. */
export const A4: [number, number] = [595.28, 841.89];
/** about 1 cm round a photo on an A4 page */
const MARGIN = 28;

export type Part =
  /** pages of a PDF: all, or the ones listed, each turned by `turn` degrees more */
  | { kind: "pdf"; bytes: Uint8Array; password?: string; pages?: { index: number; turn: number }[] }
  /** a photo, already made into a JPEG: on an A4 page with a margin, on a page of its own shape, or filling a page of the size given (points) */
  | { kind: "jpeg"; bytes: Uint8Array; w: number; h: number; fit: "a4" | "same" | { w: number; h: number } }
  /** a black-and-white page, one bit a dot (see packBits): many times smaller than a JPEG of the same page */
  | { kind: "bits"; bits: Uint8Array; w: number; h: number; fit: "a4" | "same" };

/** Where a picture of w × h dots goes: the page's size, and the picture's place and size on it, in points. */
function place(w: number, h: number, fit: "a4" | "same" | { w: number; h: number }) {
  if (typeof fit === "object") return { page: [fit.w, fit.h] as [number, number], x: 0, y: 0, w: fit.w, h: fit.h };
  if (fit === "a4") {
    const [W, H] = A4;
    const k = Math.min((W - 2 * MARGIN) / w, (H - 2 * MARGIN) / h);
    return { page: [W, H] as [number, number], x: (W - w * k) / 2, y: (H - h * k) / 2, w: w * k, h: h * k };
  }
  // the photo's own shape, its long side as long as an A4 page's
  const k = A4[1] / Math.max(w, h);
  return { page: [w * k, h * k] as [number, number], x: 0, y: 0, w: w * k, h: h * k };
}

async function newDoc(L: PdfLib) {
  const d = await L.PDFDocument.create({ updateMetadata: false });
  d.setProducer("Pewe document helper");
  d.setCreator("Pewe document helper");
  return d;
}

/** One PDF out of photos and the pages of other PDFs, in the order given. */
export async function buildPdf(parts: Part[], onStep?: (done: number, all: number) => void): Promise<Uint8Array> {
  const L = await pdfLib();
  const out = await newDoc(L);
  let i = 0;
  for (const part of parts) {
    if (part.kind === "pdf") {
      const src = await loadPdf(part.bytes, part.password);
      const list = part.pages ?? src.getPageIndices().map((index) => ({ index, turn: 0 }));
      const copied = await out.copyPages(
        src,
        list.map((p) => p.index),
      );
      copied.forEach((pg, k) => {
        const turn = list[k].turn % 360;
        if (turn) pg.setRotation(L.degrees((pg.getRotation().angle + turn) % 360));
        out.addPage(pg);
      });
    } else if (part.kind === "jpeg") {
      const img = await out.embedJpg(part.bytes);
      const at = place(part.w, part.h, part.fit);
      out.addPage(at.page).drawImage(img, { x: at.x, y: at.y, width: at.w, height: at.h });
    } else {
      // a one-bit grey picture, packed and squeezed as it is: 1 is white, 0 is black
      const ref = out.context.register(
        out.context.flateStream(part.bits, {
          Type: "XObject",
          Subtype: "Image",
          Width: part.w,
          Height: part.h,
          BitsPerComponent: 1,
          ColorSpace: "DeviceGray",
        }),
      );
      const at = place(part.w, part.h, part.fit);
      const page = out.addPage(at.page);
      const name = page.node.newXObject("Im", ref);
      page.pushOperators(L.pushGraphicsState(), L.concatTransformationMatrix(at.w, 0, 0, at.h, at.x, at.y), L.drawObject(name), L.popGraphicsState());
    }
    onStep?.(++i, parts.length);
    await pause();
  }
  return out.save();
}

/** Each page listed as a PDF of its own (the file is read once for all of them). */
export async function splitPdf(bytes: Uint8Array, password: string | undefined, pages: { index: number; turn: number }[], onStep?: (done: number, all: number) => void): Promise<Uint8Array[]> {
  const L = await pdfLib();
  const src = await loadPdf(bytes, password);
  const outs: Uint8Array[] = [];
  for (const [k, p] of pages.entries()) {
    const d = await newDoc(L);
    const [pg] = await d.copyPages(src, [p.index]);
    const turn = p.turn % 360;
    if (turn) pg.setRotation(L.degrees((pg.getRotation().angle + turn) % 360));
    d.addPage(pg);
    outs.push(await d.save());
    onStep?.(k + 1, pages.length);
    await pause();
  }
  return outs;
}

/** The same PDF saved again, tidier: sometimes enough to make it smaller, and its words stay words. */
export async function resave(bytes: Uint8Array, password?: string): Promise<Uint8Array> {
  const d = await loadPdf(bytes, password);
  return d.save({ useObjectStreams: true });
}

/** A strong random owner key, so only the person's own password matters. */
function ownerKey() {
  const a = new Uint8Array(24);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** The PDF with an open password (AES-256): it opens only with that password. */
export async function lockPdf(bytes: Uint8Array, password: string, oldPassword?: string): Promise<Uint8Array> {
  const d = await loadPdf(bytes, oldPassword);
  d.encrypt({
    userPassword: password,
    ownerPassword: ownerKey(),
    permissions: { printing: "highResolution", modifying: true, copying: true, annotating: true, fillingForms: true, contentAccessibility: true, documentAssembly: true },
  });
  return d.save();
}

/** The PDF without its password, opened with the password the person knows. */
export async function unlockPdf(bytes: Uint8Array, password: string): Promise<Uint8Array> {
  const d = await loadPdf(bytes, password);
  return d.save();
}
