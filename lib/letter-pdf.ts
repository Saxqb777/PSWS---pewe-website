/**
 * A letter as a real A4 portrait PDF file, made in the browser alone.
 *
 * The page is drawn on a canvas, so the browser's own text shaping writes
 * Marathi with its proper joined letters (a PDF text engine without shaping
 * breaks them), then each page is kept as a JPEG picture inside a small PDF
 * written here by hand: one image per page, nothing else. Nothing is sent
 * anywhere; the file is handed back to the page that asked for it.
 */

const DPI = 200;
const MM = DPI / 25.4;
/** A4 at 200 dpi: 1654 × 2339 pixels */
const W = Math.round(210 * MM);
const H = Math.round(297 * MM);
const MARGIN = Math.round(20 * MM);
/** 12.5 point letters */
const FONT_PX = Math.round((12.5 / 72) * DPI);
const LINE = Math.round(FONT_PX * 1.55);
/** the signature: 20 mm tall at most, 70 mm wide at most */
const SIGN_H = Math.round(20 * MM);
const SIGN_W = Math.round(70 * MM);
/** A4 in PDF points */
const PT_W = 595.28;
const PT_H = 841.89;

export interface PdfLetter {
  /** the letter, as on the screen */
  text: string;
  /** the line where a pen signature goes, e.g. "(सही)" */
  signMark: string;
  /** the drawn signature (a PNG data URL), put in place of that line */
  sign: string | null;
  /** a CSS font-family list */
  font: string;
}

type Row = { kind: "text"; text: string } | { kind: "sign" };

export async function letterPdf(letter: PdfLetter): Promise<Blob> {
  const font = `${FONT_PX}px ${letter.font}`;
  // the letters must be there before they are drawn, or the page comes out in a stand-in font
  if (typeof document !== "undefined" && document.fonts) {
    try {
      await document.fonts.load(font, [...new Set(letter.text)].join(""));
    } catch {
      // a font that will not load: the browser's own font is used
    }
    await document.fonts.ready;
  }
  const sign = letter.sign ? await picture(letter.sign) : null;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("no canvas");
  g.font = font;
  g.textBaseline = "alphabetic";
  g.textAlign = "left";
  g.direction = "ltr";

  const pages = paginate(rows(g, letter, !!sign));
  const jpegs: { data: Uint8Array; w: number; h: number }[] = [];
  const m = g.measureText("Hgक्षि");
  const asc = m.fontBoundingBoxAscent || m.actualBoundingBoxAscent || FONT_PX * 0.8;
  const desc = m.fontBoundingBoxDescent || m.actualBoundingBoxDescent || FONT_PX * 0.25;
  const base = (LINE - (asc + desc)) / 2 + asc;

  for (let i = 0; i < pages.length; i++) {
    g.fillStyle = "#fff";
    g.fillRect(0, 0, W, H);
    g.fillStyle = "#111";
    g.font = font;
    let y = MARGIN;
    for (const row of pages[i]) {
      if (row.kind === "text") {
        if (row.text) g.fillText(row.text, MARGIN, y + base);
        y += LINE;
      } else if (sign) {
        const k = Math.min(SIGN_H / sign.height, SIGN_W / sign.width, 1.6);
        const sw = Math.round(sign.width * k);
        const sh = Math.round(sign.height * k);
        y += Math.round(LINE * 0.25);
        g.drawImage(sign, MARGIN, y + (SIGN_H - sh), sw, sh);
        y += SIGN_H;
      }
    }
    if (pages.length > 1) {
      g.font = `${Math.round(FONT_PX * 0.75)}px ${letter.font}`;
      g.fillStyle = "#666";
      g.textAlign = "center";
      g.fillText(`${i + 1} / ${pages.length}`, W / 2, H - Math.round(MARGIN / 2));
      g.textAlign = "left";
    }
    jpegs.push({ data: await jpeg(canvas), w: W, h: H });
  }
  return pdfOfPictures(jpegs);
}

/** The letter's lines, each wrapped to the page width; the signature in place of its line. */
function rows(g: CanvasRenderingContext2D, letter: PdfLetter, signed: boolean): Row[] {
  const out: Row[] = [];
  const width = W - 2 * MARGIN;
  const lines = letter.text.split("\n");
  const at = signed ? lines.lastIndexOf(letter.signMark) : -1;
  lines.forEach((line, i) => {
    if (i === at) {
      // the empty lines left for a pen give way to the drawn signature
      while (out.length && out[out.length - 1].kind === "text" && !(out[out.length - 1] as { text: string }).text) out.pop();
      out.push({ kind: "sign" });
      return;
    }
    for (const t of wrap(g, line, width)) out.push({ kind: "text", text: t });
  });
  return out;
}

