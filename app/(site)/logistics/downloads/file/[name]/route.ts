import { SHEETS } from "@/lib/logistics/res/sheets";
import { SOPS } from "@/lib/logistics/res/sops";
import { sheetFile, sheetName, sopFile, sopName } from "@/lib/logistics/res/files";

/** The downloads as files: each Excel template and each SOP in Word, made once when the site is built. */

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...SHEETS.map((x) => ({ name: sheetName(x.slug) })), ...SOPS.map((x) => ({ name: sopName(x.slug) }))];
}

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const sheet = SHEETS.find((x) => sheetName(x.slug) === name);
  const sop = sheet ? undefined : SOPS.find((x) => sopName(x.slug) === name);
  if (!sheet && !sop) return new Response("Not found", { status: 404 });
  const body = sheet ? sheetFile(sheet) : sopFile(sop!);
  return new Response(body as BodyInit, {
    headers: {
      "Content-Type": sheet ? XLSX : DOCX,
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
