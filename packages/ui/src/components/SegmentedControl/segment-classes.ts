/** The track a set of segments sits on. */
export const trackClasses =
  "inline-flex max-w-full gap-segmented-padding rounded-sm bg-muted p-segmented-padding shadow-field";

/** One segment, before it is chosen. */
export const segmentClasses = (iconOnly: boolean): string =>
  [
    "relative inline-flex h-segment-height shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-segment text-sm font-medium whitespace-nowrap text-muted transition-control touch-area-y",
    iconOnly ? "px-3 pointer-coarse:w-touch pointer-coarse:px-0" : "px-3",
    "[&_svg]:size-icon-sm",
    "hover:text-strong",
  ].join(" ");
