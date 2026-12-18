import "server-only";
import { cache } from "react";
import { db, logChange, num } from "./db";
import type { User } from "./auth";
import { tellCommittee, tellPewe } from "./push";
import { keepPicture } from "./files";
import { cleanPicture } from "@/lib/picture-clean";
import { POST_KINDS, STAYS, boardDate, isOpenKind, type DeathWords, type PostKind } from "@/lib/board";
import { PEWE_ONLY } from "@/lib/i18n/pewe-only";
import { BOARD_FORM } from "@/lib/i18n/board-form";

/**
 * The Pewe board in the database: posts sent from the website wait until one
 * committee member puts them up; posts the office types in go up at once.
 * The sender's own mobile is for the office only; the number on the post is
 * the one they chose to show, an Indian number. A CV sent with "looking for
 * work" is kept like a request's papers: only the office sees it.
 */

export type PostStatus = "waiting" | "live" | "declined" | "removed";

export interface PostFields {
  kind: PostKind;
  title: string;
  body: string | null;
  event_on: string | null;
  field: string | null;
  place: string | null;
  contact: string | null;
  name: string;
  phone: string | null;
  /** the sender's email, for the office only: the note that it came, and the reply */
  email: string | null;
  /** a death notice's words, as the family chose; null on any other post, or a notice from before the choice */
  words: DeathWords | null;
}

export interface Post extends PostFields {
  id: number;
  status: PostStatus;
  source: "website" | "office";
  created_at: string;
  decided_at: string | null;
  decided_by_name: string | null;
  decision_note: string | null;
  ends_on: string | null;
  cv: number | null;
  /** a photo or a PDF sent with the post: shown on it once it is up */
  file: { id: number; pdf: boolean } | null;
}

const COLS = `
  p.id, p.kind, p.title, p.body, to_char(p.event_on, 'YYYY-MM-DD') AS event_on, p.field, p.place, p.contact, p.name, p.phone, p.email, p.words,
  p.status, p.source, p.created_at, p.decided_at, du.name AS decided_by_name, p.decision_note,
  to_char(p.ends_on, 'YYYY-MM-DD') AS ends_on,
  (SELECT f.id FROM erp_file f WHERE f.post_id = p.id AND f.kind = 'cv' AND f.removed_at IS NULL ORDER BY f.id LIMIT 1) AS cv,
  pf.id AS file_id, pf.mime AS file_mime`;
const FROM = `FROM erp_post p LEFT JOIN erp_user du ON du.id = p.decided_by
  LEFT JOIN LATERAL (SELECT f.id, f.mime FROM erp_file f WHERE f.post_id = p.id AND f.kind = 'post' AND f.removed_at IS NULL ORDER BY f.id LIMIT 1) pf ON true`;

/** Today in Pewe, as a date the database compares with. */
const TODAY = `(now() AT TIME ZONE 'Asia/Kolkata')::date`;

const toPost = (r: Record<string, unknown>): Post => ({
  id: num(r.id),
  kind: r.kind as PostKind,
  title: String(r.title),
  body: (r.body as string) ?? null,
  event_on: (r.event_on as string) ?? null,
  field: (r.field as string) ?? null,
  place: (r.place as string) ?? null,
  contact: (r.contact as string) ?? null,
  name: String(r.name),
  phone: (r.phone as string) ?? null,
  email: (r.email as string) ?? null,
  words: (r.words as DeathWords) ?? null,
  status: r.status as PostStatus,
  source: r.source as Post["source"],
  created_at: new Date(r.created_at as string).toISOString(),
  decided_at: r.decided_at ? new Date(r.decided_at as string).toISOString() : null,
  decided_by_name: (r.decided_by_name as string) ?? null,
  decision_note: (r.decision_note as string) ?? null,
  ends_on: (r.ends_on as string) ?? null,
  cv: r.cv == null ? null : num(r.cv),
  file: r.file_id == null ? null : { id: num(r.file_id), pdf: r.file_mime === "application/pdf" },
});

/** The day a post comes down, worked out when it goes up: null stays for good. */
function endsOn(kind: PostKind, eventOn: string | null): string | null {
  const stay = STAYS[kind];
  if (!stay) return null;
  const from = stay.fromDate && eventOn ? new Date(`${eventOn}T00:00:00Z`) : new Date(Date.now() + 330 * 60000);
  return new Date(from.getTime() + stay.days * 86400000).toISOString().slice(0, 10);
}

