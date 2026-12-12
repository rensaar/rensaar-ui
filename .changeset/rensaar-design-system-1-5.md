---
"@rensaar/tokens": minor
"@rensaar/ui": minor
---

Rensaar Design System 1.5: motion is tokens. `@rensaar/tokens` adds the
seven `--rs-duration-*` and `--rs-easing-*` tokens and the `motion`
constant. `@rensaar/ui/theme.css` makes `duration-state` and `easing-state`
the default for Tailwind's transition utilities, adds `ease-state`,
`ease-progress` and `ease-spinner` (Tailwind's own easings and animations
are removed, like its other defaults) and `transition-state`, which animates
a control's fill, edge and thumb but never its focus ring.

`Switch` now fades its track and slides its thumb over `duration-state`
(120ms), as in the design system's stylesheet, and changes at once when the
user asks for reduced motion.
