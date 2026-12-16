import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { db } from "./db";

/**
 * One search of the web for prices that have no open feed (the market's
 * vegetables and fish, property rates): Claude (Anthropic's API, the key in
 * ANTHROPIC_API_KEY) searches, reads the pages, and answers in the shape asked,
 * with the pages it used. Each caller checks the numbers against sane ranges
 * before saving any. Returns the answer, or why there is none.
 */
export async function searchTheWeb<S extends z.ZodType>(
  ask: string,
  schema: S,
  searches = 10,
  { fetches = 4, effort = "medium" }: { fetches?: number; effort?: "low" | "medium" | "high" } = {},
): Promise<{ ok: true; found: z.infer<S> } | { ok: false; why: string }> {
  if (!process.env.ANTHROPIC_API_KEY) return { ok: false, why: "The price check is not set up yet." };
  const client = new Anthropic({ timeout: 240_000, maxRetries: 1 });
  try {
    const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: ask }];
    let res = null;
    for (let i = 0; i < 4; i++) {
      res = await client.beta.messages.parse({
        model: "claude-sonnet-5-5",
        max_tokens: 16000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        tools: [
          { type: "web_search_20260318", name: "web_search", max_uses: searches },
          { type: "web_fetch_20260318", name: "web_fetch", max_uses: fetches },
        ],
        output_config: { effort, format: zodOutputFormat(schema) },
        messages,
      });
      // a long search can pause; send it back so it carries on
      if (res.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: res.content });
    }
    if (!res || res.stop_reason === "refusal") return { ok: false, why: "The check found no answer this time. Try again later." };
    if (!res.parsed_output) return { ok: false, why: "The check could not be read. Try again later." };
    return { ok: true, found: res.parsed_output as z.infer<S> };
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error("web check", e.status, e.message);
    else console.error("web check", e);
    return { ok: false, why: "The check could not be done just now. Try again later, or type the rates in." };
  }
}

export async function setting(key: string): Promise<string | null> {
  const rows = await db()`SELECT value FROM erp_setting WHERE key = ${key}`;
  return (rows[0]?.value as string) ?? null;
}

export async function setSetting(key: string, value: string, by: number | null) {
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${key}, ${value}, now(), ${by})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
}

/**
 * Is a check due? Yes when what is saved is older than `days` and the last
 * try was more than six hours ago (so a failed check mends itself on a later
 * visit, but never floods). A yes notes the try, so a second visitor waits.
 */
export async function dueNow(triedKey: string, checkedOn: string | null | undefined, days: number): Promise<boolean> {
  const old = !checkedOn || Date.parse(`${checkedOn}T00:00:00Z`) < Date.now() - days * 86400000;
  if (!old) return false;
  const tried = Number((await setting(triedKey)) ?? 0);
  if (Date.now() - tried < 6 * 3600 * 1000) return false;
  await setSetting(triedKey, String(Date.now()), null);
  return true;
}

/** Run a check when what is saved is older than `days`, at most once every six hours. Never throws. */
export async function whenOld(triedKey: string, checkedOn: string | null | undefined, days: number, check: () => Promise<unknown>): Promise<void> {
  try {
    if (await dueNow(triedKey, checkedOn, days)) await check();
  } catch {
    // the next visit tries again after six hours
  }
}

export const todayIST = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** Words that are never shown anywhere on the site, even to the office. */
const NEVER = /beef|buffalo[\s_-]?meat|cow[\s_-]?meat/i;

/** Pages a check used: real links only, a few, and none about meat the site never shows. */
export const cleanSources = (s: { title: string; url: string }[]) =>
  s.filter((x) => /^https?:\/\//.test(x.url) && !NEVER.test(x.url) && !NEVER.test(x.title)).slice(0, 8);

/** A check's note for the office, without any sentence about meat the site never shows. */
export const cleanNote = (note: string, most = 900) =>
  note
    .split(/(?<=[.!?])\s+/)
    .filter((x) => !NEVER.test(x))
    .join(" ")
    .slice(0, most);
