import "server-only";
import { createHash, randomBytes, randomInt, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { db, logChange, num } from "./db";
import { tellCommittee } from "./push";
import type { User } from "./auth";
import { cardInMarathi } from "./card-marathi";
import { socialList, type Social } from "@/lib/socials";

/**
 * PSWS business cards, for Pewe's people only. Anyone asks from the Card
 * page; a committee member checks they are from Pewe and makes the card. A
 * made card has its own link (/card/CODE): the person shares it, saves it as
 * a picture or prints it. Nothing shows anywhere until it is made, and a
 * card the office takes down stops opening.
 */

export interface CardFields {
  name: string;
  name_mr: string | null;
  title: string | null;
  title_mr: string | null;
  business: string | null;
  /** the company or shop in Marathi */
  business_mr: string | null;
  /** one or more social media handles */
  socials: Social[];
  phone: string;
  whatsapp: string | null;
  email: string | null;
  wadi: string | null;
  city: string | null;
  /** for the office only: whose family, to check they are from Pewe */
  note: string | null;
}

export interface Card extends CardFields {
  id: number;
  code: string | null;
  status: "waiting" | "made" | "declined" | "removed";
  created_at: string;
  decided_at: string | null;
  decided_by_name: string | null;
  /** the owner has a PIN to change the card with (the PIN itself is never read back) */
  has_pin: boolean;
}

/** What the owner may change on their own card: everything but the name and the mobile number. */
export type CardEdit = Pick<CardFields, "title" | "title_mr" | "business" | "business_mr" | "socials" | "whatsapp" | "email" | "wadi" | "city">;

/** What the office's "Give a PIN" button gets back: the new PIN, shown once. */
export type CardPinState = { error?: string; pin?: string } | null;

// no 0/O or 1/I/L: a link read out over the phone still works
const LETTERS = "abcdefghjkmnpqrstuvwxyz23456789";

const toCard = (r: Record<string, unknown>): Card => ({
  id: num(r.id),
  code: (r.code as string) ?? null,
  name: String(r.name),
  name_mr: (r.name_mr as string) ?? null,
  title: (r.title as string) ?? null,
  title_mr: (r.title_mr as string) ?? null,
  business: (r.business as string) ?? null,
  business_mr: (r.business_mr as string) ?? null,
  socials: socialList(r.socials),
  phone: String(r.phone),
  whatsapp: (r.whatsapp as string) ?? null,
  email: (r.email as string) ?? null,
  wadi: r.wadi ? String(r.wadi) : null,
  city: (r.city as string) ?? null,
  note: (r.note as string) ?? null,
  status: r.status as Card["status"],
  created_at: new Date(r.created_at as string).toISOString(),
  decided_at: r.decided_at ? new Date(r.decided_at as string).toISOString() : null,
  decided_by_name: (r.decided_by_name as string) ?? null,
  has_pin: r.has_pin === true,
});

const COLS = `c.id, c.code, c.name, c.name_mr, c.title, c.title_mr, c.business, c.business_mr, c.socials, c.phone, c.whatsapp, c.email, c.wadi, c.city, c.note,
  c.status, c.created_at, c.decided_at, u.name AS decided_by_name, (c.pin_hash IS NOT NULL) AS has_pin`;

/* ------------------------------------------------------------ the owner's PIN */

// kept the way the office keeps passwords: only a scrypt hash, never the PIN
const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number, opts: object) => Promise<Buffer>;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

/** The owner's pass to change their card: a random token in a cookie only the server reads. */
export const CARD_EDIT_COOKIE = "pewe_card_edit";

const PIN_TRIES = 5;
const EDIT_MINUTES = 30;

/** Exactly four digits, or null. */
export const readPin = (raw: unknown): string | null => {
  const s = String(raw ?? "").trim();
  return /^[0-9]{4}$/.test(s) ? s : null;
};

