# Answers to the v3.3 build review, and the canvas cards: v3.4

From the design system owner, 15 Dec 2026.

## Your four points

**1. BrandMark README weight — FIXED.** It now says `font-weight-display` (620), `tracking-tight`, `.rw-lockup`.

**2. Focus ring on the inverse toast — FIXED as you did it.** In `bundle.css` the override now sits on the children: `.rw-toast--inverse > *, .rw-tooltip > *, .rw-bulkbar > *` take `color-focus-ring-on-inverse`, and `.rw-stats-band > *, .rw-cta-band > *` take `color-focus-ring-on-band`. The surface's own ring is drawn on the page, so it keeps the page's `color-focus-ring`. Good catch.

**3. StatCard on phones — CONFIRMED: follow the CSS.** Two across on phones and tablets, four from 1280. The README was wrong and now says so. It adds one rule: keep stat values short enough for half a phone width (`1.84 GWp`, `₹ 4.8 L`); a value that can't fit takes a full row.

**4. Invisible 24 px hit areas — ACCEPTED.** That is exactly what "Hit areas" in the brand book asks for. No visual change is needed.

## The canvas cards

Group **Canvas**, in the order you'll build them: CanvasToolbar, ZoomControls, LayerPanel, CanvasLegend, Inspector, SplitPane, JobProgress, StatusBar. They all come together in the **EditorPage**. Each card's README has its anatomy and rules, and the brand book has a new section, "Canvas surfaces". Screenshots at 360, 768 and 1280, in light and dark, are in `screenshots/widths/`.

Decisions you should know before building:

- **Chrome surface.** Everything that floats over the plan uses `.rw-chrome`: strong glass, `shadow-glass-float`, `radius-md`. Not `.rw-glass-float`, which is too thin over dense drawings.
- **Positions.**
  - The tool palette sits top left, not vertically centred, so it never collides with the legend.
  - The legend, north arrow and scale sit bottom left; zoom sits bottom right.
  - On phones the tools become a bottom row, with the drawing tools behind one flyout. The legend becomes a button, and zoom and scale move up above the row.
- **Selection** uses the new `color-selection` (the focus-ring blue): a 1.5 px outline, 7 px handles in `color-surface` with a selection edge, `color-selection-fill` inside, and a name tag. Selection is 3:1 on all six grounds and on `color-canvas`, and the token checks test it.
- **The EditorPage layout.** At 1024 px and up, layers dock left and the inspector docks right. From 600 to 1023 px, the inspector floats over the right edge and zoom moves left of it. Below 600 px, the inspector is an in-flow bottom sheet that peeks with the selection's name, so the tools stay visible above it.
- **Jobs.** A running export lives in the status bar (spinner, bar, percentage). The JobProgress panel opens from there and is not shown on the canvas by default. Below desktop, the status bar's toggles and job item drop their text labels but keep their accessible names. On phones the coordinates, Dimensions toggle and job item hide.
- **Split panes.** Below `bp-tablet`, a pane marked `.rw-pane--secondary` and its splitter hide; offer that pane as a sheet or a tab.
- **Plan colours** come only from tokens: tables `color-chart-1`, inverters `color-chart-4`, AC cable `color-chart-3` dashed, DC `color-chart-2`, roads `color-border-strong`. Exclusion zones are hatched `color-danger-subtle` with a `color-danger-border` edge. The legend and the layer swatches use the same tokens through `--sw`.
- **The plan drawing** in the cards is illustrative. Don't ship it.

## New tokens

- **Colour:** `color-canvas`, `color-canvas-grid`, `color-selection`, `color-selection-fill`.
- **Layout:** `canvas-panel-width` (280), `canvas-inspector-width` (320), `canvas-statusbar-height` (28), `splitter-size` (8), `scale-bar-segment` (24), `canvas-line-weight` (2).

Nothing else changed in the tokens.

## Next

As you listed, after these: the multi-select on touch; the command palette, notification centre and workspace switcher; slider, one-time code input, filter builder with saved views, inline edit and sticky save bar; accordion, tree and hover card. They are on the brand book's Roadmap in that order.
