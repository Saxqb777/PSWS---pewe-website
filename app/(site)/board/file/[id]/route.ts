import { publicPostFile } from "@/lib/erp/board";
import { toId } from "@/lib/erp/form-state";

/**
 * A photo or a PDF sent with a post on the Pewe board (a wedding card, a
 * poster, a photo of what is for sale), for anyone, only while its post is
 * up. A CV is never here: it stays with the office.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = toId((await params).id);
  const f = id ? await publicPostFile(id) : null;
  if (!f) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(f.bytes), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": "inline",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
