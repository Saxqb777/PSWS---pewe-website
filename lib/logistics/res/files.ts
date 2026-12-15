import { zip, xml } from "@/lib/zip";
import { LIVE_URL } from "@/lib/site";
import { BY_N } from "@/lib/logistics/hub";
import type { Sheet, SheetCol, Sop } from "./types";

/**
 * The downloads as real files: an Excel template (.xlsx) and an SOP as a Word
 * document (.docx), built from the same words the pages show. Both open in
 * Excel or Word, Google Sheets or Docs, LibreOffice and on a phone.
 */

const NOTE =
  "From Shipping & Clearance (pewe-psws.com/logistics). General information, not legal, tax or customs advice. Rules, tariffs and charges change: check them with the authorities and your service providers before use. The sample rows are made up.";

const topicLine = (ns: number[]) =>
  ns
    .filter((n) => BY_N.has(n))
    .map((n) => `${n}. ${BY_N.get(n)!.t}`)
    .join("; ");

/* ---------------- Excel ---------------- */

const colName = (i: number) => {
  let s = "";
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};

// the cell styles in styles.xml, by name
const ST = { head: 1, text: 2, date: 3, money: 4, num: 5, pct: 6, totalLabel: 7, totalMoney: 8, totalNum: 9, title: 10, wrap: 11, bold: 12 } as const;
const styleOf = (c: SheetCol) => ST[c.kind ?? "text"];
const totalStyleOf = (c: SheetCol) => (c.kind === "money" ? ST.totalMoney : ST.totalNum);

const serial = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return (Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86_400_000;
};
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const str = (ref: string, s: number, text: string) => `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${xml(text)}</t></is></c>`;
const num = (ref: string, s: number, x: number) => `<c r="${ref}" s="${s}"><v>${x}</v></c>`;
const formula = (ref: string, s: number, f: string) => `<c r="${ref}" s="${s}"><f>${xml(f.replace(/^=/, ""))}</f></c>`;

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="2"><numFmt numFmtId="164" formatCode="dd mmm yyyy"/><numFmt numFmtId="165" formatCode="0.0%"/></numFmts>
<fonts count="4">
<font><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="16"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="4">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF3B2A20"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF3ECDD"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left style="thin"><color rgb="FFD9CFBF"/></left><right style="thin"><color rgb="FFD9CFBF"/></right><top style="thin"><color rgb="FFD9CFBF"/></top><bottom style="thin"><color rgb="FFD9CFBF"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="13">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf numFmtId="4" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf numFmtId="165" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="4" fontId="2" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>
<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/>
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;

const SHEET_HEAD = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">`;

