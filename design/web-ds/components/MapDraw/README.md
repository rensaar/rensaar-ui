# MapDraw

How a shape being drawn looks on a map, and where the buttons for it go. Public in `@rensaar/ui` as `MapDraw` styles; the buttons are in the MapGuide. Which shapes there are, what they are called, and their sizes are the app's.

## Being drawn
- **Placed corners:** squares, 7 px, in `color-map-selection` over the casing; the first corner is 9 px, as clicking it again also finishes an area.
- **Placed segments:** solid `color-map-selection` at `map-line-width-selected` over the casing; an area being drawn has `color-map-selection-fill`.
- **The next segment** (from the last corner to the pointer, and for an area back to the first corner): `map-dash-preview` (4 3) in `color-map-selection` at `map-line-width-thin`, over the casing. It moves with the pointer and ends at it, with no corner. It differs from every dash that means something on the map:
  - removed and corrected use `map-dash-previous`, a dash-dot, in `color-map-removed` and `color-map-previous`;
  - not marked, left out, defect and link use short or dotted dashes in their own colours;
  - only the preview is in the selection colour and has long, even gaps.
- **What the next click places** (a point, with its ground circle if it has one) is drawn under the pointer at `map-preview-opacity` (0.6). Placed shapes are always at full opacity.
- On touch the pointer is a cross at the centre of the map, and the map moves under it.

## A point with a ground circle
- A point that stands for something with a size on the ground, such as a tree's canopy, is drawn as a circle at its real size: the shape's own edge and fill (for an obstacle, `color-map-obstacle` and its hatch), with its marker at the centre.
- When the circle is narrower than the marker (`map-marker-size`, 22 px), only the marker shows.
- Selected, the circle takes the selection edge and fill, as an area does.

## Buttons for the drawing
**Since 3.53 they are in the MapGuide** (`.rw-map-guide-actions`), with the message for the step: a message and its buttons are in 1 place. MapDrawActions, below, is withdrawn; its rules are kept for the record.
- Teaching how to finish: the message names both ways ("Click the first corner or double-click to finish."). When the pointer is over the first corner, the corner grows to 9 px with a selection ring, and the message changes to the finishing words, with `.is-new`.

### MapDrawActions (withdrawn in 3.53)
- The buttons for the drawing, such as Finish area and Remove last corner: a `rw-chrome` group (`.rw-map-draw-actions`, `role="group"`) with a primary Button and a ghost Button, `control-sm` (44 px on touch).
- **With a mouse:** beside the last corner, `space-4` away on the side away from the drawing's centre. It moves with each corner, stays inside the map less the fit padding (MapChrome), and never under the map's chrome or the pointer: if it would, it goes to the other side.
- **On touch** (`pointer: coarse`), at any width, the library adds `.is-docked`: at the bottom, `space-3` above the attribution and the safe area, where thumbs are and the cross is not. It is centred on a map 600 px wide or more; on a narrower map it starts `space-3` from the left and stops before the zoom column. On a phone it sits above the sheet's peek.
- A finishing button appears only when the shape can be finished (an area from its 3rd corner, a line from its 2nd point), and is disabled while a MapGuide problem shows.
- The app may add keys (Enter, a double-click, a click on the first corner); no message depends on them.
