"use server";

import { revalidatePath } from "next/cache";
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
  revalidatePath("/erp/payments");
  return { done: "Marked not found." };
}
