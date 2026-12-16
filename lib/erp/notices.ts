import "server-only";
import { cache } from "react";
import { db } from "./db";
import { livePosts } from "./board";
import type { User } from "./auth";
import { logChange } from "./db";
import { tellPewe } from "./push";
import type { Lang } from "@/lib/lang";
import { isOpenKind } from "@/lib/board";

const FROM_PSWS: Record<Lang, { urgent: string; message: string }> = {
  en: { urgent: "Urgent: from PSWS", message: "From PSWS" },
  hn: { urgent: "Zaroori: PSWS se", message: "PSWS se" },
  hi: { urgent: "ज़रूरी: PSWS से", message: "PSWS से" },
  mr: { urgent: "तातडीचे: PSWS कडून", message: "PSWS कडून" },
  ur: { urgent: "ضروری: PSWS سے", message: "PSWS سے" },
  ar: { urgent: "عاجل: من PSWS", message: "من PSWS" },
};

/**
 * What the website calls out: the office's own message (an urgent one
 * flashes in red on every page until its last day), deaths of the last
 * three days, and the newest posts. The bell lists them; the newest one the
 * reader has not seen slides in for five seconds when a page opens.
 */

export interface Highlight {
  id: string;
  /** "locked": members' notices, for anyone not signed in; the text is how many */
  kind: "urgent" | "message" | "death" | "post" | "locked";
  text: string;
  href: string;
}

export interface SiteMessage {
  text: string;
  urgent: boolean;
  /** last day it shows, YYYY-MM-DD */
  until: string;
  at: string;
}

const today = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** The office's message while it is up. Read once for a page (the flash and the bell both ask). */
export const siteMessage = cache(readSiteMessage);
async function readSiteMessage(): Promise<SiteMessage | null> {
  try {
    const rows = await db()`SELECT value FROM erp_setting WHERE key = 'site_message'`;
    const m = rows[0]?.value ? (JSON.parse(String(rows[0].value)) as SiteMessage) : null;
    return m && m.until >= today() ? m : null;
  } catch {
    return null;
  }
}

export async function saveSiteMessage(u: User, m: SiteMessage | null): Promise<void> {
  const value = m ? JSON.stringify(m) : null;
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES ('site_message', ${value}, now(), ${u.id})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  // a new message from the Society: told on every phone that turned notifications on
  if (m) tellPewe("village", (lang) => ({ title: m.urgent ? FROM_PSWS[lang].urgent : FROM_PSWS[lang].message, body: m.text, url: "/", tag: `msg-${m.at}` }));
  await logChange(u.id, "changed", "site_message", null, m ? `Website message${m.urgent ? " (urgent)" : ""}: "${m.text}" until ${m.until}` : "Took the website message down");
}

/**
 * For the bell and the five-second message. Never fails a page. `member`: a
 * member signed in sees every notice; anyone else the open ones, and how many
 * more are new, never what they say.
 */
export async function siteHighlights(member: boolean): Promise<Highlight[]> {
  try {
    const [msg, all] = await Promise.all([siteMessage(), livePosts()]);
    const posts = member ? all : all.filter((p) => isOpenKind(p.kind));
    const out: Highlight[] = [];
    // the office's message is on the front page's live line
    if (msg) out.push({ id: `msg-${msg.at}`, kind: msg.urgent ? "urgent" : "message", text: msg.text, href: "/#live" });
    const recent = new Date(Date.now() - 3 * 86400000).toISOString();
    const fresh = posts
      .filter((p) => p.kind !== "directory" && (p.decided_at ?? "") >= recent)
      .sort((a, b) => (b.decided_at ?? "").localeCompare(a.decided_at ?? ""));
    // a death is told without the name (the text is left empty and the bell says it in the reader's language); the notice is on the board
    for (const p of fresh.filter((x) => x.kind === "death")) out.push({ id: `post-${p.id}`, kind: "death", text: "", href: `/board#post-${p.id}` });
    // each opens its own post on the board
    for (const p of fresh.filter((x) => x.kind !== "death").slice(0, 5)) out.push({ id: `post-${p.id}`, kind: "post", text: p.title, href: `/board#post-${p.id}` });
    if (!member) {
      const locked = all.filter((p) => !isOpenKind(p.kind) && (p.decided_at ?? "") >= recent).map((p) => p.id);
      // new again on this phone when another one goes up
      if (locked.length) out.push({ id: `locked-${Math.max(...locked)}-${locked.length}`, kind: "locked", text: String(locked.length), href: "/board" });
    }
    return out;
  } catch {
    return [];
  }
}
