import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { db, num } from "./erp/db";
import { hashIp } from "./erp/chat";
import { cleanPhone } from "./dial-codes";

/**
 * A meeting shared by link: members say if they are coming (in person or
 * online), and everyone with the link sees who is. It is run for another
 * society, so nothing of this site's own name or look carries over.
 *
 * The names on it are what people type for themselves. The organiser's own
 * link (its fingerprint is MEET_HOST_KEY_HASH, in the Vercel settings) can put up the
 * online link and take down a wrong answer.
 */

export type MeetLang = "hn" | "en";
export type Answer = "in" | "online" | "maybe" | "no";
export const ANSWERS: Answer[] = ["in", "online", "maybe", "no"];

/** The three mohallas of Pewe, and everyone else. */
export const MOHALLAS = ["varcha", "madhla", "sheri", "bahar"] as const;
export type Mohalla = (typeof MOHALLAS)[number];

export interface AgendaPoint {
  title: Record<MeetLang, string>;
  ask: Record<MeetLang, string>;
}

export interface Meeting {
  slug: string;
  society: string;
  short: string;
  title: Record<MeetLang, string>;
  /** start and end, in UTC */
  start: string;
  end: string;
  /** what each clock shows, as the organiser wrote it */
  india: Record<MeetLang, string>;
  gulf: Record<MeetLang, string>;
  day: Record<MeetLang, string>;
  venue: string;
  mapQuery: string;
  intro: Record<MeetLang, string>;
  agenda: AgendaPoint[];
  appeal: Record<MeetLang, string>;
  signed: string;
  /** how many members the society has, for the hall of seats */
  members: number;
}

export const MEETINGS: Record<string, Meeting> = {
  "pses-30-dec": {
    slug: "pses-30-dec",
    society: "PEWE Social & Educational Society",
    short: "PS&ES",
    title: { hn: "General Meeting", en: "General Meeting" },
    start: "2026-12-30T05:30:00Z",
    end: "2026-12-30T07:30:00Z",
    india: { hn: "Subah 11 baje se", en: "11 AM onwards" },
    gulf: { hn: "UAE time: subah 9:30 baje se", en: "UAE time: 9:30 AM onwards" },
    day: { hn: "Budhwar", en: "Wednesday" },
    venue: "Taloja Panchanand, Navi Mumbai",
    mapQuery: "Taloja Panchanand, Navi Mumbai",
    intro: {
      hn: "Tamam members aur Pewe gaon ke teenon Mohallon ke residents ko inform kiya jata hai ki PEWE Social & Educational Society (PS&ES) ki General Meeting neeche diye gaye details ke mutabiq rakhi gayi hai.",
      en: "All members, and the residents of all three Mohallas of Pewe, are informed that the General Meeting of PEWE Social & Educational Society (PS&ES) will be held as given below.",
    },
    agenda: [
      {
        title: { hn: "PS&ES School Transfer", en: "PS&ES school transfer" },
        ask: {
          hn: "School transfer ka abhi tak kya status hai? Is silsile mein ab tak kya progress hui hai aur kya pending hai?",
          en: "What is the status of the PS&ES school transfer? What progress has been made so far, and what is still pending?",
        },
      },
      {
        title: { hn: "Charity Commissioner Change Report", en: "Charity Commissioner change report" },
        ask: {
          hn: "Charity Commissioner’s Office mein PS&ES ke Change Report ka kya status hai? Ab tak kya action hua hai aur approval mein kya rukawat hai?",
          en: "What is the status of the Change Report of PS&ES in the Charity Commissioner’s Office? What has been done so far, and what is holding up the approval?",
        },
      },
      {
        title: { hn: "Taloja Flat – Rent & Accounts", en: "Taloja flat: rent and accounts" },
        ask: {
          hn: "Allotted flat ke rent ka kya status hai? Remaining payment kitni baaki hai? Saath hi flat se related complete account details aur financial statement pesh kiya jaye.",
          en: "What is the status of the rent of the flat allotted in Taloja, and how much payment remains? The full account details and financial statement of the flat are to be presented.",
        },
      },
      {
        title: { hn: "Project Cancellation & Refund", en: "Project cancellation and refund" },
        ask: {
          hn: "Agar kisi wajah se project cancel hota hai, toh capital amount ke alawa total kitni additional amount refund honi chahiye? Iski complete financial calculation aur details discuss ki jayein.",
          en: "If the project is cancelled for any reason, what total amount should be refunded apart from the capital amount? The full calculation and details are to be discussed.",
        },
      },
      {
        title: { hn: "Students & Teachers Transfer", en: "Students and teachers transfer" },
        ask: {
          hn: "Kuch students gaon aakar reh rahe hain, jabki abhi tak 2 teachers ka transfer nahi hua hai. Iski kya wajah hai? Is matter mein ab tak kya efforts kiye gaye hain aur aage kya action liya jayega?",
          en: "Some students have come to the village and are living there, but 2 teachers have still not been transferred. Why? What has been done so far, and what will be done next?",
        },
      },
      {
        title: { hn: "Any Other Business (AOB)", en: "Any other business (AOB)" },
        ask: {
          hn: "Chair ki permission se koi bhi additional matter ya suggestion meeting mein discuss kiya ja sakta hai.",
          en: "With the permission of the Chair, any other matter or suggestion may be discussed at the meeting.",
        },
      },
    ],
    appeal: {
      hn: "Tamam members aur Pewe gaon ke teenon Mohallon ke residents se purzor guzarish hai ki meeting mein waqt par shirkat karein. Society se jude hue ye tamam important matters hain, isliye har point par clear discussion, proper information aur zaroori decisions lena bahut zaroori hai. Aap sabki shirkat aur cooperation Society ke behtar mustaqbil ke liye aham hai.",
      en: "All members, and the residents of all three Mohallas of Pewe, are earnestly requested to attend on time. These are important matters for the Society, so a clear discussion of every point, proper information and the needed decisions are very important. Your presence and cooperation matter for the Society’s future.",
    },
    signed: "President, PEWE Social & Educational Society",
    members: 150,
  },
};

