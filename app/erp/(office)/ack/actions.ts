"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/erp/auth";
import {
  POSTS,
  ackRules,
  approveLetter,
  keepsRules,
  makeLetter,
  saveAckRules,
  saveSignature,
  signLetter,
  withdrawLetter,
  type AckRules,
  type Payee,
} from "@/lib/erp/ack";
import { OWNER_PHONE, clean, cleanLong, toPaise } from "@/lib/erp/labels";
import { toId, type FormState } from "@/lib/erp/form-state";

const IFSC = /^[A-Z]{4}0[A-Z0-9]{6}$/;

/** Read the payees a NEFT letter was sent with; each mistake is said in plain words. */
function readPayees(raw: unknown): { payees: Payee[] } | { error: string } {
  let list: Record<string, unknown>[];
  try {
    list = JSON.parse(String(raw ?? "[]"));
    if (!Array.isArray(list)) throw new Error();
  } catch {
    return { error: "The payees did not come through. Please try again." };
  }
  const rows = list.filter((r) => String(r.name ?? "").trim() || String(r.account_no ?? "").trim() || String(r.amount ?? "").trim());
  if (!rows.length) return { error: "Add at least one payee: name, account number, IFSC and amount." };
  if (rows.length > 60) return { error: "At most 60 payees on one letter. Make a second letter for the rest." };
  const payees: Payee[] = [];
  for (const [i, r] of rows.entries()) {
    const n = i + 1;
    const name = clean(r.name, 80);
    const account_no = String(r.account_no ?? "").replace(/[^\dA-Za-z]/g, "").toUpperCase();
    const ifsc = String(r.ifsc ?? "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    const bank = clean(r.bank, 60);
    const amount_paise = toPaise(r.amount);
    if (!name || name.length < 2) return { error: `Payee ${n}: write the account name.` };
    if (account_no.length < 6) return { error: `Payee ${n} (${name}): the account number looks too short.` };
    if (!IFSC.test(ifsc)) return { error: `Payee ${n} (${name}): the IFSC code is 11 letters and numbers, like SBIN0001234.` };
    if (!bank) return { error: `Payee ${n} (${name}): write the bank's name.` };
    if (!amount_paise || amount_paise > 1_00_00_000 * 100) return { error: `Payee ${n} (${name}): the amount, in rupees.` };
    payees.push({ name, account_no, ifsc, bank, branch: clean(r.branch, 60), amount_paise });
  }
  return { payees };
}

export async function makeLetterAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const kind = data.get("kind") === "letter" ? "letter" : "neft";
  const errors: Record<string, string> = {};
  const letter_date = String(data.get("letter_date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(letter_date)) errors.letter_date = "The date of the letter.";
  const to_lines = cleanLong(data.get("to_lines"), 300);
  if (!to_lines) errors.to_lines = "Who the letter is to.";
  const subjectTyped = clean(data.get("subject"), 120);
  const body = kind === "letter" ? cleanLong(data.get("body"), 6000) : null;
  if (kind === "letter" && !subjectTyped) errors.subject = "The subject of the letter.";
  if (kind === "letter" && (!body || body.length < 10)) errors.body = "Write the letter.";
  let payees: Payee[] = [];
  if (kind === "neft") {
    const p = readPayees(data.get("payees"));
    if ("error" in p) errors.payees = p.error;
    else payees = p.payees;
  }
  if (Object.keys(errors).length) return { errors };
  // a NEFT letter's subject is the bank's own; what it is for stays with the office
  const r = await makeLetter(u, {
    kind,
    letter_date,
    to_lines: to_lines!,
    subject: kind === "neft" ? (subjectTyped ? `Fund Transfer through NEFT · ${subjectTyped}` : "Fund Transfer through NEFT") : subjectTyped!,
    body,
    payees,
  });
  if ("error" in r) return { error: r.error };
  revalidatePath("/erp/ack");
  redirect(`/erp/letter/${r.id}?sent=1`);
}

export async function approveLetterAction(id: number, _: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser();
  const vote = data.get("vote") === "no" ? "no" : "yes";
  const err = await approveLetter(u, id, vote, clean(data.get("note"), 300));
  if (err) return vote === "no" && err.startsWith("Write why") ? { errors: { note: err } } : { error: err };
  revalidatePath(`/erp/letter/${id}`);
  revalidatePath("/erp/ack");
  return { done: vote === "yes" ? "Approved. Thank you." : "Sent back with your reason." };
}

export async function signLetterAction(id: number, _: FormState): Promise<FormState> {
  const u = await requireUser();
  const err = await signLetter(u, id);
  if (err) return { error: err };
  revalidatePath(`/erp/letter/${id}`);
  revalidatePath("/erp/ack");
  return { done: "Signed. Your signature is on the letter." };
}

export async function withdrawLetterAction(id: number, _: FormState): Promise<FormState> {
  const u = await requireUser();
  const err = await withdrawLetter(u, id);
  if (err) return { error: err };
  revalidatePath(`/erp/letter/${id}`);
  revalidatePath("/erp/ack");
  return { done: "Taken back." };
}

export async function saveSignatureAction(png: string): Promise<string | null> {
  const u = await requireUser();
  const err = await saveSignature(u, png);
  if (!err) revalidatePath("/erp/ack/signature");
  return err;
}

const idList = (data: FormData, name: string) =>
  [...new Set(data.getAll(name).map((v) => toId(v)).filter((n): n is number => n !== null))];

export async function saveRulesAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser();
  const now = await ackRules();
  if (!keepsRules(u, now)) return { error: "Only those chosen to keep these rules can change them." };
  const approvers = idList(data, "approvers");
  const signers = Object.fromEntries(POSTS.map((p) => [p.id, toId(data.get(`signer_${p.id}`))])) as AckRules["signers"];
  const need_yes = Math.max(1, Math.min(Number(data.get("need_yes")) || 1, Math.max(approvers.length, 1)));
  const named = Object.values(signers).filter(Boolean).length;
  const need_signs = Math.max(1, Math.min(Number(data.get("need_signs")) || 2, Math.max(named, 1)));
  const errors: Record<string, string> = {};
  if (!approvers.length) errors.approvers = "Choose at least one approver.";
  if (!named) errors.signers = "Choose at least one signatory.";
  if (Object.keys(errors).length) return { errors };
  // who keeps these rules: only the website owner changes that
  const keepers = u.phone === OWNER_PHONE && data.has("keepers_sent") ? idList(data, "keepers") : now.keepers;
  await saveAckRules(u, { approvers, need_yes, signers, need_signs, keepers: keepers.length ? keepers : now.keepers });
  revalidatePath("/erp/ack");
  revalidatePath("/erp/ack/rules");
  return { done: `Saved. ${approvers.length} approver${approvers.length === 1 ? "" : "s"}, ${need_yes} must say yes; ${need_signs} signature${need_signs === 1 ? "" : "s"} make a letter complete.` };
}

/** Drawn from the letter itself, by a signatory who had not drawn it yet: the letter then shows the Sign button. */
export async function saveSignatureOnLetter(id: number, png: string): Promise<string | null> {
  const u = await requireUser();
  const err = await saveSignature(u, png);
  if (!err) revalidatePath(`/erp/letter/${id}`);
  return err;
}
