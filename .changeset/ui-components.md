---
"@rensaar/tokens": minor
"@rensaar/ui": minor
---

The first components, built on the Rensaar Design System 1.3 tokens. Each is
exported from the package root and from its own subpath
(`@rensaar/ui/button`, `@rensaar/ui/dialog`, …):

- Layout and type: `Blueprint`, `Container`, `Grid` / `GridCell`,
  `Heading`, `Text`, `Icon`, `BrandMark` / `Logo`.
- Theme: `ThemeProvider`, `useTheme` and a server-safe `ThemeScript` that
  sets `data-theme` before first paint.
- Actions and labels: `Button` (primary, secondary, ghost, danger; icon and
  block; `asChild`) and `Tag`.
- Forms on native controls: `Field`, `Label`, `Input`, `Textarea`,
  `RadioGroup` / `Radio`, `SegmentedControl` / `Segment`.
- Content: `Card` and its parts, `Table` / `TableWrap` / `NumCell`,
  `Amount` and `formatAmount` (Indian grouping), `Duotone`, `Figure`.
- Navigation and overlays: `Nav` and its parts, `Dialog` (a bottom sheet
  on mobile).

`@rensaar/tokens` adds `iconSize` and the sun-mark lockup proportions, and
generates the theme names `cn()` uses to merge classes.

A few component measurements in the design system's stylesheet are not
tokens yet and are drawn with the nearest token; `docs/COMPONENT-METRICS.md`
lists them until design system 1.4 makes them tokens.
