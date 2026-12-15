/**
 * The look of every field you type into or choose from: a soft edge
 * on a faint lift, a 3:1 edge on hover, and a ring and halo on focus. The soft
 * edge is allowed only because every field has a visible label (ADR 0015).
 * 16px text and 44px tall on touch screens, so phones don't zoom.
 */
export const fieldClasses = [
  "block w-full min-w-0 rounded-sm border border-field bg-surface px-input-padding shadow-field-rest outline-hidden",
  "font-sans text-strong transition-control placeholder:text-placeholder",
  "hover:border-control focus:border-focus-ring focus:shadow-field-focus",
  "aria-invalid:border-danger aria-invalid:focus:shadow-field-focus-danger",
  "disabled:border-default disabled:bg-subtle disabled:text-disabled disabled:shadow-none",
].join(" ");

export const fieldSizes = {
  md: "h-control-md text-input-text pointer-coarse:h-control-lg pointer-coarse:text-input-text-touch",
  /** Sign-in pages. */
  lg: "h-control-lg px-3 text-md pointer-coarse:text-input-text-touch",
  /** Toolbars and table filters only. */
  sm: "h-control-sm px-2.5 text-sm pointer-coarse:h-control-lg pointer-coarse:text-input-text-touch",
} as const;

export type FieldSize = keyof typeof fieldSizes;

/** A single-line field at the default size. */
export const controlClasses = `${fieldClasses} ${fieldSizes.md}`;

/**
 * A field made of several parts (a number with its unit, a list of chips):
 * the box carries the look, and the input inside it is bare.
 */
export const fieldBoxClasses = [
  "rounded-sm group/field border border-field bg-surface shadow-field-rest font-sans text-strong transition-control",
  "hover:border-control has-[input:focus]:border-focus-ring has-[input:focus]:shadow-field-focus",
  "has-aria-invalid:border-danger has-[input[aria-invalid=true]:focus]:shadow-field-focus-danger",
  "has-[input:disabled]:border-default has-[input:disabled]:bg-subtle has-[input:disabled]:shadow-none",
].join(" ");

/** The input inside a `fieldBoxClasses` box. */
export const bareInputClasses =
  "min-w-0 flex-1 border-0 bg-transparent text-input-text text-strong outline-hidden placeholder:text-placeholder disabled:text-disabled pointer-coarse:text-input-text-touch";
