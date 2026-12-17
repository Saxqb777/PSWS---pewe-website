import "server-only";
import { createHash } from "node:crypto";
import { db, num } from "./erp/db";
import { hashIp } from "./erp/chat";
import { cleanPhone } from "./dial-codes";
import { MOHALLAS, cleanName, type MeetLang, type Mohalla } from "./meet";

/**
 * A date poll shared by link: members tick every day they can come, and
 * everyone with the link sees which day is ahead and who can come when. Run
 * for the same society as the meeting pages, in the same look.
 *
 * A phone answers once (the meeting cookie, kept only as a digest); answering
 * again changes its answer. The mobile number is for the organiser only.
 */

export interface PollDay {
  /** yyyy-mm-dd, India's date */
  date: string;
  dd: string;
  mon: string;
  day: Record<MeetLang, string>;
}

export interface Poll {
  slug: string;
  society: string;
  short: string;
  title: Record<MeetLang, string>;
  days: PollDay[];
  town: string;
  mapQuery: string;
  /** answers close at this moment (UTC) */
  closes: string;
}

export const POLLS: Record<string, Poll> = {
  "pses-chiplun": {
    slug: "pses-chiplun",
    society: "PEWE Social & Educational Society",
    short: "PS&ES",
    title: { hn: "Chiplun Meeting", en: "Chiplun Meeting" },
    days: [
      { date: "2026-12-28", dd: "28", mon: "DEC", day: { hn: "Somwar", en: "Monday" } },
      { date: "2026-12-29", dd: "29", mon: "DEC", day: { hn: "Mangalwar", en: "Tuesday" } },
      { date: "2026-12-30", dd: "30", mon: "DEC", day: { hn: "Budhwar", en: "Wednesday" } },
    ],
    town: "Chiplun",
    mapQuery: "Chiplun, Maharashtra",
    // open until the first of the days begins (28 Dec, midnight in India)
    closes: "2026-12-27T18:30:00Z",
  },
};

export const poll = (slug: string): Poll | null => (Object.hasOwn(POLLS, slug) ? POLLS[slug] : null);

const voterKey = (token: string) => createHash("sha256").update(`poll:${token}`).digest("hex");
const isMohalla = (v: unknown): v is Mohalla => typeof v === "string" && (MOHALLAS as readonly string[]).includes(v);

export interface PollReply {
  id: number;
  name: string;
  mohalla: Mohalla;
  dates: string[];
  at: string;
}

export interface PollBoard {
  replies: PollReply[];
  /** how many can come on each day */
  count: Record<string, number>;
  /** the day or days most can come (none while nobody has answered) */
  ahead: string[];
}

const keep = (p: Poll, raw: unknown): string[] => {
  const want = new Set(Array.isArray(raw) ? raw.map(String) : []);
  return p.days.map((d) => d.date).filter((d) => want.has(d));
};

export async function pollBoard(p: Poll): Promise<PollBoard> {
  const rows = (await db()`SELECT id, name, mohalla, dates, at FROM meet_poll
                           WHERE slug = ${p.slug} AND removed_at IS NULL ORDER BY at`) as Record<string, unknown>[];
  const replies: PollReply[] = rows
    .filter((r) => isMohalla(r.mohalla))
    .map((r) => ({
      id: num(r.id),
      name: String(r.name),
      mohalla: r.mohalla as Mohalla,
      dates: keep(p, r.dates),
      at: new Date(r.at as string).toISOString(),
    }))
    .filter((r) => r.dates.length > 0);
  const count = Object.fromEntries(p.days.map((d) => [d.date, 0])) as Record<string, number>;
  for (const r of replies) for (const d of r.dates) count[d] += 1;
  const top = Math.max(0, ...Object.values(count));
  const ahead = top > 0 ? p.days.map((d) => d.date).filter((d) => count[d] === top) : [];
  return { replies, count, ahead };
}

/** This phone's own answer, with its number, to fill the form again. Only ever shown back to the same phone. */
export async function myPollReply(p: Poll, token: string | undefined): Promise<(PollReply & { phone: string | null }) | null> {
  if (!token) return null;
  const rows = (await db()`SELECT id, name, mohalla, dates, at, phone FROM meet_poll
                           WHERE slug = ${p.slug} AND voter = ${voterKey(token)} AND removed_at IS NULL`) as Record<string, unknown>[];
  const r = rows[0];
  if (!r || !isMohalla(r.mohalla)) return null;
  return {
    id: num(r.id),
    name: String(r.name),
    mohalla: r.mohalla,
    dates: keep(p, r.dates),
    at: new Date(r.at as string).toISOString(),
    phone: typeof r.phone === "string" ? r.phone : null,
  };
}

/** The numbers, for the organiser's page only: never part of what everyone sees. */
export async function pollPhones(p: Poll): Promise<Map<number, string>> {
  const rows = (await db()`SELECT id, phone FROM meet_poll WHERE slug = ${p.slug} AND removed_at IS NULL AND phone IS NOT NULL`) as Record<string, unknown>[];
  return new Map(rows.map((r) => [num(r.id), String(r.phone)]));
}

export type PollSave = { ok: true } | { ok: false; why: "bad" | "phone" | "slow" | "closed" };

/** One answer per phone; answering again changes it. A few phones on one connection is fine, a flood is not. */
export async function savePollReply(
  p: Poll,
  token: string,
  ip: string,
  input: { name: unknown; mohalla: unknown; dates: unknown; cc: unknown; phone: unknown },
): Promise<PollSave> {
  if (Date.now() > Date.parse(p.closes)) return { ok: false, why: "closed" };
  const name = cleanName(input.name);
  const mohalla = isMohalla(input.mohalla) ? input.mohalla : null;
  const dates = keep(p, input.dates);
  if (!name || !mohalla || dates.length === 0) return { ok: false, why: "bad" };
  const phone = cleanPhone(input.cc, input.phone);
  if (!phone) return { ok: false, why: "phone" };
  const voter = voterKey(token);
  const ipHash = hashIp(ip);
  const [{ mine, fromHere }] = (await db()`SELECT
      (SELECT count(*) FROM meet_poll WHERE slug = ${p.slug} AND voter = ${voter})::int AS mine,
      (SELECT count(*) FROM meet_poll WHERE slug = ${p.slug} AND ip_hash = ${ipHash} AND at > now() - interval '1 day')::int AS "fromHere"`) as { mine: number; fromHere: number }[];
  if (!mine && fromHere >= 25) return { ok: false, why: "slow" };
  await db()`INSERT INTO meet_poll (slug, voter, ip_hash, name, mohalla, dates, phone)
             VALUES (${p.slug}, ${voter}, ${ipHash}, ${name}, ${mohalla}, ${dates}, ${phone})
             ON CONFLICT (slug, voter) DO UPDATE SET name = EXCLUDED.name, mohalla = EXCLUDED.mohalla, dates = EXCLUDED.dates,
               phone = EXCLUDED.phone, ip_hash = EXCLUDED.ip_hash, at = now(), removed_at = NULL`;
  return { ok: true };
}

export async function removePollReply(p: Poll, id: number): Promise<void> {
  await db()`UPDATE meet_poll SET removed_at = now() WHERE slug = ${p.slug} AND id = ${id} AND removed_at IS NULL`;
}
