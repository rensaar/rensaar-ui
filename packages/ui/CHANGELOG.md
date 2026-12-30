# @rensaar/ui

## 4.5.0

### Minor Changes

- ea37a8e: `NumberInput` takes `selectOnClick`: the click or tap that enters the field
  selects the whole figure, as Tab does, so typing replaces it instead of adding
  to it. The next click places the caret, and dragging selects a part. It is off
  by default, so nothing changes without it.

## 4.4.2

### Patch Changes

- bb21ff4: Every field keeps what a person types before React runs the page, and tells the
  app once: `Input`, `SearchInput`, `NumberInput`, `DatePicker`,
  `DateRangePicker`, `Combobox`, `MultiSelect` and `OtpInput`, as `Textarea`
  already does. A form no longer sends the old value. An `Input` without an `id`
  now gets one.

## 4.4.1

### Patch Changes

- c387674: `Textarea` keeps what a person types before React runs the page. The text is
  sent with the form, and `onChange` is called with it once React runs. It works
  with `value` and with `defaultValue`. A `Textarea` without an `id` now gets one.

## 4.4.0

### Minor Changes

- abac53f: `Input` and `NumberInput` take `accepted`: a number that changes each time the app accepts a value. Each change shows a check mark in the field for 2 seconds and tells a screen reader. `acceptedLabel` is what it says.
- 4dc8713: `CanvasLegend` opens and closes from its heading on a wide canvas too. It starts open. `open`, `defaultOpen` and `onOpenChange` let the app keep the choice.

### Patch Changes

- 569c496: The grabber of a sheet is easier to see: 40 px wide, and at least 3:1 against the sheet in both themes. `Dialog`, `Inspector` and every menu or popover that becomes a sheet have it.
- Updated dependencies [3eb802c]
  - @rensaar/tokens@2.6.0

## 4.3.2

### Patch Changes

- dca4bc1: `Popover`, `DatePicker`, `DateRangePicker`, `NotificationCentre`, `MultiSelect` and `FilterBuilder` open again, with the focus in them, when their button is clicked while they are still fading out. Before, the focus stayed on the button, and `FilterBuilder` did not open.

## 4.3.1

### Patch Changes

- 1d49d85: `Menu` opens again when its button is clicked while it is still fading out, with the focus in it. Before, that click did nothing. This goes for every menu, the `Viewer`'s More menu included.

## 4.3.0

### Minor Changes

- 4c07d6f: Three theme utilities for a surface that floats over a picture or a map. `casing-edge` is its 1px edge and shadow. `attention-ring` puts a 3px brand ring outside the edge that pulses twice when something changes, and stands still with reduced motion. `danger-ring` is a still 3px ring for a problem.

## 4.2.1

### Patch Changes