export const meeting = (slug: string): Meeting | null => (Object.hasOwn(MEETINGS, slug) ? MEETINGS[slug] : null);

/** Each phone's own random id, so it answers once; answering again changes its answer. */
export const MEET_COOKIE = "pewe_meet";

/** The phone's id is kept only as a digest, so the database never holds it. */
const voterKey = (token: string) => createHash("sha256").update(`meet:${token}`).digest("hex");

export interface Reply {
  id: number;
  name: string;
  mohalla: Mohalla;
  answer: Answer;
  people: number;
  at: string;
}

export interface Board {
  replies: Reply[];
  online: string | null;
  /** heads coming in person (each reply counts its people) */
  inPerson: number;
  joining: number;
  maybe: number;
  no: number;
  byMohalla: Record<Mohalla, number>;
}

const isAnswer = (v: unknown): v is Answer => typeof v === "string" && (ANSWERS as string[]).includes(v);
const isMohalla = (v: unknown): v is Mohalla => typeof v === "string" && (MOHALLAS as readonly string[]).includes(v);

/** A name as typed, tidied: letters, spaces and a few marks, up to 40 characters. */
export function cleanName(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const s = raw
    .normalize("NFC")
    .replace(/[^\p{L}\p{M}\s.'’-]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
  return s.length >= 2 ? s : null;
}

/** Only a real meeting room: Google Meet, Zoom or Teams, over https. */
export function cleanOnline(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:") return null;
    const h = u.hostname.toLowerCase();
    const ok = h === "meet.google.com" || h === "zoom.us" || h.endsWith(".zoom.us") || h === "teams.microsoft.com" || h === "teams.live.com";
    return ok ? u.toString() : null;
  } catch {
    return null;
  }
}

export async function board(slug: string): Promise<Board> {
  const rows = (await db()`SELECT id, name, mohalla, answer, people, at FROM meet_reply
                           WHERE slug = ${slug} AND removed_at IS NULL ORDER BY at`) as Record<string, unknown>[];
  const link = (await db()`SELECT url FROM meet_online WHERE slug = ${slug}`) as { url: string }[];
  const replies: Reply[] = rows
    .filter((r) => isAnswer(r.answer) && isMohalla(r.mohalla))
    .map((r) => ({
      id: num(r.id),
      name: String(r.name),
      mohalla: r.mohalla as Mohalla,
      answer: r.answer as Answer,
      people: num(r.people) || 1,
      at: new Date(r.at as string).toISOString(),
    }));
  const byMohalla = Object.fromEntries(MOHALLAS.map((m) => [m, 0])) as Record<Mohalla, number>;
  let inPerson = 0;
  for (const r of replies) {
    if (r.answer !== "in") continue;
    inPerson += r.people;
    byMohalla[r.mohalla] += r.people;
  }
  return {
    replies,
    online: link[0]?.url ?? null,
    inPerson,
    joining: replies.filter((r) => r.answer === "online").reduce((n, r) => n + r.people, 0),
    maybe: replies.filter((r) => r.answer === "maybe").length,
    no: replies.filter((r) => r.answer === "no").length,
    byMohalla,
  };
}

/** This phone's own answer, with the number it gave, to fill the form again. Only ever shown back to the same phone. */
export async function myReply(slug: string, token: string | undefined): Promise<(Reply & { phone: string | null }) | null> {
  if (!token) return null;
  const rows = (await db()`SELECT id, name, mohalla, answer, people, at, phone FROM meet_reply
                           WHERE slug = ${slug} AND voter = ${voterKey(token)} AND removed_at IS NULL`) as Record<string, unknown>[];
  const r = rows[0];
  if (!r || !isAnswer(r.answer) || !isMohalla(r.mohalla)) return null;
  return {
    id: num(r.id),
    name: String(r.name),
    mohalla: r.mohalla,
    answer: r.answer,
    people: num(r.people) || 1,
    at: new Date(r.at as string).toISOString(),
    phone: typeof r.phone === "string" ? r.phone : null,
  };
}

/** The numbers, for the organiser's page only: never part of the board everyone sees. */
export async function phones(slug: string): Promise<Map<number, string>> {
  const rows = (await db()`SELECT id, phone FROM meet_reply WHERE slug = ${slug} AND removed_at IS NULL AND phone IS NOT NULL`) as Record<string, unknown>[];
  return new Map(rows.map((r) => [num(r.id), String(r.phone)]));
}

export type SaveResult = { ok: true } | { ok: false; why: "bad" | "phone" | "slow" | "closed" };

/** One answer per phone; answering again changes it. A few phones on one connection is fine, a flood is not. */
export async function saveReply(slug: string, token: string, ip: string, input: { name: unknown; mohalla: unknown; answer: unknown; people: unknown; cc: unknown; phone: unknown }): Promise<SaveResult> {
  const m = meeting(slug);
  if (!m) return { ok: false, why: "bad" };
  // answers stay open until the meeting ends
  if (Date.now() > Date.parse(m.end)) return { ok: false, why: "closed" };
  const name = cleanName(input.name);
  const answer = isAnswer(input.answer) ? input.answer : null;
  const mohalla = isMohalla(input.mohalla) ? input.mohalla : null;
  const n = Math.round(Number(input.people));
  const people = answer === "in" || answer === "online" ? (Number.isFinite(n) ? Math.min(10, Math.max(1, n)) : 1) : 1;
  if (!name || !answer || !mohalla) return { ok: false, why: "bad" };
  const phone = cleanPhone(input.cc, input.phone);
  if (!phone) return { ok: false, why: "phone" };
  const voter = voterKey(token);
  const ipHash = hashIp(ip);
  const [{ mine, fromHere }] = (await db()`SELECT
      (SELECT count(*) FROM meet_reply WHERE slug = ${slug} AND voter = ${voter})::int AS mine,
      (SELECT count(*) FROM meet_reply WHERE slug = ${slug} AND ip_hash = ${ipHash} AND at > now() - interval '1 day')::int AS "fromHere"`) as { mine: number; fromHere: number }[];
  if (!mine && fromHere >= 25) return { ok: false, why: "slow" };
  await db()`INSERT INTO meet_reply (slug, voter, ip_hash, name, mohalla, answer, people, phone)
             VALUES (${slug}, ${voter}, ${ipHash}, ${name}, ${mohalla}, ${answer}, ${people}, ${phone})
             ON CONFLICT (slug, voter) DO UPDATE SET name = EXCLUDED.name, mohalla = EXCLUDED.mohalla, answer = EXCLUDED.answer,
               people = EXCLUDED.people, phone = EXCLUDED.phone, ip_hash = EXCLUDED.ip_hash, at = now(), removed_at = NULL`;
  return { ok: true };
}

/**
 * The organiser's key, checked against its fingerprint (MEET_HOST_KEY_HASH, the
 * hex SHA-256 of the key) so the key itself is stored nowhere but the link.
 */
export function hostOk(key: unknown): boolean {
  const want = process.env.MEET_HOST_KEY_HASH ?? "";
  if (!/^[0-9a-f]{64}$/.test(want) || typeof key !== "string" || key.length < 16) return false;
  const a = createHash("sha256").update(key).digest();
  return timingSafeEqual(a, Buffer.from(want, "hex"));
}

export async function setOnline(slug: string, url: string | null): Promise<void> {
  if (url) {
    await db()`INSERT INTO meet_online (slug, url) VALUES (${slug}, ${url})
               ON CONFLICT (slug) DO UPDATE SET url = EXCLUDED.url, at = now()`;
  } else {
    await db()`DELETE FROM meet_online WHERE slug = ${slug}`;
  }
}

export async function removeReply(slug: string, id: number): Promise<void> {
  await db()`UPDATE meet_reply SET removed_at = now() WHERE slug = ${slug} AND id = ${id} AND removed_at IS NULL`;
}