/** A new post. From the website it waits for a committee member; from the office it goes up at once. */
export async function addPost(f: PostFields, ip: string | null, by: User | null): Promise<number> {
  const live = !!by;
  const rows = await db()`
    INSERT INTO erp_post (kind, title, body, event_on, field, place, contact, name, phone, email, words, status, source, ip_hash, created_by,
                          decided_at, decided_by, ends_on)
    VALUES (${f.kind}, ${f.title}, ${f.body}, ${f.event_on}::date, ${f.field}, ${f.place}, ${f.contact}, ${f.name}, ${f.phone}, ${f.email}, ${f.words},
            ${live ? "live" : "waiting"}, ${live ? "office" : "website"}, ${ip}, ${by?.id ?? null},
            ${live ? new Date().toISOString() : null}::timestamptz, ${by?.id ?? null}, ${live ? endsOn(f.kind, f.event_on) : null}::date)
    RETURNING id`;
  const id = num(rows[0].id);
  if (by) {
    await logChange(by.id, "added", "post", id, `Put up on the Pewe board: ${POST_KINDS[f.kind].en}, "${f.title}"`);
    announcePost({ id, ...f });
  } else
    tellCommittee({
      title: "A post for the Pewe board",
      body: `${POST_KINDS[f.kind].en}: waiting for a Management member to check it.`,
      url: "/erp/board",
      tag: `post-${id}`,
    });
  return id;
}

/**
 * A post just went up: Pewe is told on the phones that asked. Deaths and
 * meetings go to everyone who turned notifications on; the rest to those who
 * want every post. A number for the directory is not news.
 */
function announcePost(p: Pick<Post, "id" | "kind" | "title" | "words">) {
  if (p.kind === "directory") return;
  const village = p.kind === "death" || p.kind === "function";
  // a phone's lock screen is seen by anyone: a members' notice says only that one is up
  if (!isOpenKind(p.kind)) {
    tellPewe(village ? "village" : "all", (lang) => ({ ...PEWE_ONLY[lang].push, url: "/board", tag: `post-${p.id}` }));
    return;
  }
  tellPewe("all", (lang) => ({
    title: `${BOARD_FORM[lang].kinds[p.kind]} · Pewe`,
    body: p.title,
    url: `/board#post-${p.id}`,
    tag: `post-${p.id}`,
  }));
}

/** Up to ten a day from one connection (many phones share one), so nobody floods the committee. */
export async function postedTooMuch(ip: string | null): Promise<boolean> {
  if (!ip) return false;
  const rows = await db()`
    SELECT count(*) AS n FROM erp_post WHERE source = 'website' AND ip_hash = ${ip}
      AND created_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')`;
  return num(rows[0].n) >= 10;
}

/** A photo or a PDF with a post (a wedding card, a poster, a photo of what is for sale): shown on the post once it is up. */
export async function keepPostFile(file: FormDataEntryValue | null, postId: number, by: User | null): Promise<string | null> {
  const saved = await keepPicture(file, "post", by?.id ?? null, { postId });
  return saved && "error" in saved ? saved.error : null;
}

/** A post's photo or PDF for anyone to see, only while the post is up on the board. */
export async function publicPostFile(id: number): Promise<{ mime: string; bytes: Buffer; kind: PostKind } | null> {
  const rows = await db()`
    SELECT f.mime, f.bytes, p.kind FROM erp_file f JOIN erp_post p ON p.id = f.post_id
     WHERE f.id = ${id} AND f.kind = 'post' AND f.removed_at IS NULL
       AND p.status = 'live' AND (p.ends_on IS NULL OR p.ends_on >= (now() AT TIME ZONE 'Asia/Kolkata')::date)`;
  if (!rows[0]) return null;
  const raw = rows[0].bytes as Buffer | Uint8Array | string;
  const bytes = typeof raw === "string" ? Buffer.from(raw.replace(/^\\x/, ""), "hex") : Buffer.from(raw);
  const mime = String(rows[0].mime);
  // cleaned again on the way out, so a photo kept before cleaning began never shows where it was taken
  const clean = cleanPicture(bytes, mime);
  return clean ? { mime, bytes: clean, kind: rows[0].kind as PostKind } : null;
}

