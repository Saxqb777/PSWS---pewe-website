import { currentUser } from "@/lib/erp/auth";
import { letterSignature } from "@/lib/erp/ack";
import { toId } from "@/lib/erp/form-state";

/** A signature on a signed letter, as it was when they signed: for the office only. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string; user: string }> }) {
  const none = () => new Response("Not found", { status: 404 });
  const u = await currentUser();
  if (!u || u.role === "member") return none();
  const p = await params;
  const id = toId(p.id);
  const user = toId(p.user);
  const png = id && user ? await letterSignature(id, user) : null;
  if (!png) return none();
  return new Response(new Uint8Array(png), {
    headers: { "Content-Type": "image/png", "Cache-Control": "private, max-age=3600", "X-Content-Type-Options": "nosniff" },
  });
}
