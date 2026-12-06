import "server-only";
import { clean, cleanLong, isKey, todayIST } from "./labels";
import type { PostFields } from "./board";
import { BLOOD_GROUPS, DEGREES, DIRECTORY, KIND_BOXES, indianMobile, indianNumber, isPostKind } from "@/lib/board";

/**
 * A post for the Pewe board from its form, checked box by box. The words of
 * each kind's boxes are in lib/board. From the website the sender's own
 * mobile is needed, so a committee member can ring before putting it up.
 */
export function readPost(data: FormData, office: boolean): { f: PostFields; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  const kindRaw = data.get("kind");
  if (!isPostKind(kindRaw)) errors.kind = "What is it? Pick one.";
  const kind = isPostKind(kindRaw) ? kindRaw : "news";
  const box = KIND_BOXES[kind];

  const title = clean(data.get("title"), 140);
  if (!title || title.length < 3) errors.title = `${box.title}: write it in a line.`;
  const body = cleanLong(data.get("body"), 1500);

  let event_on: string | null = null;
  if (box.date) {
    const raw = String(data.get("event_on") ?? "").trim();
    if (raw && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) errors.event_on = "Pick the date from the calendar.";
    else if (raw) event_on = raw;
    if (!event_on && box.dateNeeded && !errors.event_on) errors.event_on = `${box.date}: pick it from the calendar.`;
    if (event_on && (kind === "marriage" || kind === "function" || kind === "tournament") && event_on < todayIST()) errors.event_on = "This date has passed. Choose today or a later date.";
    if (event_on && (kind === "death" || kind === "lost") && event_on > todayIST()) errors.event_on = "Pick today or a day before.";
    if (event_on && kind === "scheme" && event_on < todayIST()) errors.event_on = "This last date has gone.";
  }

  let field: string | null = null;
  if (box.field) {
    field = clean(data.get("field"), 120);
    if (kind === "graduate" && field && !isKey(DEGREES, field)) field = null;
    if (kind === "directory" && field && !isKey(DIRECTORY, field)) field = null;
    if (kind === "blood" && field && !(BLOOD_GROUPS as readonly string[]).includes(field)) field = null;
    const picked = kind === "graduate" || kind === "directory" || kind === "blood";
    if (!field && box.fieldNeeded) errors.field = `${box.field}: ${picked ? "pick one" : "write it in a few words"}.`;
  }

  const place = clean(data.get("place"), 80);

  // the number shown on the post: Indian only; the directory takes a landline too
  const contactRaw = String(data.get("contact") ?? "").trim();
  const contact = contactRaw ? (kind === "directory" ? indianNumber(contactRaw) : indianMobile(contactRaw)) : null;
  if (contactRaw && !contact)
    errors.contact = kind === "directory" ? "An Indian number: a 10-digit mobile, or a landline with its STD code." : "An Indian mobile number, 10 digits.";
  if (!contactRaw && box.contactNeeded) errors.contact = "The number to list.";

  const name = clean(data.get("name"), 80);
  if (!name) errors.name = "Your name, so the committee knows who sent it.";
  const phoneRaw = String(data.get("phone") ?? "").trim();
  const phone = phoneRaw ? indianMobile(phoneRaw) : null;
  if (phoneRaw && !phone) errors.phone = "An Indian mobile number, 10 digits.";
  if (!phoneRaw && !office) errors.phone = "Your mobile, so the committee can ring you before it goes up.";

  return { f: { kind, title: title ?? "", body, event_on, field, place, contact, name: name ?? "", phone }, errors };
}
