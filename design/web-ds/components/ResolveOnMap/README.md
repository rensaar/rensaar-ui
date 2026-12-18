# ResolveOnMap

Fixing problems on the map: closing a gap, keeping one part of a loop, and choosing another shape for a match. Undoing an automatic repair is in ShapeDetails; confirming a match or marking a shape as new is in ShapeDetails and MapChanges.

## Close a gap
- When a gap is over 100 m, the details offer **Close with a straight line**.
- While the button is hovered or focused, the map previews the closing edge in place of the dashed defect: a solid `color-map-selection` line at `map-line-width`, over its casing. A label gives its length.
- Pressing it closes the boundary and records a repair, which can be undone like an automatic one. **Leave out** leaves the shape out instead.
- Corners never move (phase 5).

## Keep part of a loop
- When a boundary crosses itself and the loop is larger than 1 m², the shape splits at the crossing into parts A and B, labelled on the map with their areas.
- The details offer a choice of part, the larger chosen first. The chosen part takes the selected look. The other is drawn dotted, as it will be dropped.
- **Keep part A** applies it and records a repair that can be undone. **Leave out** leaves the whole shape out.

## Choose another shape for a match
- **Choose another** puts the map in pick mode:
  - a status chip says "Choose the shape that replaces Plot 2", with **Cancel** (or Escape);
  - the current plot shows dash-dot;
  - hovering a shape outlines it and tags it with its overlap, "Polygon 0533 · 91%", or, for an obstacle drawn as a line or a point, with its largest distance, "Line 0412 · 3.2 m" (Q39, 1 decimal);
  - the shapes list is a way to pick too.
- Choosing sets the match to that shape, as confirmed. The shape proposed before goes back to no match.
- One shape can match only one plot or obstacle. A shape already matched shows "Matched to Plot 3" and can't be picked.

## Every fix
- Is announced in the live region, and can be undone (⌘Z).
- Clears its line in the summary's "Before you confirm" list.
