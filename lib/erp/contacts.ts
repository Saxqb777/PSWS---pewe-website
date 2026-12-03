import "server-only";
import { SOCIETY } from "@/lib/site";
import { showPhone } from "@/lib/erp/labels";
import { officeWhatsApp } from "@/lib/erp/bank";
import type { Contact } from "@/components/site/contact-links";

/**
 * Who to ring or WhatsApp: the committee's numbers, set in the Vercel
 * project settings as PSWS_CONTACTS (digits with the country code, e.g.
 * 919812345678;919823456789), never written in this public repository.
 * Until they are set, the office landline, with the office WhatsApp beside it.
 */
export function officeContacts(): Contact[] {
  const numbers = (process.env.PSWS_CONTACTS ?? "")
    .split(/[;,\s]+/)
    .map((d) => d.replace(/\D/g, ""))
    .filter((d) => d.length >= 10 && d.length <= 15);
  if (numbers.length) return numbers.map((d) => ({ shown: showPhone(d), tel: `tel:+${d}`, wa: d }));
  return [{ shown: SOCIETY.phone, tel: SOCIETY.phoneHref, wa: officeWhatsApp() }];
}
