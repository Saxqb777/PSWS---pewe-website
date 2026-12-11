/**
 * Everyone takes a turn at the top: every 2 hours (Indian time) the next one
 * in the list comes first, so no business and no vehicle is always last.
 * Used on the front page, on /business, /transport and /numbers.
 *
 * Khalid's transport, which the committee asked to have on Pewe business, is
 * on the Pewe numbers list (kind "directory", field "transport"); it is found
 * by the name the office gave it, so the number only ever comes from the
 * database. It takes its turn like everyone else.
 */
type Entry = { kind: string; field: string | null; title: string };

export const isLeadBusiness = (p: Entry): boolean => p.kind === "directory" && p.field === "transport" && /^khalid\b/i.test(p.title.trim());

const TURN_MS = 2 * 60 * 60 * 1000;
const IST_MS = 330 * 60 * 1000;

/** which 2-hour turn it is now (it changes at 12, 2, 4 ... o'clock, Indian time) */
export const turnNow = (now = Date.now()): number => Math.floor((now + IST_MS) / TURN_MS);

/** the list in a fixed order (oldest first), then moved round by one place every 2 hours */
export function takeTurns<T extends { id: number }>(list: T[], turn = turnNow()): T[] {
  const fixed = [...list].sort((a, b) => a.id - b.id);
  if (fixed.length < 2) return fixed;
  const k = turn % fixed.length;
  return [...fixed.slice(k), ...fixed.slice(0, k)];
}
