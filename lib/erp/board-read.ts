import "server-only";
import { formPhone } from "@/lib/dial-codes";
import { clean, cleanLong, isKey, todayIST } from "./labels";
import type { PostFields } from "./board";
import { BLOOD_GROUPS, DEATH_ASK, DEGREES, DIRECTORY, KIND_BOXES, WORK_KINDS, indianMobile, indianNumber, isDeathWords, isPostKind } from "@/lib/board";
import { BOARD_FORM } from "@/lib/i18n/board-form";
import { isLang, type Lang } from "@/lib/lang";

/**
 * A post for the Pewe board from its form, checked box by box. The words of
 * each kind's boxes are in lib/board. From the website the sender's own
 * mobile is needed, so a committee member can ring before putting it up.
 */
/** An email box: empty is fine (null); a wrong one is false. */
export function readEmail(raw: unknown): string | null | false {
  const v = String(raw ?? "").trim().toLowerCase();
  if (!v) return null;
  return v.length <= 120 && /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v) ? v : false;
}

export function readPost(data: FormData, office: boolean): { f: PostFields; errors: Record<string, string>; lang: Lang } {
  const errors: Record<string, string> = {};
  // the website's form says which language it was filled in; the office's is English
  const langRaw = data.get("lang");
  const lang: Lang = !office && isLang(langRaw) ? langRaw : "en";
  const e = BOARD_FORM[lang].e;
  const kindRaw = data.get("kind");
  if (!isPostKind(kindRaw)) errors.kind = e.kind;
  const kind = isPostKind(kindRaw) ? kindRaw : "news";
  const box = { ...KIND_BOXES[kind], ...BOARD_FORM[lang].boxes[kind] };

  const title = clean(data.get("title"), 140);
  if (!title || title.length < 3) errors.title = e.title(box.title);
  const body = cleanLong(data.get("body"), 1500);

  let event_on: string | null = null;
  if (box.date) {
    const raw = String(data.get("event_on") ?? "").trim();
    if (raw && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) errors.event_on = e.datePick;
    else if (raw) event_on = raw;
    if (!event_on && box.dateNeeded && !errors.event_on) errors.event_on = e.dateNeeded(box.date);
    if (event_on && (kind === "marriage" || kind === "function" || kind === "tournament") && event_on < todayIST()) errors.event_on = e.past;
    if (event_on && (kind === "death" || kind === "lost") && event_on > todayIST()) errors.event_on = e.notFuture;
    if (event_on && kind === "scheme" && event_on < todayIST()) errors.event_on = e.schemeGone;
  }

  let field: string | null = null;
  if (box.field) {
    field = clean(data.get("field"), 120);
    if (kind === "graduate" && field && !isKey(DEGREES, field)) field = null;
    if (kind === "directory" && field && !isKey(DIRECTORY, field)) field = null;
    if (kind === "blood" && field && !(BLOOD_GROUPS as readonly string[]).includes(field)) field = null;
    if (kind === "work" && field && !isKey(WORK_KINDS, field)) field = null;
    const picked = kind === "graduate" || kind === "directory" || kind === "blood" || kind === "work";
    if (!field && box.fieldNeeded) errors.field = picked ? e.fieldPick(box.field) : e.fieldWrite(box.field);
  }

  // a death notice: the words the family wants on it
  const wordsRaw = data.get("words");
  const words = kind === "death" && isDeathWords(wordsRaw) ? wordsRaw : null;
  if (kind === "death" && !words) errors.words = DEATH_ASK[lang].pick;

  const place = clean(data.get("place"), 80);
  // village work: where exactly, so the committee can find it
  if (kind === "work" && !place) errors.place = e.where;

  // the number shown on the post: Indian only; the directory takes a landline too
  const contactRaw = String(data.get("contact") ?? "").trim();
  const contact = contactRaw ? (kind === "directory" ? indianNumber(contactRaw) : indianMobile(contactRaw)) : null;
  if (contactRaw && !contact)
    errors.contact = kind === "directory" ? e.contactDir : e.mobile;
  if (!contactRaw && box.contactNeeded) errors.contact = e.contactNeeded;

  const name = clean(data.get("name"), 80);
  if (!name) errors.name = e.name;
  const phoneRaw = String(data.get("phone") ?? "").trim();
  const phone = phoneRaw ? formPhone(data, indianMobile) : null;
  if (phoneRaw && !phone) errors.phone = e.mobile;
  if (!phoneRaw && !office) errors.phone = e.phoneNeeded;
  const email = readEmail(data.get("email"));
  if (email === false) errors.email = e.email;

  return { f: { kind, title: title ?? "", body, event_on, field, place, contact, name: name ?? "", phone, email: email || null, words }, errors, lang };
}
