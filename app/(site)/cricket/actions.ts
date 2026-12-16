"use server";

import { formPhone } from "@/lib/dial-codes";
import { cookies, headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { ipHash } from "@/lib/erp/enquiry";
import { clean } from "@/lib/erp/labels";
import { anyMobile } from "@/lib/board";
import { isLang, type Lang } from "@/lib/lang";
import { PICK } from "@/lib/i18n/cricket-pick";
import { GUESS_COOKIE, matchId, pickMatches, pickedBy, pickedTooMuch, readGuesses, savePick, writeGuesses } from "@/lib/erp/cricket-pick";
import type { FormState } from "@/lib/erp/form-state";

/**
 * "Who will win?": a guess on each open match the person ticked, with one name
 * and one mobile. One guess a match from a number and from a phone, kept as
 * sent: the phone remembers its guesses, so the page shows a thank-you in
 * place of the form until the next match.
 */
export async function sendPicks(_: FormState, data: FormData): Promise<FormState> {
  const lang: Lang = isLang(data.get("lang")) ? (data.get("lang") as Lang) : "en";
  const t = PICK[lang];
  // a box no person can see: a machine that fills it is thanked and ignored
  if (String(data.get("website") ?? "")) return { done: t.done("") };
  const open = (await pickMatches()).filter((m) => m.open);
  if (!open.length) return { error: t.eClosed };
  const jar = await cookies();
  const mine = readGuesses(jar.get(GUESS_COOKIE)?.value);
  // a match this phone has already guessed is not guessed again
  const chosen: { key: string; title: string; team: string }[] = [];
  for (const m of open) {
    if (mine.picks[matchId(m.key)]) continue;
    const v = data.get(`pick:${m.key}`);
    if (typeof v === "string" && (m.teams as string[]).includes(v)) chosen.push({ key: m.key, title: m.title, team: v });
  }
  const left = open.filter((m) => !mine.picks[matchId(m.key)]);
  if (!left.length) {
    revalidatePath("/cricket");
    return { done: t.done("") };
  }
  const errors: Record<string, string> = {};
  if (!chosen.length) errors[`pick:${left[0].key}`] = t.eTeam;
  const name = clean(data.get("name"), 40);
  if (!name || name.length < 2) errors.name = t.eName;
  const phone = formPhone(data, anyMobile);
  if (!phone) errors.phone = t.eMobile;
  if (Object.keys(errors).length) return { errors };
  const ip = ipHash((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || null);
  if (await pickedTooMuch(ip)) return { error: t.eMany };
  // a number that has guessed a match already keeps its first guess
  const before = await pickedBy(phone!, chosen.map((c) => c.key));
  const saved: string[] = [];
  const had: string[] = [];
  for (const c of chosen) {
    if (before[c.key]) {
      had.push(before[c.key]);
      mine.picks[matchId(c.key)] = before[c.key];
    } else if (await savePick({ ...c, name: name!, phone: phone!, ip })) {
      saved.push(c.team);
      mine.picks[matchId(c.key)] = c.team;
    } else {
      // sent twice at once: the first one counts
      const first = (await pickedBy(phone!, [c.key]))[c.key] ?? c.team;
      had.push(first);
      mine.picks[matchId(c.key)] = first;
    }
  }
  jar.set(GUESS_COOKIE, writeGuesses({ name: name!, picks: mine.picks }), {
    path: "/",
    maxAge: 60 * 60 * 24 * 60,
    sameSite: "lax",
    secure: true,
    httpOnly: true,
  });
  revalidatePath("/cricket");
  // a new guess: the page itself now thanks them (the form only speaks up when a first guess was kept)
  return had.length ? { done: t.already(had.join(", ")) } : null;
}
