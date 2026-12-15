# StackedBarChart

Parts of a whole over time: generation by block, cost by category.

## Rules
- Up to four series, in order `color-chart-1` to `-4`, bottom to top in the same order as the legend reads left to right. More than four: group the rest as "Other" in `color-chart-5`.
- Segments are separated by a 1 px gap of the card surface, not by strokes. Only the top segment of a bar rounds its top corners, at `radius-xs`.
- The hint lists the series top to bottom (the order they are stacked visually) and adds a **Total** row under a hairline.
- Bars are at least 24 px wide; with too many categories to fit, scroll the plot sideways or aggregate (weeks → months) rather than thinning bars.
- Same hover, focus, legend and table rules as LineChart.
