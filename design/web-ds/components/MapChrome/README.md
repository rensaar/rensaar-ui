# MapChrome

The chrome of the map: the canvas chrome, reused, with three additions — the attribution, the Map layers menu and the status chip (see MapImagery).

## Reused as it is
- **ZoomControls:** zoom out, level, zoom in, fit, bottom right. On a map the level reads as a scale ("1 : 2,500"), not a percentage. Keys: + and −, F to fit.
- **North arrow and scale bar** (CanvasLegend), bottom left. North turns the map north up again. The scale uses metres and snaps to round lengths.
- **Legend** (CanvasLegend), with map swatches drawn by the map's own rules. It shows only the states in view, with counts. It folds into a Legend button **when the map itself is narrower than 600 px**: `.rw-map` is its own container (`rw-map`), and the attribution and bottom slots follow the same width.
- **`.rw-chrome` glass** for every floating control, and the same four slots as the canvas.

## Changed or new
- **Map chrome is opaque.** Over imagery, chrome uses `color-surface-overlay` with no blur, not glass: glass over dark trees dropped legend counts to 4.47:1. The shadow and radius stay the canvas chrome's.
- **Focus rings in the map chrome are drawn inset** (`outline-offset: -4px`), on the chrome's own surface: 3.54:1 in light and more in dark, whatever the imagery.
- **The map's own focus** is drawn inside its edge, as a map line is: a `map-line-width-selected` ring in `color-map-selection` over a `map-casing-width` ring in `color-map-casing` (12.35:1 against each other), on an overlay above the map. The page's focus ring is never drawn round a map.
- **Map tools** (top left): Pan (H) and Select area (S), a row toolbar, then the **Use / Changes** switch beside it, a SegmentedControl. The switch shows only when the project already has a site, and Changes adds the change markers (see MapChanges). On phones the same row stays; Select area enters Select mode (MapSelection).
- **Map layers** (top right), a menu:
  - Ground: Imagery or Plain.
  - Show: Labels, Buildable-area preview, Shapes left out.
  The choice is kept for the project.
- **Fit the site** (F) is the zoom group's fit button, the only one; the zoom menu repeats it. There is no separate Fit button.
- **Fitting keeps shapes clear of the chrome.** Fit the site, Zoom to selection and flying to a shape pass `padding` to `fitBounds`, measured at run time from the chrome on screen:
  - top: the bottom of the top slots, plus `space-4`;
  - bottom: the map height less the top of the highest bottom slot (legend, scale, north, zoom), plus `space-4`;
  - left and right: `space-4`, or the legend's width when it is open beside the shapes.
  Measure again when the legend opens or folds, or the sheet moves.
- **On maps narrower than 600 px** the bottom chrome is small and sits in the corners, so fitting ignores it: top is the top slots + `space-2`; bottom is the attribution + `space-4`; left and right `space-2`. Shapes may pass under the zoom column and the Legend button. How much of the map the site fills then depends on its shape; there is no target.
- **Zoom to selection and flying to a shape keep a wider margin than Fit the site.** Fitting the whole site may run close to the edge; a selection is what the user is looking at, so it never does:
  - fit what is drawn, not the centre lines: grow the selection's bounds by half the casing width (`map-casing-width`) and, where it has one, half the status or type marker (`map-marker-size`);
  - add `space-6` on every side to the fit padding above;
  - on maps narrower than 600 px, the zoom column and the Legend button count as chrome for these two, so the selection never passes under them;
  - never zoom closer than 1 : 500, the closest scale in the zoom menu, so a short line or a point keeps its surroundings.
- **North shows on narrow maps only when the map is turned.** Under 600 px of map width, `.rw-north` is hidden until the bearing isn't 0 (the library adds `is-turned`). It is always shown on wider maps.
- **Zoom shape by map width:** under 600 px of map width (`rw-map` container), the zoom group is the column (in, out, fit) with no scale text, on phones and on tablets alike. From 600 px it is the full bar with the scale.
- **The scale button's name starts with its text:** "1 : 2,500, choose a scale", so the name holds the label it shows.
- **The zoom menu on a map** lists scales, not percentages: 1 : 500, 1 : 1,000, 1 : 2,500, 1 : 5,000, 1 : 10,000, 1 : 25,000. Below them come Fit the site (F) and Zoom to selection (Z). No "Actual size" and no ⇧0 or ⇧1. The level reads as the nearest round scale.
- **Attribution,** `.rw-map-attribution`, always visible while imagery is on, word for word: "Powered by Esri · Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community".
  - 11 px (`font-size-2xs`) in `color-text`, on `color-surface-glass-strong`.
  - It sits at the bottom right of the map, and the bottom slots move up by `--map-foot` so nothing covers it.
  - On phones, or any map narrower than 600 px, it runs the full width in two lines, centred.
  - Never fold it, truncate it or hide it behind an "i" button. Only the Plain ground, which shows no Esri tile, has no attribution.

## Not used
MapLibre's own navigation, scale, attribution, geolocate and fullscreen controls. Create the map with `attributionControl: false`.
