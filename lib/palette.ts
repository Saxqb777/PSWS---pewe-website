/**
 * Ink and brass, for the places CSS cannot reach: the browser bar
 * (themeColor), the home-screen app (manifest), and colours set from
 * code. The same values as app/tokens.css; change them together.
 */
export const PALETTE = {
  paper: "#f9f7f1",
  card: "#ffffff",
  ink: "#141b29",
  ink2: "#3d4454",
  ink3: "#575e6b",
  rule: "#e7e2d6",
  rule2: "#cec7b5",
  lead: "#0f6b4f",
  lead2: "#0b5540",
  leadTint: "#e3f1eb",
  onLead: "#f7f4ec",
  onLead2: "#dcebe3",
  gold: "#b08a4a",
  goldHi: "#f0d9a8",
  goldInk: "#7a5a22",
  goldSoft: "#f4ecda",
  goldLine: "#dccaa0",
  give: "#7a1f2b",
  give2: "#64161f",
  onGive: "#fff8f0",
  alert: "#b3261e",
  live: "#2fae64",
  focus: "#a07a3a",
} as const;

export type PaletteName = keyof typeof PALETTE;

/**
 * The public pages' own look ("Pewe, live", components/live/shell.module.css): Pewe's soft cream,
 * dark brown letters, Pewe brown for what is pressed, gold for the highlights. The office keeps
 * PALETTE above.
 */
export const LIVE = {
  cream: "#ede6d6",
  ink: "#2a1f17",
  brown: "#5b3a24",
  gold: "#cfa24b",
} as const;

/** The browser bar over the pages: the ivory ground the pages open on. */
export const THEME_COLOR = PALETTE.paper;
