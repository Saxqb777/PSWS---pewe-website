/**
 * Ink and brass, for the places CSS cannot reach: the browser bar
 * (themeColor), the home-screen app (manifest), and colours set from
 * code. The same values as app/tokens.css; change them together.
 */
export const PALETTE = {
  paper: "#f7f4ec",
  card: "#ffffff",
  ink: "#141b29",
  ink2: "#3d4454",
  ink3: "#575e6b",
  rule: "#e7e2d6",
  rule2: "#cec7b5",
  lead: "#14223b",
  lead2: "#0c1628",
  leadTint: "#e9ecf2",
  onLead: "#f7f4ec",
  onLead2: "#c3cad8",
  gold: "#b08a4a",
  goldHi: "#d6b679",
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

/** The browser bar over the pages: the ivory ground the pages open on. */
export const THEME_COLOR = PALETTE.paper;
