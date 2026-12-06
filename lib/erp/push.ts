import "server-only";
import { after } from "next/server";
import webpush from "web-push";
import { db, num } from "./db";

/**
 * A word on the phone: notifications through the PSWS app on the home
 * screen. Each phone that turned them on has a row in erp_push; a message
 * is sealed with that phone's own keys, sent through the browser's push
 * service, and shown by the service worker (app/erp/sw.js).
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
  return "https://psws-pewe-website.vercel.app";
}

let ready: boolean | null = null;
function setUp(): boolean {
  if (!pushOn()) return false;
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