/**
 * A business's photo for anyone (and for the site's picture shrinker): only a
 * photo of a business that is up now. Notices' photos never come this way.
 */
export async function businessPhotoFile(id: number): Promise<{ mime: string; bytes: Buffer } | null> {
  const rows = await db()`
    SELECT f.mime, f.bytes FROM erp_file f JOIN erp_post p ON p.id = f.post_id
     WHERE f.id = ${id} AND f.kind = 'post' AND f.removed_at IS NULL AND f.mime <> 'application/pdf'
       AND p.kind = 'business' AND p.status = 'live' AND (p.ends_on IS NULL OR p.ends_on >= (now() AT TIME ZONE 'Asia/Kolkata')::date)`;
  if (!rows[0]) return null;
  const raw = rows[0].bytes as Buffer | Uint8Array | string;
  const bytes = typeof raw === "string" ? Buffer.from(raw.replace(/^\\x/, ""), "hex") : Buffer.from(raw);
  const mime = String(rows[0].mime);
  const clean = cleanPicture(bytes, mime);
  return clean ? { mime, bytes: clean } : null;
}

/** A business's photos (up to 4) in the order they were sent, for anyone, only while it is up. */
export async function businessPhotos(postId: number): Promise<{ id: number; pdf: boolean }[]> {
  const rows = await db()`
    SELECT f.id, f.mime FROM erp_file f JOIN erp_post p ON p.id = f.post_id
     WHERE f.post_id = ${postId} AND f.kind = 'post' AND f.removed_at IS NULL
       AND p.status = 'live' AND (p.ends_on IS NULL OR p.ends_on >= (now() AT TIME ZONE 'Asia/Kolkata')::date)
     ORDER BY f.id LIMIT 4`;
  return rows.map((r) => ({ id: num(r.id), pdf: String(r.mime) === "application/pdf" }));
}

/** Every photo sent with a post, for the office to check before it goes up. */
export async function postPhotosForOffice(postId: number): Promise<{ id: number; pdf: boolean }[]> {
  const rows = await db()`
    SELECT id, mime FROM erp_file WHERE post_id = ${postId} AND kind = 'post' AND removed_at IS NULL ORDER BY id LIMIT 4`;
  return rows.map((r) => ({ id: num(r.id), pdf: String(r.mime) === "application/pdf" }));
}

/** A CV with "looking for work": kept with the post, seen only by the office. */
export async function keepCv(file: FormDataEntryValue | null, postId: number): Promise<string | null> {
  const saved = await keepPicture(file, "cv", null, { postId });
  return saved && "error" in saved ? saved.error : null;
}

export async function getPost(id: number): Promise<Post | null> {
  const rows = await db().query(`SELECT ${COLS} ${FROM} WHERE p.id = $1`, [id]);
  return rows[0] ? toPost(rows[0]) : null;
}

/** Waiting for a committee member, oldest first. */
export async function waitingPosts(): Promise<Post[]> {
  const rows = await db().query(`SELECT ${COLS} ${FROM} WHERE p.status = 'waiting' ORDER BY p.created_at`);
  return rows.map(toPost);
}

export async function waitingCount(): Promise<number> {
  const rows = await db()`SELECT count(*) AS n FROM erp_post WHERE status = 'waiting'`;
  return num(rows[0].n);
}

/**
 * Up on the board today, newest first (a marriage or a function by its date,
 * soonest first). Read once for a page: the front page asks three times (the
 * day's facts, the flash, the bell). Callers copy before they sort.
 */
export const livePosts = cache(readLivePosts);
async function readLivePosts(): Promise<Post[]> {
  const rows = await db().query(
    `SELECT ${COLS} ${FROM}
      WHERE p.status = 'live' AND (p.ends_on IS NULL OR p.ends_on >= ${TODAY})
      ORDER BY CASE WHEN p.kind IN ('marriage', 'function', 'tournament') THEN p.event_on END NULLS LAST, p.decided_at DESC`,
  );
  return rows.map(toPost);
}

