# 0024. A component that knows one product lives in that product

- Status: accepted
- Date: 2026-12-19
- Amends: [0023](0023-maplibre-for-maps.md), which keeps the site map here

## Context

The library holds six groups of components that only SolarLayout ground-mount
uses: the site map, `ImportSummary`, `ReviewLayout`, `ShapeList`,
`ShapeDetails` and `SiteSummary`. They know about plots, obstacles and repairs.
Each change to that product needed a release here, and the library held words
and rules that belong to it.

## Decision

- **The test:** a component belongs here only if an unrelated product could
  use it unchanged. Any other lives in the app that owns it, built from this
  library.
- The six groups move to `solarlayout-groundmount`, which decided the same in
  its [ADR 045](https://github.com/rensaar/solarlayout-groundmount/blob/main/docs/adr/045-product-components-live-in-this-repository.md).
  The order is in its
  [issue 65](https://github.com/rensaar/solarlayout-groundmount/issues/65). They
  stay here, unchanged, until a later release removes them.
- What the moved components need from here becomes public: `ToolButton`,
  `ToolHint`, `CheckboxMark`, `RemoveButton`, and the styles for maps
  ([ARCHITECTURE §6.6](../ARCHITECTURE.md)).
- Their design cards and the map's colours stay in the design system.

## Consequences

- The map's tokens and styles will look unused here. They are not: removing one
  is a breaking change. A test names them.
- Changing one of the four parts is now a change for the apps too.
