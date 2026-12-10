import "server-only";
import { sendingOff } from "@/lib/sending";
import { after } from "next/server";
import webpush from "web-push";
import { db, num } from "./db";
import { isLang, type Lang } from "@/lib/lang";

/**
 * A word on the phone: notifications through the PSWS app on the home
 * screen. Each phone that turned them on has a row in erp_push; a message
 * is sealed with that phone's own keys, sent through the browser's push
 * service, and shown by the service worker (app/erp/sw.js). Anyone with the
 * Pewe app, signed in or not, can be told too: see "Pewe" below (app/sw.js).
 *
 * The keys that sign the sending live only in the Vercel project settings:
 * VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY and VAPID_SUBJECT (the site's URL).
 * Without them nothing is offered and nothing is sent.
 *
 * Sending never holds a page up and never fails it: it runs after the
 * response has gone, and a phone that cannot be reached is simply dropped.
 */

export interface PushMessage {
  title: string;
  body: string;
  /** where a tap opens, under /erp */
  url: string;
  /** the same tag replaces an earlier notification instead of stacking */
  tag?: string;
}

export const pushOn = () => !!(process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);

/** The public half of the key, for the phone to subscribe with. Null when notifications are not set up. */
export const pushPublicKey = (): string | null => (pushOn() ? process.env.VAPID_PUBLIC_KEY! : null);

/** Who is sending, for the push service's records: the site's own address, or a mailto. */
function subject(): string {
  const ok = (s: string | undefined) => !!s && /^(https:|mailto:)/.test(s);
  if (ok(process.env.VAPID_SUBJECT)) return process.env.VAPID_SUBJECT!;
  if (ok(process.env.NEXT_PUBLIC_SITE_URL)) return process.env.NEXT_PUBLIC_SITE_URL!;
  return "https://pewe-psws.com";
}

