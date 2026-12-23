# @rensaar/tokens

## 2.6.0

### Minor Changes

- 3eb802c: Design system 3.55: the new token `duration-accept` (1 s), the pause in typing after which a field that is used as it is typed accepts its value.

## 2.5.0

### Minor Changes

- 4159ae5: Built from Rensaar Web Design System 3.52. Two new tokens for drawing on a map: `map-dash-preview`, the dash of the segment the next click would add, and `map-preview-opacity`, for what the next click would place. No other value changes.

## 2.4.7

### Patch Changes

- 90a4491: Built from Rensaar Web Design System 3.51. No value changes.

## 2.4.6

### Patch Changes

- 17fdf2d: Built from design system 3.50. No value changes. Its map layers button is a `ToolButton` in a chrome of one, with no key.

## 2.4.5

### Patch Changes

- 6bb6e6c: Match the Rensaar Web Design System 3.49 (artifact 1797664710-9b45). On touch, the cross on a `FilterBuilder` chip sits further from the chip's own button, and its focus ring is no longer cut off. A disabled `MultiSelect` shows its tags without a cross. The active option's empty box has a darker edge in `MultiSelect` and `Tree`. Canvas tools tell screen readers their key. No token value changes.

## 2.4.4

### Patch Changes

- 0ff0cd6: Design system 3.48: the SiteWords card lists `confirmImport.close`, which `@rensaar/ui` 3.5.1 already has. No token changes.

## 2.4.3

### Patch Changes

