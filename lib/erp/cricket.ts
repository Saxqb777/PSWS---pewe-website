import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { db, logChange } from "./db";
import type { User } from "./auth";

/**
 * Cricket for the Cricket page: the international matches being played
 * today and India's next match. There is no free official feed, so each
 * morning Claude (Anthropic's API, the key in ANTHROPIC_API_KEY) searches
 * the web and keeps the pages it used. Live scores stay on ESPNcricinfo.
 */

const Match = z.object({
  teams: z.string().describe("e.g. India v Australia"),
  kind: z.string().describe("Test, ODI or T20I, men's or women's; or IPL"),
  series: z.string().describe("the series or tournament, short"),
  time_ist: z.string().describe("start time in India, like 9:30 am, or empty if not known"),
  venue: z.string().describe("the city or ground, short, or empty"),
});

const Day = z.object({
  date: z.string().describe("today's date in India, YYYY-MM-DD"),
  today: z.array(Match).describe("international matches (men's and women's Tests, ODIs, T20Is) and IPL matches being played today in India's time; include matches continuing today, like day 3 of a Test"),
  next_india: Match.extend({ date: z.string().describe("YYYY-MM-DD") })
    .nullable()
    .describe("India men's next international match from tomorrow on; null if none is fixed"),
  sources: z.array(z.object({ title: z.string(), url: z.string() })),
});
export type CricketDay = z.infer<typeof Day> & { checked_at: string };

const ASK = `What international cricket is being played today, in India's time zone? List men's and women's Tests, ODIs and T20Is, and any IPL match, including matches continuing today (for example day 3 of a Test). Then give India men's next international match after today.
Check ESPNcricinfo's or Cricbuzz's schedule for today's date before saying there is none. Use ESPNcricinfo, Cricbuzz, the ICC or BCCI. Give start times in Indian time (IST). Use an empty list or null when there is nothing. Never guess. List the pages you used.`;

export async function cricket(): Promise<CricketDay | null> {
  try {
    const rows = await db()`SELECT value FROM erp_setting WHERE key = 'cricket_day'`;
    return rows[0]?.value ? (JSON.parse(String(rows[0].value)) as CricketDay) : null;
  } catch {
    return null;
  }
}

/** Ask Claude, with web search, for today's matches and India's next one; saves them. */
export async function checkCricketWithAI(u: User | null): Promise<{ ok: true; day: CricketDay } | { ok: false; why: string }> {
  if (!process.env.ANTHROPIC_API_KEY) return { ok: false, why: "The cricket check is not set up yet." };
  const client = new Anthropic({ timeout: 240_000, maxRetries: 1 });
  try {
    const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
    const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: `Today in India is ${today}.\n\n${ASK}` }];
    let res = null;
    for (let i = 0; i < 4; i++) {
      res = await client.beta.messages.parse({
        model: "claude-sonnet-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 8 }],
        output_config: { effort: "medium", format: zodOutputFormat(Day) },
        messages,
      });
      if (res.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: res.content });
    }
    if (!res || res.stop_reason === "refusal" || !res.parsed_output) return { ok: false, why: "The check found no answer this time. Try again later." };
    const d = res.parsed_output;
    const day: CricketDay = {
      date: today,
      today: d.today.slice(0, 12),
      next_india: d.next_india && /^\d{4}-\d{2}-\d{2}$/.test(d.next_india.date) && d.next_india.date > today ? d.next_india : null,
      sources: d.sources.filter((s) => /^https?:\/\//.test(s.url)).slice(0, 5),
      checked_at: new Date().toISOString(),
    };
    await db()`
      INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES ('cricket_day', ${JSON.stringify(day)}, now(), ${u?.id ?? null})
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
    if (u) await logChange(u.id, "changed", "rates", null, "Checked today's cricket");
    return { ok: true, day };
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error("cricket check", e.status, e.message);
    else console.error("cricket check", e);
    return { ok: false, why: "The check could not be done just now. Try again later." };
  }
}
