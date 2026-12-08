"use server";

import { z } from "zod";
import { currentUser } from "@/lib/erp/auth";
import { pushOn, removePush, savePush, testUser } from "@/lib/erp/push";

/** A phone turning notifications on, or off, for the person signed in on it. */

const Sub = z.object({
  endpoint: z.string().url().max(2000).refine((u) => u.startsWith("https://"), "https only"),
  keys: z.object({ p256dh: z.string().min(10).max(300), auth: z.string().min(10).max(300) }),
});

export async function subscribePush(raw: unknown): Promise<{ ok: true } | { error: string }> {
  if (!pushOn()) return { error: "Notifications are not set up yet." };
  const u = await currentUser();
  if (!u) return { error: "Sign in first." };
  const s = Sub.safeParse(raw);
  if (!s.success) return { error: "The phone did not give a usable address." };
  await savePush(u.id, s.data);
  return { ok: true };
}

export async function unsubscribePush(endpoint: unknown): Promise<void> {
  const u = await currentUser();
  if (!u || typeof endpoint !== "string") return;
  await removePush(endpoint);
}

/** "Send me a test": one notification to the phones of the person signed in, now. */
export async function testMyPhone(): Promise<{ ok: true } | { error: string }> {
  if (!pushOn()) return { error: "Notifications are not set up yet." };
  const u = await currentUser();
  if (!u) return { error: "Sign in first." };
  const n = await testUser(u.id).catch(() => 0);
  return n > 0 ? { ok: true } : { error: "It did not reach this phone. Tap Turn on again." };
}
