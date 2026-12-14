/**
 * Small helpers for the Document helper: sizes, names, reading photos,
 * canvases, and handing a finished file to the phone (download or share).
 * Everything here runs in the visitor's browser; nothing is sent anywhere.
 */

/** "245 KB", "1.4 MB": what a person sees. A KB here is 1,024 bytes, as phones count it. */
export function sizeText(bytes: number): string {
  // the invisible marks around it keep "906 KB" in that order inside Urdu sentences
  if (bytes < 1024 * 1024) {
    const kb = bytes / 1024;
    return `\u2066${kb < 10 ? Math.max(0.1, Math.round(kb * 10) / 10) : Math.round(kb)} KB\u2069`;
  }
  const mb = bytes / (1024 * 1024);
  return `\u2066${mb < 10 ? Math.round(mb * 10) / 10 : Math.round(mb)} MB\u2069`;
}

/**
 * The largest size that is "under N KB" on any form: the stricter of 1,000 and
 * 1,024 bytes a KB, so a file made for "under 100 KB" passes either way.
 */
export const underKb = (kb: number) => Math.floor(kb * 1000);
/** The smallest size that is "at least N KB" on any form (the stricter count again). */
export const overKb = (kb: number) => Math.ceil(kb * 1024);

/** "Aadhaar card.pdf" → "Aadhaar card" */
export const baseName = (name: string) => name.replace(/\.[a-z0-9]{1,5}$/i, "") || "file";

/** A name safe on any phone: no slashes or odd marks, not too long. */
export function cleanName(name: string): string {
  const s = name
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  return s || "file";
}

export const isPdf = (f: File) => f.type === "application/pdf" || /\.pdf$/i.test(f.name);
export const isImage = (f: File) => f.type.startsWith("image/") || /\.(jpe?g|png|webp|gif|bmp|heic|heif)$/i.test(f.name);

/** Let the phone draw the screen between two pages of work, so it never looks frozen. */
export const pause = () => new Promise<void>((r) => setTimeout(r, 0));

export const MB = 1024 * 1024;

/** A photo, read the right way up (the phone's own turn in the photo is followed). */
export async function loadBitmap(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    // some phones only read a photo through an <img>
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return await createImageBitmap(img);
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

export type Turn = 0 | 90 | 180 | 270;
export const nextTurn = (t: Turn): Turn => (((t + 90) % 360) as Turn);

/** A picture drawn onto a new canvas, turned, and made smaller so its long side is at most maxSide. */
export function drawScaled(src: CanvasImageSource & { width: number; height: number }, maxSide: number, turn: Turn = 0): HTMLCanvasElement {
  const k = Math.min(1, maxSide / Math.max(src.width, src.height));
  const w = Math.max(1, Math.round(src.width * k));
  const h = Math.max(1, Math.round(src.height * k));
  const side = turn === 90 || turn === 270;
  const c = document.createElement("canvas");
  c.width = side ? h : w;
  c.height = side ? w : h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = "high";
  g.translate(c.width / 2, c.height / 2);
  g.rotate((turn * Math.PI) / 180);
  g.drawImage(src, -w / 2, -h / 2, w, h);
  return c;
}

/** Halve a big picture step by step down to the size asked: smoother letters than one big jump. */
export function stepDown(src: HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  let cur = src;
  while (cur.width / 2 >= w * 1.2 && cur.height / 2 >= h * 1.2) {
    const c = document.createElement("canvas");
    c.width = Math.round(cur.width / 2);
    c.height = Math.round(cur.height / 2);
    const g = c.getContext("2d")!;
    g.imageSmoothingQuality = "high";
    g.drawImage(cur, 0, 0, c.width, c.height);
    if (cur !== src) free(cur);
    cur = c;
  }
  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const g = out.getContext("2d")!;
  g.fillStyle = "#fff";
  g.fillRect(0, 0, w, h);
  g.imageSmoothingQuality = "high";
  g.drawImage(cur, 0, 0, w, h);
  if (cur !== src) free(cur);
  return out;
}

/** Give a canvas's memory back to the phone straight away. */
export function free(c: HTMLCanvasElement) {
  c.width = 0;
  c.height = 0;
}

export function canvasBlob(c: HTMLCanvasElement, type: "image/jpeg" | "image/png", quality?: number): Promise<Blob> {
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("canvas"))), type, quality));
}

/**
 * A small picture of a photo for a list: a phone photo is 12 million dots or more, and forty of them
 * shown as they are would fill a cheap phone's memory. Null when the photo cannot be read.
 */
export async function smallPic(file: Blob, side = 160): Promise<Blob | null> {
  try {
    const bmp = await loadBitmap(file);
    const c = drawScaled(bmp, side);
    bmp.close();
    const b = await canvasBlob(c, "image/jpeg", 0.7);
    free(c);
    return b;
  } catch {
    return null;
  }
}

export const bytesOf = async (b: Blob) => new Uint8Array(await b.arrayBuffer());

/** Can this phone hand these files to WhatsApp, Gmail and the rest from the browser? */
export function canShare(files: File[]): boolean {
  try {
    return typeof navigator !== "undefined" && typeof navigator.canShare === "function" && navigator.share !== undefined && navigator.canShare({ files });
  } catch {
    return false;
  }
}

/** Open the phone's own "send to" sheet. False when the person closed it or the phone said no. */
export async function shareFiles(files: File[], title: string): Promise<boolean> {
  try {
    await navigator.share({ files, title });
    return true;
  } catch {
    return false;
  }
}

/** Save a file to the phone's Downloads. */
export function download(file: Blob, name: string) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
  // the phone has the file by then; the address is let go a little later
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** A file under a new name, the same bytes. */
export const renamed = (f: File, name: string) => (f.name === name ? f : new File([f], name, { type: f.type }));
