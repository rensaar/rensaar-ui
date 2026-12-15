# LineChart

Lines for change over time; an area under the main series when its total matters.

## Rules
- Lines are `chart-line-weight` with round joins. The main series is `color-chart-1`, with an area of 12% `color-chart-1` under it at most. Forecasts and targets are `color-chart-5`, dashed: the series at `chart-line-weight`, reference lines (`.ref`) at `chart-outline-weight` with a short label at their right end.
- Gridlines are `color-border`; the axis labels are `font-size-2xs` in `color-text-muted`, with round values (0, 2.5k, 5k). No chart border, no 3D, no shadows on marks.
- **Hover and focus:** the nearest month gets a `color-state-hover` band and a hairline `.cursor`; each series gets a dot with a `color-surface` ring; the **chart hint** (see ChartHint) sits beside the cursor, flipping to the other side near the right edge.
- **Legend:** in the card header, as buttons (`aria-pressed`) that show or hide a series. A hidden one keeps its name readable in `color-text-muted`, struck through; only its swatch fades. At least one series always stays on.
- The plot is one tab stop with an accessible name that says how to use it; arrow keys move month by month, Home and End jump to the ends, and the hint is `role="status"` so the value is read out.
- Below about 550 px the plot keeps its width (`chart-min-height` × 2.5) and scrolls sideways inside the card, so labels stay readable; the legend wraps above it.
- Provide the same numbers as a table (a "View as table" toggle or a linked export).
