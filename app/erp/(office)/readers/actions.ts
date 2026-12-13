"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import { decideReader } from "@/lib/erp/readers";
import { toId, type FormState } from "@/lib/erp/form-state";

const TO = new Set(["approved", "declined", "removed"]);

/**
 * The committee's yes or no to a member who asked to see the Pewe account.
 * Admins only. Back to the list after, which says what was done (and, for a
 * yes, gives the WhatsApp message to send them).
 */
export async function decideReaderAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("admin");
  const id = toId(data.get("id"));
  const to = String(data.get("to") ?? "");
  if (!id || !TO.has(to))
    return {
      error: "Something was missing. Please reload the page and try again.",
    };
  const ok = await decideReader(u, id, to as "approved" | "declined" | "removed");
  revalidatePath("/erp", "layout");
  if (!ok)
    return {
      error: "Someone else has already decided this one. Reload the page to see the list as it is now.",
    };
  redirect(`/erp/readers?${to === "approved" ? "yes" : "done"}=${to === "approved" ? id : to}`);
}
