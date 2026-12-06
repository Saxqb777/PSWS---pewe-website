"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { addPost, decidePost, takeDownPost } from "@/lib/erp/board";
import { readPost } from "@/lib/erp/board-read";
import { clean } from "@/lib/erp/labels";
import { toId, type FormState } from "@/lib/erp/form-state";

/** What a committee member does on the Pewe board: puts a post up or not, takes one down, or types one in. */

const fresh = () => {
  revalidatePath("/erp/board");
  revalidatePath("/board");
  revalidatePath("/");
};

export async function decidePostAction(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which post?" };
  const up = data.get("decision") !== "no";
  const problem = await decidePost(u, theId, up, clean(data.get("note"), 300));
  if (problem) return { error: problem };
  fresh();
  return { done: up ? "It is up on the board." : "Not put up." };
}

export async function takeDownAction(id: number): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which post?" };
  await takeDownPost(u, theId);
  fresh();
  return { done: "Taken down." };
}

/** A post the office types in, as told on WhatsApp or at the door: it goes up at once. */
export async function addPostInOffice(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const { f, errors } = readPost(data, true);
  if (Object.keys(errors).length) return { errors };
  await addPost(f, null, u);
  fresh();
  return { done: "It is up on the board." };
}
