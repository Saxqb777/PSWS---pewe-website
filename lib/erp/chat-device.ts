import "server-only";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";

const COOKIE = "psws_chat";

/** This phone's own mark in the chat: made on its first visit, kept for a year, never shown. */
export async function chatDevice(): Promise<{ id: string; fresh: boolean }> {
  const had = (await cookies()).get(COOKIE)?.value;
  if (had && /^[a-f0-9]{32}$/.test(had)) return { id: had, fresh: false };
  return { id: randomBytes(16).toString("hex"), fresh: true };
}

/** Puts a new phone's mark on the answer. */
export function keepDevice(res: NextResponse, device: { id: string; fresh: boolean }): NextResponse {
  if (device.fresh) res.cookies.set(COOKIE, device.id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 365 * 86400, path: "/" });
  return res;
}
