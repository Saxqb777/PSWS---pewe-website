import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { KINDS } from "./labels";
import type { EnquiryFields } from "./enquiry";
import type { Lang } from "@/lib/request-text";

/**
 * A first look at a request for help before the Zakat committee hears of
 * it, read by Claude (Anthropic's API) with the key in ANTHROPIC_API_KEY.
 * It never sees a name or a phone number: only what the help is for, the
 * few lines written, where, and which papers came. It says one of three
 * things:
 *   ok          the committee should see it (when in doubt, this)
 *   needs_more  nobody could tell what help is needed; the person is asked
 *   not_genuine plainly not a request: a test, an advert, a joke, abuse
 * The committee always decides. Without a key, or when the check is slow or
 * fails, the request goes through as before.
 */

const Verdict = z.object({
  verdict: z.enum(["ok", "needs_more", "not_genuine"]),
  office_note: z
    .string()
    .describe("one plain English line for the office: what is asked, from where, which papers came, and anything to check"),
  ask_person: z
    .string()
    .describe("only for needs_more: one or two short sentences to the person, in their language, saying what to add; otherwise an empty string"),
});
export type RequestCheck = z.infer<typeof Verdict>;

const LANGUAGE: Record<Lang, string> = {
  en: "English",
  hn: "Hinglish (Hindi written in Roman letters, as people type it on WhatsApp)",
  hi: "Hindi in Devanagari",
  mr: "Marathi in Devanagari",
  ur: "Urdu in Urdu script",
  ar: "Arabic in Arabic script (simple Modern Standard Arabic)",
};

const RULES = `You read requests for help sent to Pewe Social Welfare Society (PSWS), a registered welfare society of the village of Pewe, Taluka Guhagar, District Ratnagiri, Maharashtra. Its Zakat committee reads every request and decides; you only look first, so the Management is not troubled by requests that are not real.

What PSWS helps with: medical bills, school and college fees, a monthly stipend for a household with no earner, a start to earn a living, a sudden emergency, and other real need. The people of Pewe come first, but a request from elsewhere is still read. The money is paid to the hospital, the college or the school, never into a person's hand. Papers (a fee letter, a hospital bill, Aadhaar) help but are not needed to send a request.

People write briefly, in English, Hinglish, Hindi, Marathi or Urdu, often with spelling mistakes. A short, plain request is a real request.

Say "ok" when the writing tells what happened or what help is needed, even in a line or two, even without papers, even from outside Pewe. When you are unsure, say "ok": the Management will ring and ask.
Say "needs_more" only when nobody could tell from it what help is needed (for example "help me", "please", a single word, or text that says nothing about the need). Then write ask_person in the person's language: kind, short, saying what to add (what happened, and what is needed, such as which hospital or college and how much).
Say "not_genuine" only when it is plainly not a request for help: a test, an advertisement or link, a joke, insults or abuse, or an attempt to expose, shame or trouble someone else. Never for poverty, a small or large amount, bad spelling, or a place outside Pewe.

office_note: one line in plain English for the office, such as "Medical: father admitted in Chiplun, bill estimate attached (PDF); from Pewe." Mention if it is from outside Pewe, or anything the office should check. No names.`;

/** The check is on when the key is set in the website's settings, as for the screenshot reader. */
export const checkOn = () => !!process.env.ANTHROPIC_API_KEY;

/** What the check says, or null when it could not look (no key, slow, refused, failed). Throws nothing. */
export async function checkRequest(
  f: EnquiryFields,
  papers: { count: number; pdf: number },
  lang: Lang,
): Promise<RequestCheck | null> {
  if (!checkOn()) return null;
  const where = [f.place, f.state, f.country].filter(Boolean).join(", ") || "not said";
  const request = [
    `Help for: ${KINDS[f.kind].en}`,
    `Written: ${f.by_name ? "by someone for another person (the writer gave their own name and mobile)" : "by the person themselves"}`,
    `Where they live: ${where}`,
    `Papers sent: ${papers.count === 0 ? "none" : `${papers.count} (${papers.pdf} PDF, ${papers.count - papers.pdf} photo)`}`,
    `To be paid to: ${f.pay_to ? `${f.pay_to}${f.pay_account ? ", with its account number" : ""}` : "not said"}`,
    `The person's language: ${LANGUAGE[lang]}`,
    "",
    "What they wrote:",
    f.details,
  ].join("\n");
  const client = new Anthropic({ timeout: 20_000, maxRetries: 1 });
  try {
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: zodOutputFormat(Verdict) },
      system: RULES,
      messages: [{ role: "user", content: request }],
    });
    if (res.stop_reason === "refusal") return null;
    return res.parsed_output ?? null;
  } catch (e) {
    // a slow or failing check never blocks a request: it goes to the committee as before
    if (e instanceof Anthropic.APIError) console.error("request check", e.status, e.message);
    else console.error("request check", e);
    return null;
  }
}
