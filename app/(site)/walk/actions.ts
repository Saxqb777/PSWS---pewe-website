"use server";

import { headers } from "next/headers";
import { ipHash } from "@/lib/erp/enquiry";
import {
  cleanCode,
  cleanName,
  groupBoard,
  groupName,
  joinGroup,
  leaveGroup,
  myGroups,
  newGroup,
  newWalker,
  renameWalker,
  shareDays,
  type Period,
} from "@/lib/erp/walk";

/**
 * Walking groups from the Walk page, no login: the phone holds its own
 * secret (token) and sends it with each call. Every answer is small: a name,
 * a code, a board. Errors come back as a word the page turns into text.
 */

type Fail = { error: "name" | "code" | "busy" | "nobody" | "nogroup" | "full" | "toomany" | "down" };
const down = (): Fail => ({ error: "down" });

export async function startWalking(name: unknown, groupOrCode: { make?: unknown; join?: unknown }): Promise<{ token: string; code: string; group: string } | Fail> {
  try {
    const n = cleanName(name);
    if (!n) return { error: "name" };
    const make = groupOrCode.make !== undefined ? cleanName(groupOrCode.make, 50) : null;
    const join = groupOrCode.join !== undefined ? cleanCode(groupOrCode.join) : null;
    if (groupOrCode.make !== undefined && !make) return { error: "name" };
    if (groupOrCode.join !== undefined && !join) return { error: "code" };
    if (join && !(await groupName(join))) return { error: "nogroup" };
    const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
    const w = await newWalker(n, ip);
    if ("error" in w) return w;
    if (make) {
      const g = await newGroup(w.token, make);
      if ("error" in g) return g;
      return { token: w.token, code: g.code, group: make };
    }
    const j = await joinGroup(w.token, join!);
    if ("error" in j) return j;
    return { token: w.token, code: join!, group: j.name };
  } catch {
    return down();
  }
}

export async function makeGroup(token: unknown, name: unknown): Promise<{ code: string } | Fail> {
  try {
    const n = cleanName(name, 50);
    if (!n) return { error: "name" };
    return await newGroup(token, n);
  } catch {
    return down();
  }
}

export async function joinByCode(token: unknown, code: unknown): Promise<{ ok: true; name: string } | Fail> {
  try {
    const c = cleanCode(code);
    if (!c) return { error: "code" };
    return await joinGroup(token, c);
  } catch {
    return down();
  }
}

export async function lookGroup(code: unknown): Promise<string | null> {
  const c = cleanCode(code);
  if (!c) return null;
  return groupName(c).catch(() => null);
}

export async function leave(token: unknown, code: unknown): Promise<void> {
  const c = cleanCode(code);
  if (c) await leaveGroup(token, c).catch(() => undefined);
}

export async function mine(token: unknown) {
  return myGroups(token).catch(() => null);
}

export async function rename(token: unknown, name: unknown): Promise<boolean> {
  const n = cleanName(name);
  return n ? renameWalker(token, n).catch(() => false) : false;
}

export async function share(token: unknown, days: unknown): Promise<boolean> {
  if (!days || typeof days !== "object") return false;
  return shareDays(token, days as Record<string, number>).catch(() => false);
}

const PERIODS: Period[] = ["day", "week", "month", "year"];

export async function board(token: unknown, code: unknown, period: unknown, anchor: unknown) {
  const c = cleanCode(code);
  const p = PERIODS.includes(period as Period) ? (period as Period) : "week";
  const a = typeof anchor === "string" && /^\d{4}-\d{2}-\d{2}$/.test(anchor) ? anchor : new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  if (!c) return null;
  return groupBoard(token, c, p, a).catch(() => null);
}
