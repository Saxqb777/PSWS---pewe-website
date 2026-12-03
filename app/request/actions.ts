"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { addEnquiry, ipHash, tooMany } from "@/lib/erp/enquiry";
import { MOST_PAPER, keepPapers, readRequest } from "@/lib/erp/request-read";
import type { FormState } from "@/lib/erp/form-state";
import { TEXT, isLang, type Lang } from "@/lib/request-text";

/** A request for help, from anyone, with no login. Answers in the language the page was in. */
export async function sendRequest(_: FormState, data: FormData): Promise<FormState> {
  const lang: Lang = isLang(data.get("lang")) ? (data.get("lang") as Lang) : "en";
  const t = TEXT[lang];
  const done = `/request?lang=${lang}&sent=1`;
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) redirect(done);
  const { f, errors } = await readRequest(data, false, lang);
  // the papers are looked at before anything is saved, so a bad file sends the form back whole
  for (const box of ["photo1", "photo2", "photo3"]) {
    const file = data.get(box);
    if (file && typeof file !== "string" && file.size > MOST_PAPER) errors[box] = t.eBig;
  }
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await tooMany(f.phone ?? f.by_phone, ip)) return { error: t.eMany };

  const id = await addEnquiry(f, ip);
  const bad = await keepPapers(data, id, null);
  if (bad) return { errors: { photo1: bad } };
  redirect(done);
}
