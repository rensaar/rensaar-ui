# @rensaar/eslint-config

## 2.2.0

### Minor Changes

- 2917c5f: The new `classes()` preset reports a class the theme doesn't have, such as a misspelt or removed one, which Tailwind ignores without a word: `classes({ root: import.meta.dirname, theme: "app/globals.css" })`. Nothing changes until you add it.

## 2.1.0

### Minor Changes

- 7697ed8: The new `css()` preset runs `rensaar/no-literals` on an app's CSS files: colours,
  sizes, durations and layers written by hand, in values, `@apply` and media queries.
  Nothing changes until you add it.

## 2.0.1

### Patch Changes

- 3a00396: `rensaar/no-literals` also reports colours written with `hwb()`, and no longer
  takes a link such as `#add-client` for a colour.

## 2.0.0

### Major Changes

- 54db447: Version 2 moves every component to the Rensaar Web Design System: Inter, rounded corners, a blue accent, layered shadows, thin scrollbars, and both themes redrawn (design system 3.14). Every value is generated from a pinned copy of that design system.

  - New: `Badge`, `Count`, `StatusDot`, `Banner`, `Kbd`, `Shortcut`, `AvatarStack`, `ButtonGroup`, `InputGroup`, `PillGroup`, `MenuGroup`, `PageSummary`, `SearchInput`, `PageHeader`, `StatCard`, `StatGrid`, `Delta` and `Timeline`. Dialogs have a header, a body and a footer; tables have a toolbar, a footer and a compact size; buttons have a loading state.
  - New for editors: `Canvas`, `CanvasToolbar`, `ZoomControls`, `LayerPanel`, `CanvasLegend`, `ScaleBar`, `NorthArrow`, `Inspector`, `SplitPane`, `JobProgress` and `StatusBar`. `NumberInput` has a small size, `onValueCommit` and `mixed`; `Drawer` can open from the left.
  - New for larger apps: `MultiSelect` (instead of `MultiCombobox`), `CommandPalette`, `NotificationCentre`, `WorkspaceSwitcher`, `Slider`, `RangeSlider`, `OtpInput`, `FilterBuilder`, `SavedViews`, `InlineEdit`, `StickySaveBar`, `Accordion`, `Tree` and `HoverCard`.
  - New charts: `BarChart`, `LineChart`, `StackedBarChart` and `DonutChart`, with a shared hint, arrow keys, a table for screen readers, and loading, empty and error states. `StatCard` can show a trend line.
  - New for signing in: `AuthShell` and `AuthPanel`, and `clerkAppearance` from `@rensaar/ui/clerk`, which gives Clerk's forms the same look. The library doesn't depend on Clerk. `Input` has a large size for these pages.
  - New for the rest of an app: `SystemPage` and `OfflinePage`, `ConnectionBanner`, `UpgradePrompt` and `UpgradeDialog`, `KeyboardShortcuts`, `OnboardingChecklist` and `SetupPill`.
  - New for marketing pages, from `@rensaar/ui/marketing`: `SiteNav`, `Hero`, `LogoStrip`, `FeatureGrid`, `StatsBand`, `Pricing`, `CtaBand`, `SiteFooter`, `Section` and `Reveal`.
  - New: seven illustrations for empty states and success screens, such as `SolarFieldArt`, and the `inverse-outline` button for dark bands.
  - New package `@rensaar/eslint-config`: reports colours and sizes written by hand in an app.
  - Breaking: `Tag` is `Badge`; `Nav` is `SiteNav variant="minimal"`; numbered pagination (`PageLink`, `PageGap`, `pageRange`) is removed; `Blueprint`, `Figure`, `Duotone`, `CardKicker` and `CardMeta` are removed; the `error` tone is `danger`; class names and CSS variables have new names; spacing steps are 4px instead of 3.4px.

  What to change in an app: https://github.com/rensaar/rensaar-ui/blob/main/docs/MIGRATING-2.0.md
