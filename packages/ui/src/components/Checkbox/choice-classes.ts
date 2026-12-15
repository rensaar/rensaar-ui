/**
 * The label around a checkbox or radio: the control, then its text. 44px
 * tall on touch screens, so stacked options stay easy to hit.
 */
export const choiceLabelClasses =
  "inline-flex cursor-pointer items-start gap-2 font-sans text-md text-default has-disabled:cursor-not-allowed pointer-coarse:py-3 hit-area";

/** Holds the input and the glyph drawn over it. */
export const choiceControlClasses =
  "relative mt-0.5 inline-flex size-choice-size shrink-0";

/**
 * The native input, drawn as the box itself, so it stays the hit target and
 * shows its own focus ring.
 */
export const choiceInputClasses = [
  "peer m-0 size-full cursor-pointer appearance-none border border-control bg-surface shadow-field transition-control",
  "hover:border-control-hover aria-invalid:border-danger",
  "checked:border-brand checked:bg-brand checked:shadow-choice-on checked:hover:border-brand",
  "indeterminate:border-brand indeterminate:bg-brand indeterminate:shadow-choice-on",
  "disabled:cursor-not-allowed disabled:border-default disabled:bg-muted disabled:shadow-none disabled:hover:border-default",
].join(" ");

/** The check, dash or dot, in the middle of the box. */
export const choiceGlyphClasses =
  "pointer-events-none absolute inset-0 m-auto size-icon-2xs text-on-brand choice-glyph peer-disabled:text-disabled motion-reduce:transition-none";

/** The check in a ticked box, in a 24 by 24 viewBox. */
export const checkPath = "M19 7 10 16.5 5.5 12";

/** A second line under an option's name. */
export const choiceDescriptionClasses = "block text-sm text-muted";
