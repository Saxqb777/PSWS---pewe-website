import "server-only";
import type { EnquiryFields } from "./enquiry";
import { keepPicture } from "./files";
import { KINDS, clean, cleanLong, isKey, normalPhone, toPaise } from "./labels";

/** Reading a request from a form, and keeping its papers: shared by the website's and the office's actions. */

/** The boxes a request is made of, read from a form: the website's and the office's alike. */
export async function readRequest(data: FormData, office = false): Promise<{ f: EnquiryFields; errors: Record<string, string> }> {
  const forElse = data.get("who") === "else";
  const errors: Record<string, string> = {};
  const name = clean(data.get("name"), 80);
  if (!name) errors.name = forElse ? "Their name, please." : "Your name, please. (Aapka naam)";
  // the number the office rings: the person's own, or, written in for someone else, the writer's
  const phone = normalPhone(data.get("phone"));
  if (!forElse && !phone) errors.phone = "A mobile number the office can ring, e.g. 98123 45678.";
  if (forElse && String(data.get("phone") ?? "").trim() && !phone) errors.phone = "That does not look like a mobile number.";
  const place = clean(data.get("place"), 120);
  if (!place) errors.place = "Village, taluka and district. (Gaon, taluka, zilla)";
  const by_name = forElse ? clean(data.get("by_name"), 80) : null;
  if (forElse && !by_name) errors.by_name = office ? "Who wrote in or came?" : "Your own name, so the office knows who wrote in.";
  const by_phone = forElse ? normalPhone(data.get("by_phone")) : null;
  if (forElse && !by_phone) errors.by_phone = "Your mobile, so the office can ring you. (Aapka number)";
  const kind = data.get("kind");
  if (!isKey(KINDS, kind)) errors.kind = "Pick what the help is for. (Kis cheez ke liye?)";
  const details = cleanLong(data.get("details"), 2000);
  if (!details || details.length < 10) errors.details = "A few lines: what happened, and what is needed.";
  const pay_to = clean(data.get("pay_to"), 120);
  const pay_account = clean(data.get("pay_account"), 24)?.replace(/\s+/g, "") ?? null;
  if (pay_account && !/^\d{6,20}$/.test(pay_account)) errors.pay_account = "The account number, digits only, as printed on the letter.";
  const pay_ifsc = clean(data.get("pay_ifsc"), 11)?.toUpperCase() ?? null;
  if (pay_ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(pay_ifsc)) errors.pay_ifsc = "An IFSC is 11 characters, e.g. UTIB0001523.";
  if ((pay_account || pay_ifsc) && !pay_to) errors.pay_to = "Whose account is this? The college, the hospital…";
  let asked_paise: number | null = null;
  if (office) {
    asked_paise = toPaise(data.get("asked"));
    if (String(data.get("asked") ?? "").trim() && !asked_paise) errors.asked = "Numbers only, e.g. 25000.";
  }
  return {
    f: {
      name: name ?? "",
      phone,
      place,
      by_name,
      by_phone,
      kind: (isKey(KINDS, kind) ? kind : "other") as EnquiryFields["kind"],
      details: details ?? "",
      pay_to,
      pay_account,
      pay_ifsc,
      asked_paise,
    },
    errors,
  };
}

/** Up to three papers with a request: checked and kept against it. The first problem stops the lot. */
export async function keepPapers(data: FormData, enquiryId: number, uploadedBy: number | null): Promise<string | null> {
  for (const box of ["photo1", "photo2", "photo3"]) {
    const r = await keepPicture(data.get(box), "enquiry", uploadedBy, { enquiryId });
    if (r && "error" in r) return r.error;
  }
  return null;
}

