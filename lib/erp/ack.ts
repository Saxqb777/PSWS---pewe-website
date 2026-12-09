import "server-only";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { OWNER_PHONE, fyOf, inr } from "./labels";
import { setSetting, setting } from "./web-check";
import { tellUser } from "./push";

/**
 * Acknowledgement: letters the committee approves, e-signs and stamps.
 *
 * Someone in the office makes a letter: a NEFT letter to the bank, with the
 * payees and their bank details, or any other letter. The approvers say yes
 * (or no, with a reason); once enough have said yes, the signatories sign it
 * with the signature each drew once in the office, and when enough have
 * signed, it carries the society's e-stamp and is ready to print or save as
 * a PDF. Who approves and who signs is set by the people named to keep these
 * rules (Afzal and Irfan to begin with); each letter keeps the rules it was
 * sent with.
 */

export type Post = "president" | "secretary" | "treasurer";
export const POSTS: { id: Post; en: string; mr: string }[] = [
  { id: "president", en: "President", mr: "अध्यक्ष" },
  { id: "secretary", en: "Secretary", mr: "सचिव" },
  { id: "treasurer", en: "Treasurer", mr: "खजिनदार" },
];
export const postName = (p: string) => POSTS.find((x) => x.id === p)?.en ?? p;

export interface AckRules {
  /** who approves a letter before it is signed */
  approvers: number[];
  /** how many of them must say yes */
  need_yes: number;
  /** who signs for each post */
  signers: Record<Post, number | null>;
  /** how many signatures make it complete (the bank's mandate: often any two of three) */
  need_signs: number;
  /** who may change these rules (the website owner always can) */
  keepers: number[];
}

const RULES_KEY = "ack_rules";
const NO_RULES: AckRules = { approvers: [], need_yes: 1, signers: { president: null, secretary: null, treasurer: null }, need_signs: 2, keepers: [] };

const ids = (v: unknown): number[] => (Array.isArray(v) ? v.map(Number).filter((n) => Number.isSafeInteger(n) && n > 0) : []);

export async function ackRules(): Promise<AckRules> {
  const raw = await setting(RULES_KEY);
  if (!raw) return NO_RULES;
  try {
    const r = JSON.parse(raw);
    const s = r.signers ?? {};
    const one = (v: unknown) => (Number.isSafeInteger(Number(v)) && Number(v) > 0 ? Number(v) : null);
    return {
      approvers: ids(r.approvers),
      need_yes: Math.max(1, Number(r.need_yes) || 1),
      signers: { president: one(s.president), secretary: one(s.secretary), treasurer: one(s.treasurer) },
      need_signs: Math.max(1, Number(r.need_signs) || 2),
      keepers: ids(r.keepers),
    };
  } catch {
    return NO_RULES;
  }
}

/** May this person change who approves and who signs? */
export const keepsRules = (u: User, r: AckRules) => u.phone === OWNER_PHONE || r.keepers.includes(u.id);

export async function saveAckRules(u: User, r: AckRules) {
  await setSetting(RULES_KEY, JSON.stringify(r), u.id);
  await logChange(u.id, "changed", "ack_rules", null, `Changed who approves and signs letters (${r.approvers.length} approvers, ${r.need_yes} needed; ${r.need_signs} signatures needed)`);
}

/* ================================================================== letters */

export interface Payee {
  name: string;
  bank: string;
  branch: string | null;
  account_no: string;
  ifsc: string;
  amount_paise: number;
}

export type LetterKind = "neft" | "letter";
export type LetterStatus = "waiting" | "approved" | "signed" | "declined" | "withdrawn";

export interface Mark {
  user_id: number;
  name: string;
  step: "approve" | "sign";
  vote: "yes" | "no";
  post: string | null;
  note: string | null;
  at: string;
}

export interface Letter {
  id: number;
  no: string;
  kind: LetterKind;
  letter_date: string;
  to_lines: string;
  subject: string;
  body: string | null;
  payees: Payee[];
  total_paise: number | null;
  approvers: number[];
  need_yes: number;
  signers: { post: Post; user_id: number }[];
  need_signs: number;
  status: LetterStatus;
  made_by: number | null;
  made_by_name: string | null;
  made_at: string;
  approved_at: string | null;
  signed_at: string | null;
  close_note: string | null;
  marks: Mark[];
}

const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

