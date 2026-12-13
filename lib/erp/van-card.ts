import "server-only";
import { livePosts, type Post } from "./board";
import { setting } from "./web-check";

/**
 * A driver's own visiting card on the Transport page: his name and number
 * come from his listing (the database), never from code; only the card's
 * extra words are kept here, in the setting `transport_cards`, by listing:
 *   { "<post id>": { "places": ["Talwal", ...], "area": "Guhagar · Ratnagiri" } }
 * A listing without an entry has no card.
 */
export interface VanCardWords {
  places: string[];
  area: string;
}

const clean = (v: unknown): VanCardWords | null => {
  if (!v || typeof v !== "object") return null;
  const x = v as Record<string, unknown>;
  const places = Array.isArray(x.places) ? x.places.filter((p): p is string => typeof p === "string" && p.trim().length > 0).slice(0, 6) : [];
  const area = typeof x.area === "string" ? x.area.trim().slice(0, 40) : "";
  return places.length ? { places, area } : null;
};

/** The cards there are, by listing id. Never throws. */
export async function vanCards(): Promise<Record<number, VanCardWords>> {
  try {
    const raw = await setting("transport_cards");
    if (!raw) return {};
    const all = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<number, VanCardWords> = {};
    for (const [k, v] of Object.entries(all)) {
      const id = Number(k);
      const w = clean(v);
      if (Number.isInteger(id) && id > 0 && w) out[id] = w;
    }
    return out;
  } catch {
    return {};
  }
}

/** One card, only while its listing is up on Transport with a number. */
export async function vanCard(id: number): Promise<{ post: Post; words: VanCardWords } | null> {
  const [cards, posts] = await Promise.all([vanCards(), livePosts().catch(() => [] as Post[])]);
  const words = cards[id];
  const post = posts.find((p) => p.id === id && p.kind === "directory" && p.field === "transport" && !!p.contact);
  return words && post ? { post, words } : null;
}