function paginate(all: Row[]): Row[][] {
  const room = H - 2 * MARGIN;
  const pages: Row[][] = [[]];
  let y = 0;
  all.forEach((row, i) => {
    const h = row.kind === "text" ? LINE : SIGN_H + Math.round(LINE * 0.25);
    // the signature keeps the name under it company
    const need = row.kind === "sign" && i + 1 < all.length ? h + LINE : h;
    if (y + need > room && pages[pages.length - 1].length) {
      pages.push([]);
      y = 0;
    }
    // a new page does not start with an empty line
    if (y === 0 && row.kind === "text" && !row.text && pages[pages.length - 1].length === 0 && pages.length > 1) return;
    pages[pages.length - 1].push(row);
    y += h;
  });
  return pages;
}

/** One line of text broken into lines that fit, at spaces, or inside a very long word when it must. */
function wrap(g: CanvasRenderingContext2D, line: string, width: number): string[] {
  if (!line.trim()) return [""];
  const fits = (t: string) => g.measureText(t.trimEnd()).width <= width;
  const lead = /^\s*/.exec(line)?.[0] ?? "";
  const words = line.slice(lead.length).match(/\S+\s*/g) ?? [];
  const out: string[] = [];
  let cur = lead;
  for (const word of words) {
    if (fits(cur + word)) {
      cur += word;
      continue;
    }
    if (cur.trim()) out.push(cur.trimEnd());
    cur = "";
    if (fits(word)) {
      cur = word;
      continue;
    }
    // a word wider than the page: cut it between whole letters
    for (const ch of letters(word)) {
      if (cur && !fits(cur + ch)) {
        out.push(cur.trimEnd());
        cur = "";
      }
      cur += ch;
    }
  }
  if (cur.trim() || !out.length) out.push(cur.trimEnd());
  return out;
}

/** whole letters, so a cut never splits a Devanagari letter from its marks */
function letters(t: string): string[] {
  const Seg = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: string }) => { segment(t: string): Iterable<{ segment: string }> } }).Segmenter;
  return Seg ? Array.from(new Seg(undefined, { granularity: "grapheme" }).segment(t), (x) => x.segment) : Array.from(t);
}

function picture(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => fail(new Error("signature"));
    img.src = src;
  });
}

function jpeg(c: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((ok, fail) =>
    c.toBlob(
      (b) => (b ? b.arrayBuffer().then((a) => ok(new Uint8Array(a)), fail) : fail(new Error("jpeg"))),
      "image/jpeg",
      0.9,
    ),
  );
}

/**
 * The smallest proper PDF: a catalogue, the page list, and for each page a
 * page, its JPEG (DCTDecode, so the picture goes in as it is) and a
 * one-line drawing that stretches the picture over the whole A4 page.
 */
export function pdfOfPictures(pics: { data: Uint8Array; w: number; h: number }[]): Blob {
  const enc = new TextEncoder();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  const at: number[] = [];
  let size = 0;
  const put = (x: string | Uint8Array) => {
    const b = typeof x === "string" ? enc.encode(x) : x;
    parts.push(new Uint8Array(b));
    size += b.length;
  };
  const obj = (n: number, body: string) => {
    at[n] = size;
    put(`${n} 0 obj\n${body}\nendobj\n`);
  };

  const n = pics.length;
  const info = 3 + 3 * n;
  put("%PDF-1.4\n%âãÏÓ\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Kids [${pics.map((_, i) => `${3 + 3 * i} 0 R`).join(" ")}] /Count ${n} >>`);
  pics.forEach((p, i) => {
    const page = 3 + 3 * i;
    obj(
      page,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PT_W} ${PT_H}] /Resources << /XObject << /Im0 ${page + 1} 0 R >> >> /Contents ${page + 2} 0 R >>`,
    );
    at[page + 1] = size;
    put(
      `${page + 1} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.w} /Height ${p.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.data.length} >>\nstream\n`,
    );
    put(p.data);
    put("\nendstream\nendobj\n");
    const draw = `q\n${PT_W} 0 0 ${PT_H} 0 0 cm\n/Im0 Do\nQ\n`;
    obj(page + 2, `<< /Length ${enc.encode(draw).length} >>\nstream\n${draw}endstream`);
  });
  const d = new Date();
  const two = (x: number) => String(x).padStart(2, "0");
  const stamp = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`;
  obj(info, `<< /Title (Letter to the Gram Panchayat) /Creator (PSWS letter maker) /CreationDate (D:${stamp}) >>`);

  const xref = size;
  let table = `xref\n0 ${info + 1}\n${"0".repeat(10)} 65535 f \n`;
  for (let i = 1; i <= info; i++) table += `${String(at[i]).padStart(10, "0")} 00000 n \n`;
  put(table);
  put(`trailer\n<< /Size ${info + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
