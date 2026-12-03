"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { addEnquiry, ipHash, tooMany } from "@/lib/erp/enquiry";
import { keepPapers, readRequest } from "@/lib/erp/request-read";
import type { FormState } from "@/lib/erp/form-state";

/** A request for help, from anyone, with no login. */
export async function sendRequest(_: FormState, data: FormData): Promise<FormState> {
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) redirect("/request?sent=1");
  const { f, errors } = await readRequest(data);
  // the papers are looked at before anything is saved, so a bad file sends the form back whole
  for (const box of ["photo1", "photo2", "photo3"]) {
    const file = data.get(box);
    if (file && typeof file !== "string" && file.size > 3 * 1024 * 1024) errors[box] = "This picture is too big. A photo from the phone is enough.";
  }
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await tooMany(f.phone ?? f.by_phone, ip))
    return { error: "The office already has your request from today and will ring you. (Aaj ka request pahunch gaya hai.)" };

  const id = await addEnquiry(f, ip);
  const bad = await keepPapers(data, id, null);
  if (bad) return { errors: { photo1: bad } };
  redirect("/request?sent=1");
}