- e579b33: Design system 3.47: `ConfirmImportDialog` asks to confirm an import once nothing stops it (#92). Its body, each a sentence of its own: `confirmImport.body`; `confirm.leftOut` when shapes not marked are left out; `confirm.removed` when plots or obstacles are removed; then `confirmImport.revisionNote`, smaller. A count of 0 leaves its sentence out. It takes the same `readiness` as `ImportSummary`. `SITE_WORDS` gains `confirm.leftOut`.

## 2.4.2

### Patch Changes

- 568d2c7: Design system 3.46: `ImportSummary` shows the `removed` notice, the plots and obstacles of the current site that confirming removes (#89). `NoticeKind` gains `"removed"`, which comes first in Good to know. Its line is plain text with Show on the map below it, which calls the new `onShowRemoved`. When the count is above 0, the Confirm alert adds `confirm.removed` as a sentence of its own after the "left out" one. `SITE_WORDS` gains `summary.notice.removed`, `summary.notice.removed.action` and `confirm.removed`.

## 2.4.1

### Patch Changes

- bcf2d33: Design system 3.45: `OtherDefect` with `reason="loop-in-a-hole"` takes `limit` only when the API sends one. With it, it says the edge crosses itself with a loop over that limit; without it, it says the hole's edge encloses no area (`fix.other.loopInAHole.noArea`). The "or one of its rings has no area" clause is gone from `fix.other.loopInAHole`. (#86)

## 2.4.0

### Minor Changes

- 079d980: Add `Viewer`, which shows one thing large over the whole window, such as a diagram on a Canvas (design system 3.44). Back, Escape and Close close it; it can hide its head and use the browser's full screen; Page Up and Page Down move through a set. `VIEWER_SHORTCUTS` is its group for KeyboardShortcuts. Also from `@rensaar/ui/viewer`.

  The theme gains safe-area utilities (`pt-safe`, `px-safe`, `top-safe`, `right-safe`, `canvas-insets-safe`) and the Viewer head's grid templates. Canvas tool slots now move in by the safe area where a page sets `canvas-insets-safe`, and sit where they did otherwise. `Shortcut` reads "Page Up" and "Page Down" as one key each.

## 2.3.1

### Patch Changes

- ba7c8ac: Design system 3.40: the app owns the site components' words, and the API says
  what stops a confirmation.

  **Breaking**

  - `ImportSummary` takes the app's `readiness` (blockers and notices, each
    `{ kind, count }`) and works none of it out. `importTotals`, `ImportTotals`
    and `ImportBlocker` are gone. Blockers follow the card's order; "out of date"
    stands alone and, with `blocked`, offers Import again (`onImportAgain`). The
    overlap line is gone. `compact` folds Good to know and Not shown for the
    shapes panel.
  - `ShapeFilter` is now All, Not marked, Plots, Obstacles, Left out, To resolve
    (`"to-resolve"`, was `"problem"`) and one narrower filter for each blocker or
    notice kind with shapes. `"defect"`, `"match"`, `"facts"`, `"joined"` and
    `"overlap"` are gone. `ShapeList` takes `readiness` for To resolve's count,
    and `filteredIds`: the shapes the app's API finds for To resolve or a
    narrower filter. Until they come, placeholder rows show.
  - `RepairDone` takes `repair` (a gap, a loop or a hole) and words it; your own
    sentence still goes in `children`, now whole, with "Repaired:".
  - `SiteMap` has no `label`: its name comes from `map.label`, and says how many
    are selected rather than which.

  **New**

  - `labels` on `ImportSummary`, `ShapeList`, `ShapeDetails`, each fix,
    `SiteMap` and `ReviewLayout`: the app's words in place of the defaults.
    `SITE_WORDS` holds the defaults of the SiteWords card, and `SiteWords` and
    `SiteLabels` are their types. `ReviewBar`'s `backLabel` is now optional.
  - `OtherDefect`, for a defect that can only be left out, with its `reason`
    (and, for a loop in a hole, the `limit` it names);
    `ShapeDetails` takes `onlyLeaveOut` while it is open.
  - `ShapeGeometry` takes a `MultiLineString`: each part is drawn, with one
    label and one marker on the longest part, the length of every part, and
    "line in 3 parts" in the details.
  - `SITE_WORDS` also holds the words of the confirm-import dialog, the no-site
    page, the land-file upload and its problems, for the app's own dialog, empty
    state and `FileUpload`.
  - `Readiness`, `BlockerKind`, `NoticeKind` and `NarrowFilter` types.
    `MapScaleControls` takes `scaleLabel`.

## 2.3.0

### Minor Changes

- 4e17efe: Design system 3.35: the map over satellite imagery, and the pages of a site.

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

## 2.2.0

### Minor Changes

- bc3aba5: Design system 3.29.

  - Seven new colours. `color-pattern-line-on-inverse` and
    `color-pattern-dot-on-inverse` draw a pattern on a dark band.
    `color-glow-brand-on-inverse`, `color-glow-teal-on-inverse` and
    `color-glow-sun-on-inverse` are the glows on a dark band, the same in both
    themes. `color-border-elevated` and `color-border-elevated-strong` are the
    border of a surface that also has a shadow: the border in light, none in dark,
    where the shadow's ring is the edge.
  - `color-border-elevated` is an alias of `color-border` in light, and
    `--rw-color-border-elevated` is written as `var(--rw-color-border)`.
  - In dark: `shadow-xs` to `shadow-xl` draw their top highlight on the ring
    instead of inside it, `shadow-xs`'s ring is 8% white (was 5%), and the inner
    shadow of `shadow-button-pressed` and `shadow-button-secondary-pressed` is
    softer.
  - **Removed:** `opacity-band-pattern` (`--rw-opacity-band-pattern` and the
    `opacity-band-pattern` utility). Nothing uses it since bands draw their
    pattern in the colours above.
  - `color-pattern` is translucent in light (`rgba(25, 31, 38, 0.10)`, was
    opaque `#dbdee3`), so a page pattern reads the same over the plain page and
    over a glow. New `color-pattern-dot` draws the dots, which `pattern-dots` now
    uses.
  - New `color-focus-ring-on-glow`, the focus ring over the hero's glows.
  - The hero's settle: `duration-hero-settle` (5000ms, the default and the
    ceiling), `ease-drift`, `hero-drift-x`, `hero-drift-y` and
    `hero-drift-scale`, with the utilities `hero-glow-brand`, `-teal` and
    `-sun`, `hero-settle`, `animate-hero-settle-brand`, `-teal` and `-sun`, and
    `hero-pattern` for a hero's optional pattern.

## 2.1.0

### Minor Changes

- 37115ce: Design system 3.17. One new token, `table-col-min-width` (80px): the narrowest a
  resizable table column can be. No other value changes.
- bfa6b65: `TableWrap` lets people change a wide table's columns, each part off by default:
  `resizable` (drag a header's edge, or use the keyboard), `columnChooser` (a
  "Columns" button in the toolbar) and `pinFirstColumn`. Pass it the `columns`, and
  each cell its `column`. `storageKey` remembers what they chose.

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

## 1.1.0

### Minor Changes

- 12e630e: Design system 1.14: Avatar and AccountMenu. A person's round avatar in 4 sizes (sm, md, lg, xl), with their picture, a skeleton while it loads and initials on a solid steel fill as the fallback, the initials growing with the circle. The account menu for the App shell's `account` slot, with the person's name and email above the app's items and a skeleton while the person loads. New tokens `avatar-size-sm` to `avatar-size-xl` (spacing utilities `size-avatar-size-*`) and `avatar-text-sm` to `avatar-text-xl` (text utilities `text-avatar-*`). Avatar, AccountMenu and the App shell's account control are no longer extensions.