/** The office's list: what was put up, declined or taken down lately. */
export async function decidedPosts(limit = 60): Promise<Post[]> {
  const rows = await db().query(
    `SELECT ${COLS} ${FROM} WHERE p.status <> 'waiting' ORDER BY coalesce(p.decided_at, p.created_at) DESC LIMIT $1`,
    [limit],
  );
  return rows.map(toPost);
}

/** Pewe's own news, newest first, for the News page and the front page. */
export async function latestPosts(kinds: PostKind[], limit: number): Promise<Post[]> {
  const rows = await db().query(
    `SELECT ${COLS} ${FROM}
      WHERE p.status = 'live' AND p.kind = ANY($1) AND (p.ends_on IS NULL OR p.ends_on >= ${TODAY})
      ORDER BY p.decided_at DESC LIMIT $2`,
    [kinds, limit],
  );
  return rows.map(toPost);
}

/** Marriage dates already on the board from today on, so a second one does not take the same day. */
export async function marriageDates(): Promise<{ date: string; title: string }[]> {
  const rows = await db().query(
    `SELECT to_char(event_on, 'YYYY-MM-DD') AS d, title FROM erp_post
      WHERE kind = 'marriage' AND status = 'live' AND event_on >= ${TODAY} ORDER BY event_on`,
  );
  return rows.map((r) => ({ date: String(r.d), title: String(r.title) }));
}

/** A marriage already up on that date, other than this post. */
export async function marriageOn(date: string, except: number | null = null): Promise<string | null> {
  const rows = await db()`
    SELECT title FROM erp_post WHERE kind = 'marriage' AND status = 'live' AND event_on = ${date}::date AND id IS DISTINCT FROM ${except} LIMIT 1`;
  return rows[0] ? String(rows[0].title) : null;
}

/** This year in Pewe, counted from the board: marriages and deaths by their date, graduates by when they went up. */
export async function yearCounts(): Promise<{ year: number; marriages: number; deaths: number; graduates: number; doctors: number }> {
  const rows = await db().query(`
    SELECT extract(year FROM ${TODAY})::int AS year,
      count(*) FILTER (WHERE kind = 'marriage' AND extract(year FROM event_on) = extract(year FROM ${TODAY})) AS marriages,
      count(*) FILTER (WHERE kind = 'death' AND extract(year FROM coalesce(event_on, (decided_at AT TIME ZONE 'Asia/Kolkata')::date)) = extract(year FROM ${TODAY})) AS deaths,
      count(*) FILTER (WHERE kind = 'graduate' AND extract(year FROM (decided_at AT TIME ZONE 'Asia/Kolkata')::date) = extract(year FROM ${TODAY})) AS graduates,
      count(*) FILTER (WHERE kind = 'graduate' AND field = 'doctor') AS doctors
    FROM erp_post WHERE status = 'live'`);
  const r = rows[0];
  return { year: num(r.year), marriages: num(r.marriages), deaths: num(r.deaths), graduates: num(r.graduates), doctors: num(r.doctors) };
}

/** One committee member puts it up, or declines it. A clash of marriage dates is said, not stopped: the committee knows best. */
export async function decidePost(u: User, id: number, up: boolean, note: string | null): Promise<string | null> {
  const p = await getPost(id);
  if (!p || p.status !== "waiting") return "This post has already been seen to.";
  if (up) {
    await db()`
      UPDATE erp_post SET status = 'live', decided_at = now(), decided_by = ${u.id}, decision_note = ${note},
        ends_on = ${endsOn(p.kind, p.event_on)}::date
      WHERE id = ${id} AND status = 'waiting'`;
    await logChange(u.id, "decided", "post", id, `Put up on the Pewe board: ${POST_KINDS[p.kind].en}, "${p.title}"`);
    announcePost(p);
  } else {
    await db()`
      UPDATE erp_post SET status = 'declined', decided_at = now(), decided_by = ${u.id}, decision_note = ${note}
      WHERE id = ${id} AND status = 'waiting'`;
    await logChange(u.id, "decided", "post", id, `Did not put up: ${POST_KINDS[p.kind].en}, "${p.title}"${note ? ` (${note})` : ""}`);
  }
  return null;
}

