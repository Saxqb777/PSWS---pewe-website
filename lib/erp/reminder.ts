import "server-only";
import { db, logChange } from "./db";
import type { User } from "./auth";

/**
 * The office's own Islamic reminder (a message Papa forwards, a date the
 * imam gives), shown on the front page in place of the built-in one
 * (lib/reminders.ts) from its first day to its last.
 */
export interface OfficeReminder {
  title: string;
  text: string;
  /** first and last day it shows, YYYY-MM-DD */
  from: string;
  until: string;
  at: string;
}

const KEY = "office_reminder";
const today = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);

/** The office's reminder, if it is set at all (for the office page). */
export async function officeReminderSaved(): Promise<OfficeReminder | null> {
  try {
    const rows = await db()`SELECT value FROM erp_setting WHERE key = ${KEY}`;
    return rows[0]?.value ? (JSON.parse(String(rows[0].value)) as OfficeReminder) : null;
  } catch {
    return null;
  }
}

/** The office's reminder, only on the days it shows. Never fails a page. */
export async function officeReminder(): Promise<OfficeReminder | null> {
  const r = await officeReminderSaved();
  const d = today();
  return r && r.from <= d && r.until >= d ? r : null;
}

export async function saveOfficeReminder(u: User, r: OfficeReminder | null): Promise<void> {
  const value = r ? JSON.stringify(r) : null;
  await db()`
    INSERT INTO erp_setting (key, value, updated_at, updated_by) VALUES (${KEY}, ${value}, now(), ${u.id})
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now(), updated_by = EXCLUDED.updated_by`;
  await logChange(u.id, "changed", "office_reminder", null, r ? `Islamic reminder on the front page: "${r.title}" from ${r.from} to ${r.until}` : "Took the Islamic reminder down");
}
