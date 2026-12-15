# Chart

Charts inside cards, drawn with the `color-chart-*` series colours.

## Rules
- Series order: `color-chart-1` (brand blue) first, then teal, amber, violet; `color-chart-5` (slate) for forecasts, targets and "other".
- Gridlines `color-border`, axis labels 11px `color-text-muted`; no chart borders, no 3D, no gradients.
- Bars round their top corners only, at `radius-xs`; the base sits square on the axis. Lines are `chart-line-weight` with round joins and a 12% area fill at most. Outlined marks (forecast and target bars, reference lines) are `chart-outline-weight`, dashed.
- **Chart hint** (the tooltip on hover and keyboard focus): not the one-line inverse tooltip, but a small overlay card — `color-surface-overlay`, `color-border`, `shadow-lg`, `radius-md`. A title row with the category ("Mar 2026"), then one row per series: swatch, name in `color-text-muted`, value in tabular `color-text-strong`, right-aligned. It snaps to the nearest category, which gets a `color-state-hover` band. The chart is one tab stop; arrow keys move between categories and show the hint. It is drawn in the chart cards, coming next.
- Put the legend in the card header, right-aligned; label units in the card description.
- Any charting library is fine as long as it reads these tokens.
- This bar chart has the same chart hint, keyboard behaviour and legend toggles as LineChart and StackedBarChart, but fits the card at 360 px instead of scrolling sideways (few categories, narrow bars).