- 362da79: `Banner` leaves a `Button` that is a link alone: no underline, and its own colours (#116). A link in the text keeps its underline.
- 14f7663: `DropZone` shows its drop words ("or drag and drop") only where there is a mouse or a trackpad, as the design card says. Until now a device with no pointer at all showed them too.
- Updated dependencies [4159ae5]
  - @rensaar/tokens@2.5.0

## 4.2.0

### Minor Changes

- 04f930f: `RecordListItem` takes `actions`: one button at the end of the record that opens the same `Menu` as the table's row (#113). A tap anywhere else still opens the record. The checkbox is now centred on both lines, and the whole record tints on hover, to match the design card.
- 4d8132f: `FormSection` takes `save`, for a settings page of several cards that each save on their own: a footer with Discard and Save that is there only while your app says the card has unsaved changes. Every word comes from your app. `footer` stays for actions that are always there.
- 38462e6: `Stepper`: on a phone the current step's label has a line of its own below the circles, so five steps fit at 360px (#111). A locked step has a dashed circle, also when the Stepper works out the states itself, and an open one keeps the solid circle. `lockedLabel` and `openLabel` are read after those steps' labels: use them to say why a step is locked. The list is now inside a `nav`, which takes the `aria-label` and `className`; `ref` and other props still go to the `ol`.

### Patch Changes

- 9306e57: `Alert` no longer underlines a `Button` that is a link (#115). Links in its text and its actions keep their underline.
- 3194419: `DropZone` hides its drop words ("or drag and drop") on a touch screen with no mouse, where there is no file to drag (#115).
- Updated dependencies [90a4491]
  - @rensaar/tokens@2.4.7

## 4.1.0

### Minor Changes

- 614f53e: `Stepper`: a step takes a `state` from the app, `done`, `current`, `open` or `locked` (#109). Done and open steps can be chosen, and a done step keeps its check wherever the current step is, so going back no longer makes later steps look unfinished. `current` is optional when a step has the state `current`. Without states nothing changes.

## 4.0.0

### Major Changes

- 5c1f5cb: The components that only SolarLayout ground-mount used are removed. They live in that app now (ADR 0026).

  **Breaking**

  - `@rensaar/ui/map`, `/shape-details`, `/shape-list`, `/site-summary`, `/import-summary` and `/review-layout` are gone, and everything they exported: `SiteMap`, `MapSwatch`, `ShapeDetails` and its fixes, `ShapeList`, `SiteSummary`, `SiteRevisions`, `ImportSummary`, `ConfirmImportDialog`, `ReviewLayout`, `ReviewBar`, `SITE_WORDS`, `SITE_MAP_SHORTCUTS` and the site's types, such as `SiteShape`.
  - `SiteBoundaryArt` is gone. The other illustrations stay.
  - `maplibre-gl` is no longer a dependency. An app that draws a map adds its own.

  **To migrate**

  - In `solarlayout-groundmount`, import these parts from `@solarlayout/ui`. It already does.
  - Any other app: run the type checker, which names each missing import. For `SiteBoundaryArt`, use `SolarFieldArt` or a drawing of your own.

  The tokens, colours and styles for maps stay (`color-map-*`, `bg-map-*`, `map-surface`, `grid-cols-review` and the others in ARCHITECTURE §6.6).

### Patch Changes

- Updated dependencies [17fdf2d]
  - @rensaar/tokens@2.4.6

## 3.6.0

### Minor Changes

- 9ff5890: `NorthArrow` takes its words from the app: `northUpLabel` and `turnLabel`. The defaults are the words it had.
- 82f124f: Four parts are now public, for components an app builds itself: `ToolButton` and `ToolHint` (`@rensaar/ui/tool-button`), the icon button on a canvas's floating chrome and its tooltip; `CheckboxMark` (`@rensaar/ui/checkbox-mark`), a checkbox drawn in a row that is itself the control; and `RemoveButton` (`@rensaar/ui/remove-button`), the cross on a tag or a filter chip.

### Patch Changes

- 6bb6e6c: Match the Rensaar Web Design System 3.49 (artifact 1797664710-9b45). On touch, the cross on a `FilterBuilder` chip sits further from the chip's own button, and its focus ring is no longer cut off. A disabled `MultiSelect` shows its tags without a cross. The active option's empty box has a darker edge in `MultiSelect` and `Tree`. Canvas tools tell screen readers their key. No token value changes.
- 6bb6e6c: `DonutChart` draws the grey track behind its segments, as its design card shows.
- Updated dependencies [6bb6e6c]
  - @rensaar/tokens@2.4.5

## 3.5.2

### Patch Changes

- Updated dependencies [0ff0cd6]
  - @rensaar/tokens@2.4.4

## 3.5.1

### Patch Changes

- 78417d6: `ConfirmImportDialog` takes its close button's name from `labels`: `SITE_WORDS` gains `confirmImport.close`, "Close" by default (#95).

## 3.5.0

### Minor Changes

- e579b33: Design system 3.47: `ConfirmImportDialog` asks to confirm an import once nothing stops it (#92). Its body, each a sentence of its own: `confirmImport.body`; `confirm.leftOut` when shapes not marked are left out; `confirm.removed` when plots or obstacles are removed; then `confirmImport.revisionNote`, smaller. A count of 0 leaves its sentence out. It takes the same `readiness` as `ImportSummary`. `SITE_WORDS` gains `confirm.leftOut`.

### Patch Changes

- Updated dependencies [e579b33]
  - @rensaar/tokens@2.4.3

## 3.4.0

### Minor Changes

- 568d2c7: Design system 3.46: `ImportSummary` shows the `removed` notice, the plots and obstacles of the current site that confirming removes (#89). `NoticeKind` gains `"removed"`, which comes first in Good to know. Its line is plain text with Show on the map below it, which calls the new `onShowRemoved`. When the count is above 0, the Confirm alert adds `confirm.removed` as a sentence of its own after the "left out" one. `SITE_WORDS` gains `summary.notice.removed`, `summary.notice.removed.action` and `confirm.removed`.

### Patch Changes

- Updated dependencies [568d2c7]
  - @rensaar/tokens@2.4.2

## 3.3.0

### Minor Changes

- bcf2d33: Design system 3.45: `OtherDefect` with `reason="loop-in-a-hole"` takes `limit` only when the API sends one. With it, it says the edge crosses itself with a loop over that limit; without it, it says the hole's edge encloses no area (`fix.other.loopInAHole.noArea`). The "or one of its rings has no area" clause is gone from `fix.other.loopInAHole`. (#86)

### Patch Changes

- Updated dependencies [bcf2d33]
  - @rensaar/tokens@2.4.1

## 3.2.0

### Minor Changes

- 079d980: Add `Viewer`, which shows one thing large over the whole window, such as a diagram on a Canvas (design system 3.44). Back, Escape and Close close it; it can hide its head and use the browser's full screen; Page Up and Page Down move through a set. `VIEWER_SHORTCUTS` is its group for KeyboardShortcuts. Also from `@rensaar/ui/viewer`.

  The theme gains safe-area utilities (`pt-safe`, `px-safe`, `top-safe`, `right-safe`, `canvas-insets-safe`) and the Viewer head's grid templates. Canvas tool slots now move in by the safe area where a page sets `canvas-insets-safe`, and sit where they did otherwise. `Shortcut` reads "Page Up" and "Page Down" as one key each.

### Patch Changes

- Updated dependencies [079d980]
  - @rensaar/tokens@2.4.0

## 3.1.0

### Minor Changes

- 265aaeb: Built from design system 3.42 (no token changed since 3.40), with the work
  deferred from #77. Nothing breaks: each new key's default is the card's words.

  **Fixed**

  - `ImportSummary` no longer passes its words function to a row's button, so
    React logs no error for a blocker or notice with shapes (#79).
  - While picking, a `ShapeList` row shows a shape's name once: the name is left
    out of the row's tag. The map's tag keeps it.
  - The Changes view legend counts only marked shapes as Unchanged.
  - `SiteMap` shows a selected shape's name once, on its tag, and hides its map
    label. A plot's or obstacle's label keeps off the smaller areas inside it.
  - `SiteRevisions` no longer says "Designs keep the revision they were made
    from."

  **New**

  - `ShapeDetails` takes `marks`, the marks a shape may have (`ShapeMark[]`, the
    API's `marks`), and turns off each one that is missing, still shown.
    `markOff` gives the API's reason (`ShapeMarkOff`), which shows under Use,
    tied to the option with `aria-describedby`; without it there is no help
    line. `marks={[]}` leaves only Leave out. `onlyLeaveOut` still works and is
    deprecated; it is removed in the next major version.
  - `ShapeDetails`'s head shows every shape's folder, kind and size, marked or
    not: "Survey 2019 · area · 4.6 ha", "Trees · point".
  - `ProposedMatch` takes `distance`, in metres, for a line or a point matched
    by distance: "It lies within 3.2 m of the current 132 kV line." `ChoosingMatch`
    takes `by="distance"`.
  - Zoom to selection and `zoomTo(ids)` fit what is drawn, with a wider margin
    (space-6 more on every side), keep clear of the zoom and the Legend button on
    a narrow map, and never come closer than 1 : 500. Fit the site is unchanged.
  - `FileUpload`'s drop zone turns danger only while a file of another type is
    over it. After a wrong drop it rests again, with a danger alert below it;
    `rejected` gives the app's own title and body, and the alert goes when the
    next file is chosen.
  - `SiteSummary`, `SiteRevisions` and `ReviewBar` take `labels`.
  - New `SiteWords` keys, named as the SiteWords card names them: `map.show`,
    `map.view.*`, `map.change.*` and `legend.*` for the Changes view;
    `review.toResolve`, `review.more`, `summary.label`, `details.name`,
    `details.mixed`, `details.markOff.*`, `details.head`, `details.kind.*`,
    `fix.proposedMatch.bodyDistance`, `fix.choosingMatch.bodyDistance`;
    `site.*` for `SiteSummary`; and `revisions.*` for `SiteRevisions`.

## 3.0.0

### Major Changes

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

### Patch Changes

- Updated dependencies [ba7c8ac]
  - @rensaar/tokens@2.3.1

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

### Patch Changes

- Updated dependencies [4e17efe]
  - @rensaar/tokens@2.3.0

## 2.2.0

### Minor Changes

- bc3aba5: `CtaBand` and `StatsBand` take `pattern`: `"none"`, `"grid"` or `"dots"`, a
  faint pattern behind the content, faded from the top centre. The type is
  `BandPattern`. Give at most one band on a page a pattern.

  **The default is now `"none"`.** `CtaBand` drew a grid before, strong in light
  and almost invisible in dark. An app that wants it back sets `pattern="grid"`,
  which now looks the same in both themes.

  The glow on a dark band (`CtaBand`, `StatsBand`, a `Section` with
  `tone="inverse"`) and behind the sign-in panel (`AuthShell`) uses the colours
  for a dark band, so it is the same in both themes.

- a6a7fee: `Hero` follows design system 3.28.

  - `motion`: `"settle"` (default) glides the dawn glows once into place when
    the hero first renders, then holds; `"still"` starts them at rest. Nothing
    moves under reduced motion.
  - `heroSettleStyle(ms)` sets the settle time for every hero inside an element,
    from 0 (no motion) to 5000 ms, the default and the ceiling; outside that it
    is clamped. `HERO_SETTLE_MAX_MS` is 5000.
  - `pattern`: `"none"` (default), `"dots"` or `"grid"`, at the sides, keeping
    the headline's column clear. **The hero no longer draws dots by default.**
    Pass `pattern="dots"` to keep them.
  - The focus ring inside the hero is `color-focus-ring-on-glow`.
  - New types `HeroPattern` and `HeroMotion`.

### Patch Changes

- 3baed1d: Inside the dark surfaces, page colours no longer show through:

  - A key cap in any `Tooltip` (a `Kbd` or `Shortcut` in its `content`) takes the
    tooltip's colours, with no shadow. Tool hints did this already; now every
    tooltip does.
  - The dismiss button of an inverse `Toast` is drawn in the toast's text colour,
    not the muted one.

- e3d1bbb: In dark, a surface with a shadow has one edge, not two: its border is
  `color-border-elevated`, transparent in dark, so the shadow's ring is the edge.
  In light nothing changes.

  - `Card` (raised), `Toast`, `Popover`, `Menu`, `HoverCard`, the lists of
    `Combobox`, `MultiSelect`, `DatePicker` and `FilterBuilder`,
    `NotificationCentre`, `TableWrap`, `RecordList`, `Dialog`, `CommandPalette`,
    `Drawer`, `JobProgress`, `OnboardingChecklist`, `FileUpload`'s file row,
    `ChartHint`, and the marketing `FeatureGrid` and `Pricing` cards.
  - An interactive `Card` and a feature card take `color-border-elevated-strong` on
    hover.
  - The navigation sheets (`AppShell` on a phone or tablet, the `SiteNav` menu)
    have the ring as their edge in dark. The docked sidebar keeps its border.
  - A `flat` card has no shadow, so it keeps `color-border` in both themes.

- f2b1a88: The links in a `SidebarGroup` sit `space-1` (4px) apart, not 1px (design system
  3.29), so the current link's ring and, in dark, its shadow never merge with a
  hovered neighbour.
- Updated dependencies [bc3aba5]
  - @rensaar/tokens@2.2.0

## 2.1.0

### Minor Changes

- 893fdf1: `FormSection` and `FormRow`: a group of fields with a heading and a line about
  it, and two fields side by side. `card` and `footer` give the settings page
  layout.

  `Field` and `Label` take `optionalLabel`, the word that marks an optional field.

- 45643a1: `MultiSelect` can do three more things, each off by default:

  - `creatable` adds a value that isn't in the list.
  - `max` limits how many can be chosen. The label counts them, and the list says
    what to do at the limit.
  - `loadOptions` searches a server, and shows that it is searching, that it failed,
    or that nothing matches. `emptyText` can now be a function of what was typed.

- b5105a7: `CommandPalette` can show that a group's results are on their way from a server:
  `loading`, `error` and `onRetry` on the group. The last results stay, dimmed and
  usable. `Spinner` has a `sm` size.
- bfa6b65: `TableWrap` lets people change a wide table's columns, each part off by default:
  `resizable` (drag a header's edge, or use the keyboard), `columnChooser` (a
  "Columns" button in the toolbar) and `pinFirstColumn`. Pass it the `columns`, and
  each cell its `column`. `storageKey` remembers what they chose.
- 893fdf1: `TimelineDay` groups a `Timeline` under a heading for each day, which stays at
  the top as the day scrolls past. `formatActivityDay` and `formatActivityClock`
  write the heading and the times.

### Patch Changes

- d3c175a: `MultiSelect` no longer loses letters when someone types fast.
- Updated dependencies [37115ce]
- Updated dependencies [bfa6b65]
  - @rensaar/tokens@2.1.0

## 2.0.1

### Patch Changes

- 38e070b: `BulkBar`: below 600px it is as wide as the page, the count and the clear button
  keep the first row, and the actions go on a second row. An action that doesn't
  fit takes a row of its own.
- a4364cf: `clerkAppearance` (`@rensaar/ui/clerk`): text in Clerk's account window, which
  `openUserProfile()` opens, is readable in both themes. Badges, the navigation
  and the text buttons now have the library's own look. An app with a test that
  lists the styled elements needs the new ones: `badge`, `button`,
  `formButtonReset`, `profileSectionPrimaryButton`, `menuButton`,
  `avatarImageActionsUpload`, `navbarButton` and `navbarButtonIcon`.
- 5f7bf12: `Combobox`: typing highlights the first match that can be chosen, so Enter
  chooses it. The arrow keys move from there: in a test that types, presses Down
  and then Enter, Down now moves to the second match. With nothing highlighted,
  Enter leaves the list open. Leaving the field still puts the chosen name back.
- 021929d: `DescriptionList`: a long label wraps in its own column and keeps 12px before
  the value at every width, also in the small size used in `Inspector` and
  `HoverCard`. In a narrow container the values start 7px further left.
- 1869364: `NumberInput` with a `name`: text that is not a number is sent as it was typed.
  It was sent as an empty value, or as the last number typed, so a form with
  `noValidate` could save the wrong figure without an error. Check the value on
  the server.
- eb5c112: `SiteNav`: its content lines up with `Section`, `Hero` and `SiteFooter` at every
  width. From 1280px it started up to 32px further in than the page.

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

### Patch Changes

- Updated dependencies [54db447]
  - @rensaar/tokens@2.0.0

## 1.9.0

### Minor Changes

- 12e630e: Design system 1.14: Avatar and AccountMenu. A person's round avatar in 4 sizes (sm, md, lg, xl), with their picture, a skeleton while it loads and initials on a solid steel fill as the fallback, the initials growing with the circle. The account menu for the App shell's `account` slot, with the person's name and email above the app's items and a skeleton while the person loads. New tokens `avatar-size-sm` to `avatar-size-xl` (spacing utilities `size-avatar-size-*`) and `avatar-text-sm` to `avatar-text-xl` (text utilities `text-avatar-*`). Avatar, AccountMenu and the App shell's account control are no longer extensions.

### Patch Changes

- Updated dependencies [12e630e]
  - @rensaar/tokens@1.1.0

## 1.8.0

### Minor Changes

- 65e4b6a: AppShell takes an `account` control, shown at the right end of every `AppShellHeader`, after the page's own action, at every width. It is an extension until the design system adds it (#36).

## 1.7.0

### Minor Changes

- 847821b: Add `PageFirst` (Lucide `chevrons-left`, "First page") for lists paged by cursor, which have no page numbers: hold `PageFirst` and `PageNext` alone in `Pagination`. It is an extension (ARCHITECTURE §8.4), waiting for brand approval and a place in the design system.

## 1.6.0

### Minor Changes

- 7237b76: Add `DescriptionList` with `DescriptionItem`, `DescriptionTerm` and `DescriptionDetails` (also from `@rensaar/ui/description-list`), for short sets of named values such as a build's version and commit. Terms sit above values in a narrow container and beside them from the tablet container width. It is an extension: the design system has no description list yet.

## 1.5.0

### Minor Changes

- aeca7d5: `SkipLink` (`@rensaar/ui/skip-link`, design system 1.13): the "Skip to content" link, hidden until a keyboard reaches it, for pages with the top `Nav`. Put it first, before the header, with `<main id="main" tabIndex={-1}>`; `href` and the words can be changed. `AppShell` now renders the same component, with no change to its behaviour. The tokens package records the design system 1.13 import (no token changed).

### Patch Changes

- Updated dependencies [aeca7d5]
  - @rensaar/tokens@1.0.5

## 1.4.0

### Minor Changes

- dd8a9d3: `ThemeSwitch` (design system 1.12): System, Light and Dark on a segmented control, reading and setting the choice through `useTheme()`. `display="icon"` (default) shows icons alone with each word kept for screen readers; `display="label"` shows icons and words. Exported from the package entry and `@rensaar/ui/theme-switch`.

  `SegmentedControl` gains `hideLabel` (the group's label for screen readers only) and `Segment` gains `iconOnly` (`.seg-icon`: a square option with a 16px icon, at least 44px wide on touch screens). The tokens package records the design system 1.12 import (no token changed).

### Patch Changes

- Updated dependencies [dd8a9d3]
  - @rensaar/tokens@1.0.4

## 1.3.1

### Patch Changes

- 89b48f1: Add a README to each package (what it is, requirements, installation, usage, entry points, versioning and license), so their pages on GitHub Packages are no longer empty.
- Updated dependencies [89b48f1]
  - @rensaar/tokens@1.0.3

## 1.3.0

### Minor Changes

- 10f127d: `Spinner` follows design system 1.11: it is now Lucide's `loader-circle`, an open ring turning once every `duration-spinner`, in place of the turning registration mark. A new `variant="spokes"` shows Lucide's `loader` held still while a wave of light runs round its eight spokes. Props and the accessible label are unchanged. The theme's `rs-turn` keyframes now make a full turn, and a `spinner-wave` utility draws the spokes' wave; the tokens package records the design system import (no token changed).

### Patch Changes

- Updated dependencies [10f127d]
  - @rensaar/tokens@1.0.2

## 1.2.0

### Minor Changes

- 514e730: Design system 1.10 (rensaar-ui#6).

  - `AppShell` starts with a skip link: hidden until a keyboard reaches it, then top left on the ground at `shadow-md` with the accent focus ring. It moves focus to `AppShellBody`, which now has `id="main"` and `tabIndex={-1}` and takes focus without a ring. New props: `skipLinkLabel` (default "Skip to content") and `mainId` (default "main").
  - New `RecordList`, `RecordListItem`, `RecordLink` and `RecordSelect` (also from `@rensaar/ui/record-list`): an app's main collection on a phone, each record two lines on the table's hairlines (name and key figure; a muted caption and the status tag), the whole row opening the record. Use it below 600px and the same records as a `Table` from tablet up.
  - `@rensaar/tokens` records design system 1.10 (artifact 1797157593-9938) in its imported snapshot; no token changed.

### Patch Changes

- Updated dependencies [514e730]
  - @rensaar/tokens@1.0.1

## 1.1.1

### Patch Changes

- 96d5061: `Checkbox`, `Radio` and `Switch` (and the row checkboxes of `Table`): the native input now lies, transparent, exactly over the drawn box, track or dot, so a click there lands on the input itself. Playwright's `locator.check()` and similar tools now work on the control. 1.1.0 said this already, but only stopped the drawn part taking the click: the input was still clipped to 1px and the label took it. No change to how the controls look or behave for people.

## 1.1.0

### Minor Changes

- 7da998a: Fixes found by the reference app.

  - `Combobox`, `MultiCombobox`, `DatePicker` and `DateRangePicker` now work in a plain `<form>`: with `name`, the form sends the chosen value (one entry per value for `MultiCombobox`), or the date as ISO `YYYY-MM-DD` (`<name>-start` and `<name>-end` for a range, or `startName`/`endName`), instead of the text shown. New export: `toISODate`.
  - `PagePrevious` and `PageNext` honour `asChild`, so they can wrap a router link; the chevron goes inside it. A disabled step stays an inert link.
  - `EmptyState` takes `titleLevel={1}` for a page that is only an empty state, such as a 404.
  - The drawn box of `Checkbox`, `Radio` and `Switch` lets clicks through to its label, so tools and tests that click the control itself (Playwright's `check()`) land.
  - README: the Next.js step uses Tailwind's Turbopack loader (`@tailwindcss/turbopack`), and the install step adds `lucide-react` for the icons an app passes in.

## 1.0.0

### Major Changes

- 4515e83: First release, for Rensaar Design System V1. The major version follows the
  design system (ARCHITECTURE §11.1), so both packages start at 1.0.0.

### Minor Changes

- eb39abf: Six components from Rensaar Design System 1.7:

  - `Combobox` and `MultiCombobox` (`@rensaar/ui/combobox`): a field that
    filters a list as you type; the multiple version shows choices as
    removable tags. Built on downshift.
  - `DatePicker`, `DateRangePicker` and `Calendar` (`@rensaar/ui/date-picker`),
    with `formatDate`, `parseDate` and `parseDateRange`: type a date day first
    or choose one; today has an accent bar. Built on DayPicker and date-fns.
  - `NumberInput` (`@rensaar/ui/number-input`) with `parseNumber`: tabular,
    right-aligned figures with Indian grouping, a unit and optional steppers.
  - `Drawer` and its parts (`@rensaar/ui/drawer`): a floating sheet, docked
    right from tablet and a bottom sheet on mobile.
  - `Skeleton` (`@rensaar/ui/skeleton`): a slowly pulsing placeholder that holds
    still under reduced motion.
  - `EmptyState` (`@rensaar/ui/empty-state`): plain and centred, with one
    action.

  `Field` now gives its label an id (`useField().labelId`) so a combobox's list
  is named by the field's label.

- 84f0606: Components from Rensaar Design System 1.8:

  - `AppShell` and its parts (`@rensaar/ui/app-shell`): the frame of an app
    with several sections. A sidebar on the ground behind a hairline, sticky
    as the page scrolls, the rail of icons from 600 to 1023px (`collapsed` and
    `expanded` change that) and a sheet over the scrim below 600px, opened
    from the header's menu button. `AppShellHeader`, `AppShellTitle` and
    `AppShellBody` (the `<main>` landmark) complete it.
  - `Stepper` (`@rensaar/ui/stepper`): numbered squares joined by hairlines for
    a task of several screens; done steps can link back.
  - `DropZone`, `FileList` and `FileItem` (`@rensaar/ui/file-upload`), with
    `formatFileSize`: a blueprint drop zone with a "Choose files" button, and
    file rows with progress, done and error states.
  - Table extras: `TableSortHeader` (sortable column headers with
    `aria-sort`), `TableSelectCell` and `TableRow selected` (row selection),
    `BulkBar` and `BulkBarAction` (the deep steel bar of actions for chosen
    rows) and `TableWrap sticky` (a header that stays in view).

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

### Patch Changes

- edd2f5b: Rensaar Design System 1.6: the `hint` type style (Barlow 12px / 1.4) for
  tooltips. `@rensaar/tokens` adds it to `textStyle` and `tokens.css`, and
  `@rensaar/ui/theme.css` adds `text-hint`. `Tooltip` now uses it, so its line
  height is the design system's 1.4 instead of `field-label`'s 1.55.
- ecf6075: Rensaar Design System 1.9: the `label-step` type style (Barlow 14px / 1.3),
  as the `text-label-step` utility. `Stepper` sets its step names in it, so a
  name that wraps now sits closer to its marker.
- Updated dependencies [c9da084]
- Updated dependencies [4515e83]
- Updated dependencies [961f6d9]
- Updated dependencies [2509289]
- Updated dependencies [5cbc1ec]
- Updated dependencies [a92035f]
- Updated dependencies [3a2e481]
- Updated dependencies [edd2f5b]
- Updated dependencies [c26ffd2]
- Updated dependencies [3874233]
- Updated dependencies [ecf6075]
- Updated dependencies [0926221]
- Updated dependencies [7ed3885]
  - @rensaar/tokens@1.0.0
