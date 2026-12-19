"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { decideCard, newCardPin, type CardPinState } from "@/lib/erp/cards";
import { clean } from "@/lib/erp/labels";
import { toId, type FormState } from "@/lib/erp/form-state";
import { GREETING, LIVE_URL } from "@/lib/site";

/** Make a card (it gets its link, to send on WhatsApp), say no, or take one down. */
export async function decideCardAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const id = toId(String(data.get("id") ?? ""));
  if (!id) return { error: "Which card?" };
  const raw = data.get("to");
  const to = raw === "made" ? "made" : raw === "removed" ? "removed" : "declined";
  const card = await decideCard(u, id, to, clean(data.get("note"), 200), {
    name_mr: clean(data.get("name_mr"), 60),
    title_mr: clean(data.get("title_mr"), 60),
    business_mr: clean(data.get("business_mr"), 60),
  });
  if (!card) return { error: "Already done by someone else. Refresh the page." };
  // the list and the red number on the menu both change at once; a made card moves to the top of "Cards made", its send button with it
  revalidatePath("/erp", "layout");
  if (to !== "made" || !card.code) return { done: to === "removed" ? `Taken down: ${card.name}. The link no longer opens.` : `Not made: ${card.name}.` };
  const url = `${LIVE_URL}/card/${card.code}`;
  return {
    done: `Made: ${card.name}. Send the link to them.`,
    share: {
      url,
      phone: card.whatsapp ?? card.phone,
      text: `${GREETING}\n\nYour PSWS business card is ready, in English and Marathi. Open it to share it, save it as a picture or print it:\n${url}`,
    },
  };
}

/** A fresh 4-digit PIN for a made card, so its owner can change it. Shown once, to send to them; never kept or logged. */
export async function newCardPinAction(_: CardPinState, data: FormData): Promise<CardPinState> {
  const u = await requireUser("editor");
  const id = toId(String(data.get("id") ?? ""));
  if (!id) return { error: "Which card?" };
  const made = await newCardPin(u, id);
  if (!made) return { error: "This card is not up any more. Refresh the page." };
  // the button's words change from "Give a PIN" to "New PIN"
  revalidatePath("/erp/cards");
  return { pin: made.pin };
}
