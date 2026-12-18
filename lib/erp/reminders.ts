import "server-only";
import { db, num } from "./db";
import { tellAccountant, tellCommittee } from "./push";

/**
 * The morning reminder: one note on the committee's phones, and one on the
 * Accountant's, only when something has been waiting too long. Nothing is
 * sent on a quiet day.
 */
export async function waitingTooLong(): Promise<{ requests: number; untold: number; posts: number; payments: number }> {
  const rows = await db()`
    SELECT
      (SELECT count(*) FROM erp_enquiry WHERE status = 'waiting' AND held_at IS NULL AND created_at < now() - interval '2 days') AS requests,
      (SELECT count(*) FROM erp_enquiry WHERE status IN ('approved', 'declined') AND told_at IS NULL AND decided_at < now() - interval '1 day') AS untold,
      (SELECT count(*) FROM erp_post WHERE status = 'waiting' AND created_at < now() - interval '1 day') AS posts,
      (SELECT count(*) FROM erp_paid_note WHERE status = 'waiting' AND created_at < now() - interval '2 days') AS payments`;
  const r = rows[0];
  return { requests: num(r.requests), untold: num(r.untold), posts: num(r.posts), payments: num(r.payments) };
}

const many = (n: number, one: string, more: string) => `${n} ${n === 1 ? one : more}`;

export async function sendReminders(): Promise<{ requests: number; untold: number; posts: number; payments: number }> {
  const w = await waitingTooLong();
  const lines = [
    w.requests ? `${many(w.requests, "request", "requests")} waiting over 2 days` : "",
    w.untold ? `${many(w.untold, "person", "people")} decided but not told yet` : "",
    w.posts ? `${many(w.posts, "board post", "board posts")} waiting` : "",
  ].filter(Boolean);
  if (lines.length)
    tellCommittee({
      title: "PSWS: waiting for the Management",
      body: lines.join(" · "),
      url: w.requests || w.untold ? "/erp/requests" : "/erp/board",
      tag: "morning-reminder",
    });
  if (w.payments)
    tellAccountant({
      title: "PSWS: payments to find",
      body: `${many(w.payments, "payment", "payments")} from the Donate page waiting over 2 days`,
      url: "/erp/payments",
      tag: "morning-payments",
    });
  return w;
}
