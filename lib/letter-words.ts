import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

/**
 * The Gram Panchayat letter's own words, tidied: spelling and grammar put
 * right, or the English someone typed written as proper Marathi (few people
 * have a Marathi keyboard). Only the subject and the details are sent; the
 * name, the wadi and the mobile number never leave the phone.
 */

const Tidied = z.object({
  subject: z.string().describe("the subject, tidied, in the letter's language"),
  detail: z.string().describe("the details, tidied, in the letter's language; empty if none were given"),
});
export type TidiedWords = z.infer<typeof Tidied>;

const PROMPT = `You tidy the words of a letter that a villager of Pewe (Guhagar taluka, Ratnagiri district, Maharashtra) is writing to the Gram Panchayat, or for a Right to Information application or appeal.
You get two parts the person typed: the subject (a few words) and the details (in their own words). They may be in English, Hinglish, Marathi, Hindi or a mix, often with spelling mistakes.
Rewrite both parts in the language asked for:
- Marathi: plain, polite, formal Marathi in Devanagari, the way a letter to the Sarpanch or Gram Sevak is written. Write place and person names as they sound. Use Marathi numerals only if the person did.
- English: clear, simple, polite English.
Rules:
- Keep every fact exactly: names, places, dates, numbers, amounts, what happened and what is asked.
- Do not add facts, demands, laws, deadlines or threats that are not in the person's words. Do not add a greeting, sign-off or the person's name.
- The subject is a short noun phrase naming the matter, with no full stop and no verb ending. The letter puts it before the word "बाबत" in Marathi (for example "शाळेजवळील बंद पथदिवा", "मशिदीजवळील रस्त्यावरील खड्डे") and after the word "about" in English (for example "the broken street light near the school").
- The details stay short: the same points, in at most about 8 sentences.
- If the details are empty, return an empty string for them.`;

export const lettersOn = () => !!process.env.ANTHROPIC_API_KEY;

/** The subject and details in proper Marathi or English, or null when it could not be done. Throws nothing. */
export async function tidyLetter(f: { subject: string; detail: string; to: "mr" | "en" }): Promise<TidiedWords | null> {
  if (!lettersOn()) return null;
  const client = new Anthropic({ timeout: 30_000, maxRetries: 1 });
  try {
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: zodOutputFormat(Tidied) },
      system: PROMPT,
      messages: [
        {
          role: "user",
          content: [
            `Write it in: ${f.to === "mr" ? "Marathi" : "English"}`,
            `Subject: ${f.subject || "(none)"}`,
            `Details: ${f.detail || "(none)"}`,
          ].join("\n"),
        },
      ],
    });
    if (res.stop_reason === "refusal") return null;
    const out = res.parsed_output;
    if (!out) return null;
    return { subject: out.subject.trim().slice(0, 160), detail: out.detail.trim().slice(0, 2000) };
  } catch (e) {
    console.error("letter words", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return null;
  }
}
