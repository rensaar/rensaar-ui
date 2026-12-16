---
"@rensaar/tokens": minor
---

Design system 3.23.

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
