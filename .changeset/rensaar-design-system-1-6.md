---
"@rensaar/tokens": minor
"@rensaar/ui": patch
---

Rensaar Design System 1.6: the `hint` type style (Barlow 12px / 1.4) for
tooltips. `@rensaar/tokens` adds it to `textStyle` and `tokens.css`, and
`@rensaar/ui/theme.css` adds `text-hint`. `Tooltip` now uses it, so its line
height is the design system's 1.4 instead of `field-label`'s 1.55.
