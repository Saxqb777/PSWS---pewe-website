"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { saveCricketPrize } from "@/lib/erp/cricket-pick";
import { clean } from "@/lib/erp/labels";
import type { FormState } from "@/lib/erp/form-state";

/** A prize for the cricket guesses goes up only when a sponsor gives one; it shows on the website's Cricket page. */
export async function savePrize(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  if (data.get("remove") === "1") {
    await saveCricketPrize(u, null);
    revalidatePath("/cricket");
    return { done: "Taken down. The Cricket page says prizes come when a sponsor comes forward." };
  }
  const prize = clean(data.get("prize"), 120);
  const sponsor = clean(data.get("sponsor"), 80);
  const errors: Record<string, string> = {};
  if (!prize || prize.length < 3) errors.prize = "Write the prize, e.g. ₹1,000 for the season's top guesser.";
  if (!sponsor || sponsor.length < 2) errors.sponsor = "Write who is giving it, as it should show.";
  if (Object.keys(errors).length) return { errors };
  await saveCricketPrize(u, { prize: prize!, sponsor: sponsor! });
  revalidatePath("/cricket");
  return { done: "Saved. The Cricket page shows the prize and the sponsor now." };
}
