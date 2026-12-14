import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import type { LetterKind } from "@/lib/i18n/panchayat";

/**
 * The Gram Panchayat letter's own words: written from the one line a person
 * types ("the road near our wadi has potholes"), or tidied (spelling and
 * grammar put right, or English and Hinglish written as proper Marathi; few
 * people have a Marathi keyboard). Only that line, the subject, the details,
 * the letter's kind and its language are ever sent; the name, the address,
 * the mobile number and the signature never leave the phone. Nothing is kept.
 */

/** the letters the site writes, in the order of its buttons */
export const KINDS = ["complaint", "request", "rti", "appeal1", "appeal2", "follow"] as const satisfies readonly LetterKind[];
export const isKind = (k: unknown): k is LetterKind => typeof k === "string" && (KINDS as readonly string[]).includes(k);

/** what each kind's two boxes hold, so the words fit the box they go in */
const BOXES: Record<LetterKind, string> = {
  complaint: "a complaint to the Sarpanch or Gram Sevak. Subject: the matter. Details: what is wrong and what should be done.",
  request: "a request to the Sarpanch or Gram Sevak. Subject: the matter. Details: what is asked for and why.",
  rti: "an application under the Right to Information Act, 2005. Subject: what the information is about. Details: the list of information or copies wanted.",
  appeal1: "a first appeal under the Right to Information Act, 2005. Subject: the information that was asked for. Details: why they appeal.",
  appeal2: "a second appeal under the Right to Information Act, 2005. Subject: the information that was asked for. Details: why they appeal.",
  follow: "a reminder about an earlier application to the Panchayat. Subject: what the earlier application was about. Details: anything more to say (may be empty).",
};

/** how a list of what is wanted is numbered, inside the letter's own numbered points */
const LIST = `Number such a list one item per line, starting the lines "(1) ", "(2) " in English and "(१) ", "(२) " in Marathi.`;

const STYLE = `- Marathi: plain, polite, formal Marathi in Devanagari, the way a letter to the Sarpanch or Gram Sevak is written. Write place and person names as they sound.
- English: clear, simple, polite English.
- The subject is a short noun phrase naming the matter, with no full stop and no verb ending. The letter puts it before the word "बाबत" in Marathi (for example "शाळेजवळील बंद पथदिवा", "मशिदीजवळील रस्त्यावरील खड्डे") and after the word "about" in English (for example "the broken street light near the school").`;

const TIDY_PROMPT = `You tidy the words of a letter that a villager (most often of Pewe, Guhagar taluka, Ratnagiri district, Maharashtra) is writing to a Gram Panchayat, or for a Right to Information application or appeal.
You get two parts the person typed: the subject (a few words) and the details (in their own words). They may be in English, Hinglish, Marathi, Hindi, Urdu or a mix, often with spelling mistakes, and need not be in the language the letter is written in.
Rewrite both parts in the language asked for, translating faithfully where they were typed in another language or script:
${STYLE}
Rules:
- Keep every fact exactly: names, places, dates, numbers, amounts, what happened and what is asked.
- Do not add facts, demands, laws, deadlines or threats that are not in the person's words. Do not add a greeting, sign-off or the person's name.
- The details stay short: the same points, in at most about 8 sentences. Where the details list several things wanted (as in a Right to Information application), keep them as a list. ${LIST}
- If a part is "(none)", return an empty string for it.`;

const DRAFT_PROMPT = `You help a villager (most often of Pewe, Guhagar taluka, Ratnagiri district, Maharashtra) write a letter to a Gram Panchayat. In one line, in any language (English, Hinglish, Hindi, Marathi, Urdu or a mix, often with spelling mistakes), they say what they want. You choose the kind of letter and write the parts of it they would otherwise type, in the language asked for. The site writes the rest itself: the office's address, the fixed subject line of the Right to Information letters, the greeting, the date, the place, the sign-off, and the person's name and address.

The kinds of letter:
- complaint: something is wrong, broken, dirty, unsafe or not done, and they want it put right (potholes, a street light out, no water, garbage, a blocked drain).
- request: they ask for something new: a service, a work, a certificate, a permission or a connection.
- rti: they want information, records, accounts or copies of papers (how money was spent, the list of works, who got a scheme, the Gram Sabha minutes). This is an application under the Right to Information Act, 2005.
- appeal1: they applied under the Right to Information Act and got no reply in 30 days, or a wrong or incomplete one.
- appeal2: they already made a first appeal and still did not get the information.
- follow: they gave an application or complaint to the Panchayat earlier, not under the Right to Information Act, and nothing has happened.
If a kind is given, write that kind.

The parts:
- subject: complaint, request: the matter. rti: what the information is about (for example "the Gram Panchayat's income and spending"). appeal1, appeal2: the information they had asked for. follow: what the earlier application was about.
- detail: complaint, request: 2 to 5 polite sentences: what the matter is, where and since when (only if they said so), why it matters in plain general words, and what they ask the Panchayat to do. rti: only a list of 2 to 6 items, each a record or a certified copy the Gram Panchayat keeps that answers what they want to know; no other text. appeal1, appeal2: 1 to 3 sentences on why they appeal, from their words. follow: 1 or 2 sentences: what was asked, and that nothing has happened since.
- period: rti only: the years or months the information is for, as words for the letter (for example "2025-26 (1 April 2025 to 31 March 2026)"). Gram Panchayat accounts run from 1 April to 31 March, so "last year" means the last full financial year before today's date. Empty when they gave no time and for every other kind.
- earlier: appeal1, appeal2, follow: the date of their earlier application as dd/mm/yyyy, only if they gave the whole date. Empty otherwise.
- ok: false only when the line says nothing they want or want put right (a greeting, a test, random letters); then leave every other part empty.

Write in the language asked for:
${STYLE}
- ${LIST}
Rules:
- Use only the facts in their line. Never invent names, places, dates, numbers, amounts, events or promises. Naming the usual records for a Right to Information application is not inventing.
- Do not add laws, sections, deadlines, threats, a greeting, a sign-off or anyone's name.
- Keep the details under about 800 characters.`;

