"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { closeEnquiry } from "@/lib/erp/enquiry";
import { clean } from "@/lib/erp/labels";
import { toId } from "@/lib/erp/form-state";
import type { FormState } from "@/lib/erp/form-state";

/** Rung back and dealt with: the request leaves the open list. */
export async function enquiryDone(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which request?" };
  await closeEnquiry(u, theId, clean(data.get("note"), 200));
  revalidatePath("/erp/enquiries");
  revalidatePath("/erp");
  return { done: "Done." };
}
