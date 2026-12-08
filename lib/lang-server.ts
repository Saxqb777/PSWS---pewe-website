import "server-only";
import { cookies, headers } from "next/headers";
import { LANG_COOKIE, isLang, type Lang } from "@/lib/lang";

/** The language a daily page is read in: ?lang= first, then the reader's last choice, else English. */
export async function pageLang(fromLink?: string | null): Promise<Lang> {
  if (isLang(fromLink)) return fromLink;
  // what the middleware worked out for this page (the link, then the reader's choice; English for the office)
  const told = (await headers()).get("x-pewe-lang");
  if (isLang(told)) return told;
  const kept = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(kept) ? kept : "en";
}