const toLetter = (r: Record<string, unknown>, marks: Mark[] = []): Letter => ({
  id: num(r.id),
  no: String(r.no),
  kind: r.kind as LetterKind,
  letter_date: String(r.letter_date),
  to_lines: String(r.to_lines),
  subject: String(r.subject),
  body: (r.body as string) ?? null,
  payees: ((r.payees as Payee[]) ?? []).map((p) => ({ ...p, amount_paise: num(p.amount_paise) })),
  total_paise: r.total_paise == null ? null : num(r.total_paise),
  approvers: ids(r.approvers),
  need_yes: num(r.need_yes),
  signers: ((r.signers as { post: Post; user_id: number }[]) ?? []).map((s) => ({ post: s.post, user_id: num(s.user_id) })),
  need_signs: num(r.need_signs),
  status: r.status as LetterStatus,
  made_by: r.made_by == null ? null : num(r.made_by),
  made_by_name: (r.made_by_name as string) ?? null,
  made_at: iso(r.made_at)!,
  approved_at: iso(r.approved_at),
  signed_at: iso(r.signed_at),
  close_note: (r.close_note as string) ?? null,
  marks,
});

const COLS = `l.id, l.no, l.kind, to_char(l.letter_date, 'YYYY-MM-DD') AS letter_date, l.to_lines, l.subject, l.body, l.payees, l.total_paise,
  l.approvers, l.need_yes, l.signers, l.need_signs, l.status, l.made_by, u.name AS made_by_name, l.made_at, l.approved_at, l.signed_at, l.close_note`;

export interface NewLetter {
  kind: LetterKind;
  letter_date: string;
  to_lines: string;
  subject: string;
  body: string | null;
  payees: Payee[];
}

/** The number on the letter: PSWS/NEFT/2026-27/001, one series a year for each kind. */
async function nextLetterNo(kind: LetterKind, date: string): Promise<string> {
  const fy = fyOf(date);
  const code = kind === "neft" ? "NEFT" : "LTR";
  const rows = await db()`
    INSERT INTO erp_counter (kind, fy, last_no) VALUES (${code}, ${fy}, 1)
    ON CONFLICT (kind, fy) DO UPDATE SET last_no = erp_counter.last_no + 1 RETURNING last_no`;
  return `PSWS/${code}/${fy}/${String(num(rows[0].last_no)).padStart(3, "0")}`;
}

/**
 * Make the letter and send it for approval, with today's rules. Whoever made
 * it does not approve their own letter. A problem comes back as words.
 */
export async function makeLetter(u: User, f: NewLetter): Promise<{ id: number } | { error: string }> {
  const r = await ackRules();
  const approvers = r.approvers.filter((id) => id !== u.id);
  if (!approvers.length)
    return { error: "No one is set to approve letters yet (or only you are). Ask Irfan or Afzal to choose the approvers under Who approves and signs." };
  const signers = POSTS.flatMap((p) => (r.signers[p.id] ? [{ post: p.id, user_id: r.signers[p.id]! }] : []));
  if (!signers.length) return { error: "No signatories are set yet. Ask Irfan or Afzal to choose them under Who approves and signs." };
  const need_yes = Math.min(r.need_yes, approvers.length);
  const need_signs = Math.min(r.need_signs, signers.length);
  const total = f.kind === "neft" ? f.payees.reduce((s, p) => s + p.amount_paise, 0) : null;
  const no = await nextLetterNo(f.kind, f.letter_date);
  const rows = await db()`
    INSERT INTO erp_letter (no, kind, letter_date, to_lines, subject, body, payees, total_paise, approvers, need_yes, signers, need_signs, made_by)
    VALUES (${no}, ${f.kind}, ${f.letter_date}::date, ${f.to_lines}, ${f.subject}, ${f.body},
            ${f.kind === "neft" ? JSON.stringify(f.payees) : null}::jsonb, ${total}, ${approvers}, ${need_yes},
            ${JSON.stringify(signers)}::jsonb, ${need_signs}, ${u.id})
    RETURNING id`;
  const id = num(rows[0].id);
  await logChange(u.id, "added", "letter", id, `Made ${no}: ${f.subject}${total ? `, ${inr(total)}` : ""}; sent for approval`);
  for (const a of approvers)
    tellUser(a, { title: "A letter to approve", body: `${no}: ${f.subject}${total ? ` (${inr(total)})` : ""}`, url: `/erp/ack/${id}`, tag: `letter-${id}` });
  return { id };
}

async function marksOf(letterId: number): Promise<Mark[]> {
  const rows = await db()`
    SELECT m.user_id, u.name, m.step, m.vote, m.post, m.note, m.at
    FROM erp_letter_mark m JOIN erp_user u ON u.id = m.user_id WHERE m.letter_id = ${letterId} ORDER BY m.at`;
  return rows.map((m) => ({
    user_id: num(m.user_id),
    name: String(m.name),
    step: m.step as Mark["step"],
    vote: m.vote as Mark["vote"],
    post: (m.post as string) ?? null,
    note: (m.note as string) ?? null,
    at: iso(m.at)!,
  }));
}

