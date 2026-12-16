"use server";

import { revalidatePath } from "next/cache";
import { requireOwner } from "@/lib/erp/auth";
import { setTicket } from "@/lib/erp/feedback";
import { toId } from "@/lib/erp/form-state";

/** Done, or open again: only the website owner, and written to Who changed what. */
export async function markTicketAction(data: FormData): Promise<void> {
  const u = await requireOwner();
  const id = toId(data.get("id"));
  const status = data.get("status") === "done" ? "done" : "open";
  if (id) await setTicket(u, id, status);
  revalidatePath("/erp/control/tickets");
  revalidatePath("/erp/control");
}
