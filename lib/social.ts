/**
 * Social media: the platforms a Pewe page can be on, how a link to each must
 * look, and the PSWS WhatsApp group. No server code here, so the form can use it.
 */

export const PLATFORMS = {
  facebook: { name: "Facebook", hosts: ["facebook.com", "fb.com", "fb.watch"] },
  instagram: { name: "Instagram", hosts: ["instagram.com"] },
  youtube: { name: "YouTube", hosts: ["youtube.com", "youtu.be"] },
  whatsapp: { name: "WhatsApp", hosts: ["chat.whatsapp.com", "whatsapp.com", "wa.me"] },
  x: { name: "X (Twitter)", hosts: ["x.com", "twitter.com"] },
  other: { name: "Other", hosts: [] as string[] },
} as const;
export type Platform = keyof typeof PLATFORMS;
export const isPlatform = (p: unknown): p is Platform => typeof p === "string" && p in PLATFORMS;

/** The PSWS WhatsApp group: anyone asks to join, the group's admin lets in the people of Pewe. */
export const WA_GROUP_URL = "https://chat.whatsapp.com/7oInBJ9rcfJCLpQNrBKhxl";

/** A clean https link on the platform's own site, or null. */
export function socialLink(raw: unknown, platform: Platform): string | null {
  const s = String(raw ?? "").trim();
  if (!s || s.length > 300) return null;
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  u.protocol = "https:";
  const host = u.hostname.replace(/^(www|m|mobile)\./, "");
  const hosts: readonly string[] = PLATFORMS[platform].hosts;
  if (hosts.length && !hosts.some((h) => host === h || host.endsWith(`.${h}`))) return null;
  // no tracking bits
  for (const k of [...u.searchParams.keys()]) if (/^(si|s|t|utm_.*|igsh|igshid|fbclid|ref|mibextid|a|p|iam)$/i.test(k)) u.searchParams.delete(k);
  return u.toString();
}

/** The video id of a YouTube link, for playing it here. */
export function youtubeId(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^(www|m)\./, "");
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (host === "youtube.com") return u.searchParams.get("v") ?? u.pathname.match(/^\/(?:shorts|live|embed)\/([\w-]{6,})/)?.[1] ?? null;
  } catch {}
  return null;
}