/** Taken down from the board by a committee member. */
export async function takeDownPost(u: User, id: number): Promise<void> {
  const p = await getPost(id);
  if (!p || p.status !== "live") return;
  await db()`UPDATE erp_post SET status = 'removed', decided_at = now(), decided_by = ${u.id}, decision_note = 'Taken down by the Management.' WHERE id = ${id}`;
  await logChange(u.id, "cancelled", "post", id, `Took down from the Pewe board: "${p.title}"`);
}

/** The most photos a business shows. */
export const BUSINESS_PHOTOS = 4;

/**
 * A business that is up, changed by the office: its words, which photos stay,
 * and new photos (first or last). The first photo is its sign on the list.
 * Nobody is told on the phones: it is the same post, at the same address.
 */
export async function changeBusiness(
  u: User,
  id: number,
  words: { title: string; field: string | null; place: string | null; body: string | null },
  photos: { keep: number[]; add: { bytes: Buffer; mime: string }[]; addFirst: boolean },
): Promise<string | null> {
  const p = await getPost(id);
  if (!p || p.kind !== "business" || p.status !== "live") return "This business is not up on the board.";
  const had = (await db()`SELECT id FROM erp_file WHERE post_id = ${id} AND kind = 'post' AND removed_at IS NULL ORDER BY id`).map((r) => num(r.id));
  const keep = had.filter((f) => photos.keep.includes(f));
  if (keep.length + photos.add.length > BUSINESS_PHOTOS) return `At most ${BUSINESS_PHOTOS} photos. Untick one to make room.`;
  const sql = db();
  const steps = [
    sql`UPDATE erp_post SET title = ${words.title}, field = ${words.field}, place = ${words.place}, body = ${words.body} WHERE id = ${id}`,
  ];
  const addOne = (f: { bytes: Buffer; mime: string }) =>
    sql`INSERT INTO erp_file (kind, mime, bytes, post_id, uploaded_by) VALUES ('post', ${f.mime}, ${f.bytes}, ${id}, ${u.id})`;
  // photos show in the order they were kept, so new ones go first by keeping
  // the old ones again after them, and the earlier copies are taken off
  const rebuild = photos.addFirst && photos.add.length > 0 && keep.length > 0;
  const off = rebuild ? had : had.filter((f) => !keep.includes(f));
  if (off.length) steps.push(sql`UPDATE erp_file SET removed_at = now(), removed_by = ${u.id} WHERE post_id = ${id} AND id = ANY(${off}::bigint[])`);
  for (const f of photos.add) steps.push(addOne(f));
  if (rebuild)
    for (const f of keep)
      steps.push(sql`
        INSERT INTO erp_file (kind, mime, bytes, caption, post_id, uploaded_by)
        SELECT kind, mime, bytes, caption, post_id, uploaded_by FROM erp_file WHERE id = ${f} AND post_id = ${id}`);
  await sql.transaction(steps);
  const gone = had.length - keep.length;
  const what = [
    p.title !== words.title || p.field !== words.field || p.place !== words.place || p.body !== words.body ? "the words" : null,
    gone ? `${gone} photo${gone === 1 ? "" : "s"} taken off` : null,
    photos.add.length ? `${photos.add.length} new photo${photos.add.length === 1 ? "" : "s"} put ${photos.addFirst ? "first" : "last"}` : null,
  ].filter(Boolean);
  await logChange(u.id, "changed", "post", id, `Changed the business "${words.title}"${what.length ? `: ${what.join(", ")}` : ""}`);
  return null;
}

/**
 * For the village page: how many posts are up, and the newest two. Never fails
 * the page. `member`: anyone not signed in as a member sees only open ones.
 */
export async function boardForFront(member: boolean): Promise<{ up: number; latest: { id: number; kind: string; when: string; title: string }[] } | null> {
  try {
    const posts = await livePosts();
    const latest = posts
      .filter((x) => member || isOpenKind(x.kind))
      .sort((a, b) => (b.decided_at ?? "").localeCompare(a.decided_at ?? ""))
      .slice(0, 2)
      .map((x) => ({
        id: x.id,
        kind: POST_KINDS[x.kind].en,
        when: x.event_on ? boardDate(x.event_on) : boardDate((x.decided_at ?? x.created_at).slice(0, 10)),
        // a death is told without the name: the notice itself is on the board
        title: x.kind === "death" ? "A death notice is on the board." : x.title,
      }));
    return { up: posts.length, latest };
  } catch {
    return null;
  }
}
