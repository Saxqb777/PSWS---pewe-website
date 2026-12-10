import "server-only";
import { createHash } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { db } from "./db";
import { todayIST } from "./web-check";
import type { User } from "./auth";
import { hideContacts, isAbusive } from "@/lib/chat-filter";
import { WADIS } from "@/lib/wadis";

/**
 * The Pewe chat: one open room. A message goes in only if the word filter
 * and a second check (Claude, for hate, threats and fights in any language)
 * let it through; the phone may not be muted; and a short wait between
 * messages keeps anyone from flooding the room. Three reports hide a
 * message until a moderator (an office sign-in) looks at it.
 */

export type ChatMessage = { id: number; at: string; name: string; wadi: string | null; body: string; hidden: boolean; mine: boolean };
export type SendResult = { ok: true } | { ok: false; why: "words" | "rules" | "muted" | "slow" | "links" | "short" | "long" | "name" };

const DAY_CHECKS = 1500;
const salt = () => process.env.CHAT_SALT ?? process.env.CRON_SECRET ?? "pewe-chat";
export const hashIp = (ip: string) => createHash("sha256").update(`${salt()}:${ip}`).digest("hex").slice(0, 32);

/** Office sign-ins that may look after the chat: the committee's editors, the Accountant, the admins. */
export const isModerator = (u: User | null) => !!u && ["editor", "admin", "accountant"].includes(u.role);

export async function listChat(device: string, mod: boolean): Promise<ChatMessage[]> {
  const rows = await db()`
    SELECT id, at, name, wadi, body, hidden, device
    FROM pewe_chat
    WHERE removed_at IS NULL AND at > now() - interval '30 days'
      AND (${mod} OR hidden = false OR device = ${device})
    ORDER BY id DESC
    LIMIT 80`;
  return rows
    .map((r) => ({ id: Number(r.id), at: new Date(r.at as string).toISOString(), name: r.name as string, wadi: (r.wadi as string) ?? null, body: r.body as string, hidden: !!r.hidden, mine: r.device === device }))
    .reverse();
}

// a mute holds the phone; the network address only for a day, as many phones in a village share one
async function muted(device: string, ipHash: string): Promise<boolean> {
  const rows = await db()`
    SELECT 1 FROM pewe_chat_mute
    WHERE (until IS NULL OR until > now())
      AND (device = ${device} OR (ip_hash = ${ipHash} AND at > now() - interval '1 day'))
    LIMIT 1`;
  return rows.length > 0;
}

/** The second check, for what words alone cannot catch; it lets a message through when it cannot be asked. */
async function looksFine(name: string, body: string): Promise<boolean> {
  if (!process.env.ANTHROPIC_API_KEY) return true;
  try {
    const key = `chat_check_count:${todayIST()}`;
    const n = await db()`
      INSERT INTO erp_setting (key, value, updated_at) VALUES (${key}, '1', now())
      ON CONFLICT (key) DO UPDATE SET value = ((erp_setting.value)::int + 1)::text, updated_at = now()
      RETURNING value`;
    if (Number(n[0]?.value ?? 0) > DAY_CHECKS) return true;
    const client = new Anthropic({ timeout: 15_000, maxRetries: 1 });
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 1000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: [
        {
          type: "text",
          text: `You check one message for the open chat of Pewe, a village in Ratnagiri, Maharashtra. Messages may be in English, Hinglish, Hindi, Marathi or Urdu.
Allow ordinary talk, jokes, disagreement and mild words like idiot, pagal, gadha, ullu, bakwas.
Do not allow: strong abuse or sexual content; hate or insults against a religion, caste, community or group; threats or violence; bullying or shaming a named person; someone's private details; hostile fights over religion or politics; scams, spam or selling.
Answer only whether the message is allowed.`,
          cache_control: { type: "ephemeral" },
        },
      ],
      output_config: { effort: "low", format: zodOutputFormat(z.object({ allowed: z.boolean() })) },
      messages: [{ role: "user", content: `Name: ${name}\nMessage: ${body}` }],
    });
    if (res.stop_reason === "refusal") return false;
    return res.parsed_output?.allowed ?? true;
  } catch (e) {
    if (e instanceof Anthropic.APIError) console.error("chat check", e.status, e.message);
    return true;
  }
}

