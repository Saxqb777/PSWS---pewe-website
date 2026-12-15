import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { db } from "./db";
import { todayIST } from "./web-check";
import { FIND_PLACES, findLocally, type FindPlace } from "@/lib/find-places";
import type { Lang } from "@/lib/lang";
import { answerIntent, answerLang, factsNeeded, matchIntent, namesSomeone, numbersNotIn, scrub, unfitAnswer, type FindResult, type Intent } from "@/lib/find-intents";
import { factsBlock, findFacts } from "./find-facts";

/**
 * The search box's answer: where on the site to go, and a short plain answer.
 * The everyday live questions (gold rate, the next bus, Isha jamaat, rain)
 * are answered here with today's own numbers, on the words alone, at no cost
 * and with no key (lib/find-intents.ts); so are the private ones (a death,
 * someone's number), which never leave the site. A few words that name a
 * place just open it. The rest go to Claude (Anthropic's API) with the list
 * of places and today's public facts, the only numbers it may quote. Phone
 * numbers, emails and links are taken out of the question before it leaves;
 * a day's number of such answers is capped, so the cost stays small.
 */

export type { FindResult };

const DAILY_CAP = 600;
const LANG_NAME: Record<Lang, string> = { en: "simple English", hn: "Hinglish (Hindi written in Roman letters, as people type on WhatsApp)", hi: "Hindi (Devanagari)", mr: "Marathi (Devanagari)", ur: "Urdu (Urdu script)", ar: "simple Modern Standard Arabic (Arabic script)" };

const Answer = z.object({
  go: z.array(z.string()).describe("ids of the places from the list that fit the question, best first, at most 3; empty when none fits"),
  answer: z.string().describe("a short plain answer to the question in the asked language, at most 70 words; empty when the places already answer it"),
});

const SYSTEM = `You help people of Pewe, a village in Guhagar taluka, Ratnagiri district, Maharashtra, India, use their village website (PSWS, Pewe Social Welfare Society). Many readers are older people on phones; many families have someone working in Mumbai or the Gulf.

You get one question, typed in any language or spelling. Do two things:
1. Pick the places on the website, from the list below, that the person should open for it (ids only, best first, at most 3). Understand other words for the same thing: "sona" is gold (rates), "kanda" is onion (rates), "naukri" is a job (board), "paisa bhejna" may mean sending money home (rates) or donating (give).
2. Write a short, kind, plain answer, like a helpful friend from the village: at most 70 words, no lists unless needed, no markdown. A place is only a link: it does not answer by itself. So when today's facts (given with the question) hold the answer, say it with the number, time or date in one or two lines, and still pick the place. For general knowledge, how-to, a meaning or advice, answer it plainly. Leave the answer empty only when there is truly nothing useful to say beyond the places.

Today's facts:
- With each question you get "Today's facts" from the website's own pages: rates, namaz start and jamaat times, the ST bus timetable, holidays, weather, air quality, cricket fixtures. They are the only source of numbers you may use.
- Quote a price, rate, time, date, temperature or score ONLY if it is written in those facts, exactly as written. Never invent, estimate, round differently or remember any other number. If the number asked for is not in the facts, say it is on the page and pick that place.
- Say "today's rate" with its date for prices. For namaz, say whether a time is the start time or the jamaat time.
- Never say where the weather or air figures come from.

Rules:
- Never give or invent phone numbers, names of people, or dates of local events (deaths, marriages, functions). Point to the page instead.
- Never mention food certification labels, supermarket chain names or star ratings.
- For anything urgent (illness, accident, fire, danger) say to call 108 (ambulance), 112 (police) or 101 (fire) first.
- Health, law and money: general guidance only, and suggest asking a doctor, lawyer or the office.
- Never talk about yourself, how you work, or who made you. Do not say you are an assistant or a computer program.
- Do not help with anything harmful, hateful or illegal; say briefly you cannot help with that.

The places (id: what is there):
${FIND_PLACES.map((p) => `- ${p.id}: ${p.about}`).join("\n")}`;

