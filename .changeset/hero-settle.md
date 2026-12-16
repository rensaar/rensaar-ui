---
"@rensaar/ui": minor
---

`Hero` follows design system 3.28.

- `motion`: `"settle"` (default) glides the dawn glows once into place when
  the hero first renders, then holds; `"still"` starts them at rest. Nothing
  moves under reduced motion.
- `heroSettleStyle(ms)` sets the settle time for every hero inside an element,
  from 0 (no motion) to 5000 ms, the default and the ceiling; outside that it
  is clamped. `HERO_SETTLE_MAX_MS` is 5000.
- `pattern`: `"none"` (default), `"dots"` or `"grid"`, at the sides, keeping
  the headline's column clear. **The hero no longer draws dots by default.**
  Pass `pattern="dots"` to keep them.
- The focus ring inside the hero is `color-focus-ring-on-glow`.
- New types `HeroPattern` and `HeroMotion`.
