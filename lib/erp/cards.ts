import "server-only";
import { randomBytes } from "node:crypto";
import { db, logChange, num } from "./db";
import { tellCommittee } from "./push";
import type { User } from "./auth";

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
  phone: string;
  whatsapp: string | null;
  email: string | null;
  wadi: string;
  city: string | null;
  /** for the office only: whose family, to check they are from Pewe */
  note: string | null;
}

export interface Card extends CardFields {
  id: number;
  code: string | null;
  status: "waiting" | "made" | "declined" | "removed";
  created_at: string;
  decided_by_name: string | null;
}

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
  phone: String(r.phone),
  whatsapp: (r.whatsapp as string) ?? null,
  email: (r.email as string) ?? null,
  wadi: String(r.wadi),
  city: (r.city as string) ?? null,
  note: (r.note as string) ?? null,
  status: r.status as Card["status"],
  created_at: new Date(r.created_at as string).toISOString(),
  decided_by_name: (r.decided_by_name as string) ?? null,
});

const COLS = `c.id, c.code, c.name, c.name_mr, c.title, c.title_mr, c.business, c.phone, c.whatsapp, c.email, c.wadi, c.city, c.note,
  c.status, c.created_at, u.name AS decided_by_name`;

/** Up to five a day from one connection. */
export async function askedTooMuch(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const r = await db()`SELECT count(*) AS n FROM erp_card WHERE ip_hash = ${ip} AND created_at > now() - interval '1 day'`;
  return num(r[0].n) >= 5;
}

export async function askForCard(f: CardFields, ip: string | null): Promise<number> {
  const rows = await db()`
    INSERT INTO erp_card (name, name_mr, title, title_mr, business, phone, whatsapp, email, wadi, city, note, ip_hash)
    VALUES (${f.name}, ${f.name_mr}, ${f.title}, ${f.title_mr}, ${f.business}, ${f.phone}, ${f.whatsapp}, ${f.email}, ${f.wadi}, ${f.city}, ${f.note}, ${ip})
    RETURNING id`;
  tellCommittee({ title: "A PSWS business card to make", body: `${f.name}: check they are from Pewe, then make the card.`, url: "/erp/cards", tag: "card" });
  return num(rows[0].id);
}

export async function cardsForOffice(): Promise<Card[]> {
  const rows = await db().query(
    `SELECT ${COLS} FROM erp_card c LEFT JOIN erp_user u ON u.id = c.decided_by
      WHERE c.status IN ('waiting', 'made') ORDER BY (c.status = 'waiting') DESC, c.created_at DESC LIMIT 300`,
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

/** Make the card (its link is born), say no, or take a made card down. Null when someone else already did. */
export async function decideCard(u: User, id: number, to: "made" | "declined" | "removed", note: string | null): Promise<Card | null> {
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