let ready: boolean | null = null;
function setUp(): boolean {
  // a preview build never sends: nothing reaches a real phone while a design is tested
  if (!pushOn() || sendingOff()) return false;
  if (ready === null) {
    try {
      webpush.setVapidDetails(subject(), process.env.VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
      ready = true;
    } catch {
      // a key that is not a key: nothing is ever sent, and nothing else is held up
      ready = false;
    }
  }
  return ready;
}

export interface Subscription {
  endpoint: string;
  keys: { p256dh: string; auth: string };
}

/** The phone's address, kept against the person signed in. The same phone signing in as someone else moves to them. */
export async function savePush(userId: number, s: Subscription) {
  await db()`
    INSERT INTO erp_push (user_id, endpoint, p256dh, auth, last_ok_at)
    VALUES (${userId}, ${s.endpoint}, ${s.keys.p256dh}, ${s.keys.auth}, now())
    ON CONFLICT (endpoint) DO UPDATE
      SET user_id = EXCLUDED.user_id, p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, last_ok_at = now(), failed = 0`;
}

export async function removePush(endpoint: string) {
  await db()`DELETE FROM erp_push WHERE endpoint = ${endpoint}`;
}

/* ------------------------------------------------------------ who gets told */

/** The people who approve: asks, changes and deletions. */
export async function tellApprovers(m: PushMessage, except: number | null = null) {
  const rows = await db()`SELECT id FROM erp_user WHERE approver AND active AND id IS DISTINCT FROM ${except}`;
  send(rows.map((r) => num(r.id)), m);
}

/** The PSWS Accountant's account, whoever holds it, and the website's owner covering for them. */
export async function tellAccountant(m: PushMessage) {
  const rows = await db()`
    SELECT id FROM erp_user WHERE active AND phone IN ('accountant', 'owner')
    UNION SELECT held_by FROM erp_user WHERE phone = 'accountant' AND held_by IS NOT NULL`;
  send(rows.map((r) => num(r.id)), m);
}

/** The office's admins. */
export async function tellAdmins(m: PushMessage, except: number | null = null) {
  const rows = await db()`SELECT id FROM erp_user WHERE role = 'admin' AND active AND id IS DISTINCT FROM ${except}`;
  send(rows.map((r) => num(r.id)), m);
}

/** The committee in the office: everyone who may put a post up on the Pewe board. */
export async function tellCommittee(m: PushMessage, except: number | null = null) {
  const rows = await db()`SELECT id FROM erp_user WHERE role IN ('admin', 'editor') AND active AND id IS DISTINCT FROM ${except}`;
  send(rows.map((r) => num(r.id)), m);
}

/** Everyone with a page: members and the office alike. */
export async function tellEveryone(m: PushMessage, except: number | null = null) {
  const rows = await db()`SELECT DISTINCT user_id AS id FROM erp_push WHERE user_id IS DISTINCT FROM ${except}`;
  send(rows.map((r) => num(r.id)), m);
}

export function tellUser(userId: number, m: PushMessage) {
  send([userId], m);
}

/* ------------------------------------------------------------ sending */

function send(userIds: number[], m: PushMessage) {
  try {
    if (!userIds.length || !setUp()) return;
    const job = () => deliver(userIds, m).catch(() => undefined);
    try {
      // once the page has been answered, never before
      after(job);
    } catch {
      void job();
    }
  } catch {
    // telling a phone is never worth failing the page over
  }
}

async function deliver(userIds: number[], m: PushMessage) {
  const rows = await db()`
    SELECT p.id, p.endpoint, p.p256dh, p.auth FROM erp_push p JOIN erp_user u ON u.id = p.user_id
    WHERE p.user_id = ANY(${userIds}::bigint[]) AND u.active`;
  const payload = JSON.stringify({ title: m.title, body: m.body, url: m.url, tag: m.tag ?? null });
  await Promise.all(
    rows.map(async (r) => {
      const sub = { endpoint: String(r.endpoint), keys: { p256dh: String(r.p256dh), auth: String(r.auth) } };
      try {
        await webpush.sendNotification(sub, payload, { TTL: 24 * 3600, urgency: "normal", timeout: 8000 });
        await db()`UPDATE erp_push SET last_ok_at = now(), failed = 0 WHERE id = ${num(r.id)}`;
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        // the phone has turned notifications off, or the app is gone: forget it
        if (code === 404 || code === 410) await db()`DELETE FROM erp_push WHERE id = ${num(r.id)}`;
        else await db()`UPDATE erp_push SET failed = failed + 1 WHERE id = ${num(r.id)}`;
      }
    }),
  );
  // a phone that has not answered in a long while is let go too
  await db()`DELETE FROM erp_push WHERE failed >= 20`;
}

/* ------------------------------------------------------------ Pewe: anyone with the app, no login */

/**
 * Anyone who keeps Pewe on the home screen can be told, with no login: a
 * phone's address in erp_push_public, with what it wants (every new post on
 * the board, or only deaths and meetings; the morning note or not) and the
 * language it reads. Nothing else about the person is kept.
 */

export type PewePosts = "all" | "village" | "none";
export interface PewePrefs {
  posts: PewePosts;
  morning: boolean;
  lang: Lang;
}

export async function savePewePush(s: Subscription, p: PewePrefs) {
  await db()`
    INSERT INTO erp_push_public (endpoint, p256dh, auth, posts, morning, lang, last_ok_at)
    VALUES (${s.endpoint}, ${s.keys.p256dh}, ${s.keys.auth}, ${p.posts}, ${p.morning}, ${p.lang}, now())
    ON CONFLICT (endpoint) DO UPDATE
      SET p256dh = EXCLUDED.p256dh, auth = EXCLUDED.auth, posts = EXCLUDED.posts, morning = EXCLUDED.morning,
          lang = EXCLUDED.lang, last_ok_at = now(), failed = 0`;
}

export async function pewePrefs(endpoint: string): Promise<PewePrefs | null> {
  const rows = await db()`SELECT posts, morning, lang FROM erp_push_public WHERE endpoint = ${endpoint}`;
  if (!rows[0]) return null;
  const lang = String(rows[0].lang);
  return { posts: rows[0].posts as PewePosts, morning: !!rows[0].morning, lang: isLang(lang) ? lang : "en" };
}

export async function removePewePush(endpoint: string) {
  await db()`DELETE FROM erp_push_public WHERE endpoint = ${endpoint}`;
}

/** Who hears it: every post, deaths and meetings (those who want every post hear them too), or the morning note. */
export type PeweWho = "all" | "village" | "morning";

/** Tell Pewe, each phone in its own language, once the page has been answered. Never fails the page. */
export function tellPewe(who: PeweWho, make: (lang: Lang) => PushMessage) {
  try {
    if (!setUp()) return;
    const job = () => sendPewe(who, make).catch(() => 0);
    try {
      after(job);
    } catch {
      void job();
    }
  } catch {
    // telling Pewe is never worth failing the page over
  }
}

/** Tell Pewe now and wait: how many phones it reached. For the morning note and the test. */
export async function sendPewe(who: PeweWho, make: (lang: Lang) => PushMessage, only: string | null = null): Promise<number> {
  if (!setUp()) return 0;
  const rows = only
    ? await db()`SELECT id, endpoint, p256dh, auth, lang FROM erp_push_public WHERE endpoint = ${only}`
    : who === "morning"
      ? await db()`SELECT id, endpoint, p256dh, auth, lang FROM erp_push_public WHERE morning`
      : who === "village"
        ? await db()`SELECT id, endpoint, p256dh, auth, lang FROM erp_push_public WHERE posts IN ('all', 'village')`
        : await db()`SELECT id, endpoint, p256dh, auth, lang FROM erp_push_public WHERE posts = 'all'`;
  const said = new Map<string, string>();
  const payload = (l: string) => {
    if (!said.has(l)) {
      const m = make(isLang(l) ? l : "en");
      said.set(l, JSON.stringify({ title: m.title, body: m.body, url: m.url, tag: m.tag ?? null }));
    }
    return said.get(l)!;
  };
  let reached = 0;
  // a few hundred phones at most: forty at a time, so no one push service is flooded
  for (let i = 0; i < rows.length; i += 40) {
    await Promise.all(
      rows.slice(i, i + 40).map(async (r) => {
        const sub = { endpoint: String(r.endpoint), keys: { p256dh: String(r.p256dh), auth: String(r.auth) } };
        try {
          await webpush.sendNotification(sub, payload(String(r.lang)), { TTL: 12 * 3600, urgency: "normal", timeout: 8000 });
          reached += 1;
          await db()`UPDATE erp_push_public SET last_ok_at = now(), failed = 0 WHERE id = ${num(r.id)}`;
        } catch (e) {
          const code = (e as { statusCode?: number }).statusCode;
          if (code === 404 || code === 410) await db()`DELETE FROM erp_push_public WHERE id = ${num(r.id)}`;
          else await db()`UPDATE erp_push_public SET failed = failed + 1 WHERE id = ${num(r.id)}`;
        }
      }),
    );
  }
  await db()`DELETE FROM erp_push_public WHERE failed >= 20`;
  return reached;
}

/** A test, to the person's own phones, now: how many it reached. */
export async function testUser(userId: number): Promise<number> {
  if (!setUp()) return 0;
  const before = await db()`SELECT count(*) AS n FROM erp_push WHERE user_id = ${userId}`;
  if (!num(before[0].n)) return 0;
  await deliver([userId], { title: "PSWS: test", body: "Notifications work on this phone.", url: "/erp", tag: "test" });
  const after_ = await db()`SELECT count(*) AS n FROM erp_push WHERE user_id = ${userId} AND last_ok_at > now() - interval '1 minute'`;
  return num(after_[0].n);
}
