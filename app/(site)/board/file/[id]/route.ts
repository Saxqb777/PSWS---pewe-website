import { publicPostFile } from "@/lib/erp/board";
import { toId } from "@/lib/erp/form-state";
import { isOpenKind } from "@/lib/board";
import { peweMember } from "@/lib/erp/readers";

/**
 * A photo or a PDF sent with a post on the Pewe board (a wedding card, a
 * poster, a photo of what is for sale), only while its post is up. One on a
 * business, a blood donor or a yojana is for anyone; one on any other notice
 * only for a member signed in, and kept by no one on the way. A CV is never
 * here: it stays with the office.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = toId((await params).id);
  const f = id ? await publicPostFile(id) : null;
  if (!f) return new Response("Not found", { status: 404 });
  const open = isOpenKind(f.kind);
  if (!open && !(await peweMember())) return new Response("Not found", { status: 404, headers: { "Cache-Control": "private, no-store" } });
  return new Response(new Uint8Array(f.bytes), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": "inline",
      "Cache-Control": open ? "public, max-age=300" : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
