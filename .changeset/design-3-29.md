---
"@rensaar/tokens": minor
---

Design system 3.29.

- Seven new colours. `color-pattern-line-on-inverse` and
  `color-pattern-dot-on-inverse` draw a pattern on a dark band.
  `color-glow-brand-on-inverse`, `color-glow-teal-on-inverse` and
  `color-glow-sun-on-inverse` are the glows on a dark band, the same in both
  themes. `color-border-elevated` and `color-border-elevated-strong` are the
  border of a surface that also has a shadow: the border in light, none in dark,
  where the shadow's ring is the edge.
- `color-border-elevated` is an alias of `color-border` in light, and
  `--rw-color-border-elevated` is written as `var(--rw-color-border)`.
- In dark: `shadow-xs` to `shadow-xl` draw their top highlight on the ring
  instead of inside it, `shadow-xs`'s ring is 8% white (was 5%), and the inner
  shadow of `shadow-button-pressed` and `shadow-button-secondary-pressed` is
  softer.
- **Removed:** `opacity-band-pattern` (`--rw-opacity-band-pattern` and the
  `opacity-band-pattern` utility). Nothing uses it since bands draw their
  pattern in the colours above.
- `color-pattern` is translucent in light (`rgba(25, 31, 38, 0.10)`, was
  opaque `#dbdee3`), so a page pattern reads the same over the plain page and
  over a glow. New `color-pattern-dot` draws the dots, which `pattern-dots` now
  uses.
- New `color-focus-ring-on-glow`, the focus ring over the hero's glows.
- The hero's settle: `duration-hero-settle` (5000ms, the default and the
  ceiling), `ease-drift`, `hero-drift-x`, `hero-drift-y` and
  `hero-drift-scale`, with the utilities `hero-glow-brand`, `-teal` and
  `-sun`, `hero-settle`, `animate-hero-settle-brand`, `-teal` and `-sun`, and
  `hero-pattern` for a hero's optional pattern.
