import "server-only";
import { db, logChange } from "./db";
import type { User } from "./auth";
import { tellPewe } from "./push";
import type { Lang } from "@/lib/lang";

/**
 * The office's own flashes on the front page (table pewe_flash): a line or
 * two, up until an hour the office picks. Urgent ones can also go to the
 * phones that turned notifications on; news and notices never do.
 */

export type OfficeFlashKind = "urgent" | "news" | "notice";
export const OFFICE_FLASH_KINDS: OfficeFlashKind[] = ["urgent", "notice", "news"];

export interface OfficeFlash {
  id: number;
  kind: OfficeFlashKind;
  text: string;
  href: string | null;
  starts_at: string;
  ends_at: string;
  pushed: boolean;
}

/** Up now: started, not ended, not taken down. Newest first. Never fails a page (an empty list when the table cannot be read). */
export async function liveFlashes(): Promise<OfficeFlash[]> {
  try {
    return await readLive();
  } catch {
    return [];
  }
}

async function readLive(): Promise<OfficeFlash[]> {
  const rows = await db()`
    SELECT id, kind, text, href, starts_at, ends_at, pushed FROM pewe_flash
    WHERE removed_at IS NULL AND starts_at <= now() AND ends_at > now()
    ORDER BY starts_at DESC LIMIT 12`;
  return rows.map((r) => ({
    id: Number(r.id),
    kind: r.kind as OfficeFlashKind,
    text: String(r.text),
    href: r.href ? String(r.href) : null,
    starts_at: new Date(r.starts_at as string).toISOString(),
    ends_at: new Date(r.ends_at as string).toISOString(),
    pushed: Boolean(r.pushed),
  }));
}

/** A link on a flash may only go to a page of this website. */
export function flashHref(s: string | null | undefined): string | null {
  const v = (s ?? "").trim();
  return /^\/[a-z0-9\-/#?=&]*$/i.test(v) && !v.startsWith("//") && v.length <= 120 ? v : null;
}

const URGENT: Record<Lang, string> = {
  en: "Urgent: from PSWS",
  hn: "Zaroori: PSWS se",
  hi: "ज़रूरी: PSWS से",
  mr: "तातडीचे: PSWS कडून",
  ur: "ضروری: PSWS سے",
  ar: "عاجل: من PSWS",
};

export async function addFlash(u: User, f: { kind: OfficeFlashKind; text: string; href: string | null; hours: number; push: boolean }): Promise<number> {
  const push = f.kind === "urgent" && f.push;
  const rows = await db()`
    INSERT INTO pewe_flash (kind, text, href, ends_at, pushed, created_by)
    VALUES (${f.kind}, ${f.text}, ${f.href}, now() + make_interval(hours => ${f.hours}), ${push}, ${u.id})
    RETURNING id`;
  const id = Number(rows[0].id);
  if (push) tellPewe("village", (lang) => ({ title: URGENT[lang], body: f.text, url: f.href ?? "/", tag: `flash-${id}` }));
  await logChange(u.id, "added", "pewe_flash", id, `Front page flash (${f.kind}) for ${f.hours} h: "${f.text}"${push ? ", sent to phones" : ""}`);
  return id;
}

export async function removeFlash(u: User, id: number): Promise<void> {
  const rows = await db()`
    UPDATE pewe_flash SET removed_at = now(), removed_by = ${u.id}
    WHERE id = ${id} AND removed_at IS NULL RETURNING text`;
  if (rows.length) await logChange(u.id, "cancelled", "pewe_flash", id, `Took the front page flash down: "${String(rows[0].text)}"`);
}
