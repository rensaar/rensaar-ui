# MapOverview

The map with thousands of shapes not marked yet: a file with 15,672 shapes, at the zoom that shows the whole site.

## Below map-detail-zoom (the overview)
- Every unmarked edge is a plain `map-line-width-hair` line with no dash and no casing. So 15,000 shapes read as a texture, and the GPU draws one thin line each.
  - **Over imagery:** `color-map-unmarked` (white).
  - **On the plain ground:** `color-map-overview-plain`, which follows the theme: neutral 600 in light (4.36:1) and neutral 400 in dark (8.26:1). The plain ground must be understood on its own, so it gets no exception.
- **The one place a map colour may fall below 3:1:** these overview hairlines over pale imagery (1.94:1 on sand). They show where the unmarked shapes are, not which is which. To tell one from another, the user zooms past `map-detail-zoom`, where every edge gets its casing back, or uses the shapes list, which names each shape.
- Plots and obstacles keep their full look, so marked land stands out from the texture at once. The difference is width, fill and casing, not colour.
- Unmarked points become dots of `map-overview-dot-radius` (a 2 px dot), in the same colour as the edges.
- No unmarked labels. Plots and obstacles keep theirs, thinned by collision (see Labels).
- Markers keep showing. A defect is never hidden by zooming out.

## From map-detail-zoom (15)
Dashes, casings and labels come back, as in MapStates.

## Labels
- One `symbol` layer, with `text-optional`, `symbol-sort-key` by area (largest first), and `text-padding` and `icon-padding` from `map-label-padding`. Collision thins labels as the user zooms out.
- Plots always win over obstacles, and obstacles over unmarked shapes.
- A selected shape's name shows as its tag and never collides away.

## Scale
- One GeoJSON source with every shape. Use the `use`, `state` and `flags` properties in filters and `case` expressions, and feature-state for selection and hover.
- Never one DOM element or one MapLibre layer per shape.
- Simplify shapes in the source (`tolerance: 0.5`). The details and the area figures use the unsimplified shape.
- When more than 500 shapes are in view, a status line at the bottom left says how many ("1,284 of 15,672 shapes in view").
