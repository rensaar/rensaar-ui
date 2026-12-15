# Slider

Pick a value, or a range, along a scale where the rough position matters more than the exact figure.

## Anatomy
`.rw-slider` → `.rw-slider-head` (label, current value in tabular figures) → `.rw-slider-track` (`slider-track` thick, the recessed `color-bg-muted` well) with `.rw-slider-fill` in `color-brand` and one or two `.rw-slider-thumb`s (`slider-thumb`, `color-surface-thumb`, `shadow-thumb`) → optional `.rw-slider-marks`.

## Rules
- Each thumb is `role="slider"` with `aria-valuenow`, `-min`, `-max` and `aria-valuetext` carrying the unit ("25 degrees"). Arrows step; Page Up and Page Down step by ten; Home and End go to the limits.
- Focus adds `shadow-focus` around the thumb; hover adds a soft `color-state-hover` halo. The hit area is `target-compact` with a fine pointer and `target-touch` on touch.
- A range has two thumbs that can't cross; the fill runs between them.
- When the exact number matters (row pitch, tilt), pair the slider with a small number field. The two stay in sync and the field wins on Enter.
- Disabled sliders fade with `opacity-disabled`, and the fill turns grey.
