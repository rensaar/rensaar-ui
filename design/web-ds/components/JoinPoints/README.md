# JoinPoints

Joining survey points into a plot. A file may hold only points, or a set of corner points among other shapes. The user selects the points, joins them in file order and accepts the plot.

## Selecting the points
- **On the map:** tap or click points, or sweep a marquee (MapSelection).
- **In the list:** Find matches the start of a name as well as any part of it. "BP-" finds BP-01 to BP-12, and **Select all 12** selects them.
- The bulk bar offers **Join into a plot** whenever 3 or more points are selected and nothing else is.
- Selected points take the selected point look: a solid `color-map-selection` disc over its casing (MapStates, Selected). Their file order shows as small labels (1, 2, 3 …) beside each point while they are selected or joined.

## The joined plot
- The points are joined **in file order**, and the last point joins the first at any distance.
- The result is a draft plot in the plot look, with a **warning marker** (`triangle-alert` on warning) until the user accepts it. The points stay visible as not-marked rings with their order labels, because they stay in the draft as uploaded.
- It is checked for defects like any plot. A crossing shows as an open defect (ResolveOnMap).

## In the details
- A warning block says what was joined, in what order, and how far the closing edge runs.
- **Accept as plot:** the warning goes and it becomes a plot.
- **Change points:** returns to the selection, with the same points selected.
- **Leave the points out:** removes the joined plot, and marks the points left out.

## When a file has only points
The import joins all of them in file order straight away and shows this same warning. The summary says "1 joined plot to check" until the user accepts it or leaves the points out.

## Not done
Never reorder points by distance or angle: file order is the rule.
