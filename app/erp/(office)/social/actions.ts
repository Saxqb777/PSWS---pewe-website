"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { addUpdate, decideSocial } from "@/lib/erp/social";
import { clean } from "@/lib/erp/labels";
import { toId, type FormState } from "@/lib/erp/form-state";
import { PLATFORMS, isPlatform, socialLink } from "@/lib/social";

const fresh = () => {
  revalidatePath("/erp/social");
  revalidatePath("/social");
};

/** Put a page that someone sent up on the website, or take anything down. */
export async function decideSocialAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const id = toId(String(data.get("id") ?? ""));
  if (!id) return { error: "Which one?" };
  const to = data.get("to") === "live" ? "live" : "removed";
  const title = await decideSocial(u, id, to);
  if (!title) return { error: "Already done by someone else. Refresh the page." };
  fresh();
  return { done: to === "live" ? `Up on the website: ${title}` : `Taken down: ${title}` };
}

/** A video or post the office wants people to see: it shows under Latest videos at once. */
export async function addUpdateAction(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const platform = data.get("platform");
  const errors: Record<string, string> = {};
  if (!isPlatform(platform)) errors.platform = "Choose where it is.";
  const title = clean(data.get("title"), 120);
  if (!title || title.length < 3) errors.title = "Write a short title, as it should show.";
  const url = isPlatform(platform) ? socialLink(data.get("url"), platform) : null;
  if (!url) errors.url = isPlatform(platform) ? `Paste the ${PLATFORMS[platform].name} link, starting with https://` : "Paste the link.";
  if (Object.keys(errors).length) return { errors };
  await addUpdate(u, { platform: platform as never, title: title!, url: url! });
  fresh();
  return { done: "Up on the website's Social media page." };
}
