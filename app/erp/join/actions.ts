"use server";

import { redirect } from "next/navigation";
import { clean } from "@/lib/erp/labels";
import { phoneDigits } from "@/lib/dial-codes";
import { placeWithCountry } from "@/lib/place-country";
import { dropJoin, heldForJoin } from "@/lib/erp/google";
import { askToSee, readerStatus, startReaderSession, waitingReaders } from "@/lib/erp/readers";
import type { FormState } from "@/lib/erp/form-state";

/** The most asks that can wait at once, so a flood of made-up accounts cannot bury the real ones. */
const MOST_WAITING = 400;

/** A member, back from Google, asks the committee to see the Pewe account. */
export async function askToJoin(_: FormState, data: FormData): Promise<FormState> {
  const held = await heldForJoin();
  if (!held)
    return {
      error: "This page was open too long. Please tap Sign in with Google again. (Dobara Google se sign in kijiye.)",
    };

  const name = clean(data.get("name"), 60);
  const phone = phoneDigits(data.get("cc"), data.get("phone"));
  const livesIn = placeWithCountry(clean(data.get("lives_in"), 60));
  const errors: Record<string, string> = {};
  if (!name || name.length < 2) errors.name = "Your full name, please.";
  if (!phone) errors.phone = "A mobile number the Management can reach you on. Pick the country first.";
  if (!livesIn) errors.lives_in = "Where you live now: a town or city.";
  if (Object.keys(errors).length || !name || !phone) return { errors };

  if ((await waitingReaders()) >= MOST_WAITING)
    return {
      error: "Many people are waiting for the Management right now. Please try again in a few days.",
    };

  const status = await askToSee({
    email: held.email,
    googleName: held.name,
    name,
    phone,
    livesIn,
  });
  await dropJoin();
  if (status === "approved") {
    const r = await readerStatus(held.email);
    if (r) await startReaderSession(r.id);
    redirect("/erp/pewe");
  }
  redirect(`/erp/join?s=${status}`);
}
