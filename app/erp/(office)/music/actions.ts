"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/erp/auth";
import { musicList, saveMusicList, youtubeLookup } from "@/lib/erp/music";
import { clean } from "@/lib/erp/labels";
import { isMusicGroup, youtubeId } from "@/lib/music";
import type { FormState } from "@/lib/erp/form-state";

/** A song for the Music page: a YouTube link, checked with YouTube that it exists and may play on other sites. */
export async function addSong(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const id = youtubeId(data.get("link"));
  const group = data.get("group");
  const errors: Record<string, string> = {};
  if (!id) errors.link = "Paste the YouTube link of the song or the jukebox.";
  if (!isMusicGroup(group)) errors.group = "Pick where it goes.";
  if (Object.keys(errors).length) return { errors };
  const list = await musicList();
  if (list.some((s) => s.id === id)) return { errors: { link: "This one is on the list already." } };
  const found = await youtubeLookup(id!);
  if ("error" in found) return { errors: { link: found.error } };
  const title = clean(data.get("title"), 100) || found.title;
  await saveMusicList(u, [...list, { id: id!, title, group: group as never }], `Music page: added "${title}"`);
  revalidatePath("/music");
  revalidatePath("/erp/music");
  return { done: `Added: ${title}` };
}

/** Off the Music page. */
export async function removeSong(_: FormState, data: FormData): Promise<FormState> {
  const u = await requireUser("editor");
  const id = String(data.get("id") ?? "");
  const list = await musicList();
  const gone = list.find((s) => s.id === id);
  if (!gone) return { error: "That song is not on the list any more." };
  await saveMusicList(u, list.filter((s) => s.id !== id), `Music page: removed "${gone.title}"`);
  revalidatePath("/music");
  revalidatePath("/erp/music");
  return { done: `Removed: ${gone.title}` };
}
