import { space } from "@rensaar/tokens";

/**
 * The gap between a floating sheet and its trigger: `space-1`. Radix takes it as a number of px.
 */
export const floatingOffset = Number.parseFloat(space["space-1"]);

/**
 * A menu, list or popover floating over the page, or over the dialog it was
 * opened from: it shares the dialog's layer and, rendered later, sits on top.
 */
export const sheetClasses =
  "z-modal rounded-md border border-elevated bg-surface-overlay font-sans text-md text-default shadow-lg";

/** It grows from its trigger and fades out; only fades under reduced motion. */
export const floatingMotion =
  "origin-floating animate-menu data-[state=closed]:animate-exit motion-reduce:animate-fade";

/** The layer behind a dialog, a drawer or a navigation sheet. */
export const scrimClasses =
  "fixed inset-0 z-modal bg-scrim backdrop-blur-scrim animate-fade data-[state=closed]:animate-exit";