async function hashPin(pin: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(pin, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${key.toString("base64")}`;
}

async function pinMatches(pin: string, stored: string): Promise<boolean> {
  const [algo, n, r, p, salt, key] = stored.split("$");
  if (algo !== "scrypt" || !salt || !key) return false;
  const want = Buffer.from(key, "base64");
  const got = await scrypt(pin, Buffer.from(salt, "base64"), want.length, { N: Number(n), r: Number(r), p: Number(p) });
  return got.length === want.length && timingSafeEqual(got, want);
}

/** Up to five a day from one connection. */
export async function askedTooMuch(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const r = await db()`SELECT count(*) AS n FROM erp_card WHERE ip_hash = ${ip} AND created_at > now() - interval '1 day'`;
  return num(r[0].n) >= 5;
}

/**
 * One card for one mobile: while a card for the number is made or waiting,
 * asking again adds nothing (null). Asked again after a "no", it goes in.
 */
export async function askForCard(f: CardFields, ip: string | null, pin: string): Promise<number | null> {
  const digits = f.phone.replace(/\D/g, "");
  const pinHash = await hashPin(pin);
  const rows = await db()`
    INSERT INTO erp_card (name, name_mr, title, title_mr, business, business_mr, socials, phone, whatsapp, email, wadi, city, note, ip_hash, pin_hash)
    SELECT ${f.name}, ${f.name_mr}, ${f.title}, ${f.title_mr}, ${f.business}, ${f.business_mr}, ${f.socials.length ? JSON.stringify(f.socials) : null}::jsonb,
           ${f.phone}, ${f.whatsapp}, ${f.email}, ${f.wadi}, ${f.city}, ${f.note}, ${ip}, ${pinHash}
    WHERE NOT EXISTS (
      SELECT 1 FROM erp_card WHERE regexp_replace(phone, '[^0-9]', '', 'g') = ${digits} AND status IN ('waiting', 'made')
    )
    RETURNING id`;
  if (!rows[0]) return null;
  tellCommittee({ title: "A PSWS business card to make", body: `${f.name}: check they are from Pewe, then make the card.`, url: "/erp/cards", tag: "card" });
  return num(rows[0].id);
}

export async function cardsForOffice(): Promise<Card[]> {
  const rows = await db().query(
    `SELECT ${COLS} FROM erp_card c LEFT JOIN erp_user u ON u.id = c.decided_by
      WHERE c.status IN ('waiting', 'made') ORDER BY (c.status = 'waiting') DESC, coalesce(c.decided_at, c.created_at) DESC LIMIT 300`,
  );
  return rows.map(toCard);
}

export async function cardsWaitingCount(): Promise<number> {
  try {
    const r = await db()`SELECT count(*) AS n FROM erp_card WHERE status = 'waiting'`;
    return num(r[0].n);
  } catch {
    return 0;
  }
}

/**
 * The Marathi side, written from the English for whoever did not type it:
 * only the boxes left empty are filled. Run after the form has answered.
 */
export async function fillMarathi(id: number): Promise<void> {
  const rows = await db()`SELECT name, name_mr, title, title_mr, business, business_mr FROM erp_card WHERE id = ${id}`;
  const c = rows[0];
  if (!c) return;
  // a Marathi box typed in English letters counts as empty
  const have = { name: inMarathi(c.name_mr as string | null), title: inMarathi(c.title_mr as string | null), business: inMarathi(c.business_mr as string | null) };
  if (have.name && (have.title || !c.title) && (have.business || !c.business)) return;
  const mr = await cardInMarathi({ name: String(c.name), title: (c.title as string) ?? null, business: (c.business as string) ?? null });
  if (!mr) return;
  const cut = (v: string | null) => inMarathi(v ? v.trim().slice(0, 60) || null : null);
  await db()`
    UPDATE erp_card SET name_mr = ${have.name ?? cut(mr.name_mr) ?? c.name_mr},
           title_mr = ${have.title ?? (c.title ? cut(mr.title_mr) : null) ?? c.title_mr},
           business_mr = ${have.business ?? (c.business ? cut(mr.business_mr) : null) ?? c.business_mr}
    WHERE id = ${id}`;
}

/** The text only when it has Marathi letters in it; English typed into a Marathi box is no Marathi side. */
export const inMarathi = (v: string | null | undefined): string | null => (v && /[\u0900-\u097F]/.test(v) ? v : null);

/** Make the card (its link is born), say no, or take a made card down. Null when someone else already did. */
export async function decideCard(
  u: User,
  id: number,
  to: "made" | "declined" | "removed",
  note: string | null,
  marathi: { name_mr: string | null; title_mr: string | null; business_mr: string | null } | null = null,
): Promise<Card | null> {
  // the committee's own corrections to the Marathi side, kept as the card is made
  if (to === "made" && marathi)
    await db()`
      UPDATE erp_card SET name_mr = coalesce(${marathi.name_mr}, name_mr), title_mr = coalesce(${marathi.title_mr}, title_mr),
             business_mr = coalesce(${marathi.business_mr}, business_mr)
      WHERE id = ${id} AND status = 'waiting'`;
  const code = to === "made" ? Array.from(randomBytes(8), (b) => LETTERS[b % LETTERS.length]).join("") : null;
  const rows = await db()`
    UPDATE erp_card SET status = ${to}, code = coalesce(code, ${code}), decided_at = now(), decided_by = ${u.id}, decision_note = ${note}
    WHERE id = ${id} AND (status = 'waiting' OR (status = 'made' AND ${to} = 'removed'))
    RETURNING id`;
  if (!rows[0]) return null;
  const done = await db().query(`SELECT ${COLS} FROM erp_card c LEFT JOIN erp_user u ON u.id = c.decided_by WHERE c.id = $1`, [id]);
  const card = toCard(done[0]);
  await logChange(u.id, "decided", "card", id, to === "made" ? `Made a PSWS business card: ${card.name}` : to === "removed" ? `Took down the business card of ${card.name}` : `Did not make a business card: ${card.name}`);
  return card;
}

/** A made card, by its link. */
export async function cardByCode(code: string): Promise<Card | null> {
  if (!/^[a-z0-9]{8}$/.test(code)) return null;
  const rows = await db().query(`SELECT ${COLS} FROM erp_card c LEFT JOIN erp_user u ON u.id = c.decided_by WHERE c.code = $1 AND c.status = 'made'`, [code]);
  return rows[0] ? toCard(rows[0]) : null;
}

/* ------------------------------------------------------------ the owner changes their own card */

/**
 * The mobile number and the PIN, checked. Right: a pass for 30 minutes (only
 * its hash is kept) to put in the owner's cookie. Anything else is null, and
 * the caller says the same words whatever was wrong: no card for the number,
 * no PIN yet, a wrong PIN, or a card closed after five wrong tries.
 */
export async function openCardEdit(phoneDigits: string, pin: string): Promise<{ token: string; expires: Date } | null> {
  const found = await db()`
    SELECT id FROM erp_card
    WHERE regexp_replace(phone, '[^0-9]', '', 'g') = ${phoneDigits} AND status = 'made' AND pin_hash IS NOT NULL
    ORDER BY decided_at DESC NULLS LAST LIMIT 1`;
  // each try is counted before the PIN is looked at, so many tries sent together cannot get past five
  const rows = found[0]
    ? await db()`
        UPDATE erp_card SET
          pin_fails = CASE WHEN pin_fails + 1 >= ${PIN_TRIES} THEN 0 ELSE pin_fails + 1 END,
          pin_locked_until = CASE WHEN pin_fails + 1 >= ${PIN_TRIES} THEN now() + interval '1 hour' ELSE NULL END
        WHERE id = ${found[0].id} AND (pin_locked_until IS NULL OR pin_locked_until <= now())
        RETURNING id, pin_hash`
    : [];
  const c = rows[0];
  if (!c) {
    // the same work as a real check, so the wait does not tell whether the number has a card
    await pinMatches(pin, `scrypt$16384$8$1$${"A".repeat(24)}$${"A".repeat(88)}`).catch(() => false);
    return null;
  }
  if (!(await pinMatches(pin, String(c.pin_hash)).catch(() => false))) return null;
  const token = randomBytes(32).toString("base64url");
  await db().query(
    `UPDATE erp_card SET pin_fails = 0, pin_locked_until = NULL, edit_token_hash = $1, edit_token_until = now() + interval '${EDIT_MINUTES} minutes' WHERE id = $2`,
    [sha(token), num(c.id)],
  );
  return { token, expires: new Date(Date.now() + EDIT_MINUTES * 60_000) };
}

/** The card a pass opens, while the pass lasts. Only a made card. */
export async function cardForEdit(token: string | null | undefined): Promise<Card | null> {
  if (!token || !/^[\w-]{40,60}$/.test(token)) return null;
  const rows = await db().query(
    `SELECT ${COLS} FROM erp_card c LEFT JOIN erp_user u ON u.id = c.decided_by
      WHERE c.edit_token_hash = $1 AND c.edit_token_until > now() AND c.status = 'made'`,
    [sha(token)],
  );
  return rows[0] ? toCard(rows[0]) : null;
}

/**
 * The owner's changes, written straight to the card. The work or the place
 * changed and its Marathi left as it was: that Marathi is emptied, to be
 * written again from the new English (fillMarathi, after the form answers).
 * Null when the pass has run out or the card is no longer up.
 */
export async function saveCardEdit(token: string, f: CardEdit, newPin: string | null): Promise<{ id: number; code: string | null } | null> {
  const was = await cardForEdit(token);
  if (!was) return null;
  const marathi = (now: string | null, before: string | null, typed: string | null, beforeMr: string | null) => {
    if (!now) return null;
    if (typed && typed !== beforeMr) return typed;
    return now === before ? beforeMr : null;
  };
  const titleMr = marathi(f.title, was.title, f.title_mr, was.title_mr);
  const businessMr = marathi(f.business, was.business, f.business_mr, was.business_mr);
  const pinHash = newPin ? await hashPin(newPin) : null;
  const rows = await db()`
    UPDATE erp_card SET title = ${f.title}, title_mr = ${titleMr}, business = ${f.business}, business_mr = ${businessMr},
           socials = ${f.socials.length ? JSON.stringify(f.socials) : null}::jsonb, whatsapp = ${f.whatsapp && f.whatsapp !== was.phone ? f.whatsapp : null}, email = ${f.email},
           wadi = ${f.wadi}, city = ${f.city}, pin_hash = coalesce(${pinHash}, pin_hash), edited_at = now()
    WHERE id = ${was.id} AND edit_token_hash = ${sha(token)} AND edit_token_until > now() AND status = 'made'
    RETURNING id, code`;
  return rows[0] ? { id: num(rows[0].id), code: (rows[0].code as string) ?? null } : null;
}

/** The office gives a made card a fresh PIN, to send to its owner. The PIN is handed back once and never kept or logged. */
export async function newCardPin(u: User, id: number): Promise<{ pin: string; name: string } | null> {
  const pin = String(randomInt(0, 10000)).padStart(4, "0");
  const hash = await hashPin(pin);
  // a fresh PIN opens a closed card again, and ends any pass the old PIN gave
  const rows = await db()`
    UPDATE erp_card SET pin_hash = ${hash}, pin_fails = 0, pin_locked_until = NULL, edit_token_hash = NULL, edit_token_until = NULL
    WHERE id = ${id} AND status = 'made'
    RETURNING name`;
  if (!rows[0]) return null;
  const name = String(rows[0].name);
  await logChange(u.id, "changed", "card", id, `Gave a new PIN for the business card of ${name}`);
  return { pin, name };
}
