import { space } from "@rensaar/tokens";

/**
 * The gap between a floating sheet and its trigger: `space-1`, as in the
 * design system's app template. Radix takes it as a number of px.
 */
export const floatingOffset = Number.parseFloat(space["space-1"]);

/** A floating sheet: on the ground, a hairline and `shadow-md`, no marks. */
export const sheetClasses =
  "z-50 border border-divider bg-bg text-ink shadow-md";