export async function sendChat(input: { device: string; name: string; wadi: string; body: string; ip: string }): Promise<SendResult> {
  const name = input.name.trim().replace(/\s+/g, " ");
  const body = input.body.trim();
  // one of Pewe's wadis, or "out" for anywhere else
  const wadi = input.wadi === "out" || WADIS.some((w) => w.id === input.wadi) ? input.wadi : null;
  if (name.length < 2 || name.length > 40) return { ok: false, why: "name" };
  if (body.length < 1) return { ok: false, why: "short" };
  if (body.length > 500) return { ok: false, why: "long" };
  if (isAbusive(name) || isAbusive(body)) return { ok: false, why: "words" };
  if (/https?:\/\/|www\./i.test(body)) return { ok: false, why: "links" };
  const ipHash = hashIp(input.ip);
  if (await muted(input.device, ipHash)) return { ok: false, why: "muted" };
  // a short wait between messages, and no more than twenty an hour from one phone
  const recent = await db()`
    SELECT count(*) FILTER (WHERE at > now() - interval '8 seconds') AS now8, count(*) AS hour
    FROM pewe_chat WHERE (device = ${input.device} OR ip_hash = ${ipHash}) AND at > now() - interval '1 hour'`;
  if (Number(recent[0]?.now8 ?? 0) > 0 || Number(recent[0]?.hour ?? 0) >= 20) return { ok: false, why: "slow" };
  if (!(await looksFine(name, body))) return { ok: false, why: "rules" };
  await db()`
    INSERT INTO pewe_chat (device, ip_hash, name, wadi, body)
    VALUES (${input.device}, ${ipHash}, ${name}, ${wadi}, ${hideContacts(body)})`;
  // now and then, the room forgets what is a month old
  if (Math.random() < 0.05) await db()`DELETE FROM pewe_chat WHERE at < now() - interval '30 days'`;
  return { ok: true };
}

/** A report from a phone; the third hides the message until a moderator looks. One network address makes at most ten a day. */
export async function reportChat(id: number, device: string, ip: string): Promise<void> {
  const key = `chat_report:${todayIST()}:${hashIp(ip)}`;
  const n = await db()`
    INSERT INTO erp_setting (key, value, updated_at) VALUES (${key}, '1', now())
    ON CONFLICT (key) DO UPDATE SET value = ((erp_setting.value)::int + 1)::text, updated_at = now()
    RETURNING value`;
  if (Number(n[0]?.value ?? 0) > 10) return;
  // the day's counters are forgotten the next day
  if (Math.random() < 0.05) await db()`DELETE FROM erp_setting WHERE key LIKE 'chat_report:%' AND updated_at < now() - interval '2 days'`;
  const added = await db()`
    INSERT INTO pewe_chat_report (message_id, device) VALUES (${id}, ${device})
    ON CONFLICT DO NOTHING RETURNING message_id`;
  if (!added.length) return;
  await db()`
    UPDATE pewe_chat SET reports = reports + 1, hidden = (reports + 1 >= 3) OR hidden
    WHERE id = ${id}`;
}

/** What a moderator can do: put a hidden message back, remove one, or mute its writer for a day, a week or for good. */
export type ModAction = "show" | "remove" | "mute1" | "mute7" | "muteAll";
export async function moderateChat(u: User, id: number, action: ModAction): Promise<void> {
  if (action === "show") {
    await db()`UPDATE pewe_chat SET hidden = false, reports = 0 WHERE id = ${id}`;
    await db()`DELETE FROM pewe_chat_report WHERE message_id = ${id}`;
    return;
  }
  const rows = await db()`
    UPDATE pewe_chat SET removed_by = ${u.id}, removed_at = now()
    WHERE id = ${id} RETURNING device, ip_hash`;
  if (action === "remove" || !rows.length) return;
  const days = action === "mute1" ? 1 : action === "mute7" ? 7 : null;
  await db()`
    INSERT INTO pewe_chat_mute (device, ip_hash, until, by_user, reason)
    VALUES (${rows[0].device as string}, ${(rows[0].ip_hash as string) ?? null},
      CASE WHEN ${days}::int IS NULL THEN NULL ELSE now() + make_interval(days => ${days}::int) END,
      ${u.id}, ${action})`;
}

/** The room as a moderator sees it in the office: hidden messages first, then the newest. */
export async function chatForOffice(): Promise<(ChatMessage & { reports: number })[]> {
  const rows = await db()`
    SELECT id, at, name, wadi, body, hidden, reports
    FROM pewe_chat
    WHERE removed_at IS NULL AND at > now() - interval '30 days'
    ORDER BY hidden DESC, id DESC
    LIMIT 120`;
  return rows.map((r) => ({
    id: Number(r.id),
    at: new Date(r.at as string).toISOString(),
    name: r.name as string,
    wadi: (r.wadi as string) ?? null,
    body: r.body as string,
    hidden: !!r.hidden,
    mine: false,
    reports: Number(r.reports ?? 0),
  }));
}
