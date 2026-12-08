import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { db } from "./db";
import { todayIST } from "./web-check";
import { FIND_PLACES, findLocally, type FindPlace } from "@/lib/find-places";
import type { Lang } from "@/lib/lang";

/**
 * The search box's answer: where on the site to go, and, for a question the
 * site does not answer itself, a short plain answer. The usual questions are
 * matched on the words alone; the rest go to Claude (Anthropic's API) with
 * the list of places. Phone numbers are taken out of the question before it
 * leaves; a day's number of such answers is capped, so the cost stays small.
 */

export type FindResult = { places: { id: string; href: string; name: string }[]; answer: string | null; busy?: boolean };

const DAILY_CAP = 600;
const LANG_NAME: Record<Lang, string> = { en: "simple English", hn: "Hinglish (Hindi written in Roman letters, as people type on WhatsApp)", hi: "Hindi (Devanagari)", mr: "Marathi (Devanagari)", ur: "Urdu (Urdu script)" };

const Answer = z.object({
  go: z.array(z.string()).describe("ids of the places from the list that fit the question, best first, at most 3; empty when none fits"),
  answer: z.string().describe("a short plain answer to the question in the asked language, at most 70 words; empty when the places already answer it"),
});

const SYSTEM = `You help people of Pewe, a village in Guhagar taluka, Ratnagiri district, Maharashtra, India, use their village website (PSWS, Pewe Social Welfare Society). Many readers are older people on phones; many families have someone working in Mumbai or the Gulf.

You get one question, typed in any language or spelling. Do two things:
1. Pick the places on the website, from the list below, that the person should open for it (ids only, best first, at most 3). Understand other words for the same thing: "sona" is gold (rates), "kanda" is onion (rates), "naukri" is a job (board), "paisa bhejna" may mean sending money home (rates) or donating (give).
2. If the question asks something the website does not itself answer (general knowledge, how-to, a meaning, advice), write a short, kind, plain answer: at most 70 words, no lists unless needed, no markdown. If the places already answer it (e.g. "gold rate", "bus time"), leave the answer empty.

Rules:
- Never invent Pewe-specific facts: phone numbers, names, prices, times, dates of local events. Point to the page instead.
- For anything urgent (illness, accident, fire, danger) say to call 108 (ambulance), 112 (police) or 101 (fire) first.
- Health, law and money: general guidance only, and suggest asking a doctor, lawyer or the office.
- Never talk about yourself, how you work, or who made you. Do not say you are an assistant or a computer program.
- Do not help with anything harmful, hateful or illegal; say briefly you cannot help with that.

The places (id: what is there):
${FIND_PLACES.map((p) => `- ${p.id}: ${p.about}`).join("\n")}`;

/** The question without phone numbers, emails or long digit strings: none of those leave the site. */
const scrub = (q: string) =>
  q
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "[email]")
    .replace(/\+?\d[\d\s-]{6,}\d/g, "[number]")
    .slice(0, 200);

const placeOut = (p: FindPlace, lang: Lang) => ({ id: p.id, href: p.href, name: p.name[lang] });

/** One more answer today; false when the day's share is used up. */
async function underCap(): Promise<boolean> {
  try {
    const key = `find_count:${todayIST()}`;
    const rows = await db()`
      INSERT INTO erp_setting (key, value, updated_at) VALUES (${key}, '1', now())
      ON CONFLICT (key) DO UPDATE SET value = ((erp_setting.value)::int + 1)::text, updated_at = now()
      RETURNING value`;
    return Number(rows[0]?.value ?? 0) <= DAILY_CAP;
  } catch {
    return false;
  }
}

export async function find(q: string, lang: Lang): Promise<FindResult> {
  const local = findLocally(q);
  const words = q.trim().split(/\s+/).length;
  // a few words that plainly name a place: answered on the words alone
  if (local.length && local[0].score >= 3 && words <= 4 && !/[?؟]/.test(q)) {
    return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null };
  }
  if (!process.env.ANTHROPIC_API_KEY || !(await underCap())) {
    return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null, busy: !local.length };
  }
  const client = new Anthropic({ timeout: 30_000, maxRetries: 1 });
  try {
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      output_config: { effort: "low", format: zodOutputFormat(Answer) },
      messages: [{ role: "user", content: `Answer in ${LANG_NAME[lang]}.\n\nQuestion: ${scrub(q)}` }],
    });
    if (res.stop_reason === "refusal" || !res.parsed_output) {
      return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null };
    }
    const out = res.parsed_output;
    const byId = new Map(FIND_PLACES.map((p) => [p.id, p]));
    const picked = out.go.map((id) => byId.get(id)).filter((p): p is FindPlace => !!p);
    // the words' own matches fill in after the smarter pick
    for (const x of local) if (picked.length < 3 && !picked.includes(x.place)) picked.push(x.place);
    return { places: picked.slice(0, 3).map((p) => placeOut(p, lang)), answer: out.answer.trim() || null };
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) console.error("find: rate limited");
    else if (e instanceof Anthropic.APIError) console.error("find", e.status, e.message);
    else console.error("find", e);
    return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null };
  }
}
