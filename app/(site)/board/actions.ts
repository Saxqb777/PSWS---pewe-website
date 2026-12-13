"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { ipHash } from "@/lib/erp/enquiry";
import { MOST_PAPER } from "@/lib/erp/request-read";
import { addPost, keepCv, keepPostFile, marriageOn, postedTooMuch } from "@/lib/erp/board";
import { pictureBytes } from "@/lib/erp/files";
import { readPost } from "@/lib/erp/board-read";
import { KIND_BOXES } from "@/lib/board";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { dateIn } from "@/lib/lang";
import type { FormState } from "@/lib/erp/form-state";
import { sendAck } from "@/lib/erp/mail";

/**
 * A post for the Pewe board, from anyone, with no login. It waits until one
 * of the committee reads it and puts it up. A marriage cannot take a date
 * another marriage on the board already has.
 */
export async function sendPost(_: FormState, data: FormData): Promise<FormState> {
  const done = `/board/send?sent=1&lang=${encodeURIComponent(String(data.get("lang") ?? "en"))}`;
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) redirect(done);

  const { f, errors, lang } = readPost(data, false);
  const e = BOARD_FORM[lang].e;
  const cv = f.kind === "seeking" ? data.get("cv") : null;
  if (cv && typeof cv !== "string" && cv.size > MOST_PAPER) errors.cv = e.big;
  else if (cv) {
    // looked at before anything is saved, so a bad file sends the form back whole
    const pic = await pictureBytes(cv, { papers: true });
    if (pic && "error" in pic) errors.cv = e.file;
  }
  // a photo or a PDF with the post: a wedding card, a poster, a photo of what is for sale;
  // a business can send up to 4 photos
  const slots = f.kind === "business" ? ["file", "file2", "file3", "file4"] : ["file"];
  const pics = KIND_BOXES[f.kind].file
    ? slots.map((n) => data.get(n)).filter((x): x is File => !!x && typeof x !== "string" && x.size > 0)
    : [];
  for (const pic of pics) {
    if (pic.size > MOST_PAPER) errors.file = e.big;
    else {
      const checked = await pictureBytes(pic, { papers: true });
      if (checked && "error" in checked) errors.file = e.file;
    }
  }
  if (pics.reduce((n, x) => n + x.size, 0) > MOST_PAPER + 512 * 1024) errors.file = e.big;
  if (f.kind === "marriage" && f.event_on && !errors.event_on) {
    const taken = await marriageOn(f.event_on);
    if (taken) errors.event_on = e.marriageTaken(dateIn(lang, f.event_on), taken);
  }
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await postedTooMuch(ip)) return { error: e.tooMany };

  const id = await addPost(f, ip, null);
  if (cv) {
    const bad = await keepCv(cv, id);
    if (bad) return { errors: { cv: bad } };
  }
  // one by one, so they keep the order they were sent in
  for (const pic of pics) await keepPostFile(pic, id, null);
  // "received, and under review", to the email they gave (once the Society's Gmail is set)
  after(() => sendAck(f.email, lang, "post"));
  redirect(done);
}
