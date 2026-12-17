"use server";

import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { MEET_COOKIE, hostOk } from "@/lib/meet";
import { poll, pollBoard, pollPhones, removePollReply, savePollReply } from "@/lib/meet-poll";

const SLUG = "pses-chiplun";

/** Sending the days: this phone's own answer, then back to the page with its pass stamped. */
export async function sendDays(data: FormData) {
  const p = poll(SLUG);
  if (!p) redirect("/");
  const en = data.get("lang") === "en";
  const back = (q: string) => `/meet/chiplun?${en ? "l=en&" : ""}${q}`;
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
  const r = await savePollReply(p, token, ip, {
    name: data.get("name"),
    mohalla: data.get("mohalla"),
    dates: data.getAll("dates"),
    cc: data.get("cc"),
    phone: data.get("phone"),
  });
  redirect(back(r.ok ? "done=1" : `err=${r.why}`));
}

/** The organiser's view: every answer with its number. Same organiser link as the meeting page. */
export async function pollHostLoad(key: string) {
  const p = poll(SLUG);
  if (!p || !hostOk(key)) return { ok: false as const };
  const [b, nums] = await Promise.all([pollBoard(p), pollPhones(p)]);
  return {
    ok: true as const,
    replies: b.replies.map((r) => ({ id: r.id, name: r.name, mohalla: r.mohalla, dates: r.dates, phone: nums.get(r.id) ?? null })),
  };
}

/** Take down a wrong or joke answer. */
export async function pollHostRemove(key: string, id: number) {
  const p = poll(SLUG);
  if (!p || !hostOk(key) || !Number.isSafeInteger(id)) return { ok: false };
  await removePollReply(p, id);
  return { ok: true };
}
