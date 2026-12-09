"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { addPost, decidePost, keepPostFile, takeDownPost } from "@/lib/erp/board";
import { pictureBytes } from "@/lib/erp/files";
import { MOST_PAPER } from "@/lib/erp/request-read";
import { KIND_BOXES } from "@/lib/board";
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
  const pic = KIND_BOXES[f.kind].file ? data.get("file") : null;
  const hasPic = !!pic && typeof pic !== "string" && pic.size > 0;
  if (hasPic && (pic as File).size > MOST_PAPER) errors.file = "This file is too big (3 MB at most). Add a photo of it instead.";
  else if (hasPic) {
    const checked = await pictureBytes(pic, { papers: true });
    if (checked && "error" in checked) errors.file = checked.error;
  }
  if (Object.keys(errors).length) return { errors };
  const id = await addPost(f, null, u);
  if (hasPic) await keepPostFile(pic, id, u);
  fresh();
  return { done: "It is up on the board." };
}