/** The tracker: headings, the sample rows with their formulas, a TOTAL row when asked for. */
function trackerXml(sh: Sheet): { body: string; last: string } {
  const cols = sh.cols;
  const lastCol = colName(cols.length - 1);
  const rows: string[] = [];
  rows.push(`<row r="1" ht="32" customHeight="1">${cols.map((c, i) => str(`${colName(i)}1`, ST.head, c.h)).join("")}</row>`);
  sh.rows.forEach((row, ri) => {
    const r = ri + 2;
    const cells = cols.map((c, i) => {
      const ref = `${colName(i)}${r}`;
      if (c.f) return formula(ref, styleOf(c), c.f.replaceAll("{r}", String(r)));
      const x = row[i];
      if (x === null || x === undefined || x === "") return `<c r="${ref}" s="${styleOf(c)}"/>`;
      if (c.kind === "date" && typeof x === "string" && ISO.test(x)) return num(ref, ST.date, serial(x));
      if (typeof x === "number") return num(ref, styleOf(c), x);
      return str(ref, styleOf(c), x);
    });
    rows.push(`<row r="${r}">${cells.join("")}</row>`);
  });
  const lastData = sh.rows.length + 1;
  if (sh.sum?.length) {
    const r = lastData + 1;
    const cells = cols.map((c, i) => {
      const ref = `${colName(i)}${r}`;
      if (i === 0) return str(ref, ST.totalLabel, "TOTAL");
      if (sh.sum!.includes(c.h)) return formula(ref, totalStyleOf(c), `SUM(${colName(i)}2:${colName(i)}${lastData})`);
      return `<c r="${ref}" s="${ST.totalLabel}"/>`;
    });
    rows.push(`<row r="${r}">${cells.join("")}</row>`);
  }
  const lastRow = lastData + (sh.sum?.length ? 1 : 0);
  const body = `${SHEET_HEAD}
<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<dimension ref="A1:${lastCol}${lastRow}"/>
<sheetViews><sheetView tabSelected="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols>${cols.map((c, i) => `<col min="${i + 1}" max="${i + 1}" width="${c.w ?? 14}" customWidth="1"/>`).join("")}</cols>
<sheetData>${rows.join("")}</sheetData>
<autoFilter ref="A1:${lastCol}${lastData}"/>
<pageMargins left="0.4" right="0.4" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
  return { body, last: `$A$1:$${lastCol}$${lastData}` };
}

/** "How to use": what the sheet is for, each note, the columns, the guide topics, the site's note. */
function notesXml(sh: Sheet): string {
  const lines: [number, string][] = [
    [ST.title, sh.name],
    [ST.wrap, sh.line],
    [ST.wrap, ""],
    [ST.bold, "How to use"],
    ...sh.notes.map((x): [number, string] => [ST.wrap, `• ${x}`]),
    [ST.wrap, "• Columns with a formula fill themselves. To add a row, copy a filled row down so its formulas come too."],
    [ST.wrap, ""],
    [ST.bold, "In the guide"],
    [ST.wrap, topicLine(sh.topics)],
    [ST.wrap, `${LIVE_URL}/logistics/downloads`],
    [ST.wrap, ""],
    [ST.wrap, NOTE],
  ];
  return `${SHEET_HEAD}
<sheetViews><sheetView workbookViewId="0"/></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols><col min="1" max="1" width="110" customWidth="1"/></cols>
<sheetData>${lines.map(([s, t], i) => `<row r="${i + 1}">${t ? str(`A${i + 1}`, s, t) : ""}</row>`).join("")}</sheetData>
<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>
</worksheet>`;
}

/** An Excel template: the tracker, then "How to use". Formulas are worked out when the file opens. */
export function sheetFile(sh: Sheet): Uint8Array {
  const tracker = trackerXml(sh);
  return zip([
    [
      "[Content_Types].xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`,
    ],
    [
      "_rels/.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`,
    ],
    ["docProps/core.xml", core(sh.name, sh.line)],
    [
      "xl/workbook.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView activeTab="0"/></bookViews>
<sheets><sheet name="Tracker" sheetId="1" r:id="rId1"/><sheet name="How to use" sheetId="2" r:id="rId2"/></sheets>
<definedNames><definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">Tracker!${tracker.last}</definedName></definedNames>
<calcPr calcId="191029" fullCalcOnLoad="1"/>
</workbook>`,
    ],
    [
      "xl/_rels/workbook.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
    ],
    ["xl/styles.xml", STYLES],
    ["xl/worksheets/sheet1.xml", tracker.body],
    ["xl/worksheets/sheet2.xml", notesXml(sh)],
  ]);
}

function core(title: string, subject: string) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>${xml(title)}</dc:title>
<dc:subject>${xml(subject)}</dc:subject>
<dc:creator>PSWS Shipping &amp; Clearance</dc:creator>
<dcterms:created xsi:type="dcterms:W3CDTF">2026-01-01T00:00:00Z</dcterms:created>
</cp:coreProperties>`;
}

/* ---------------- Word ---------------- */

const run = (text: string, props = "") => `<w:r>${props ? `<w:rPr>${props}</w:rPr>` : ""}<w:t xml:space="preserve">${xml(text)}</w:t></w:r>`;
const para = (style: string, inner: string, pPr = "") => `<w:p><w:pPr><w:pStyle w:val="${style}"/>${pPr}</w:pPr>${inner}</w:p>`;
const heading = (text: string) => para("Heading1", run(text));
const bullet = (text: string) => para("ListBullet", run(`•\t${text}`));

function cell(text: string, head: boolean, width: number) {
  const shade = head ? `<w:shd w:val="clear" w:color="auto" w:fill="3B2A20"/>` : "";
  return `<w:tc><w:tcPr><w:tcW w:w="${width}" w:type="dxa"/>${shade}</w:tcPr><w:p><w:pPr><w:pStyle w:val="Cell"/></w:pPr>${run(text, head ? `<w:b/><w:color w:val="FFFFFF"/>` : "")}</w:p></w:tc>`;
}

