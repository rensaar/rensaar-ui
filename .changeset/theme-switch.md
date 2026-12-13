---
"@rensaar/ui": minor
"@rensaar/tokens": patch
---

`ThemeSwitch` (design system 1.12): System, Light and Dark on a segmented control, reading and setting the choice through `useTheme()`. `display="icon"` (default) shows icons alone with each word kept for screen readers; `display="label"` shows icons and words. Exported from the package entry and `@rensaar/ui/theme-switch`.

`SegmentedControl` gains `hideLabel` (the group's label for screen readers only) and `Segment` gains `iconOnly` (`.seg-icon`: a square option with a 16px icon, at least 44px wide on touch screens). The tokens package records the design system 1.12 import (no token changed).
