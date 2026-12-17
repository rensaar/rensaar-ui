# MapChanges

Two views over the same map. **Changes** compares a re-imported file with the current site revision. The **buildable-area preview** shows the land left after the default setbacks.

## Changes (Use / Changes switch, Changes)
Each shape keeps its use look (plot, obstacle, and so on) and gains one change marker:
- **Added:** a `plus` marker on success. No other change.
- **Removed:** the current shape's outline in `color-map-removed`, dash-dot (`map-dash-previous`), no fill, with a `minus` marker on danger. Label "Plot 4, removed".
- **Corrected:** the new shape as usual, the current one behind it in `color-map-previous`, dash-dot, with a `pencil-line` marker. Label "Plot 2, corrected", the product's own words.
- **Unchanged:** no marker. The legend counts it.
- **Proposed match:** the current shape in dash-dot and the proposed new one, joined by a `color-map-link` line (`map-dash-link`) with a `link-2` marker on warning, centred on the link.
  - Label "Plot 5?" until the user answers.
  - Answering happens in the details: Confirm match, Choose another, Mark as new.
- A line or point obstacle has no area to overlap, so its link runs between the two nearest points.

Use shows only the problem markers. Changes shows only the change markers. So a shape never carries two markers at once.

## Buildable-area preview (Map layers → Buildable-area preview)
- The land left after the default setbacks, in `color-map-buildable` with a `color-map-plot` edge, dotted (`map-dash-buildable`).
- While it is on:
  - plot fills are off and plots keep only their solid edge, so the setback strip between the plot edge and the preview's dotted edge reads as empty land;
  - obstacles keep their look.
- The legend gives its area. A line whose voltage is not known keeps its warning marker, because its setback is the largest AC one until the user gives the voltage.
- It is a preview: "Preview" in the legend title, and it is never stored or exported.
