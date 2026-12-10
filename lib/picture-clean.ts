/**
 * Takes out what a phone hides inside a photo: where it was taken (GPS), the
 * phone's make and serial number, the time, comments, and extra pictures
 * tucked in after the photo. What is kept is the picture itself, its colour
 * profile, and which way up it goes.
 *
 * Every photo the site keeps goes through this (lib/erp/files), and so does
 * every photo it shows to everyone (the board), so photos kept before this
 * existed come out clean too. The picture's own data is copied byte for byte,
 * so it looks exactly the same and nothing is lost to squeezing it again.
 *
 * Null when a photo cannot be read: it is then not kept, and not shown.
 * Anything that is not a photo (a PDF) is given back as it came.
 */
export function cleanPicture(bytes: Uint8Array, mime: string): Buffer | null {
  try {
    if (mime === "image/jpeg") return cleanJpeg(bytes);
    if (mime === "image/png") return cleanPng(bytes);
    if (mime === "image/webp") return cleanWebp(bytes);
    return Buffer.from(bytes);
  } catch {
    return null;
  }
}

const ascii = (b: Uint8Array, at: number, len: number) => Buffer.from(b.subarray(at, at + len)).toString("latin1");

/* ---------- JPEG ---------- */

function cleanJpeg(b: Uint8Array): Buffer | null {
  const n = b.length;
  if (n < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  const out: Uint8Array[] = [b.subarray(0, 2)];
  let orientation = 1;
  let i = 2;
  for (;;) {
    // a file that stops before its end: keep what there is
    if (i >= n) break;
    // stray bytes between blocks: picture readers skip them with a warning, so this does too
    if (b[i] !== 0xff) {
      while (i < n && b[i] !== 0xff) i++;
      continue;
    }
    let j = i;
    while (j < n && b[j] === 0xff) j++;
    if (j >= n) break;
    const m = b[j];
    const at = j - 1;
    i = j + 1;
    // the end of the picture: anything after it (extra pictures, a phone's own data) is left behind
    if (m === 0xd9) {
      out.push(b.subarray(at, i));
      break;
    }
    if (m === 0xd8 || m === 0x00) return null;
    // markers that stand alone, with nothing after them
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
      out.push(b.subarray(at, i));
      continue;
    }
    if (i + 2 > n) return null;
    const len = (b[i] << 8) | b[i + 1];
    if (len < 2 || i + len > n) return null;
    const seg = b.subarray(at, i + len);
    const data = b.subarray(i + 2, i + len);
    i += len;
    // APP1 holds Exif (GPS, phone, time, a small copy of the photo) and XMP: only which way up survives
    if (m === 0xe1) {
      if (ascii(data, 0, 6) === "Exif\0\0") orientation = orientationOf(data) ?? orientation;
      continue;
    }
    // JFIF: only its 14-byte header is kept, without the small picture it may carry (that can hold its own Exif).
    // JFXX (another small picture) is left behind.
    if (m === 0xe0 && ascii(data, 0, 5) === "JFIF\0" && data.length >= 14) {
      const head = Uint8Array.from(b.subarray(at, at + 18));
      head[2] = 0;
      head[3] = 16;
      head[16] = 0;
      head[17] = 0;
      out.push(head);
      continue;
    }
    if (m === 0xe2 && ascii(data, 0, 12) === "ICC_PROFILE\0") {
      out.push(seg);
      continue;
    }
    if (m === 0xee && ascii(data, 0, 5) === "Adobe") {
      out.push(seg);
      continue;
    }
    // every other kind of extra data, and comments: left behind
    if ((m >= 0xe0 && m <= 0xef) || m === 0xfe) continue;
    out.push(seg);
    // after the start of a scan comes the picture's data itself, up to the next marker
    if (m === 0xda) {
      let k = i;
      while (k < n) {
        if (b[k] !== 0xff) {
          k++;
          continue;
        }
        let q = k + 1;
        while (q < n && b[q] === 0xff) q++;
        if (q >= n) {
          k = n;
          break;
        }
        const c = b[q];
        if (c === 0x00 || (c >= 0xd0 && c <= 0xd7)) {
          k = q + 1;
          continue;
        }
        k = q - 1;
        break;
      }
      out.push(b.subarray(i, k));
      i = k;
    }
  }
  if (orientation !== 1) out.splice(firstAfterJfif(out), 0, orientationOnly(orientation));
  return Buffer.concat(out);
}

/** Where a small Exif with only "which way up" goes: after the JFIF block when there is one, else straight after the start. */
function firstAfterJfif(out: Uint8Array[]): number {
  const s = out[1];
  return s && s[1] === 0xe0 ? 2 : 1;
}

