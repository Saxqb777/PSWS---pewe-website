/**
 * Phones with two screens and a hinge (opened across both): nothing
 * important sits on the hinge. The menu opens on the right-hand screen,
 * side-by-side sections split exactly at the hinge, and two-column heads
 * leave the hinge as their gap. Kept as plain CSS here because the build's
 * CSS tool does not yet know these screen-segment rules; it only applies on
 * a device that reports two screens side by side.
 */
const CSS = `
@media (horizontal-viewport-segments: 2) {
  [class*="nav-module"][class*="__sheet"] {
    left: env(viewport-segment-left 1 0) !important;
    right: auto !important;
    width: env(viewport-segment-width 1 0) !important;
  }
  [class*="__sectionPair"] {
    display: grid !important;
    grid-template-columns: env(viewport-segment-width 0 0) env(viewport-segment-width 1 0) !important;
    column-gap: calc(env(viewport-segment-left 1 0) - env(viewport-segment-right 0 0)) !important;
  }
  [class*="__headGrid"], [class*="__quranTwo"], [class*="__namazHead"] {
    column-gap: calc(env(viewport-segment-left 1 0) - env(viewport-segment-right 0 0) + 40px) !important;
  }
}
`;

export function DualScreen() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