const placeOut = (p: FindPlace, lang: Lang) => ({ id: p.id, href: p.href, name: p.name[lang] });
const pathOf = (href: string) => href.split(/[?#]/)[0];

/**
 * An everyday or private question, answered here: today's number from the
 * site (or, when its source is down, just the page), the page to open, and
 * the other places the words point to. No model and no daily cap.
 */
async function instant(intent: Intent, q: string, lang: Lang, local: { place: FindPlace }[]): Promise<FindResult> {
  const need = factsNeeded(intent);
  const facts = need === null ? null : await findFacts(need);
  const al = answerLang(q, lang);
  const a = answerIntent(intent, facts, al);
  const main = FIND_PLACES.find((p) => p.id === a.open.id);
  const open = main ? { href: a.open.href ?? main.href, name: main.name[lang] } : undefined;
  const others = local.map((x) => x.place).filter((p) => p !== main && (!main || pathOf(p.href) !== pathOf(main.href)));
  return {
    places: [...(main ? [{ id: main.id, href: open!.href, name: main.name[lang] }] : []), ...others.slice(0, 2).map((p) => placeOut(p, lang))],
    answer: a.answer,
    facts: a.facts.length ? a.facts.slice(0, 4) : undefined,
    open,
    kind: a.kind,
    lang: al,
    ...(a.namazTimes && a.answer ? { namazTimes: true } : {}),
  };
}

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
  // the everyday live questions, and the private ones (deaths, numbers): answered here, never sent on
  const intent = matchIntent(q);
  if (intent) return instant(intent, q, lang, local);
  const words = q.trim().split(/\s+/).length;
  // a few words that plainly name a place: answered on the words alone
  if (local.length && local[0].score >= 3 && words <= 4 && !/[?؟]/.test(q)) {
    return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null };
  }
  // someone named with an honorific ("Shaikh saheb", "Rashid bhai", "हाजी इमरान") or a "who" question: a name never leaves the site, so the places only
  if (namesSomeone(q)) return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null };
  if (!process.env.ANTHROPIC_API_KEY || !(await underCap())) {
    return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null, busy: !local.length };
  }
  // today's public facts only (rates, namaz, bus, holidays, weather, cricket): never the board, the numbers or a name
  const facts = factsBlock(await findFacts());
  const client = new Anthropic({ timeout: 30_000, maxRetries: 1 });
  try {
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 2000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      output_config: { effort: "low", format: zodOutputFormat(Answer) },
      messages: [{ role: "user", content: `Answer in ${LANG_NAME[answerLang(q, lang)]}.\n\nToday's facts (the only numbers you may give):\n${facts}\n\nQuestion: ${scrub(q)}` }],
    });
    if (res.stop_reason === "refusal" || !res.parsed_output) {
      return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null };
    }
    const out = res.parsed_output;
    const byId = new Map(FIND_PLACES.map((p) => [p.id, p]));
    const picked = out.go.map((id) => byId.get(id)).filter((p): p is FindPlace => !!p);
    // the words' own matches fill in after the smarter pick
    for (const x of local) if (picked.length < 3 && !picked.includes(x.place)) picked.push(x.place);
    // an answer that speaks of itself, names a source, carries a long number, or gives a price, time,
    // temperature or percentage that today's facts do not hold is dropped; the places stay
    const answer = out.answer.trim();
    const fit = !!answer && !unfitAnswer(answer) && !numbersNotIn(answer, facts);
    return { places: picked.slice(0, 3).map((p) => placeOut(p, lang)), answer: fit ? answer : null, kind: "guide", lang: answerLang(q, lang) };
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) console.error("find: rate limited");
    else if (e instanceof Anthropic.APIError) console.error("find", e.status, e.message);
    else console.error("find", e);
    return { places: local.slice(0, 3).map((x) => placeOut(x.place, lang)), answer: null };
  }
}
