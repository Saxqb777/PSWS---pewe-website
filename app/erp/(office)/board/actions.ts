"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { addPost, changeBusiness, decidePost, keepPostFile, takeDownPost, BUSINESS_PHOTOS } from "@/lib/erp/board";
import { pictureBytes } from "@/lib/erp/files";
import { MOST_PAPER } from "@/lib/erp/request-read";
import { KIND_BOXES } from "@/lib/board";
import { readPost } from "@/lib/erp/board-read";
import { clean, cleanLong } from "@/lib/erp/labels";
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

/**
 * A business that is up, changed in the office: its words, which photos stay,
 * and new photos (the first one is its sign on the list). Nobody is told.
 */
export async function changeBusinessAction(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which business?" };
  const errors: Record<string, string> = {};
  const title = clean(data.get("title"), 140);
  if (!title || title.length < 3) errors.title = "Write the business's name.";
  const field = clean(data.get("field"), 120);
  if (!field) errors.field = "Write what it does.";
  const files = data.getAll("photos").filter((f): f is File => typeof f !== "string" && f.size > 0);
  if (files.length > BUSINESS_PHOTOS) errors.photos = `At most ${BUSINESS_PHOTOS} photos.`;
  const add: { bytes: Buffer; mime: string }[] = [];
  if (!errors.photos)
    for (const f of files) {
      const pic = await pictureBytes(f, { papers: true });
      if (pic && "error" in pic) {
        errors.photos = pic.error;
        break;
      }
      if (pic) add.push(pic);
    }
  if (Object.keys(errors).length) return { errors };
  const keep = data.getAll("keep").map((v) => toId(String(v))).filter((v): v is number => !!v);
  const problem = await changeBusiness(
    u,
    theId,
    { title: title!, field, place: clean(data.get("place"), 80), body: cleanLong(data.get("body"), 1500) },
    { keep, add, addFirst: data.get("where") !== "last" },
  );
  if (problem) return { error: problem };
  fresh();
  revalidatePath("/business");
  revalidatePath(`/business/${theId}`);
  return { done: "Changed. It shows on the website now." };
}
