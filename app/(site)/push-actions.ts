"use server";

import { z } from "zod";
import { pewePrefs, pushOn, removePewePush, savePewePush, sendPewe, type PewePrefs } from "@/lib/erp/push";
import { LANGS } from "@/lib/lang";

/**
 * Notifications for anyone with the Pewe app, no login: turning them on,
 * choosing what to hear, a test, and turning them off. Only an address a
 * phone's own push service gave is taken.
 */

const SERVICES = [/\.googleapis\.com$/, /\.push\.services\.mozilla\.com$/, /\.push\.apple\.com$/, /\.notify\.windows\.com$/];

const Sub = z.object({
  endpoint: z
    .string()
    .url()
    .max(2000)
    .refine((u) => {
      const url = new URL(u);
      return url.protocol === "https:" && SERVICES.some((s) => s.test(url.hostname));
    }, "not a push service"),
  keys: z.object({ p256dh: z.string().min(10).max(300), auth: z.string().min(10).max(300) }),
});

const Prefs = z.object({
  posts: z.enum(["all", "village", "none"]),
  morning: z.boolean(),
  lang: z.enum(LANGS),
});

export async function turnOnPewe(sub: unknown, prefs: unknown): Promise<{ ok: true } | { error: "off" | "bad" }> {
  if (!pushOn()) return { error: "off" };
  const s = Sub.safeParse(sub);
  const p = Prefs.safeParse(prefs);
  if (!s.success || !p.success) return { error: "bad" };
  await savePewePush(s.data, p.data);
  return { ok: true };
}

export async function peweSettings(endpoint: unknown): Promise<PewePrefs | null> {
  if (typeof endpoint !== "string" || endpoint.length > 2000) return null;
  return pewePrefs(endpoint).catch(() => null);
}

export async function turnOffPewe(endpoint: unknown): Promise<void> {
  if (typeof endpoint !== "string" || endpoint.length > 2000) return;
  await removePewePush(endpoint).catch(() => undefined);
}

const TEST: Record<(typeof LANGS)[number], { title: string; body: string }> = {
  en: { title: "Pewe: test", body: "Notifications work on this phone." },
  hn: { title: "Pewe: test", body: "Is phone par notification aa rahe hain." },
  hi: { title: "पेवे: टेस्ट", body: "इस फ़ोन पर सूचनाएँ आ रही हैं।" },
  mr: { title: "पेवे: चाचणी", body: "या फोनवर सूचना येत आहेत." },
  ur: { title: "پیوے: ٹیسٹ", body: "اس فون پر اطلاعات آ رہی ہیں۔" },
  ar: { title: "بيوي: تجربة", body: "الإشعارات تصل إلى هذا الهاتف." },
};

/** One notification to this phone only, now: did it go? */
export async function testPewe(endpoint: unknown): Promise<boolean> {
  if (typeof endpoint !== "string" || endpoint.length > 2000) return false;
  const n = await sendPewe("all", (lang) => ({ ...TEST[lang], url: "/", tag: "test" }), endpoint).catch(() => 0);
  return n > 0;
}