/** Which way up a photo goes (1 to 8), read from its Exif. Null when it is not there or cannot be read. */
function orientationOf(data: Uint8Array): number | null {
  const t = 6; // the TIFF block starts after "Exif\0\0"
  if (data.length < t + 8) return null;
  const order = ascii(data, t, 2);
  const le = order === "II";
  if (!le && order !== "MM") return null;
  const u16 = (p: number) => (p + 2 > data.length ? -1 : le ? data[p] | (data[p + 1] << 8) : (data[p] << 8) | data[p + 1]);
  const u32 = (p: number) =>
    p + 4 > data.length ? -1 : le ? (data[p] | (data[p + 1] << 8) | (data[p + 2] << 16)) + data[p + 3] * 2 ** 24 : data[p] * 2 ** 24 + ((data[p + 1] << 16) | (data[p + 2] << 8) | data[p + 3]);
  if (u16(t + 2) !== 42) return null;
  const ifd = t + u32(t + 4);
  const count = u16(ifd);
  if (count < 0 || count > 500) return null;
  for (let e = 0; e < count; e++) {
    const p = ifd + 2 + e * 12;
    // the standard says a SHORT; some phones write a LONG
    if (u16(p) === 0x0112 && (u16(p + 2) === 3 || u16(p + 2) === 4)) {
      const v = u16(p + 2) === 3 ? u16(p + 8) : u32(p + 8);
      return v >= 1 && v <= 8 ? v : null;
    }
  }
  return null;
}

/** An Exif block with nothing in it but "which way up": 34 bytes, with no place, phone or time. */
function orientationOnly(v: number): Uint8Array {
  return Uint8Array.from([
    0xff, 0xe1, 0x00, 0x22,
    0x45, 0x78, 0x69, 0x66, 0x00, 0x00, // Exif\0\0
    0x4d, 0x4d, 0x00, 0x2a, 0x00, 0x00, 0x00, 0x08, // big-endian TIFF, the list starts at 8
    0x00, 0x01, // one entry
    0x01, 0x12, 0x00, 0x03, 0x00, 0x00, 0x00, 0x01, 0x00, v, 0x00, 0x00, // Orientation, SHORT, 1 value
    0x00, 0x00, 0x00, 0x00, // no next list
  ]);
}

/* ---------- PNG ---------- */

/** The parts of a PNG that make the picture. Text, Exif, time and anything unknown are left behind. */
const PNG_KEEP = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "gAMA", "cHRM", "sRGB", "iCCP", "sBIT", "pHYs", "bKGD", "hIST", "acTL", "fcTL", "fdAT", "cICP", "mDCv", "cLLi"]);
const PNG_SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const PNG_END = Uint8Array.from([0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]);

function cleanPng(b: Uint8Array): Buffer | null {
  const n = b.length;
  if (n < 8 || PNG_SIG.some((v, k) => b[k] !== v)) return null;
  const out: Uint8Array[] = [b.subarray(0, 8)];
  let i = 8;
  let header = false;
  let pixels = false;
  while (i + 12 <= n) {
    const len = b[i] * 2 ** 24 + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]);
    const type = ascii(b, i + 4, 4);
    if (len > n - i - 12) break;
    const chunk = b.subarray(i, i + 12 + len);
    i += 12 + len;
    if (PNG_KEEP.has(type)) out.push(chunk);
    // a part the picture cannot do without, but unknown here: not safe to keep or to show
    else if (/^[A-Z]/.test(type)) return null;
    if (type === "IHDR") header = true;
    if (type === "IDAT") pixels = true;
    if (type === "IEND") return Buffer.concat(out);
  }
  // a file that stops before its end, as picture readers allow: close it when there is a picture to close
  if (!header || !pixels) return null;
  out.push(PNG_END);
  return Buffer.concat(out);
}

/* ---------- WebP ---------- */

const WEBP_KEEP = new Set(["VP8 ", "VP8L", "VP8X", "ALPH", "ANIM", "ANMF", "ICCP"]);

function cleanWebp(b: Uint8Array): Buffer | null {
  const n = b.length;
  if (n < 12 || ascii(b, 0, 4) !== "RIFF" || ascii(b, 8, 4) !== "WEBP") return null;
  const end = Math.min(n, 8 + (b[4] | (b[5] << 8) | (b[6] << 16)) + b[7] * 2 ** 24);
  const chunks: Uint8Array[] = [];
  let i = 12;
  while (i + 8 <= end) {
    const type = ascii(b, i, 4);
    const len = (b[i + 4] | (b[i + 5] << 8) | (b[i + 6] << 16)) + b[i + 7] * 2 ** 24;
    const padded = len + (len & 1);
    if (i + 8 + len > end) return null;
    const chunk = Uint8Array.from(b.subarray(i, Math.min(i + 8 + padded, end)));
    i += 8 + padded;
    if (!WEBP_KEEP.has(type)) continue;
    // VP8X says which extras follow: the Exif and XMP marks come off with them
    if (type === "VP8X" && chunk.length > 8) chunk[8] &= ~0x0c;
    chunks.push(chunk);
  }
  if (!chunks.length) return null;
  const body = Buffer.concat(chunks);
  const head = Buffer.alloc(12);
  head.write("RIFF", 0, "latin1");
  head.writeUInt32LE(body.length + 4, 4);
  head.write("WEBP", 8, "latin1");
  return Buffer.concat([head, body]);
}
