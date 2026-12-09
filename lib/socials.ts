/**
 * Social media handles on a PSWS business card: which site, and the handle
 * as people type it (@name, a full link, or just the name). Kept as the bare
 * handle; the link is made from it. A website keeps its address.
 */
export type SocialKind = "instagram" | "facebook" | "youtube" | "x" | "linkedin" | "website";

export interface Social {
  kind: SocialKind;
  handle: string;
}

export const SOCIALS: { id: SocialKind; name: string; short: string; host: RegExp; link: (h: string) => string; show: (h: string) => string }[] = [
  { id: "instagram", name: "Instagram", short: "IG", host: /instagram\.com/i, link: (h) => `https://instagram.com/${h}`, show: (h) => `@${h}` },
  { id: "facebook", name: "Facebook", short: "FB", host: /(facebook|fb)\.com/i, link: (h) => `https://facebook.com/${h}`, show: (h) => `/${h}` },
  { id: "youtube", name: "YouTube", short: "YT", host: /youtube\.com|youtu\.be/i, link: (h) => `https://youtube.com/@${h}`, show: (h) => `@${h}` },
  { id: "x", name: "X (Twitter)", short: "X", host: /(x|twitter)\.com/i, link: (h) => `https://x.com/${h}`, show: (h) => `@${h}` },
  { id: "linkedin", name: "LinkedIn", short: "in", host: /linkedin\.com/i, link: (h) => `https://linkedin.com/in/${h}`, show: (h) => `/${h}` },
  { id: "website", name: "Website", short: "Web", host: /./, link: (h) => `https://${h}`, show: (h) => h },
];

export const socialOf = (kind: string) => SOCIALS.find((s) => s.id === kind) ?? null;

/** What was typed, as the bare handle (or a website's address); null when it cannot be one. */
export function readHandle(kind: SocialKind, raw: unknown): string | null {
  let s = String(raw ?? "").trim();
  if (!s) return null;
  if (kind === "website") {
    s = s.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/[\w\-./%]*)?$/i.test(s) && s.length <= 80 ? s.toLowerCase() : null;
  }
  // a full link: keep the part after the site's name
  s = s.replace(/^https?:\/\//i, "").replace(/^(www\.|m\.)/i, "");
  const site = socialOf(kind)!;
  if (site.host.test(s.split("/")[0])) s = s.split("/").slice(1).join("/");
  s = s.replace(/^in\//i, "").replace(/^@/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
  return /^[\w.\-]{2,60}$/.test(s) ? s : null;
}

/** Up to six handles from a card's saved list, tidy. */
export function socialList(v: unknown): Social[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is Social => !!x && typeof x === "object" && !!socialOf(String((x as Social).kind)) && typeof (x as Social).handle === "string")
    .slice(0, 6);
}
