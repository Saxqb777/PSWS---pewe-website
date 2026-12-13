"use server";

import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { MEET_COOKIE, board, cleanOnline, hostOk, meeting, phones, removeReply, saveReply, setOnline } from "@/lib/meet";

/** Sending an answer: this phone's own answer, then back to the page with its pass stamped. */
export async function answer(slug: string, data: FormData) {
  if (!meeting(slug)) redirect("/");
  const en = data.get("lang") === "en";
  const back = (q: string) => `/meet/${slug}?${en ? "l=en&" : ""}${q}`;
  // a robot fills every box it sees; people never see this one
  if (String(data.get("website") ?? "")) redirect(back("done=1"));
  const jar = await cookies();
  let token = jar.get(MEET_COOKIE)?.value;
  if (!token || !/^[A-Za-z0-9_-]{32}$/.test(token)) {
    token = randomBytes(24).toString("base64url");
    jar.set(MEET_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/meet",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  const r = await saveReply(slug, token, ip, {
    name: data.get("name"),
    mohalla: data.get("mohalla"),
    answer: data.get("answer"),
    people: data.get("people"),
    cc: data.get("cc"),
    phone: data.get("phone"),
  });
  redirect(back(r.ok ? "done=1" : `err=${r.why}`));
}

/** The organiser's view: every answer with its id, and the online link. */
export async function hostLoad(slug: string, key: string) {
  if (!meeting(slug) || !hostOk(key)) return { ok: false as const };
  const [b, nums] = await Promise.all([board(slug), phones(slug)]);
  return {
    ok: true as const,
    online: b.online,
    replies: b.replies.map((r) => ({ id: r.id, name: r.name, mohalla: r.mohalla, answer: r.answer, people: r.people, phone: nums.get(r.id) ?? null })),
  };
}

/** Put the online meeting link up (Google Meet, Zoom or Teams only), or take it down with an empty one. */
export async function hostSetOnline(slug: string, key: string, url: string) {
  if (!meeting(slug) || !hostOk(key)) return { ok: false, why: "key" };
  if (!url.trim()) {
    await setOnline(slug, null);
    return { ok: true };
  }
  const clean = cleanOnline(url);
  if (!clean) return { ok: false, why: "link" };
  await setOnline(slug, clean);
  return { ok: true };
}

/** Take down a wrong or joke answer. */
export async function hostRemove(slug: string, key: string, id: number) {
  if (!meeting(slug) || !hostOk(key) || !Number.isSafeInteger(id)) return { ok: false };
  await removeReply(slug, id);
  return { ok: true };
}
