import "server-only";
import { SOCIETY } from "@/lib/site";
import { showPhone } from "@/lib/erp/labels";
import { officeWhatsApp } from "@/lib/erp/bank";
import type { Contact } from "@/components/site/contact-links";

/** Digits with the country code, grouped the way that country writes them: +91 98927 86185, +971 50 788 9531, +968 9909 1455, +44 7700 900123. */
export function showNumber(d: string): string {
  if (d.startsWith("91") && d.length === 12) return showPhone(d);
  // the Gulf: nine digits after the code in the UAE and Saudi (2-3-4), eight in Oman, Qatar, Kuwait and Bahrain (4-4)
  if (/^(971|966)\d{9}$/.test(d)) return `+${d.slice(0, 3)} ${d.slice(3, 5)} ${d.slice(5, 8)} ${d.slice(8)}`;
  if (/^(968|974|965|973)\d{8}$/.test(d)) return `+${d.slice(0, 3)} ${d.slice(3, 7)} ${d.slice(7)}`;
  if (d.startsWith("44") && d.length === 12) return `+44 ${d.slice(2, 6)} ${d.slice(6)}`;
  if (d.startsWith("1") && d.length === 11) return `+1 ${d.slice(1, 4)} ${d.slice(4, 7)} ${d.slice(7)}`;
  return `+${d}`;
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
