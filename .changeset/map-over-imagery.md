---
"@rensaar/tokens": minor
"@rensaar/ui": minor
---

Design system 3.35: the map over satellite imagery, and the pages of a site.

- `SiteMap` draws a site's plots, obstacles and unmarked shapes over imagery or
  a plain ground, with selection, a Changes view, pick mode and previews of a
  fix. It brings MapLibre GL JS, which loads when a map is first shown. The
  imagery's address and key are your app's: without them the ground is plain.
- `ShapeList`, `ShapeBulkBar`, `ImportSummary`, `ShapeDetails`, `SiteSummary`
  and `SiteRevisions` are the panels beside it. `OpenBoundary`,
  `CrossingBoundary`, `RepairDone`, `ProposedMatch`, `ChoosingMatch` and
  `JoinedPlot` word each fix.
- `ReviewLayout` and `ReviewBar` arrange them by the page's own width: three
  columns, two, or the map over a sheet.
- `InspectorHeader` takes a `picture` in place of an `icon`, and an
  `InspectorSection` can go without a title.
- `ToastViewport` takes `within="map"`, for the `toasts` of a `SiteMap`.
- `KeyboardShortcuts` takes a list of keys where any one of them works, and
  `SITE_MAP_SHORTCUTS` is the group for a page with a map.
- `MapScaleControls` is `ZoomControls` for a map, with a menu of scales.
  `MenuCheckboxItem` is a menu item that stays ticked. `CanvasToolbar` takes
  `row`, `CanvasLegend` takes an `icon` and your own swatches, and `BulkBar`
  takes `clearText`.
- New tokens: `color-map-*`, the map's sizes, dashes and effects, and
  `sheet-peek-height`.
- Sizes follow the brand book: areas in hectares from a tenth of a hectare
  (18.6 ha, 0.45 ha), in square metres below (300 m², 0.6 m²); lengths in
  metres up to 9,999 m, then kilometres (12.40 km).
- `MultiSelect` highlights the first match as people type, and Enter toggles it.
