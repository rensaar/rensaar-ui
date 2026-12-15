# Accordion

Sections that open and close to keep a long page or panel scannable.

## Anatomy
`.rw-accordion` (bordered, on `color-surface`) or `--flush` (no frame, for help pages) → `.rw-acc-item`s → a heading holding the `.rw-acc-trigger` button (title, optional summary in `color-text-muted`, chevron) → `.rw-acc-panel`.

## Rules
- The trigger is a button inside a heading at the right level, with `aria-expanded` and `aria-controls`. The chevron turns 180° in `duration-base`; the panel opens without animating its height when reduced motion is on.
- Several items may be open at once. Opening one never closes another unless the content is a step-by-step flow (then use the Stepper instead).
- Give each closed item a summary of what's inside ("4 inverters · 1.24 DC/AC"), so people can read the page without opening anything.
- Disabled items use `aria-disabled="true"`, not `disabled`: they stay in the tab order so people can reach them and hear why, but they don't open. They say why in the summary ("Available after the layout run").
- Don't nest accordions. Don't hide the only call to action inside a closed item.
