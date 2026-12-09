import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";

/**
 * The Marathi side of a business card, written from the English the person
 * typed: few people have a Marathi keyboard. Only the card's words go (the
 * name, the work, the company), never a phone number or an email. The
 * committee sees the Marathi before making the card, and can correct it.
 */

const Marathi = z.object({
  name_mr: z.string().describe("the person's name in Devanagari, as it sounds"),
  title_mr: z.string().nullable().describe("what they do, in simple Marathi; null if none was given"),
  business_mr: z.string().nullable().describe("the company or shop name in Devanagari, as it sounds; null if none was given"),
});
export type MarathiCard = z.infer<typeof Marathi>;

const PROMPT = `You write the Marathi side of a visiting card for people from Pewe, a village in Guhagar taluka, Ratnagiri district, Maharashtra. Most are Konkani Muslims; names are often Urdu or Arabic (Khan, Shaikh, Sarguroh, Pevekar, Mukri).
You get the English lines of the card. Write them in Marathi, in Devanagari:
- The person's name and the company or shop name: write how they sound (transliterate). Never translate their meaning. Keep initials as Marathi letters (A. → ए.).
- What they do: write it the way a Marathi visiting card would, short. Where Marathi speakers use the English word, write that word in Devanagari (Civil Engineer → सिव्हिल इंजिनिअर, Tailor → टेलर); otherwise use the plain Marathi word (Fish seller → मासे विक्रेता).
Return only the fields asked for. Do not add titles, honorifics or anything not in the English.`;

export const marathiOn = () => !!process.env.ANTHROPIC_API_KEY;

/** The Marathi lines, or null when it could not be done. Throws nothing. */
export async function cardInMarathi(f: { name: string; title: string | null; business: string | null }): Promise<MarathiCard | null> {
  if (!marathiOn()) return null;
  const client = new Anthropic({ timeout: 25_000, maxRetries: 1 });
  try {
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 1000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: zodOutputFormat(Marathi) },
      system: PROMPT,
      messages: [
        {
          role: "user",
          content: [`Name: ${f.name}`, `What they do: ${f.title ?? "(none)"}`, `Company or shop: ${f.business ?? "(none)"}`].join("\n"),
        },
      ],
    });
    if (res.stop_reason === "refusal") return null;
    return res.parsed_output ?? null;
  } catch (e) {
    console.error("card marathi", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return null;
  }
}
