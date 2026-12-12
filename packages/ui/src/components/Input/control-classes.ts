/**
 * `.input` from the design system's bundle.css: `surface` fill, a `control`
 * edge, square corners, `input-text` (14px), `target-min` tall; 16px text and
 * `target-touch` on touch screens so phones don't zoom. The edge turns ink on
 * hover, accent on focus and `error` when invalid (with the focus ring).
 */
export const controlClasses = [
  "block w-full min-h-min border border-control bg-surface px-input-padding-inline py-input-padding-block",
  "font-body text-input-text text-ink caret-accent placeholder:text-muted",
  "hover:border-ink focus-visible:border-accent focus-visible:outline-offset-0",
  "aria-invalid:border-error aria-invalid:focus-visible:border-error aria-invalid:focus-visible:outline-error",
  "pointer-coarse:min-h-touch pointer-coarse:text-input-text-touch",
].join(" ");