export async function getLetter(id: number): Promise<Letter | null> {
  const rows = await db().query(`SELECT ${COLS} FROM erp_letter l LEFT JOIN erp_user u ON u.id = l.made_by WHERE l.id = $1`, [id]);
  return rows[0] ? toLetter(rows[0], await marksOf(id)) : null;
}

/** The newest letters, each with its approvals and signatures. */
export async function letters(): Promise<Letter[]> {
  const rows = await db().query(`SELECT ${COLS} FROM erp_letter l LEFT JOIN erp_user u ON u.id = l.made_by ORDER BY l.made_at DESC LIMIT 200`);
  const marks = rows.length
    ? await db()`
        SELECT m.letter_id, m.user_id, u.name, m.step, m.vote, m.post, m.note, m.at
        FROM erp_letter_mark m JOIN erp_user u ON u.id = m.user_id
        WHERE m.letter_id = ANY (${rows.map((r) => num(r.id))}) ORDER BY m.at`
    : [];
  return rows.map((r) =>
    toLetter(
      r,
      marks
        .filter((m) => num(m.letter_id) === num(r.id))
        .map((m) => ({
          user_id: num(m.user_id),
          name: String(m.name),
          step: m.step as Mark["step"],
          vote: m.vote as Mark["vote"],
          post: (m.post as string) ?? null,
          note: (m.note as string) ?? null,
          at: iso(m.at)!,
        })),
    ),
  );
}

/** Letters waiting for this person: to approve, or to sign. */
export async function lettersForMe(userId: number): Promise<number> {
  try {
    const rows = await db()`
      SELECT count(*) AS n FROM erp_letter l
      WHERE (l.status = 'waiting' AND ${userId} = ANY (l.approvers)
             AND NOT EXISTS (SELECT 1 FROM erp_letter_mark m WHERE m.letter_id = l.id AND m.user_id = ${userId} AND m.step = 'approve'))
         OR (l.status = 'approved' AND l.signers @> ${JSON.stringify([{ user_id: userId }])}::jsonb
             AND NOT EXISTS (SELECT 1 FROM erp_letter_mark m WHERE m.letter_id = l.id AND m.user_id = ${userId} AND m.step = 'sign'))`;
    return num(rows[0].n);
  } catch {
    return 0;
  }
}

/** An approver's yes or no. Enough yeses approve it; a no sends it back to whoever made it. */
export async function approveLetter(u: User, id: number, vote: "yes" | "no", note: string | null): Promise<string | null> {
  const l = await getLetter(id);
  if (!l || l.status !== "waiting") return "This letter is not waiting for approval any more.";
  if (!l.approvers.includes(u.id)) return "You are not one of the approvers of this letter.";
  if (l.marks.some((m) => m.step === "approve" && m.user_id === u.id)) return "You have already answered.";
  if (vote === "no" && !note) return "Write why, so the letter can be put right.";
  await db()`INSERT INTO erp_letter_mark (letter_id, user_id, step, vote, note) VALUES (${id}, ${u.id}, 'approve', ${vote}, ${note}) ON CONFLICT DO NOTHING`;
  if (vote === "no") {
    await db()`UPDATE erp_letter SET status = 'declined', closed_at = now(), close_note = ${note} WHERE id = ${id} AND status = 'waiting'`;
    await logChange(u.id, "decided", "letter", id, `Did not approve ${l.no}: ${note}`);
    if (l.made_by) tellUser(l.made_by, { title: "A letter was not approved", body: `${l.no}: ${note}`, url: `/erp/ack/${id}`, tag: `letter-${id}` });
    return null;
  }
  const yes = l.marks.filter((m) => m.step === "approve" && m.vote === "yes").length + 1;
  await logChange(u.id, "decided", "letter", id, `Approved ${l.no}`);
  if (yes >= l.need_yes) {
    const done = await db()`UPDATE erp_letter SET status = 'approved', approved_at = now() WHERE id = ${id} AND status = 'waiting' RETURNING id`;
    if (done[0])
      for (const s of l.signers)
        tellUser(s.user_id, { title: "A letter to sign", body: `${l.no}: ${l.subject}`, url: `/erp/ack/${id}`, tag: `letter-${id}` });
  }
  return null;
}