const Tidied = z.object({
  subject: z.string().describe("the subject, tidied, in the letter's language; empty if none was given"),
  detail: z.string().describe("the details, tidied, in the letter's language; empty if none were given"),
});
export type TidiedWords = z.infer<typeof Tidied>;

const Drafted = z.object({
  ok: z.boolean().describe("false only when the line says nothing they want"),
  kind: z.enum(KINDS).describe("the kind of letter"),
  subject: z.string().describe("the subject, in the letter's language"),
  detail: z.string().describe("the details, in the letter's language"),
  period: z.string().describe("rti only: the period the information is for; else empty"),
  earlier: z.string().describe("the earlier application's date as dd/mm/yyyy, or empty"),
});
export type DraftedLetter = Omit<z.infer<typeof Drafted>, "ok">;

/** the sizes of the letter maker's boxes, so a written part always fits its box */
export const BOX = { ask: 300, subject: 100, detail: 1200, period: 60, earlier: 20 } as const;
const fit = (s: string, n: number) => s.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").trim().slice(0, n).trim();

export const lettersOn = () => !!process.env.ANTHROPIC_API_KEY;

/** today in India, as the letter writes dates */
export function indiaToday(at = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", day: "2-digit", month: "2-digit", year: "numeric" }).format(at);
}

const langName = (to: "mr" | "en") => (to === "mr" ? "Marathi" : "English");

/** One request to the model, the same way for both jobs: its answer must fit `schema`. */
function request<S extends z.ZodType>(schema: S, system: string, user: string, maxTokens: number) {
  return {
    model: "claude-opus-5-5",
    max_tokens: maxTokens,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: zodOutputFormat(schema) },
    system,
    messages: [{ role: "user", content: user }],
  } satisfies Anthropic.Beta.Messages.MessageCreateParamsNonStreaming;
}

/** The tidy request, built without sending it (the check in scripts reads it). */
export function tidyRequest(f: { subject: string; detail: string; to: "mr" | "en"; kind?: LetterKind | null }) {
  return request(
    Tidied,
    TIDY_PROMPT,
    [
      `Write it in: ${langName(f.to)}`,
      ...(f.kind ? [`The letter is ${BOXES[f.kind]}`] : []),
      `Subject: ${f.subject || "(none)"}`,
      `Details: ${f.detail || "(none)"}`,
    ].join("\n"),
    2000,
  );
}

/** The one-line request, built without sending it. `today` is dd/mm/yyyy, for "last year" and the like. */
export function draftRequest(f: { ask: string; to: "mr" | "en"; kind?: LetterKind | null }, today = indiaToday()) {
  return request(
    Drafted,
    DRAFT_PROMPT,
    [`Write it in: ${langName(f.to)}`, `Today's date: ${today}`, ...(f.kind ? [`Kind: ${f.kind}`] : []), `Their line: ${f.ask}`].join("\n"),
    4000,
  );
}

function client() {
  return new Anthropic({ timeout: 30_000, maxRetries: 1 });
}

function logFail(what: string, e: unknown) {
  if (e instanceof Anthropic.APIUserAbortError) return; // the person went on; nothing to report
  console.error(what, e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
}

/** The subject and details in proper Marathi or English, or null when it could not be done. Throws nothing. */
export async function tidyLetter(
  f: { subject: string; detail: string; to: "mr" | "en"; kind?: LetterKind | null },
  signal?: AbortSignal,
): Promise<TidiedWords | null> {
  if (!lettersOn()) return null;
  try {
    const res = await client().beta.messages.parse(tidyRequest(f), { signal });
    if (res.stop_reason === "refusal") return null;
    const out = res.parsed_output;
    if (!out) return null;
    return { subject: fit(out.subject, BOX.subject), detail: f.detail ? fit(out.detail, BOX.detail) : "" };
  } catch (e) {
    logFail("letter words", e);
    return null;
  }
}

/**
 * A letter's kind, subject and details from one line in any language, or
 * "unclear" when the line says nothing to write about, or null when it could
 * not be done. Throws nothing.
 */
export async function draftLetter(
  f: { ask: string; to: "mr" | "en"; kind?: LetterKind | null },
  signal?: AbortSignal,
): Promise<DraftedLetter | "unclear" | null> {
  if (!lettersOn()) return null;
  try {
    const res = await client().beta.messages.parse(draftRequest(f), { signal });
    if (res.stop_reason === "refusal") return null;
    const out = res.parsed_output;
    if (!out) return null;
    const subject = fit(out.subject, BOX.subject);
    const detail = fit(out.detail, BOX.detail);
    if (!out.ok || (!subject && !detail)) return "unclear";
    const kind = isKind(out.kind) ? out.kind : "complaint";
    const earlier = fit(out.earlier, BOX.earlier);
    return {
      kind,
      subject,
      detail,
      period: kind === "rti" ? fit(out.period, BOX.period) : "",
      earlier: /^[0-9०-९]{1,2}[/.-][0-9०-९]{1,2}[/.-][0-9०-९]{2,4}$/.test(earlier) && (kind === "follow" || kind === "appeal1" || kind === "appeal2") ? earlier : "",
    };
  } catch (e) {
    logFail("letter draft", e);
    return null;
  }
}
