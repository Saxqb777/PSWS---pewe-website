import "server-only";
import { formPhone } from "@/lib/dial-codes";
import type { EnquiryFields } from "./enquiry";
import { keepPicture, pictureBytes } from "./files";
import { KINDS, REQUEST_BANKS, clean, cleanLong, isCountry, isKey, normalPhone, toPaise } from "./labels";
import { normalState } from "@/lib/states";
import { TEXT, type Lang } from "@/lib/request-text";
import { readEmail } from "./board-read";

/** Reading a request from a form, and keeping its papers: shared by the website's and the office's actions. */

/**
 * The boxes a request is made of, read from a form: the website's and the
 * office's alike. What is wrong is said in the page's language.
 */
export async function readRequest(data: FormData, office = false, lang: Lang = "en"): Promise<{ f: EnquiryFields; errors: Record<string, string> }> {
  const t = TEXT[lang];
  const forElse = data.get("who") === "else";
  const errors: Record<string, string> = {};
  const name = clean(data.get("name"), 80);
  if (!name) errors.name = forElse ? t.eName : t.eNameMe;
  // the number the office rings: the person's own, or, written in for someone else, the writer's
  const phone = formPhone(data, normalPhone);
  if (!forElse && !phone) errors.phone = t.ePhone;
  if (forElse && String(data.get("phone") ?? "").trim() && !phone) errors.phone = t.ePhoneBad;
  // where they live: the country from the list, its state (needed abroad), and the village or town (always)
  const picked = clean(data.get("country"), 60);
  if (picked && !isCountry(picked)) errors.country = t.eCountry;
  const country = picked && isCountry(picked) ? picked : null;
  const state = normalState(country, data.get("state"));
  if (country && country !== "India" && !state) errors.state = t.eState;
  const place = clean(data.get("place"), 120);
  if (!place) errors.place = t.eWhere;
  const by_name = forElse ? clean(data.get("by_name"), 80) : null;
  if (forElse && !by_name) errors.by_name = office ? "Who wrote in or came?" : t.eByName;
  const by_phone = forElse ? normalPhone(data.get("by_phone")) : null;
  if (forElse && !by_phone) errors.by_phone = office ? "The mobile of the person who wrote in or came, so the office can ring them." : t.eByPhone;
  const kind = data.get("kind");
  if (!isKey(KINDS, kind)) errors.kind = t.eKind;
  const details = cleanLong(data.get("details"), 2000);
  if (!details || details.length < 10) errors.details = t.eDetails;
  const pay_to = clean(data.get("pay_to"), 120);
  // the bank from the list, or typed under "Other bank"
  const bankPick = String(data.get("pay_bank_pick") ?? "");
  const pay_bank =
    bankPick === "other" ? clean(data.get("pay_bank"), 80) : (REQUEST_BANKS as readonly string[]).includes(bankPick) ? bankPick : null;
  if (bankPick === "other" && !pay_bank) errors.pay_bank = t.bankOther;
  const pay_account = clean(data.get("pay_account"), 24)?.replace(/\s+/g, "") ?? null;
  if (pay_account && !/^\d{6,20}$/.test(pay_account)) errors.pay_account = t.eAccount;
  const pay_ifsc = clean(data.get("pay_ifsc"), 11)?.toUpperCase() ?? null;
  if (pay_ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(pay_ifsc)) errors.pay_ifsc = t.eIfsc;
  if ((pay_bank || pay_account || pay_ifsc) && !pay_to) errors.pay_to = t.ePayTo;
  const email = readEmail(data.get("email"));
  if (email === false) errors.email = t.eEmail;
  let asked_paise: number | null = null;
  if (office) {
    asked_paise = toPaise(data.get("asked"));
    if (String(data.get("asked") ?? "").trim() && !asked_paise) errors.asked = "Numbers only, e.g. 25000.";
  }
  return {
    f: {
      name: name ?? "",
      phone,
      country,
      state,
      place,
      by_name,
      by_phone,
      kind: (isKey(KINDS, kind) ? kind : "other") as EnquiryFields["kind"],
      details: details ?? "",
      pay_to,
      pay_bank,
      pay_account,
      pay_ifsc,
      asked_paise,
      lang,
      email: email || null,
    },
    errors,
  };
}

/** The most a paper may be: a photo is shrunk on the phone, a PDF comes as it is. */
/** A file with a form: the website carries about 4 MB in all, so 3 MB a file. */
export const MOST_PAPER = 3 * 1024 * 1024;

/** Up to three papers with a request, a photo or a PDF each: checked and kept against it. The first problem stops the lot. */
/** Each paper read and cleaned as it would be kept, before the request is saved: a box that will not take its file, and why. */
export async function checkPapers(data: FormData): Promise<Record<string, string>> {
  const errors: Record<string, string> = {};
  for (const box of ["photo1", "photo2", "photo3"]) {
    const r = await pictureBytes(data.get(box), { papers: true });
    if (r && "error" in r) errors[box] = r.error;
  }
  return errors;
}

export async function keepPapers(data: FormData, enquiryId: number, uploadedBy: number | null): Promise<string | null> {
  for (const box of ["photo1", "photo2", "photo3"]) {
    const r = await keepPicture(data.get(box), "enquiry", uploadedBy, { enquiryId });
    if (r && "error" in r) return r.error;
  }
  return null;
}
