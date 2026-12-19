---
"@rensaar/ui": major
---

The components that only SolarLayout ground-mount used are removed. They live in that app now (ADR 0026).

**Breaking**

- `@rensaar/ui/map`, `/shape-details`, `/shape-list`, `/site-summary`, `/import-summary` and `/review-layout` are gone, and everything they exported: `SiteMap`, `MapSwatch`, `ShapeDetails` and its fixes, `ShapeList`, `SiteSummary`, `SiteRevisions`, `ImportSummary`, `ConfirmImportDialog`, `ReviewLayout`, `ReviewBar`, `SITE_WORDS`, `SITE_MAP_SHORTCUTS` and the site's types, such as `SiteShape`.
- `SiteBoundaryArt` is gone. The other illustrations stay.
- `maplibre-gl` is no longer a dependency. An app that draws a map adds its own.

**To migrate**

- In `solarlayout-groundmount`, import these parts from `@solarlayout/ui`. It already does.
- Any other app: run the type checker, which names each missing import. For `SiteBoundaryArt`, use `SolarFieldArt` or a drawing of your own.

The tokens, colours and styles for maps stay (`color-map-*`, `bg-map-*`, `map-surface`, `grid-cols-review` and the others in ARCHITECTURE §6.6).
