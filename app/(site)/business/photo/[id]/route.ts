import { businessPhotoFile } from "@/lib/erp/board";
import { toId } from "@/lib/erp/form-state";

/**
 * A business's photo, for anyone, only while the business is up. Kept ready
 * for an hour at the edge, and shrunk for each screen by the site's picture
 * shrinker (next/image), so the business page opens quickly on a phone.
 * A notice's photo never comes this way: those stay on /board/file.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = toId((await params).id);
  const f = id ? await businessPhotoFile(id) : null;
  if (!f) return new Response("Not found", { status: 404, headers: { "Cache-Control": "public, max-age=60" } });
  return new Response(new Uint8Array(f.bytes), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": "inline",
      "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
