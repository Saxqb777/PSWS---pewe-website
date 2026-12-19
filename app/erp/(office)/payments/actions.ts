"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAccountant } from "@/lib/erp/auth";
import { markPaidNotFound } from "@/lib/erp/paid";
import { clean } from "@/lib/erp/labels";
import { toId, type FormState } from "@/lib/erp/form-state";

/** Not found in the bank: noted, so the office can ring the donor. */
export async function notFoundAction(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireAccountant();
  const theId = toId(String(id));
  if (!theId) return { error: "Which payment?" };
  await markPaidNotFound(u, theId, clean(data.get("note"), 300));
  // the red count on the menu goes down, and the Checked list puts "Tell them" in front of the Accountant
  revalidatePath("/erp", "layout");
  redirect(`/erp/payments?show=done&marked=${theId}`);
}
