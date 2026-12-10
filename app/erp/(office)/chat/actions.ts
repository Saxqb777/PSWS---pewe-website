"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { isModerator, moderateChat, type ModAction } from "@/lib/erp/chat";

const ACTIONS: ModAction[] = ["show", "remove", "mute1", "mute7", "muteAll"];

/** One button on a message in the office chat page: put it back, remove it, or mute its writer. */
export async function moderateAction(data: FormData): Promise<void> {
  const u = await requireUser("viewer", "/erp/chat");
  if (!isModerator(u)) redirect("/erp?denied=1");
  const id = Number(data.get("id"));
  const action = ACTIONS.find((a) => a === data.get("action"));
  if (!Number.isInteger(id) || id < 1 || !action) return;
  await moderateChat(u, id, action);
  revalidatePath("/erp/chat");
  revalidatePath("/chat");
}