/** A signatory signs, with the signature they drew. Enough signatures and the e-stamp goes on. */
export async function signLetter(u: User, id: number): Promise<string | null> {
  const l = await getLetter(id);
  if (!l || l.status !== "approved") return "This letter is not waiting for signatures.";
  const mine = l.signers.find((s) => s.user_id === u.id);
  if (!mine) return "You are not a signatory of this letter.";
  if (l.marks.some((m) => m.step === "sign" && m.user_id === u.id)) return "You have already signed.";
  if (!(await hasSignature(u.id))) return "Draw your signature first.";
  // the signature as it is now goes onto the letter: drawing it again later does not change signed letters
  await db()`
    INSERT INTO erp_letter_mark (letter_id, user_id, step, vote, post, sig)
    SELECT ${id}, ${u.id}, 'sign', 'yes', ${mine.post}, s.png FROM erp_signature s WHERE s.user_id = ${u.id}
    ON CONFLICT DO NOTHING`;
  const signs = l.marks.filter((m) => m.step === "sign").length + 1;
  await logChange(u.id, "decided", "letter", id, `E-signed ${l.no} as ${postName(mine.post)}`);
  if (signs >= l.need_signs) {
    await db()`UPDATE erp_letter SET status = 'signed', signed_at = now() WHERE id = ${id} AND status = 'approved'`;
    if (l.made_by) tellUser(l.made_by, { title: "Letter signed and stamped", body: `${l.no} is ready to print.`, url: `/erp/ack/${id}`, tag: `letter-${id}` });
  }
  return null;
}

/** Whoever made it takes it back, before it is signed. */
export async function withdrawLetter(u: User, id: number): Promise<string | null> {
  const rows = await db()`
    UPDATE erp_letter SET status = 'withdrawn', closed_at = now() WHERE id = ${id} AND made_by = ${u.id} AND status IN ('waiting', 'approved')
    RETURNING no`;
  if (!rows[0]) return "Only whoever made it can take it back, and only before it is signed.";
  await logChange(u.id, "cancelled", "letter", id, `Took back ${rows[0].no}`);
  return null;
}

/** Payees from earlier NEFT letters, newest first, one for each account: so a monthly list is not typed again. */
export async function savedPayees(): Promise<Payee[]> {
  const rows = await db()`
    SELECT DISTINCT ON (p->>'account_no', p->>'ifsc') p AS payee, l.made_at
    FROM erp_letter l, jsonb_array_elements(coalesce(l.payees, '[]'::jsonb)) p
    WHERE l.kind = 'neft' AND l.status <> 'withdrawn'
    ORDER BY p->>'account_no', p->>'ifsc', l.made_at DESC`;
  return rows
    .sort((a, b) => Date.parse(b.made_at as string) - Date.parse(a.made_at as string))
    .slice(0, 200)
    .map((r) => {
      const p = r.payee as Payee;
      return { ...p, amount_paise: num(p.amount_paise) };
    });
}

/** The signature on a signed letter, as it was when they signed. */
export async function letterSignature(letterId: number, userId: number): Promise<Buffer | null> {
  const rows = await db()`SELECT sig FROM erp_letter_mark WHERE letter_id = ${letterId} AND user_id = ${userId} AND step = 'sign' AND sig IS NOT NULL`;
  return rows[0] ? Buffer.from(rows[0].sig as Uint8Array) : null;
}

/* ================================================================== signatures */

export async function hasSignature(userId: number): Promise<boolean> {
  const rows = await db()`SELECT 1 FROM erp_signature WHERE user_id = ${userId}`;
  return !!rows[0];
}

export async function signaturePng(userId: number): Promise<Buffer | null> {
  const rows = await db()`SELECT png FROM erp_signature WHERE user_id = ${userId}`;
  return rows[0] ? Buffer.from(rows[0].png as Uint8Array) : null;
}

/** A drawn signature, as the PNG the drawing pad made. */
export async function saveSignature(u: User, dataUrl: string): Promise<string | null> {
  const m = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) return "Draw your signature in the box.";
  const bytes = Buffer.from(m[1], "base64");
  // a PNG starts with these eight bytes; a drawn signature is small
  if (bytes.length < 200 || bytes.length > 300_000 || bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") return "Draw your signature in the box.";
  await db()`
    INSERT INTO erp_signature (user_id, png, updated_at) VALUES (${u.id}, ${bytes}, now())
    ON CONFLICT (user_id) DO UPDATE SET png = EXCLUDED.png, updated_at = now()`;
  await logChange(u.id, "changed", "signature", u.id, "Drew their signature for letters");
  return null;
}

/** The office people, to choose approvers and signatories from. */
export async function officePeople(): Promise<{ id: number; name: string; post: string | null }[]> {
  const rows = await db()`SELECT id, name, post FROM erp_user WHERE active AND role IN ('admin', 'editor', 'viewer') AND phone <> ${OWNER_PHONE} ORDER BY name`;
  return rows.map((r) => ({ id: num(r.id), name: String(r.name), post: (r.post as string) ?? null }));
}
