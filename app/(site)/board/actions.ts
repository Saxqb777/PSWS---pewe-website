"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ipHash } from "@/lib/erp/enquiry";
import { MOST_PAPER } from "@/lib/erp/request-read";
import { addPost, keepCv, keepPostFile, marriageOn, postedTooMuch } from "@/lib/erp/board";
import { pictureBytes } from "@/lib/erp/files";
import { readPost } from "@/lib/erp/board-read";
import { KIND_BOXES, boardDate } from "@/lib/board";
import type { FormState } from "@/lib/erp/form-state";

/**
 * A post for the Pewe board, from anyone, with no login. It waits until one
 * of the committee reads it and puts it up. A marriage cannot take a date
 * another marriage on the board already has.
 */
export async function sendPost(_: FormState, data: FormData): Promise<FormState> {
  const done = "/board/send?sent=1";
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) redirect(done);

  const { f, errors } = readPost(data, false);
  const cv = f.kind === "seeking" ? data.get("cv") : null;
  if (cv && typeof cv !== "string" && cv.size > MOST_PAPER) errors.cv = "This file is too big (10 MB at most).";
  else if (cv) {
    // looked at before anything is saved, so a bad file sends the form back whole
    const pic = await pictureBytes(cv, { papers: true });
    if (pic && "error" in pic) errors.cv = pic.error;
  }
  // a photo or a PDF with the post: a wedding card, a poster, a photo of what is for sale
  const pic = KIND_BOXES[f.kind].file ? data.get("file") : null;
  const hasPic = !!pic && typeof pic !== "string" && pic.size > 0;
  if (hasPic && (pic as File).size > MOST_PAPER) errors.file = "This file is too big (10 MB at most).";
  else if (hasPic) {
    const checked = await pictureBytes(pic, { papers: true });
    if (checked && "error" in checked) errors.file = checked.error;
  }
  if (f.kind === "marriage" && f.event_on && !errors.event_on) {
    const taken = await marriageOn(f.event_on);
    if (taken) errors.event_on = `${boardDate(f.event_on)} already has a marriage on the board (${taken}). Please pick another date, or talk to the office.`;
  }
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await postedTooMuch(ip)) return { error: "Ten posts have come from here today. Please send more tomorrow." };

  const id = await addPost(f, ip, null);
  if (cv) {
    const bad = await keepCv(cv, id);
    if (bad) return { errors: { cv: bad } };
  }
  if (hasPic) await keepPostFile(pic, id, null);
  redirect(done);
}
