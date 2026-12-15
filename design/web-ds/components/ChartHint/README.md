# ChartHint

The small card that shows exact values where the pointer or keyboard focus is on a chart.

## Anatomy
`.rw-chart-hint`: `color-surface-overlay`, `color-border`, `shadow-lg`, `radius-md`, at least `chart-hint-min-width`. A title (`.rw-chart-hint-title`: the category, "Apr 2026"), then one `.rw-chart-hint-row` per series — `legend-swatch` swatch, the name in `color-text-muted`, the value in tabular `color-text-strong`, right-aligned with its unit. Optional: a **Total** row under a hairline (stacked charts), and one comparison line (`.rw-chart-hint-delta`, `color-success-text` or `color-danger-text`, with ▲ or ▼).

## Rules
- Not the inverse tooltip: that is for one-line labels on controls.
- Rows follow the visual order of the series at that point (stacked: top to bottom). Six rows at most; beyond that show the top five and "+3 more".
- It appears with the hover band on pointer move (no delay) and on keyboard focus of the plot, sits beside the cursor with `space-3` clearance, and flips to the other side near an edge. It never covers the point it describes. When neither side has room (phones), it stays inside the card and moves above or below the plot, whichever is further from the point.
- It is `role="status"`, so the title and values are read when the focused category changes. `pointer-events: none`: it never blocks the chart.
- On touch: tap a category to show the hint; tap outside to dismiss.
