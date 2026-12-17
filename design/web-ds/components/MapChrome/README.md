# MapChrome

The chrome of the map: the canvas chrome, reused, with three additions — the attribution, the Map layers menu and the status chip (see MapImagery).

## Reused as it is
- **ZoomControls:** zoom out, level, zoom in, fit, bottom right. On a map the level reads as a scale ("1 : 2,500"), not a percentage. Keys: + and −.
- **North arrow and scale bar** (CanvasLegend), bottom left. North turns the map north up again. The scale uses metres and snaps to round lengths.
- **Legend** (CanvasLegend), with map swatches drawn by the map's own rules. It shows only the states in view, with counts. Below 600 px, or when the map is narrower than 600 px, it folds into a Legend button.
- **`.rw-chrome` glass** for every floating control, and the same four slots as the canvas.

## Changed or new
- **Use / Changes** switch (top left), a SegmentedControl on glass. It shows only when the project already has a site. Changes adds the change markers (see MapChanges).
- **Map layers** (top right), a menu:
  - Ground: Imagery or Plain.
  - Show: Labels, Buildable-area preview, Shapes left out.
  The choice is kept for the project.
- **Fit the site** (top right, key F): zooms to every shape in the draft.
- **Attribution,** `.rw-map-attribution`, always visible while imagery is on, word for word: "Powered by Esri · Source: Esri, Vantor, Earthstar Geographics, and the GIS User Community".
  - 11 px (`font-size-2xs`) in `color-text`, on `color-surface-glass-strong`.
  - It sits at the bottom right of the map, and the bottom slots move up by `--map-foot` so nothing covers it.
  - On phones, or any map narrower than 600 px, it runs the full width in two lines, centred.
  - Never fold it, truncate it or hide it behind an "i" button. Only the Plain ground, which shows no Esri tile, has no attribution.

## Not used
MapLibre's own navigation, scale, attribution, geolocate and fullscreen controls. Create the map with `attributionControl: false`.
