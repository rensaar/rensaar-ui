# SkipLink

The first focusable thing on every page; visible only when focused.

## Rules
- Hidden until focused, then a secondary-style button (`color-surface-raised`, `shadow-lg`, `radius-sm`) at the top left, `space-3` from both edges, above everything (`z-tooltip`), with the focus ring.
- "Skip to content", linking to the `main` landmark (which takes `tabindex="-1"`). Pages with a canvas also offer "Skip to tools".
