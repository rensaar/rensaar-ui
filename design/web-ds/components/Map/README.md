# Map

A map of a site over satellite imagery. MapLibre GL JS draws it; this card shows what its layers must look like. Plots, obstacles, shapes not marked yet and shapes left out, with a selection, a hover, labels and the chrome.

## Readable over any imagery
- **One map palette, the same in both themes.** Imagery does not follow the theme, so the map colours don't either. Only the chrome (glass panels, menus) and the plain ground follow it.
- **Every line has a casing.** Under each line, edge, point and marker runs `color-map-casing` (neutral 950), `map-casing-width` wider on each side. The map colours are light tints (200–400 steps), so one of the two always carries the edge:
  - on dark ground (trees), the line itself does: 4.06:1 or more;
  - on pale ground (soil, sand, the light plain ground), the casing does: 3.69, 8.54 and 14.65:1;
  - the line against its own casing is always 7:1 or more.
  The figures for every colour on every ground are in **MapStates**.
- **Labels** are `color-map-label` (white), 12 px semibold, with a `map-casing-width` halo in `color-map-casing` (16.6:1). They never need the ground.
- **The imagery is calmed**, not dimmed: `map-imagery-saturation` (-0.25) as MapLibre `raster-saturation`. No scrim: people check the shapes against the ground.

## How each layer is built (MapLibre)
- One GeoJSON source per draft, with a `use`, `state` and `flags` property on each feature.
- Each style is a layer with a filter on those properties: `fill` (plot tint, obstacle `fill-pattern`), `line` twice (casing, then colour, with `line-dasharray` from the `map-dash-*` tokens), `circle` (points), `symbol` (markers and labels).
- Selection and hover use **feature-state**, so nothing re-uploads.
- Colours, widths and dashes come from the tokens, read with `getComputedStyle` when the map loads and again when the theme changes.
- Markers and the hatch are images drawn on a canvas from the same tokens (`map.addImage`, at the device pixel ratio).
- **Dashes count in line widths** in MapLibre: `3 2` at 1.5 px is 4.5 px on, 3 px off.

## Chrome
The canvas chrome, unchanged, on `.rw-chrome` glass in the same slots:
- top left: map tools (Pan, Select area), then the Use / Changes switch;
- top right: **Map layers**, a ToolButton in a chrome of one, the same height as the tools bar beside it. It has no key: it opens a menu, so it has `aria-haspopup` and `aria-expanded`, never `aria-pressed`;
- bottom left: legend, north and scale;
- bottom right: zoom, with Fit the site (F).

## Focus
The map is one tab stop. Its focus ring is drawn inside its edge in the map's own colours: see MapChrome. A shape reached with [ and ] takes the hover look and shows its name tag.

MapLibre's own controls are off (`attributionControl: false`, no navigation or scale control). The attribution is ours: see MapChrome.

**Placeholder — do not ship:** the imagery is a stand-in built from the brief's three example grounds.
