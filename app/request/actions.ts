"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { DAILY_REQUESTS, addEnquiry, ipHash, tooMany } from "@/lib/erp/enquiry";
import { MOST_PAPER, keepPapers, readRequest } from "@/lib/erp/request-read";
import { checkRequest } from "@/lib/erp/request-check";
import type { FormState } from "@/lib/erp/form-state";
import { TEXT, isLang, type Lang } from "@/lib/request-text";
import { SENT_TODAY, istDay, todayCount } from "./limit";

/** How many times today the check has asked this phone for more: once, then the request goes to the office to look at. */
const ASKED_TODAY = "psws_rq_asked";

/**
 * A request for help, from anyone, with no login. Answers in the language the
 * page was in. Three a day from one phone or one number; then come back
 * tomorrow. A first look by the check before the committee is told.
 */
export async function sendRequest(_: FormState, data: FormData): Promise<FormState> {
  const lang: Lang = isLang(data.get("lang")) ? (data.get("lang") as Lang) : "en";
  const t = TEXT[lang];
  const done = `/request?lang=${lang}&sent=1`;
  const jar = await cookies();
  const keep = { httpOnly: true, sameSite: "lax" as const, path: "/request", maxAge: 60 * 60 * 36 };

  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) redirect(done);
  // three today from this phone: come back tomorrow
  if (todayCount(jar.get(SENT_TODAY)?.value) >= DAILY_REQUESTS) redirect(`/request?lang=${lang}&limit=1`);

  const { f, errors } = await readRequest(data, false, lang);
  // the papers are looked at before anything is saved, so a bad file sends the form back whole
  let count = 0;
  let pdf = 0;
  for (const box of ["photo1", "photo2", "photo3"]) {
    const file = data.get(box);
    if (!file || typeof file === "string" || file.size === 0) continue;
    if (file.size > MOST_PAPER) errors[box] = t.eBig;
    count++;
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) pdf++;
  }
  if (Object.keys(errors).length) return { errors };

  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await tooMany(f.phone ?? f.by_phone, ip)) return { error: t.eMany };

  // the first look, before the committee hears of it; no name or number goes to it
  const check = await checkRequest(f, { count, pdf }, lang);
  let hold = false;
  if (check?.verdict === "needs_more") {
    const asked = todayCount(jar.get(ASKED_TODAY)?.value);
    if (asked < 1 && check.ask_person.trim()) {
      jar.set(ASKED_TODAY, `${istDay()}.${asked + 1}`, keep);
      return { error: `${t.needMore} ${check.ask_person.trim()}`, errors: { details: check.ask_person.trim() } };
    }
    // asked once already: it goes to the office to look at, not to the committee's phones
    hold = true;
  }
  if (check?.verdict === "not_genuine") hold = true;

  const id = await addEnquiry(f, ip, { source: "website" }, check ? { verdict: check.verdict, note: check.office_note, hold } : null);
  const bad = await keepPapers(data, id, null);
  if (bad) return { errors: { photo1: bad } };

  jar.set(SENT_TODAY, `${istDay()}.${todayCount(jar.get(SENT_TODAY)?.value) + 1}`, keep);
  jar.delete(ASKED_TODAY);
  redirect(done);
}