function raciTable(sop: Sop) {
  const widths = [3000, 1700, 1700, 1700, 1700];
  const row = (cells: string[], head = false) =>
    `<w:tr>${head ? "<w:trPr><w:tblHeader/></w:trPr>" : ""}${cells.map((t, i) => cell(t, head, widths[i])).join("")}</w:tr>`;
  const border = `w:val="single" w:sz="4" w:space="0" w:color="D9CFBF"`;
  return `<w:tbl><w:tblPr><w:tblW w:w="9800" w:type="dxa"/><w:tblBorders><w:top ${border}/><w:left ${border}/><w:bottom ${border}/><w:right ${border}/><w:insideH ${border}/><w:insideV ${border}/></w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${w}"/>`).join("")}</w:tblGrid>${row(["Task", "Responsible", "Accountable", "Consulted", "Informed"], true)}${sop.raci.map((x) => row([x.task, x.r, x.a, x.c, x.i])).join("")}</w:tbl>`;
}

const DOC_STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="60"/></w:pPr><w:rPr><w:b/><w:color w:val="3B2A20"/><w:sz w:val="40"/><w:szCs w:val="40"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Subtitle"><w:name w:val="Subtitle"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="240"/></w:pPr><w:rPr><w:color w:val="6B5A4C"/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="8A6A2F"/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="ListBullet"><w:name w:val="List Bullet"/><w:basedOn w:val="Normal"/><w:pPr><w:tabs><w:tab w:val="left" w:pos="360"/></w:tabs><w:spacing w:after="60"/><w:ind w:left="360" w:hanging="360"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Step"><w:name w:val="Step"/><w:basedOn w:val="Normal"/><w:pPr><w:tabs><w:tab w:val="left" w:pos="480"/></w:tabs><w:spacing w:after="80"/><w:ind w:left="480" w:hanging="480"/></w:pPr></w:style>
<w:style w:type="paragraph" w:styleId="Cell"><w:name w:val="Cell"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Small"><w:name w:val="Small"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="240"/></w:pPr><w:rPr><w:color w:val="6B5A4C"/><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>
</w:styles>`;

/** An SOP as a Word document: the same sections, in the same order, as its page. */
export function sopFile(sop: Sop): Uint8Array {
  const body = [
    para("Title", run(`SOP: ${sop.name}`)),
    para("Subtitle", run(sop.line)),
    heading("Purpose"),
    para("Normal", run(sop.purpose)),
    heading("Scope"),
    para("Normal", run(sop.scope)),
    heading("Who does what"),
    raciTable(sop),
    heading("Steps"),
    ...sop.steps.map((x, i) => para("Step", run(`${i + 1}.`, "<w:b/>") + run(`\t${x.step}`, "<w:b/>") + (x.detail ? run(` ${x.detail}`) : ""))),
    heading("Controls"),
    ...sop.controls.map(bullet),
    heading("When to escalate"),
    ...sop.escalation.map(bullet),
    heading("Measures (KPIs)"),
    ...sop.kpis.map(bullet),
    heading("Records to keep"),
    ...sop.records.map(bullet),
    heading("In the guide"),
    para("Normal", run(topicLine(sop.topics))),
    para("Small", run(`${NOTE} ${LIVE_URL}/logistics/downloads/sop/${sop.slug}`)),
  ].join("");
  return zip([
    [
      "[Content_Types].xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>
</Types>`,
    ],
    [
      "_rels/.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>
</Relationships>`,
    ],
    ["docProps/core.xml", core(`SOP: ${sop.name}`, sop.line)],
    [
      "word/_rels/document.xml.rels",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,
    ],
    ["word/styles.xml", DOC_STYLES],
    [
      "word/document.xml",
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    ],
  ]);
}

/** The file name a download is saved as. */
export const sheetName = (slug: string) => `${slug}.xlsx`;
export const sopName = (slug: string) => `sop-${slug}.docx`;

/** Where a download is served. */
export const fileHref = (name: string) => `/logistics/downloads/file/${name}`;