## 1.0.5

### Patch Changes

- aeca7d5: `SkipLink` (`@rensaar/ui/skip-link`, design system 1.13): the "Skip to content" link, hidden until a keyboard reaches it, for pages with the top `Nav`. Put it first, before the header, with `<main id="main" tabIndex={-1}>`; `href` and the words can be changed. `AppShell` now renders the same component, with no change to its behaviour. The tokens package records the design system 1.13 import (no token changed).

## 1.0.4

### Patch Changes

- dd8a9d3: `ThemeSwitch` (design system 1.12): System, Light and Dark on a segmented control, reading and setting the choice through `useTheme()`. `display="icon"` (default) shows icons alone with each word kept for screen readers; `display="label"` shows icons and words. Exported from the package entry and `@rensaar/ui/theme-switch`.

  `SegmentedControl` gains `hideLabel` (the group's label for screen readers only) and `Segment` gains `iconOnly` (`.seg-icon`: a square option with a 16px icon, at least 44px wide on touch screens). The tokens package records the design system 1.12 import (no token changed).

## 1.0.3

### Patch Changes

- 89b48f1: Add a README to each package (what it is, requirements, installation, usage, entry points, versioning and license), so their pages on GitHub Packages are no longer empty.

## 1.0.2

### Patch Changes

- 10f127d: `Spinner` follows design system 1.11: it is now Lucide's `loader-circle`, an open ring turning once every `duration-spinner`, in place of the turning registration mark. A new `variant="spokes"` shows Lucide's `loader` held still while a wave of light runs round its eight spokes. Props and the accessible label are unchanged. The theme's `rs-turn` keyframes now make a full turn, and a `spinner-wave` utility draws the spokes' wave; the tokens package records the design system import (no token changed).

## 1.0.1

### Patch Changes

- 514e730: Design system 1.10 (rensaar-ui#6).

  - `AppShell` starts with a skip link: hidden until a keyboard reaches it, then top left on the ground at `shadow-md` with the accent focus ring. It moves focus to `AppShellBody`, which now has `id="main"` and `tabIndex={-1}` and takes focus without a ring. New props: `skipLinkLabel` (default "Skip to content") and `mainId` (default "main").
  - New `RecordList`, `RecordListItem`, `RecordLink` and `RecordSelect` (also from `@rensaar/ui/record-list`): an app's main collection on a phone, each record two lines on the table's hairlines (name and key figure; a muted caption and the status tag), the whole row opening the record. Use it below 600px and the same records as a `Table` from tablet up.
  - `@rensaar/tokens` records design system 1.10 (artifact 1797157593-9938) in its imported snapshot; no token changed.

## 1.0.0

### Major Changes

- 4515e83: First release, for Rensaar Design System V1. The major version follows the
  design system (ARCHITECTURE §11.1), so both packages start at 1.0.0.

### Minor Changes

- c9da084: The rest of the design system's 1.2 components: `Breadcrumb`, `Pagination`
  (with `pageRange`), `Alert`, `Toast`, `Tooltip`, `Menu`, `Popover`,
  `Progress` and `Spinner`, each with its own subpath. Toast, Tooltip, Menu and
  Popover are built on Radix; the menu is not modal, like the design system's
  app template.

  `@rensaar/tokens` adds the 18px `status` icon size from the Alert and Toast
  cards. `@rensaar/ui/theme.css` adds `animate-progress` and `animate-spinner`
  (the design system's two loops, on its motion tokens) and
  `animation-reduced`, which slows them to `duration-reduced` under
  `motion-reduce:`.

- 961f6d9: Checkbox, Switch, Select and Tabs, from the design system's 1.2 components.
  `Checkbox` (with `indeterminate`) and `Switch` (`role="switch"`) sit on native
  checkboxes; `Select` is a native select that takes its label and states from a
  `Field`, like `Input`; `Tabs`, `TabList`, `Tab` and `TabPanel` wrap Radix Tabs.
  Each is also its own entry (`@rensaar/ui/checkbox`, `/switch`, `/select`,
  `/tabs`). `theme.css` adds `border-tick` (the tick and chevron strokes) and the
  `choice-stroke` spacing name.
- 2509289: Import the Rensaar Design System 1.2.0 (artifact 1797106800-4814) and
  generate from it the `--rs-` CSS variables, self-hosted interface fonts,
  typed token constants and the Tailwind CSS v4 theme (`@rensaar/ui/theme.css`).
- 5cbc1ec: Rensaar Design System 1.3: the blueprint frame's corner marks are tokens.
  `@rensaar/tokens` adds `--rs-color-blueprint-mark` (ink at 63%, 4.6:1 light
  and 6.6:1 dark), `--rs-blueprint-mark-size` / `-offset` / `-stroke` and the
  `blueprint` constant, and exports the design system's reference photograph
  as `@rensaar/tokens/photography/reference-photo.jpg`. The contrast table
  composites translucent colours before measuring. `@rensaar/ui/theme.css`
  adds `bg-blueprint-mark` and the `size-mark`, `*-mark-offset` and
  `*-mark-stroke` utilities.
- a92035f: Rensaar Design System 1.4: component measurements are tokens.
  `@rensaar/tokens` adds the 45 `--rs-*` component tokens (button, tag, field,
  input, textarea, select, radio and checkbox, switch, segmented control, card,
  table, tabs, pagination, alert, dialog, toast, tooltip, menu, progress,
  spinner, and the sun-mark lockup) and the `component` constant.
  `@rensaar/ui/theme.css` exposes each length as a spacing name of the same
  name (`gap-button-gap`, `size-choice-size`, `max-w-dialog-width`, …), plus
  `tracking-tag`, `shadow-radio-dot`, `border-choice` and `scrollbar-none`.

  Components now match `bundle.css` exactly: Button gap and side padding, Tag
  padding and tracking, Field label and message spacing, Input padding,
  Textarea minimum height (it no longer sets `rows`), Radio size, stroke, ring
  and gap, Segmented control padding and gap, Card meta gap, Table minimum
  width (480px, scrolling inside its wrap), Navigation's hidden scrollbar on
  the mobile links row, and Dialog width (440px from tablet up, was 600px).

- 3a2e481: Rensaar Design System 1.5: motion is tokens. `@rensaar/tokens` adds the
  seven `--rs-duration-*` and `--rs-easing-*` tokens and the `motion`
  constant. `@rensaar/ui/theme.css` makes `duration-state` and `easing-state`
  the default for Tailwind's transition utilities, adds `ease-state`,
  `ease-progress` and `ease-spinner` (Tailwind's own easings and animations
  are removed, like its other defaults) and `transition-state`, which animates
  a control's fill, edge and thumb but never its focus ring.

  `Switch` now fades its track and slides its thumb over `duration-state`
  (120ms), as in the design system's stylesheet, and changes at once when the
  user asks for reduced motion.

- edd2f5b: Rensaar Design System 1.6: the `hint` type style (Barlow 12px / 1.4) for
  tooltips. `@rensaar/tokens` adds it to `textStyle` and `tokens.css`, and
  `@rensaar/ui/theme.css` adds `text-hint`. `Tooltip` now uses it, so its line
  height is the design system's 1.4 instead of `field-label`'s 1.55.
- c26ffd2: Rensaar Design System 1.7: tokens for six new components. `@rensaar/tokens`
  adds the component tokens `combobox-max-height`, `calendar-today-width`,
  `calendar-today-offset`, `drawer-width`, `drawer-max-height` and
  `empty-max-width`, and the motion tokens `duration-skeleton` and
  `easing-skeleton`. `@rensaar/ui/theme.css` turns them into spacing utilities
  (`max-h-combobox-max-height`, `max-w-drawer-width`, …), `ease-skeleton` and
  `animate-skeleton` (the skeleton's slow pulse, keyframes `rs-pulse`).
- 3874233: Rensaar Design System 1.8: tokens for four new components. `@rensaar/tokens`
  adds the component tokens `sidebar-width` (240px), `sidebar-rail-width`
  (56px) and `step-marker-size` (24px), and its contrast check now covers the
  bulk-action bar (`color-bg` on `color-accent-900`) and the selected-row and
  drag-over pairings on `color-accent-100`. `@rensaar/ui/theme.css` turns the
  tokens into spacing utilities (`w-sidebar-width`, `w-sidebar-rail-width`,
  `size-step-marker-size`).
- ecf6075: Rensaar Design System 1.9: the `label-step` type style (Barlow 14px / 1.3),
  as the `text-label-step` utility. `Stepper` sets its step names in it, so a
  name that wraps now sits closer to its marker.
- 0926221: Export `contrast`: the WCAG ratio of every colour pair the components use,
  in both themes, generated from the tokens.
- 7ed3885: The first components, built on the Rensaar Design System 1.3 tokens. Each is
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
