/**
 * The small line icons in the foot of a PSWS card, as path data on a 24 × 24
 * grid: drawn as SVG on the page and with Path2D on the picture, so both
 * look the same.
 */
export const CARD_ICON = {
  phone:
    "M5 3.5h3.2l1.6 4.2-2.1 1.4a11.5 11.5 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6V19a1.6 1.6 0 0 1-1.7 1.6A16.6 16.6 0 0 1 3.4 5.2 1.6 1.6 0 0 1 5 3.5Z",
  mail: "M3.5 6h17v12h-17Z M3.8 6.4 12 13l8.2-6.6",
  link: "M10.2 13.8a4 4 0 0 0 5.7 0l3.3-3.3a4 4 0 0 0-5.7-5.7l-1.2 1.2 M13.8 10.2a4 4 0 0 0-5.7 0l-3.3 3.3a4 4 0 0 0 5.7 5.7l1.2-1.2",
  pin: "M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z M12 7.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z",
} as const;

export type CardIcon = keyof typeof CARD_ICON;

/** The Society's place on every card, with its PIN code. */
export const CARD_PLACE = { en: "Pewe, Guhagar, Ratnagiri 415719", mr: "पेवे, गुहागर, रत्नागिरी 415719" } as const;

/** The website, printed at the foot of every card. */
export const CARD_SITE = "pewe-psws.com";
