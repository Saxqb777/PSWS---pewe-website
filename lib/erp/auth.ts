import "server-only";
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { db, logChange, num } from "./db";
import { OWNER_PHONE, canDo, handlesMoney, type Role } from "./labels";
import { demoOn, portalOn } from "./flags";

/**
 * Who is using the office, and what they may do.
 *
 * Everyone has their own login: their phone number and a password they set
 * themselves from a link an admin sends them on WhatsApp. Passwords are kept
 * only as scrypt hashes, sessions and links only as SHA-256 hashes, so the
 * database never holds anything that would let someone in.
 */

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number, opts: object) => Promise<Buffer>;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export const SESSION_COOKIE = "psws_office";
const SESSION_DAYS = 30;
const INVITE_DAYS = 7;
const MAX_TRIES = 5;
const LOCK_MINUTES = 15;

export interface User {
  id: number;
  name: string;
  phone: string;
  role: Role;
  post: string | null;
  /** sees the full books, with the names of the families helped */
  full_books?: boolean;
  member_no: string | null;
}

/* ------------------------------------------------------------ passwords */

export async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$16384$8$1$${salt.toString("base64")}$${key.toString("base64")}`;
}

async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  const [algo, n, r, p, salt, key] = stored.split("$");
  if (algo !== "scrypt") return false;
  const want = Buffer.from(key, "base64");
  const got = await scrypt(pw, Buffer.from(salt, "base64"), want.length, { N: Number(n), r: Number(r), p: Number(p) });
  return got.length === want.length && timingSafeEqual(got, want);
}

export const passwordProblem = (pw: string) =>
  pw.length < 8 ? "Use at least 8 letters or numbers. (Kam se kam 8 akshar.)" : null;

/* ------------------------------------------------------------ sessions */

async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  // sessions that ran out are swept away as new ones start
  await db()`DELETE FROM erp_session WHERE expires_at < now() - interval '1 day'`;
  await db()`INSERT INTO erp_session (token_hash, user_id, expires_at) VALUES (${sha(token)}, ${userId}, ${expires})`;
  await db()`UPDATE erp_user SET last_login_at = now(), failed_logins = 0, locked_until = NULL WHERE id = ${userId}`;
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/erp",
    expires,
  });
}

/**
 * Signed in with Google: the office person whose Gmail this is gets a session,
 * as with their password. False when no one in the office has this Gmail, or
 * when two people share it (then neither, by Google). The owner's and the
 * Accountant's shared accounts are never opened this way.
 */
export async function officeSignInByEmail(email: string): Promise<boolean> {
  const rows = await db()`
    SELECT id, role FROM erp_user
     WHERE active AND lower(first_email) = ${email} AND phone NOT IN (${OWNER_PHONE}, ${ACCOUNTANT_PHONE})
     ORDER BY id LIMIT 2`;
  if (rows.length !== 1) return false;
  if (rows[0].role === "member" && !portalOn()) return false;
  await startSession(num(rows[0].id));
  return true;
}

/** The person signed in on this browser, or null. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await db()`
    SELECT u.id, u.name, u.phone, u.role, u.post, u.member_no, u.full_books
    FROM erp_session s JOIN erp_user u ON u.id = s.user_id
    WHERE s.token_hash = ${sha(token)} AND s.expires_at > now() AND u.active`;
  const u = rows[0];
  return u
    ? {
        id: num(u.id),
        name: String(u.name),
        phone: String(u.phone),
        role: u.role as Role,
        post: (u.post as string) ?? null,
        member_no: (u.member_no as string) ?? null,
        full_books: !!u.full_books,
      }
    : null;
}

/** For every office page and action: signed in, and allowed to do this. A member with only a portal goes to it. */
/** A page under /erp that a sign-in may return to: nothing else, so the sign-in cannot be sent elsewhere. */
export const NEXT_OK = /^\/erp\/[a-z0-9/?=&_-]*$/i;

/** The sign-in page, remembering where the person was going, so a link from WhatsApp opens once they are in. */
export const loginPath = (next: string | null) =>
  next && NEXT_OK.test(next) && !next.startsWith("/erp/login") ? `/erp/login?next=${encodeURIComponent(next)}` : "/erp/login";

/** Where the person was going: as given, or as the middleware wrote it on the request. */
async function wherever(next: string | null): Promise<string | null> {
  if (next) return next;
  try {
    return (await headers()).get("x-erp-path");
  } catch {
    return null;
  }
}

/** The namaz times: kept by an admin or by the PSWS Accountant. */
export async function requireNamazKeeper(): Promise<User> {
  const u = await requireUser("editor");
  if (u.role !== "accountant" && !canDo(u.role, "admin")) redirect("/erp?denied=1");
  return u;
}

export async function requireUser(need: Role = "viewer", next: string | null = null): Promise<User> {
  const u = await currentUser();
  // the preview opens with no password: straight in as the sample President
  if (!u) redirect((await isDemo()) ? demoPath("committee", await wherever(next)) : loginPath(await wherever(next)));
  if (u.role === "member") redirect("/erp/me");
  if (!canDo(u.role, need)) redirect("/erp?denied=1");
  return u;
}

/**
 * For every portal page: signed in, as anyone with a PSWS number.
 * The website's owner has no portal of their own, but can look at anyone's
 * from the control room, to help them: they then see that person's pages.
 */
export async function requireMember(next: string | null = null): Promise<User & { member_no: string }> {
  // who it is first: reading the cookie keeps these pages from being built once, ahead of time
  const u = await currentUser();
  if (!portalOn()) notFound();
  if (!u) redirect((await isDemo()) ? demoPath("member", await wherever(next)) : loginPath(await wherever(next)));
  // the Accountant's account is for the books: it has no portal and gives nothing
  if (u.role === "accountant") redirect("/erp");
  if (u.phone === OWNER_PHONE) {
    const them = await lookingAt(u);
    if (!them) redirect("/erp/control");
    // only looking: a number is never given out on their behalf
    return { ...them, member_no: them.member_no ?? "No number yet" };
  }
  const member_no = u.member_no ?? (await assignMemberNo(u.id));
  return { ...u, member_no };
}

/** For every portal action: the member themselves. The owner, only looking, can do nothing in their name. */
export async function actingMember(): Promise<User & { member_no: string }> {
  const u = await currentUser();
  if (u?.phone === OWNER_PHONE) redirect("/erp/me?lookonly=1");
  return requireMember();
}

/** For everything that adds or changes money: the PSWS Accountant, or the website owner covering for them. Everyone else sees the money. */
export async function requireAccountant(): Promise<User> {
  const u = await requireUser();
  if (!handlesMoney(u)) redirect("/erp/money?accountant=1");
  return u;
}

/** For the control room: only the website owner. For anyone else it is not there at all. */
export async function requireOwner(): Promise<User> {
  const u = await requireUser("admin");
  if (u.phone !== OWNER_PHONE) notFound();
  return u;
}

/* ------------------------------------------------------------ the owner, working as the Accountant */

/** The owner's own session, kept aside while they work as the Accountant, so one tap brings them back. */
const OWNER_BACK_COOKIE = "psws_owner_back";

const sessionCookie = (expires: Date) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/erp",
  expires,
});

/** Does this person hold the PSWS Accountant's account, and so may switch to it from their own login? */
export async function holdsAccountant(userId: number): Promise<boolean> {
  const rows = await db()`SELECT 1 FROM erp_user WHERE phone = ${ACCOUNTANT_PHONE} AND active AND held_by = ${userId}`;
  return !!rows[0];
}

/**
 * Whoever holds the Accountant's account switches to it from their own login,
 * without its password; so does the owner while no one else holds it. Their
 * own session is kept aside, so one tap brings them back.
 */
export async function workAsAccountant(u: User): Promise<boolean> {
  const jar = await cookies();
  const ownToken = jar.get(SESSION_COOKIE)?.value;
  const rows = await db()`SELECT id, held_by, active FROM erp_user WHERE phone = ${ACCOUNTANT_PHONE}`;
  const acc = rows[0];
  if (!ownToken || !acc?.active || u.role === "accountant") return false;
  const holder = acc.held_by == null ? null : num(acc.held_by);
  const may = u.phone === OWNER_PHONE ? holder == null || holder === u.id : holder === u.id;
  if (!may) return false;
  await logChange(u.id, "access", "user", num(acc.id), "Switched to the PSWS Accountant's account");
  await startSession(num(acc.id));
  jar.set(OWNER_BACK_COOKIE, ownToken, sessionCookie(new Date(Date.now() + SESSION_DAYS * 864e5)));
  return true;
}

/** Whose own session waits behind the Accountant's: the owner, or the holder by name. */
export async function whoBehind(): Promise<{ owner: boolean; name: string } | null> {
  const back = (await cookies()).get(OWNER_BACK_COOKIE)?.value;
  if (!back) return null;
  const rows = await db()`
    SELECT u.phone, u.name FROM erp_session s JOIN erp_user u ON u.id = s.user_id
    WHERE s.token_hash = ${sha(back)} AND s.expires_at > now() AND u.active AND u.role <> 'accountant'`;
  return rows[0] ? { owner: rows[0].phone === OWNER_PHONE, name: String(rows[0].name) } : null;
}

/** Is the owner's own session waiting behind this one? */
export async function ownerBehind(): Promise<boolean> {
  return !!(await whoBehind())?.owner;
}

/** Back from the Accountant's account to their own: the Accountant's session ends. */
export async function backToOwner(): Promise<boolean> {
  if (!(await whoBehind())) return false;
  const jar = await cookies();
  const back = jar.get(OWNER_BACK_COOKIE)!.value;
  const now = jar.get(SESSION_COOKIE)?.value;
  if (now) await db()`DELETE FROM erp_session WHERE token_hash = ${sha(now)}`;
  const rows = await db()`SELECT expires_at FROM erp_session WHERE token_hash = ${sha(back)}`;
  jar.set(SESSION_COOKIE, back, sessionCookie(new Date(rows[0].expires_at as string)));
  jar.delete({ name: OWNER_BACK_COOKIE, path: "/erp" });
  return true;
}

/** Hand the Accountant's account to someone (or back to the owner, with null): its password is cleared and it is signed out. */
export async function handOverAccountant(by: User, toUserId: number | null): Promise<{ id: number; token: string | null }> {
  const rows = await db()`
    UPDATE erp_user SET held_by = ${toUserId}, held_since = now(), password_hash = NULL, failed_logins = 0, locked_until = NULL
    WHERE phone = ${ACCOUNTANT_PHONE} RETURNING id`;
  const id = num(rows[0].id);
  await db()`DELETE FROM erp_session WHERE user_id = ${id}`;
  // the new holder chooses the account's password with a link, as anyone new in the office does
  return { id, token: toUserId ? await makeInvite(id, by.id) : null };
}

/* ------------------------------------------------------------ the owner, looking at someone's portal */

export const LOOK_COOKIE = "psws_look";

/** Whose portal the owner is looking at on this browser, or null. Anyone else's cookie counts for nothing. */
export async function lookingAt(u: User | null = null): Promise<User | null> {
  const me = u ?? (await currentUser());
  if (me?.phone !== OWNER_PHONE) return null;
  const id = Number((await cookies()).get(LOOK_COOKIE)?.value);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const rows = await db()`
    SELECT id, name, phone, role, post, member_no FROM erp_user WHERE id = ${id} AND phone <> ${OWNER_PHONE}`;
  const r = rows[0];
  return r
    ? {
        id: num(r.id),
        name: String(r.name),
        phone: String(r.phone),
        role: r.role as Role,
        post: (r.post as string) ?? null,
        member_no: (r.member_no as string) ?? null,
      }
    : null;
}

/** Where someone lands after signing in. */
export const homePath = () => (portalOn() ? "/erp/me" : "/erp");

/**
 * A PSWS number of their own, PSWS- and five random digits, given once and
 * never reused. Random, so a number says nothing about who joined when.
 */
export async function assignMemberNo(userId: number): Promise<string> {
  for (let i = 0; i < 20; i++) {
    const no = `PSWS-${10000 + (randomBytes(4).readUInt32BE() % 90000)}`;
    const rows = await db()`
      UPDATE erp_user SET member_no = coalesce(member_no, ${no}), member_since = coalesce(member_since, current_date)
      WHERE id = ${userId} AND NOT EXISTS (SELECT 1 FROM erp_user WHERE member_no = ${no})
      RETURNING member_no`;
    if (rows[0]) return String(rows[0].member_no);
    const had = await db()`SELECT member_no FROM erp_user WHERE id = ${userId}`;
    if (had[0]?.member_no) return String(had[0].member_no);
  }
  throw new Error("Could not find a free member number");
}

/** Signing out ends this session, any session kept aside behind it, and forgets who was being looked at. */
export async function endSession() {
  const jar = await cookies();
  for (const name of [SESSION_COOKIE, OWNER_BACK_COOKIE]) {
    const token = jar.get(name)?.value;
    if (token) await db()`DELETE FROM erp_session WHERE token_hash = ${sha(token)}`;
    jar.delete({ name, path: "/erp" });
  }
  jar.delete({ name: LOOK_COOKIE, path: "/erp" });
}

/** One wrong try, counted in the database itself, so twenty tries at once cannot all read zero. Locks on the fifth. */
async function wrongTry(userId: number): Promise<"locked" | "bad"> {
  const rows = await db()`
    UPDATE erp_user SET
      locked_until = CASE WHEN failed_logins + 1 >= ${MAX_TRIES} THEN now() + make_interval(mins => ${LOCK_MINUTES}) ELSE locked_until END,
      failed_logins = CASE WHEN failed_logins + 1 >= ${MAX_TRIES} THEN 0 ELSE failed_logins + 1 END
    WHERE id = ${userId} RETURNING locked_until > now() AS locked`;
  return rows[0]?.locked ? "locked" : "bad";
}

/* ------------------------------------------------------------ signing in */

export type LoginResult = "ok" | "bad" | "locked" | "no-password";

/** Signing in with a mobile number, or (with the portal on) a PSWS number. */
export async function tryLogin(who: { phone: string } | { member_no: string }, password: string): Promise<LoginResult> {
  const rows =
    "member_no" in who
      ? await db()`
          SELECT id, password_hash, failed_logins, locked_until > now() AS locked
          FROM erp_user WHERE member_no = ${who.member_no} AND active`
      : await db()`
          SELECT id, password_hash, failed_logins, locked_until > now() AS locked
          FROM erp_user WHERE phone = ${who.phone} AND active`;
  const u = rows[0];
  if (!u) {
    // same work as a real check, so a wrong number cannot be told apart by speed
    await verifyPassword(password, `scrypt$16384$8$1$${"A".repeat(24)}$${"A".repeat(88)}`).catch(() => false);
    return "bad";
  }
  if (u.locked) return "locked";
  if (!u.password_hash) return "no-password";
  if (await verifyPassword(password, String(u.password_hash))) {
    await startSession(num(u.id));
    return "ok";
  }
  return wrongTry(num(u.id));
}

/* A first sign-in is only by the person's own link (makeInvite below): a phone number and a Gmail are not proof. */

/** This site's address, for links sent on WhatsApp. */
export async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "pewe-psws.com";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/* ------------------------------------------------------------ links to set a password */

/** A fresh link for someone to set (or reset) their password. Older unused links stop working. */
export async function makeInvite(userId: number, by: number): Promise<string> {
  const token = randomBytes(24).toString("base64url");
  await db()`DELETE FROM erp_invite WHERE user_id = ${userId} AND used_at IS NULL`;
  await db()`INSERT INTO erp_invite (token_hash, user_id, expires_at, created_by)
             VALUES (${sha(token)}, ${userId}, now() + make_interval(days => ${INVITE_DAYS}), ${by})`;
  return token;
}

export async function readInvite(
  token: string,
): Promise<{ userId: number; name: string; accountant: boolean; holder: string | null } | null> {
  if (!token) return null;
  const rows = await db()`
    SELECT u.id, u.name, u.role, h.name AS holder FROM erp_invite i JOIN erp_user u ON u.id = i.user_id
      LEFT JOIN erp_user h ON h.id = u.held_by AND h.phone <> ${OWNER_PHONE}
    WHERE i.token_hash = ${sha(token)} AND i.used_at IS NULL AND i.expires_at > now() AND u.active`;
  const r = rows[0];
  return r
    ? { userId: num(r.id), name: String(r.name), accountant: r.role === "accountant", holder: (r.holder as string) ?? null }
    : null;
}

export async function redeemInvite(token: string, password: string): Promise<boolean> {
  const inv = await readInvite(token);
  if (!inv) return false;
  const hash = await hashPassword(password);
  await db()`UPDATE erp_invite SET used_at = now() WHERE token_hash = ${sha(token)}`;
  await db()`UPDATE erp_user SET password_hash = ${hash}, failed_logins = 0, locked_until = NULL WHERE id = ${inv.userId}`;
  await db()`DELETE FROM erp_session WHERE user_id = ${inv.userId}`;
  await startSession(inv.userId);
  return true;
}

/** For changing a password: is this the person's current one? */
export async function checkPassword(userId: number, password: string): Promise<boolean> {
  const rows = await db()`SELECT password_hash FROM erp_user WHERE id = ${userId} AND active`;
  return rows[0]?.password_hash ? verifyPassword(password, String(rows[0].password_hash)) : false;
}

/** A new password, and every other browser signed in as this person is signed out. */
export async function changePassword(userId: number, password: string) {
  const hash = await hashPassword(password);
  await db()`UPDATE erp_user SET password_hash = ${hash} WHERE id = ${userId}`;
  await db()`DELETE FROM erp_session WHERE user_id = ${userId}`;
  await startSession(userId);
}

/* ------------------------------------------------------------ the very first admin */

/**
 * The office starts with nobody in it. The first admin is made once, with
 * the setup code given to the website's owner. Only the code's digest is
 * kept here; ERP_SETUP_CODE in Vercel replaces it without a commit.
 */
const FALLBACK_SETUP_DIGEST = "227508b935427162a4834801453b3de429d779610299557f3a97976cf8f8f4fc";

export function setupCodeOk(code: string): boolean {
  const want = process.env.ERP_SETUP_CODE ? sha(process.env.ERP_SETUP_CODE) : FALLBACK_SETUP_DIGEST;
  const got = sha(code.trim());
  return got.length === want.length && timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

/** Whether anyone from the committee has been given access (the owner's private link does not count). */
export async function hasAnyone(): Promise<boolean> {
  const rows = await db()`SELECT 1 FROM erp_user WHERE phone <> ${OWNER_PHONE} LIMIT 1`;
  return rows.length > 0;
}

export async function createFirstAdmin(name: string, phone: string, post: string | null, password: string): Promise<boolean> {
  const hash = await hashPassword(password);
  // only when the office is still empty, in one statement so two tries cannot both win
  const rows = await db()`
    INSERT INTO erp_user (name, phone, role, post, password_hash)
    SELECT ${name}, ${phone}, 'admin', ${post}, ${hash}
    WHERE NOT EXISTS (SELECT 1 FROM erp_user WHERE phone <> ${OWNER_PHONE})
    RETURNING id`;
  if (!rows[0]) return false;
  await startSession(num(rows[0].id));
  return true;
}

/* ------------------------------------------------------------ the owner's private link */

/**
 * The website's owner gets in with a private link instead of a password:
 * /erp/key#<key>. The key travels after the #, so it never reaches the
 * server's logs; the page hands it to the server once. Only its digest is
 * kept here; ERP_OWNER_KEY in Vercel replaces it without a commit.
 *
 * The owner is an admin who does not appear in the office: not under People
 * with access, and as "Office" in the history and on entries. Changing
 * ERP_OWNER_KEY in Vercel switches the link off.
 */
export { OWNER_PHONE };
/** The PSWS Accountant's account: one for the job, signed in to with the word "accountant". */
export const ACCOUNTANT_PHONE = "accountant";
const OWNER_DIGEST = "0830b63bec76e8cea778cdc3c7ff6988c2877eb9bc8aa87126bff0cbfecef53f";

function ownerKeyOk(key: string): boolean {
  const want = process.env.ERP_OWNER_KEY ? sha(process.env.ERP_OWNER_KEY) : OWNER_DIGEST;
  const got = sha(key.trim());
  return timingSafeEqual(Buffer.from(got), Buffer.from(want));
}

export async function ownerSignIn(key: string): Promise<"ok" | "bad" | "off"> {
  // the link gets the same five tries as a password: a wrong try counts on the owner's own row
  const own = await db()`SELECT id, locked_until > now() AS locked FROM erp_user WHERE phone = ${OWNER_PHONE}`;
  if (own[0]?.locked) return "bad";
  if (!ownerKeyOk(key)) {
    if (own[0]) await wrongTry(num(own[0].id));
    return "bad";
  }
  // made the first time the link is used; it has no phone and no password, so only the link opens it
  await db()`INSERT INTO erp_user (name, phone, role, post) VALUES ('Saaqib', ${OWNER_PHONE}, 'admin', 'Website owner')
             ON CONFLICT (phone) DO NOTHING`;
  const rows = await db()`SELECT id, active FROM erp_user WHERE phone = ${OWNER_PHONE}`;
  if (!rows[0]?.active) return "off";
  const id = num(rows[0].id);
  // not written to the history: the owner looks over the office without appearing in it
  await startSession(id);
  return "ok";
}

/* ------------------------------------------------------------ the demo copy */

/**
 * The demo, for certain: the switch is on AND the database is the demo's own,
 * which alone has the psws_demo_marker table. Both, so that switching
 * PSWS_DEMO on by mistake on the real office opens nothing.
 */
export async function isDemo(): Promise<boolean> {
  if (!demoOn()) return false;
  // and never on the real website, whatever the switches say
  if (process.env.VERCEL_ENV === "production") return false;
  const rows = await db()`SELECT to_regclass('public.psws_demo_marker') IS NOT NULL AS yes`;
  return rows[0]?.yes === true;
}

/** The preview's three seats: how the committee, the Accountant and a member each see the office. */
export type DemoSeat = "committee" | "accountant" | "member";

/** Where to go to sit in a seat of the preview, coming back to the page the person was on. */
export const demoPath = (seat: DemoSeat, next: string | null = null) =>
  `/erp/demo?as=${seat}` + (next && NEXT_OK.test(next) && !next.startsWith("/erp/demo") ? `&next=${encodeURIComponent(next)}` : "");

/**
 * The preview only: open the office as the sample President, the Accountant
 * or a sample member, with no password. Never on the real office.
 */
export async function demoSit(seat: DemoSeat): Promise<boolean> {
  if (!(await isDemo())) return false;
  const rows =
    seat === "accountant"
      ? await db()`SELECT id FROM erp_user WHERE phone = ${ACCOUNTANT_PHONE} AND active`
      : seat === "member"
        ? await db()`SELECT id FROM erp_user WHERE active AND role = 'member' ORDER BY id LIMIT 1`
        : await db()`
            SELECT id FROM erp_user
            WHERE active AND role = 'admin' AND approver AND phone NOT IN (${OWNER_PHONE}, ${ACCOUNTANT_PHONE})
            ORDER BY id LIMIT 1`;
  if (!rows[0]) return false;
  await startSession(num(rows[0].id));
  return true;
}

/**
 * In the demo copy only, anyone can be any of the sample people with one tap,
 * so the committee can try every side of the portal. Never on the real office.
 */
export async function demoSignIn(userId: number): Promise<boolean> {
  if (!(await isDemo())) return false;
  const rows = await db()`SELECT id FROM erp_user WHERE id = ${userId} AND active AND phone <> ${OWNER_PHONE}`;
  if (!rows[0]) return false;
  await startSession(userId);
  return true;
}
