import { OWNER_PHONE, currentUser } from "@/lib/erp/auth";
import { readPicture } from "@/lib/erp/files";
import { toId } from "@/lib/erp/form-state";
import { getAsk, memberMaySee } from "@/lib/erp/portal";
import { seesNames } from "@/lib/erp/privacy";
import { canDo } from "@/lib/erp/labels";
import { seesLinks } from "@/lib/erp/collect";

/**
 * A picture, only for someone signed in who may see it. A payment screenshot:
 * the member who sent it, the PSWS Accountant and the website owner. A photo
 * on an ask: whoever may see the ask. A paper sent with a request for help
 * from the website: those who see families' names. A CV sent to the Pewe
 * board: the committee in the office.
 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const none = () => new Response("Not found", { status: 404 });
  const u = await currentUser();
  if (!u) return none();
  const id = toId((await params).id);
  const f = id ? await readPicture(id) : null;
  if (!f) return none();
  let may = false;
  if (f.kind === "proof") may = f.uploaded_by === u.id || u.role === "accountant" || u.phone === OWNER_PHONE;
  else if (f.kind === "enquiry") may = seesNames(u);
  // a CV sent with "looking for work" on the Pewe board: the committee in the office
  else if (f.kind === "cv") may = canDo(u.role, "editor");
  // a photo or a PDF sent with a post, while the committee checks it
  else if (f.kind === "post") may = canDo(u.role, "editor");
  // a payment screenshot sent with "I have paid" on the Donate page: the Accountant and the owner
  else if (f.kind === "paid") may = u.role === "accountant" || u.phone === OWNER_PHONE;
  // a payment screenshot sent through a collection link: whoever makes the links, the Accountant and the owner
  else if (f.kind === "collect") may = await seesLinks(u);
  else if (f.ask_id) {
    const a = await getAsk(f.ask_id);
    may = !!a && memberMaySee(a, u.id, u.role !== "member");
  }
  if (!may) return none();
  return new Response(new Uint8Array(f.bytes), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
