import { currentUser } from "@/lib/erp/auth";
import { signaturePng } from "@/lib/erp/ack";
import { toId } from "@/lib/erp/form-state";

/** A signatory's drawn signature, for the office only: on the letters they signed and on their own page. */
export async function GET(_: Request, { params }: { params: Promise<{ user: string }> }) {
  const none = () => new Response("Not found", { status: 404 });
  const u = await currentUser();
  if (!u || u.role === "member") return none();
  const id = toId((await params).user);
  const png = id ? await signaturePng(id) : null;
  if (!png) return none();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" },
  });
}
