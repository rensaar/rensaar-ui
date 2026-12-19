# 0026. Version 4 removes the site components

- Status: proposed
- Date: 2026-12-19
- Supersedes: [0023](0023-maplibre-for-maps.md)
- Amends: [0012](0012-versions-follow-the-web-design-system.md) and
  [0024](0024-app-components-live-in-the-app.md)

## Context

ADR 0024 moved six groups of components to the app that owns them,
`solarlayout-groundmount`, and left them here until a later release. That app
now has its own copies and imports none of ours. No other app ever used them.

Removing them breaks the API. `docs/RELEASING.md` keeps major versions for a
new generation of the design system, and allows one for anything else only with
an ADR.

## Decision

- **`@rensaar/ui` 4.0.0** removes the folders `Map`, `ShapeDetails`,
  `ShapeList`, `SiteSummary`, `ImportSummary` and `ReviewLayout`, with their
  subpaths, `SITE_WORDS`, `SITE_MAP_SHORTCUTS`, the site's types, and the
  `maplibre-gl` dependency.
- **It removes `SiteBoundaryArt` too.** It is a drawing of one product's
  subject, and that app has its own copy. The other six illustrations stay.
- **The design cards stay** in the design system, as ADR 0024 says, also for
  the drawing. A card without a component here is a component of an app. Where
  our examples showed the drawing, they show `SolarFieldArt`.
- **The styles for maps stay public** (ARCHITECTURE §6.6).
- No aliases and no pre-release: the one app that used these parts has moved,
  and nothing in production depends on the library.

## Consequences

- MapLibre, its worker file and its lessons (ADR 0023) belong to the app now.
- Storybook no longer shows the site pages. The app's own Storybook does.
- The major version no longer says which generation of the design system a
  release has. `designSystem.version` in `@rensaar/tokens` does.
