/**
 * "I have paid": what a donor says they gave for, on the Donate page. Each
 * maps to a fund in the books; a membership fee is booked under Other with
 * its name. No server code, so the form in the browser can use it too.
 */
export const PAID_FUNDS = {
  zakat: { en: "Zakat", head: "zakat", other: null },
  donation: { en: "Sadaqah / Donation", head: "donation", other: null },
  development: { en: "Village Work", head: "development", other: null },
  membership: { en: "Membership fee", head: "other", other: "Membership fee" },
} as const;
export type PaidFund = keyof typeof PAID_FUNDS;
export const isPaidFund = (x: unknown): x is PaidFund => typeof x === "string" && x in PAID_FUNDS;
