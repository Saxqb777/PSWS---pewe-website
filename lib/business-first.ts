/**
 * Pewe business opens with Khalid's transport, as the committee asked: on the
 * front page, on /business and on /transport. His entry is on the Pewe numbers
 * list (kind "directory", field "transport"); it is found by the name the office
 * gave it, so the number itself only ever comes from the database.
 */
type Entry = { kind: string; field: string | null; title: string };

export const isLeadBusiness = (p: Entry): boolean => p.kind === "directory" && p.field === "transport" && /^khalid\b/i.test(p.title.trim());

/** the same list with the lead entry first, everything else in its own order */
export const leadFirst = <T extends Entry>(list: T[]): T[] => [...list.filter(isLeadBusiness), ...list.filter((x) => !isLeadBusiness(x))];
