import "server-only";

/**
 * Where money for PSWS goes: the Society's own account, never a person's.
 * The details are set in the Vercel project settings (PSWS_BANK_ACCOUNT_NAME,
 * PSWS_BANK_NAME, PSWS_BANK_ACCOUNT_NO, PSWS_BANK_IFSC, PSWS_UPI_ID), so no
 * account number is ever written into this public repository.
 */

export interface BankDetails {
  accountName: string;
  bank: string;
  accountNo: string;
  ifsc: string;
}

export function bankDetails(): BankDetails | null {
  const accountName = process.env.PSWS_BANK_ACCOUNT_NAME?.trim();
  const bank = process.env.PSWS_BANK_NAME?.trim();
  const accountNo = process.env.PSWS_BANK_ACCOUNT_NO?.trim();
  const ifsc = process.env.PSWS_BANK_IFSC?.trim();
  return accountName && bank && accountNo && ifsc ? { accountName, bank, accountNo, ifsc } : null;
}

export const upiId = () => process.env.PSWS_UPI_ID?.trim() || null;

/**
 * One-tap links to pay PSWS's UPI ID: GPay and PhonePe by their own schemes,
 * and the plain upi:// link that any UPI app answers. No amount: the giver
 * types it in the app. The payee name is the Society's.
 */
export function upiLinks(upi: string, note = "PSWS", amount?: number): { gpay: string; phonepe: string; any: string } {
  const q = new URLSearchParams({ pa: upi, pn: "Pewe Social Welfare Society", cu: "INR", tn: note, ...(amount ? { am: amount.toFixed(2) } : {}) }).toString();
  return { gpay: `tez://upi/pay?${q}`, phonepe: `phonepe://pay?${q}`, any: `upi://pay?${q}` };
}

/** The details as the committee sends them on WhatsApp. */
export function shareText(b: BankDetails): string {
  return [
    "Please deposit/send your contribution to:",
    "",
    "🏦 Account Name :",
    b.accountName,
    "",
    "🏛 Bank :",
    b.bank,
    "",
    "💼 Current A/C # :",
    b.accountNo,
    "",
    "🔖 IFSC Code :",
    b.ifsc,
    "",
    "🤝 Kindly share payment screenshot/details",
    "after transfer for confirmation.",
  ].join("\n");
}

/**
 * The office's WhatsApp number for the public pages: where someone who is not
 * a member sends their payment screenshot. Set as PSWS_OFFICE_WHATSAPP (digits
 * with the country code, e.g. 9198xxxxxxxx); never written in the code.
 */
export const officeWhatsApp = () => process.env.PSWS_OFFICE_WHATSAPP?.replace(/\D/g, "") || null;

/** A WhatsApp link that opens a chat with the office, with the message typed in. */
export const whatsAppHref = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
