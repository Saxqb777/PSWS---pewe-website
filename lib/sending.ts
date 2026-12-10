/**
 * Messages that leave the site (phone alerts, emails) go out only from the
 * real website. A preview build (Vercel's "Preview", or PEWE_NO_SEND=1) never
 * sends anything, so testing a new design never reaches a villager's phone.
 */
export const sendingOff = (): boolean => process.env.VERCEL_ENV === "preview" || process.env.PEWE_NO_SEND === "1";
