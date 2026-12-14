import "server-only";
import { SOCIETY } from "@/lib/site";
import { showPhone } from "@/lib/erp/labels";
import { officeWhatsApp } from "@/lib/erp/bank";
import { groupAbroad } from "@/lib/board";
import type { Contact } from "@/components/site/contact-links";

/** Digits with the country code, grouped the way that country writes them: +91 98927 86185, +971 50 788 9531, +968 9909 1455, +44 7700 900123. */
export function showNumber(d: string): string {
  if (d.startsWith("91") && d.length === 12) return showPhone(d);
  return groupAbroad(d);
}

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
  if (numbers.length) return numbers.map((d) => ({ shown: showNumber(d), tel: `tel:+${d}`, wa: d }));
  return [{ shown: SOCIETY.phone, tel: SOCIETY.phoneHref, wa: officeWhatsApp() }];
}
