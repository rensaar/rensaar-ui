# Chart

Charts inside cards, drawn with the `color-chart-*` series colours.

## Rules
- Series order: `color-chart-1` (brand blue) first, then teal, amber, violet; `color-chart-5` (slate) for forecasts, targets and "other".
- Gridlines `color-border`, axis labels 11px `color-text-muted`; no chart borders, no 3D, no gradients.
- Bars get a 3px top radius; lines 2px with round joins and a 12% area fill at most.
- Put the legend in the card header, right-aligned; label units in the card description.
- Any charting library is fine as long as it reads these tokens.
