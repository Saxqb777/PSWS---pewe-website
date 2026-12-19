"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { addEnquiry, closeEnquiry, decideEnquiry, markTold, noteCall, releaseEnquiry } from "@/lib/erp/enquiry";
import { clean, toPaise } from "@/lib/erp/labels";
import { toId } from "@/lib/erp/form-state";
import type { FormState } from "@/lib/erp/form-state";
import { checkPapers, keepPapers, readRequest } from "@/lib/erp/request-read";

/** What the office does with a request: types one in, notes the call, decides it, closes it. */

const fresh = () => {
  revalidatePath("/erp/requests");
  revalidatePath("/erp");
};

export async function addRequestInOffice(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const { f, errors } = await readRequest(data, true);
  if (Object.keys(errors).length) return { errors };
  const paperErrors = await checkPapers(data);
  if (Object.keys(paperErrors).length) return { errors: paperErrors };
  const id = await addEnquiry(f, null, { source: "office", user: u });
  const bad = await keepPapers(data, id, u.id);
  if (bad) return { errors: { photo1: bad } };
  fresh();
  redirect(`/erp/requests?new=${id}`);
}

export async function rangBack(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which request?" };
  await noteCall(u, theId, clean(data.get("note"), 300));
  fresh();
  return { done: "Noted." };
}

export async function decideRequest(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which request?" };
  // no choice tapped: ask for one, not for the reason a "no" needs
  const decision = data.get("decision");
  if (decision !== "approve" && decision !== "decline") return { errors: { decision: "Tap Approve or Not approved. (Manzoor ya Na-manzoor?)" } };
  const approve = decision === "approve";
  const approved_paise = approve ? toPaise(data.get("approved")) : null;
  if (approve && !approved_paise) return { errors: { approved: "How much is approved? Numbers only, e.g. 25000." } };
  const note = clean(data.get("note"), 300);
  if (!approve && !note) return { errors: { note: "Say why, in a line. The person may ask." } };
  const problem = await decideEnquiry(u, theId, { approve, approved_paise, note });
  if (problem) return { error: problem };
  fresh();
  return { done: approve ? "Approved." : "Noted." };
}

/** A request the check held: the office sends it on to the committee. */
export async function releaseRequest(id: number): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which request?" };
  await releaseEnquiry(u, theId);
  fresh();
  return { done: "Sent to the Management." };
}

export async function toldRequest(id: number): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which request?" };
  await markTold(u, theId);
  fresh();
  return { done: "Noted." };
}

export async function requestDone(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const theId = toId(String(id));
  if (!theId) return { error: "Which request?" };
  await closeEnquiry(u, theId, clean(data.get("note"), 300));
  fresh();
  return { done: "Done." };
}
